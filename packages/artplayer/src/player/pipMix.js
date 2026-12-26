import { def } from '../utils';

function bindMediaSession(art) {
    const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : null;
    if (!ms) return;

    const syncMetadata = (media = art.currentMedia) => {
        if (typeof window.MediaMetadata !== 'function') return;
        const title = String(media?.title || media?.name || '').trim();
        const artist = String(media?.author || media?.artist || '').trim();
        const poster = String(media?.poster || media?.thumbnail || media?.cover || art.option.poster || '').trim();
        try {
            ms.metadata = new window.MediaMetadata({
                title: title || 'Media Player',
                artist,
                ...(poster ? { artwork: [{ src: poster }] } : {}),
            });
        } catch {}
    };

    const setHandler = (action, fn) => {
        try { ms.setActionHandler(action, fn); } catch {}
    };

    const syncHandlers = () => {
        setHandler('play', () => void art.play());
        setHandler('pause', () => art.pause());
        setHandler('seekbackward', (d) => { art.backward = d?.seekOffset || 10; });
        setHandler('seekforward', (d) => { art.forward = d?.seekOffset || 10; });
        setHandler('previoustrack', () => {
            if (art.playlist?.items?.length) art.playlistPrev();
            else art.emit('mini:prev');
        });
        setHandler('nexttrack', () => {
            if (art.playlist?.items?.length) art.playlistNext();
            else art.emit('mini:next');
        });
    };

    const syncPlaybackState = () => {
        try { ms.playbackState = art.playing ? 'playing' : 'paused'; } catch {}
    };

    syncMetadata();
    syncHandlers();

    art.on('media:change', syncMetadata);
    art.on('playlist:item', syncMetadata);
    art.on('video:play', () => { syncHandlers(); syncPlaybackState(); });
    art.on('video:playing', syncPlaybackState);
    art.on('video:pause', syncPlaybackState);
    art.on('pip', (active) => { if (active) { syncMetadata(); syncHandlers(); } });

    art.once('destroy', () => {
        ['play', 'pause', 'seekbackward', 'seekforward', 'previoustrack', 'nexttrack'].forEach((a) => setHandler(a, null));
    });
}

function nativePip(art) {
    const {
        i18n,
        template: { $video },
        proxy,
        notice,
    } = art;

    $video.disablePictureInPicture = false;
    bindMediaSession(art);

    def(art, 'pip', {
        get() {
            return document.pictureInPictureElement === $video;
        },
        set(value) {
            if (value) {
                if (art.isEmbed) {
                    notice.show = i18n.get('PIP Not Supported');
                    return;
                }
                if (document.pictureInPictureElement === $video) return;
                art.state = 'pip';
                $video.requestPictureInPicture().catch((err) => {
                    notice.show = err?.message || String(err);
                });
            } else if (document.pictureInPictureElement) {
                document.exitPictureInPicture().catch(() => {});
            }
        },
    });

    proxy($video, 'enterpictureinpicture', () => {
        art.emit('pip', true);
    });

    proxy($video, 'leavepictureinpicture', () => {
        art.emit('pip', false);
    });
}

function webkitPip(art) {
    const {
        i18n,
        notice,
        template: { $video },
    } = art;

    $video.webkitSetPresentationMode('inline');
    bindMediaSession(art);

    def(art, 'pip', {
        get() {
            return $video.webkitPresentationMode === 'picture-in-picture';
        },
        set(value) {
            if (value) {
                if (art.isEmbed) {
                    notice.show = i18n.get('PIP Not Supported');
                    return;
                }
                art.state = 'pip';
                $video.webkitSetPresentationMode('picture-in-picture');
                art.emit('pip', true);
            } else {
                $video.webkitSetPresentationMode('inline');
                art.emit('pip', false);
            }
        },
    });
}

export default function pipMix(art) {
    const {
        i18n,
        notice,
        template: { $video },
    } = art;
    if (document.pictureInPictureEnabled) {
        nativePip(art);
    } else if ($video.webkitSupportsPresentationMode) {
        webkitPip(art);
    } else {
        def(art, 'pip', {
            get() {
                return false;
            },
            set() {
                notice.show = i18n.get('PIP Not Supported');
            },
        });
    }
}
