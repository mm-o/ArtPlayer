import {
    append,
    setStyle,
    addClass,
    removeClass,
    hasClass,
    def,
    isInViewport,
    createElement,
    getRect,
    secondToTime,
    clamp,
    tooltip,
} from '../utils';

const MINI_ICONS = {
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    forward: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
    volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    muted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
    playlist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    locate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    minimize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
};

const DEFAULT_MINI_LONG = 360;
const MIN_MINI_WIDTH = 210;
const MIN_MINI_HEIGHT = 136;
const MINI_RATES = [1, 1.25, 1.5, 2, 0.75];

export default function miniMix(art) {
    const {
        i18n,
        proxy,
        storage,
        template: { $player, $video },
    } = art;

    let dragState = null;
    let isSeeking = false;
    let resizeState = null;
    let $miniMedia = null;

    function createBtn(className, label, icon, onClick, pos = 'top') {
        const $btn = createElement('button');
        $btn.type = 'button';
        $btn.className = `art-mini-btn art-hint--rounded ${className || ''}`.trim();
        $btn.innerHTML = icon;
        tooltip($btn, label, pos);
        proxy($btn, 'click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            $btn.blur();
            onClick(event);
        });
        return $btn;
    }

    function getVideoAspect() {
        if (!art.isEmbed && $video?.videoWidth > 0 && $video?.videoHeight > 0) {
            return clamp($video.videoWidth / $video.videoHeight, 0.45, 2.4);
        }
        return 16 / 9;
    }

    function getStoredLong() {
        const saved = Number(storage.get('miniLong'));
        return Number.isFinite(saved) && saved >= 200 ? saved : DEFAULT_MINI_LONG;
    }

    function computeSize(longSide, ratio = getVideoAspect()) {
        const maxW = Math.max(MIN_MINI_WIDTH, Math.round(window.innerWidth * 0.75));
        const maxH = Math.max(MIN_MINI_HEIGHT, Math.round(window.innerHeight * 0.78));
        const base = clamp(Math.round(longSide), 220, Math.max(maxW, maxH));
        let width;
        let height;
        if (ratio >= 1) {
            width = clamp(base, MIN_MINI_WIDTH, maxW);
            height = Math.round(width / ratio);
            if (height > maxH) { height = maxH; width = Math.round(height * ratio); }
            if (height < MIN_MINI_HEIGHT) height = MIN_MINI_HEIGHT;
        } else {
            height = clamp(Math.round(base * 1.15), 240, maxH);
            width = Math.round(height * ratio);
            if (width < MIN_MINI_WIDTH) { width = MIN_MINI_WIDTH; height = Math.min(maxH, Math.round(width / ratio)); }
            if (width > maxW) { width = maxW; height = Math.round(width / ratio); }
        }
        return { width, height };
    }

    function clampPosition($mini, left, top) {
        const rect = getRect($mini);
        const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
        const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
        const nextLeft = Math.round(clamp(left, 8, maxLeft));
        const nextTop = Math.round(clamp(top, 8, maxTop));
        setStyle($mini, 'left', `${nextLeft}px`);
        setStyle($mini, 'top', `${nextTop}px`);
        return { left: nextLeft, top: nextTop };
    }

    function applyAdaptiveSize($mini, longSide = getStoredLong()) {
        if (!$mini) return;
        const { width, height } = computeSize(longSide);
        setStyle($mini, 'width', `${width}px`);
        setStyle($mini, 'height', `${height}px`);
        if (art.mini) {
            const rect = getRect($mini);
            clampPosition($mini, rect.left, rect.top);
        }
    }

    function initMini() {
        const { $mini } = art.template;
        if (!$mini) return;
        const rect = getRect($mini);
        const pos = clampPosition($mini, window.innerWidth - rect.width - 20, window.innerHeight - rect.height - 48);
        storage.set('left', pos.left);
        storage.set('top', pos.top);
    }

    const getMediaNode = () => (art.isEmbed && art.template.$embed ? art.template.$embed : $video);

    function restoreMediaNodes() {
        const { $mini } = art.template;
        const $embed = art.template.$embed;
        if ($video.parentNode === $miniMedia || $video.parentNode === $mini) {
            $player.prepend($video);
        }
        if ($embed && ($embed.parentNode === $miniMedia || $embed.parentNode === $mini)) {
            $player.prepend($embed);
        }
    }

    function syncMediaMount() {
        const { $mini } = art.template;
        if (!art.mini || !$mini || !$miniMedia) {
            restoreMediaNodes();
            return;
        }
        const $embed = art.template.$embed;
        const $active = getMediaNode();
        const $inactive = $active === $video ? $embed : $video;
        if ($inactive && ($inactive.parentNode === $miniMedia || $inactive.parentNode === $mini)) {
            $player.prepend($inactive);
        }
        if ($active && $active.parentNode !== $miniMedia) {
            $miniMedia.prepend($active);
        }
        applyAdaptiveSize($mini);
    }

    function hideMini() {
        const { $mini } = art.template;
        if ($mini && hasClass($player, 'art-mini')) {
            art.embed?.rememberTime?.();
            removeClass($player, 'art-mini');
            removeClass($mini, 'art-mini-playlist-open');
            removeClass($mini, 'art-mini-hover');
            setStyle($mini, 'display', 'none');
            restoreMediaNodes();
            art.emit('mini', false);
        }
    }

    function createMini() {
        const { $mini } = art.template;
        art.embed?.rememberTime?.();
        if ($mini) {
            setStyle($mini, 'display', 'flex');
            syncMediaMount();
            return $mini;
        }

        const $popup = createElement('div');
        addClass($popup, 'art-mini-popup');
        append(document.body, $popup);
        art.template.$mini = $popup;

        $miniMedia = createElement('div');
        addClass($miniMedia, 'art-mini-media');
        append($popup, $miniMedia);
        append($miniMedia, getMediaNode());
        applyAdaptiveSize($popup);

        // 顶部栏：标题 + 收起 / 展开 / 关闭
        const $header = append($popup, '<div class="art-mini-header"></div>');
        const $title = append($header, '<div class="art-mini-title"></div>');
        const $topActions = append($header, '<div class="art-mini-actions art-mini-top-actions"></div>');
        append($topActions, createBtn('art-mini-minimize', i18n.get('Minimize') || '收起', MINI_ICONS.minimize, () => hideMini(), 'bottom-left'));
        append($topActions, createBtn('art-mini-expand', i18n.get('Expand') || '展开播放器', MINI_ICONS.expand, () => {
            hideMini();
            art.emit('mini:expand');
        }, 'bottom-left'));
        append($topActions, createBtn('art-mini-close', i18n.get('Close') || '关闭', MINI_ICONS.close, () => {
            art.pause();
            hideMini();
            art.emit('mini:close');
        }, 'bottom-left'));

        // 中央主控制：上一曲 / 播放暂停 / 下一曲
        const $center = append($popup, '<div class="art-mini-center"></div>');
        const $prev = createBtn('art-mini-prev', i18n.get('Previous') || '上一项', MINI_ICONS.prev, () => {
            if (art.playlist?.items?.length) art.playlistPrev();
            else art.emit('mini:prev');
        });
        const $toggle = createBtn('art-mini-toggle', i18n.get('Play') || '播放/暂停', MINI_ICONS.play, () => art.toggle());
        const $next = createBtn('art-mini-next', i18n.get('Next') || '下一项', MINI_ICONS.next, () => {
            if (art.playlist?.items?.length) art.playlistNext();
            else art.emit('mini:next');
        });
        append($center, $prev);
        append($center, $toggle);
        append($center, $next);

        // 底部栏：时间 + 倍速 / 播放列表 / 快退 / 快进 / 静音 + 迷你进度条
        const $footer = append($popup, '<div class="art-mini-footer"></div>');
        const $bar = append($footer, '<div class="art-mini-bar"></div>');
        const $time = append($bar, '<div class="art-mini-time">00:00 / 00:00</div>');
        const $bottomActions = append($bar, '<div class="art-mini-actions"></div>');

        const $rate = createBtn('art-mini-rate', i18n.get('Play Speed') || '倍速', '1x', () => {
            const cur = Number(art.playbackRate) || 1;
            const idx = MINI_RATES.findIndex((r) => Math.abs(r - cur) < 0.05);
            art.playbackRate = MINI_RATES[(idx + 1) % MINI_RATES.length];
        });
        append($bottomActions, $rate);

        // 播放列表内嵌抽屉 + 定位当前
        const $plPanel = append($popup, '<div class="art-mini-playlist-panel"></div>');
        const $plHead = append($plPanel, '<div class="art-mini-playlist-head"></div>');
        const $plTitle = append($plHead, '<span class="art-mini-playlist-title">播放列表</span>');
        const $plHeadActs = append($plHead, '<div class="art-mini-actions"></div>');
        const locateActive = (smooth = false) => {
            const $active = $plList.querySelector('.is-active');
            if ($active) $active.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
        };
        append($plHeadActs, createBtn('art-mini-playlist-locate', '定位当前', MINI_ICONS.locate, () => locateActive(true), 'bottom-left'));
        append($plHeadActs, createBtn('art-mini-playlist-close', i18n.get('Close') || '关闭', MINI_ICONS.close, () => {
            removeClass($popup, 'art-mini-playlist-open');
        }, 'bottom-left'));
        const $plList = append($plPanel, '<div class="art-mini-playlist-list"></div>');

        const renderMiniPlaylist = () => {
            const items = art.playlist?.items || [];
            const cur = art.playlistCurrent || null;
            const activeIdx = art.playlistIndex ?? -1;
            $plTitle.textContent = `播放列表 (${items.length})`;
            $plList.innerHTML = '';
            items.forEach((item, idx) => {
                const isActive = idx === activeIdx || !!(cur && ((item.id && item.id === cur.id) || (item.url && item.url === cur.url)));
                const $row = createElement('button');
                $row.type = 'button';
                $row.className = `art-mini-playlist-item${isActive ? ' is-active' : ''}`;
                $row.title = item.title || item.name || `第 ${idx + 1} 项`;
                $row.textContent = `${idx + 1}. ${item.title || item.name || '未命名'}`;
                proxy($row, 'click', (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    art.playlistPlay?.(item.id || item.url);
                    removeClass($popup, 'art-mini-playlist-open');
                });
                append($plList, $row);
            });
            requestAnimationFrame(() => locateActive(false));
        };

        const $playlistBtn = createBtn('art-mini-playlist', i18n.get('Playlist') || '播放列表', MINI_ICONS.playlist, () => {
            if (hasClass($popup, 'art-mini-playlist-open')) {
                removeClass($popup, 'art-mini-playlist-open');
            } else {
                renderMiniPlaylist();
                addClass($popup, 'art-mini-playlist-open');
            }
        });
        append($bottomActions, $playlistBtn);

        append($bottomActions, createBtn('art-mini-back', '-10s', MINI_ICONS.back, () => { art.backward = 10; }));
        append($bottomActions, createBtn('art-mini-forward', '+10s', MINI_ICONS.forward, () => { art.forward = 10; }));
        const $mute = createBtn('art-mini-mute', i18n.get('Mute') || '静音', MINI_ICONS.volume, () => {
            art.muted = !art.muted;
        }, 'top-left');
        append($bottomActions, $mute);

        const $progress = append($footer, '<div class="art-mini-progress"></div>');
        const $played = append($progress, '<div class="art-mini-played"></div>');

        // 四角等比缩放手柄（自动记忆尺寸）
        ['nw', 'ne', 'sw', 'se'].forEach((dir) => {
            const $handle = createElement('div');
            $handle.className = `art-mini-resize art-mini-resize--${dir}`;
            proxy($handle, 'mousedown', (event) => {
                if (event.button !== 0) return;
                event.preventDefault();
                event.stopPropagation();
                const rect = getRect($popup);
                resizeState = {
                    dir, startX: event.clientX, startY: event.clientY,
                    left: rect.left, top: rect.top, width: rect.width, height: rect.height, ratio: getVideoAspect(),
                };
                addClass($popup, 'art-mini-resizing');
            });
            append($popup, $handle);
        });

        const seekByEvent = (event) => {
            const duration = Number(art.duration) || 0;
            if (!(duration > 0)) return;
            const rect = getRect($progress);
            if (!rect.width) return;
            const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
            art.currentTime = duration * ratio;
            setStyle($played, 'width', `${ratio * 100}%`);
        };

        proxy($progress, 'mousedown', (event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.stopPropagation();
            isSeeking = true;
            seekByEvent(event);
        });

        // 状态同步
        let lastPlaying = null;
        let lastMuted = null;
        const syncTitle = (media = art.currentMedia) => { $title.textContent = media?.title || media?.name || ''; };
        const syncPlayState = () => {
            const playing = !!art.playing;
            if (playing === lastPlaying) return;
            lastPlaying = playing;
            $toggle.innerHTML = playing ? MINI_ICONS.pause : MINI_ICONS.play;
            tooltip($toggle, i18n.get(playing ? 'Pause' : 'Play'), 'top');
        };
        const syncMute = () => {
            const muted = !!art.muted || art.volume === 0;
            if (muted === lastMuted) return;
            lastMuted = muted;
            $mute.innerHTML = muted ? MINI_ICONS.muted : MINI_ICONS.volume;
            tooltip($mute, i18n.get(muted ? 'Volume' : 'Mute'), 'top-left');
        };
        const syncRate = () => { $rate.textContent = `${Number((Number(art.playbackRate) || 1).toFixed(2))}x`; };
        const syncPlaylistBtn = () => {
            const hasList = (art.playlist?.items?.length || 0) > 1;
            setStyle($playlistBtn, 'display', hasList ? 'inline-flex' : 'none');
            if (!hasList) removeClass($popup, 'art-mini-playlist-open');
            else if (hasClass($popup, 'art-mini-playlist-open')) renderMiniPlaylist();
        };
        const syncProgress = () => {
            const current = Number(art.currentTime) || 0;
            const duration = Number(art.duration) || 0;
            $time.textContent = `${secondToTime(current)} / ${secondToTime(duration)}`;
            setStyle($played, 'width', `${duration > 0 ? clamp((current / duration) * 100, 0, 100) : 0}%`);
        };
        const syncAspect = () => { if (art.mini && !resizeState) applyAdaptiveSize($popup); };

        syncTitle();
        syncPlayState();
        syncMute();
        syncRate();
        syncPlaylistBtn();
        syncProgress();

        art.on('media:change', (m) => { syncTitle(m); if (art.mini) syncMediaMount(); });
        art.on('embed:load', () => { if (art.mini) syncMediaMount(); });
        art.on('embed:clear', () => { if (art.mini) syncMediaMount(); });
        art.on('playlist:item', (m) => { syncTitle(m); syncPlaylistBtn(); });
        art.on('playlist:change', syncPlaylistBtn);
        art.on('video:playing', syncPlayState);
        art.on('video:play', syncPlayState);
        art.on('video:pause', syncPlayState);
        art.on('video:ended', syncPlayState);
        art.on('video:volumechange', syncMute);
        art.on('video:ratechange', syncRate);
        art.on('video:timeupdate', () => { syncPlayState(); if (!isSeeking) syncProgress(); });
        art.on('video:loadedmetadata', () => { syncProgress(); syncAspect(); });
        art.on('video:resize', syncAspect);
        art.on('video:seeked', syncProgress);

        // 悬停态与焦点管理（防止贴边滑出 Electron 窗口时 :hover 卡死）
        proxy($popup, 'mouseenter', () => addClass($popup, 'art-mini-hover'));
        proxy($popup, 'mousemove', () => {
            if (!hasClass($popup, 'art-mini-hover')) addClass($popup, 'art-mini-hover');
        });
        proxy($popup, 'mouseleave', () => removeClass($popup, 'art-mini-hover'));
        proxy(window, 'blur', () => removeClass($popup, 'art-mini-hover'));
        proxy($popup, 'mousedown', () => {
            art.isFocus = true;
        }, true);

        // 拖拽移动（实时限制在视口安全边界内）
        proxy($popup, 'mousedown', (event) => {
            if (event.button !== 0 || event.target?.closest?.('.art-mini-btn, .art-mini-progress, .art-mini-resize, .art-mini-playlist-panel')) return;
            const rect = getRect($popup);
            dragState = {
                startX: event.clientX,
                startY: event.clientY,
                left: rect.left,
                top: rect.top,
            };
        });

        art.on('document:mousemove', (event) => {
            if (isSeeking) { seekByEvent(event); return; }
            if (resizeState) {
                const { dir, startX, startY, left, top, width, height, ratio } = resizeState;
                const dx = (dir.includes('w') ? -1 : 1) * (event.clientX - startX);
                const dy = (dir.includes('n') ? -1 : 1) * (event.clientY - startY);
                const delta = Math.abs(dx) >= Math.abs(dy * ratio) ? dx : dy * ratio;
                const maxW = Math.max(MIN_MINI_WIDTH, Math.round(window.innerWidth * 0.75));
                const maxH = Math.max(MIN_MINI_HEIGHT, Math.round(window.innerHeight * 0.78));
                let nextW = clamp(Math.round(width + delta), MIN_MINI_WIDTH, maxW);
                let nextH = Math.round(nextW / ratio);
                if (nextH > maxH) { nextH = maxH; nextW = clamp(Math.round(nextH * ratio), MIN_MINI_WIDTH, maxW); }
                if (nextH < MIN_MINI_HEIGHT) { nextH = MIN_MINI_HEIGHT; nextW = clamp(Math.round(nextH * ratio), MIN_MINI_WIDTH, maxW); }
                const nextLeft = dir.includes('w') ? left + (width - nextW) : left;
                const nextTop = dir.includes('n') ? top + (height - nextH) : top;
                setStyle($popup, 'width', `${nextW}px`);
                setStyle($popup, 'height', `${nextH}px`);
                clampPosition($popup, nextLeft, nextTop);
                return;
            }
            if (dragState) {
                addClass($popup, 'art-mini-dragging');
                clampPosition(
                    $popup,
                    dragState.left + (event.clientX - dragState.startX),
                    dragState.top + (event.clientY - dragState.startY),
                );
            }
        });

        art.on('document:mouseup', () => {
            if (isSeeking) isSeeking = false;
            if (resizeState) {
                const { ratio } = resizeState;
                resizeState = null;
                removeClass($popup, 'art-mini-resizing');
                const rect = getRect($popup);
                const pos = clampPosition($popup, rect.left, rect.top);
                storage.set('miniLong', ratio >= 1 ? Math.round(rect.width) : Math.round(rect.height / 1.15));
                storage.set('left', pos.left);
                storage.set('top', pos.top);
            }
            if (dragState) {
                dragState = null;
                removeClass($popup, 'art-mini-dragging');
                const rect = getRect($popup);
                const pos = clampPosition($popup, rect.left, rect.top);
                storage.set('left', pos.left);
                storage.set('top', pos.top);
            }
        });

        proxy(window, 'resize', () => {
            if (art.mini && art.template.$mini) applyAdaptiveSize(art.template.$mini);
        });

        art.once('destroy', () => {
            hideMini();
            art.template.$mini?.remove();
            art.template.$mini = null;
            $miniMedia = null;
        });

        return $popup;
    }

    def(art, 'mini', {
        get() {
            return hasClass($player, 'art-mini');
        },
        set(value) {
            if (value) {
                art.state = 'mini';
                addClass($player, 'art-mini');
                const $mini = createMini();
                applyAdaptiveSize($mini);
                const top = storage.get('top');
                const left = storage.get('left');
                if (typeof top === 'number' && typeof left === 'number') {
                    clampPosition($mini, left, top);
                    if (!isInViewport($mini)) initMini();
                } else {
                    initMini();
                }
                art.isFocus = true;
                art.emit('mini', true);
            } else {
                hideMini();
            }
        },
    });
}
