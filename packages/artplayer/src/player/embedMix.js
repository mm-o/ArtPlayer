import { addClass, clamp, createElement, def, removeClass } from '../utils';

const QUERY_VIDEO_SCRIPT = `(() => {
    const findVideos = (root, out = []) => {
        if (!root) return out;
        root.querySelectorAll?.('video').forEach((v) => out.push(v));
        root.querySelectorAll?.('*').forEach((el) => {
            if (el.shadowRoot) findVideos(el.shadowRoot, out);
        });
        return out;
    };
    const videos = findVideos(document);
    if (!videos.length) return null;
    const pick =
        videos.find((v) => !v.paused && !v.ended && v.readyState > 0) ||
        videos.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight))[0];
    if (!pick) return null;
    window.__artEmbedVideo = pick;
    return {
        currentTime: Number(pick.currentTime) || 0,
        duration: Number.isFinite(pick.duration) ? pick.duration : 0,
        paused: !!pick.paused,
        ended: !!pick.ended,
        playbackRate: Number(pick.playbackRate) || 1,
        volume: Number(pick.volume ?? 1),
        muted: !!pick.muted,
    };
})()`;

const isElectronEnv = () => typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent);

export default function embedMix(art) {
    const {
        template: { $player, $video },
    } = art;

    let activeMode = '';
    let activeUrl = '';
    let webviewReady = false;
    let pollTimer = 0;
    let pendingSeek = 0;
    let lastState = {
        currentTime: 0,
        duration: 0,
        paused: true,
        ended: false,
        playbackRate: 1,
        volume: 1,
        muted: false,
    };

    const getWebview = () => (activeMode === 'webview' ? art.template.$embed : null);

    const exec = (code) => {
        const wv = getWebview();
        if (!wv || !webviewReady || !wv.isConnected || typeof wv.executeJavaScript !== 'function') {
            return Promise.resolve(null);
        }
        try {
            return Promise.resolve(wv.executeJavaScript(code, true)).catch(() => null);
        } catch {
            return Promise.resolve(null);
        }
    };

    const stopPoll = () => {
        if (pollTimer) {
            window.clearInterval(pollTimer);
            pollTimer = 0;
        }
    };

    const syncFromWebview = async () => {
        if (activeMode !== 'webview' || art.isDestroy) return;
        const next = await exec(QUERY_VIDEO_SCRIPT);
        if (!next || activeMode !== 'webview') return;

        const hadDuration = lastState.duration > 0;
        const wasPaused = lastState.paused;
        const wasEnded = lastState.ended;
        const prevTime = lastState.currentTime;
        lastState = next;

        if (pendingSeek > 0 && next.duration > 0) {
            const target = clamp(pendingSeek, 0, next.duration);
            pendingSeek = 0;
            void exec(`if (window.__artEmbedVideo) window.__artEmbedVideo.currentTime = ${target};`);
            lastState.currentTime = target;
        }

        if (!hadDuration && next.duration > 0) {
            art.emit('video:loadedmetadata');
            art.emit('video:canplay');
            art.emit('ready');
        }
        if (wasPaused && !next.paused) {
            art.emit('video:play');
            art.emit('video:playing');
            art.emit('play');
        } else if (!wasPaused && next.paused) {
            art.emit('video:pause');
            art.emit('pause');
        }
        if (!wasEnded && next.ended) {
            art.emit('video:ended');
            art.emit('ended');
        }
        if (Math.abs(next.currentTime - prevTime) >= 0.1 || !next.paused) {
            art.emit('video:timeupdate');
        }
    };

    const startPoll = () => {
        stopPoll();
        if (activeMode !== 'webview') return;
        pollTimer = window.setInterval(() => void syncFromWebview(), 500);
    };

    const ensureFrame = (mode) => {
        const tag = mode === 'webview' ? 'webview' : 'iframe';
        let $embed = art.template.$embed;
        if ($embed && $embed.tagName.toLowerCase() !== tag) {
            $embed.remove();
            $embed = null;
            art.template.$embed = null;
        }
        if (!$embed) {
            $embed = createElement(tag);
            addClass($embed, 'art-embed-frame');
            if (tag === 'webview') {
                $embed.setAttribute('allowpopups', '');
                $embed.addEventListener('dom-ready', () => {
                    webviewReady = true;
                    art.loading.show = false;
                    void syncFromWebview();
                });
                $embed.addEventListener('did-fail-load', () => {
                    art.loading.show = false;
                });
                $embed.addEventListener('did-navigate-in-page', () => {
                    void syncFromWebview();
                });
            } else {
                $embed.setAttribute('allowfullscreen', '');
                $embed.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture');
                $embed.setAttribute('frameborder', '0');
                $embed.addEventListener('load', () => {
                    art.loading.show = false;
                    art.emit('ready');
                });
            }
            $player.prepend($embed);
            art.template.$embed = $embed;
        }
        return $embed;
    };

    const embed = {
        get mode() {
            return activeMode;
        },
        get url() {
            return activeUrl;
        },
        get currentTime() {
            return lastState.currentTime;
        },
        get duration() {
            return lastState.duration;
        },
        get playing() {
            return activeMode === 'webview' && !lastState.paused && !lastState.ended;
        },
        get playbackRate() {
            return lastState.playbackRate;
        },
        get volume() {
            return lastState.volume;
        },
        get muted() {
            return lastState.muted;
        },
        rememberTime() {
            if (lastState.currentTime > 1) pendingSeek = lastState.currentTime;
        },
        load(url, requestedMode = 'iframe') {
            const mode = requestedMode === 'webview' && isElectronEnv() ? 'webview' : 'iframe';
            try {
                $video.pause();
                $video.removeAttribute('src');
                $video.load();
            } catch {}
            activeMode = mode;
            activeUrl = String(url || '');
            webviewReady = false;
            lastState = {
                currentTime: 0,
                duration: 0,
                paused: true,
                ended: false,
                playbackRate: 1,
                volume: 1,
                muted: false,
            };
            addClass($player, 'art-embed');
            if (mode === 'webview') addClass($player, 'art-embed-webview');
            else removeClass($player, 'art-embed-webview');
            art.loading.show = true;
            const $embed = ensureFrame(mode);
            $embed.style.display = '';
            $embed.setAttribute('src', activeUrl);
            startPoll();
            art.emit('embed:load', { url: activeUrl, mode });
        },
        clear() {
            if (!activeMode) return;
            stopPoll();
            activeMode = '';
            activeUrl = '';
            webviewReady = false;
            pendingSeek = 0;
            removeClass($player, 'art-embed');
            removeClass($player, 'art-embed-webview');
            const $embed = art.template.$embed;
            if ($embed) {
                $embed.setAttribute('src', 'about:blank');
                $embed.style.display = 'none';
            }
            art.emit('embed:clear');
        },
        play() {
            if (activeMode !== 'webview') return Promise.resolve();
            lastState.paused = false;
            return exec('window.__artEmbedVideo?.play?.()');
        },
        pause() {
            if (activeMode !== 'webview') return;
            lastState.paused = true;
            void exec('window.__artEmbedVideo?.pause?.()');
        },
        seek(time) {
            const target = Math.max(0, Number(time) || 0);
            if (activeMode !== 'webview') return;
            lastState.currentTime = target;
            if (lastState.duration > 0) {
                void exec(`if (window.__artEmbedVideo) window.__artEmbedVideo.currentTime = ${clamp(target, 0, lastState.duration)};`);
            } else {
                pendingSeek = target;
            }
        },
        setRate(rate) {
            const next = Math.max(0.25, Math.min(4, Number(rate) || 1));
            lastState.playbackRate = next;
            if (activeMode === 'webview') {
                void exec(`if (window.__artEmbedVideo) window.__artEmbedVideo.playbackRate = ${next};`);
            }
        },
        setVolume(value) {
            const next = clamp(Number(value) || 0, 0, 1);
            lastState.volume = next;
            if (activeMode === 'webview') {
                void exec(`if (window.__artEmbedVideo) window.__artEmbedVideo.volume = ${next};`);
            }
        },
        setMuted(muted) {
            const next = !!muted;
            lastState.muted = next;
            if (activeMode === 'webview') {
                void exec(`if (window.__artEmbedVideo) window.__artEmbedVideo.muted = ${next};`);
            }
        },
    };

    def(art, 'embed', { get: () => embed });
    def(art, 'isEmbed', { get: () => !!activeMode });

    art.once('destroy', () => {
        embed.clear();
        art.template.$embed?.remove();
        art.template.$embed = null;
    });
}
