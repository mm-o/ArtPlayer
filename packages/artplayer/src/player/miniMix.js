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
    minimize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
};

export default function miniMix(art) {
    const {
        i18n,
        proxy,
        storage,
        option,
        template: { $player, $video },
    } = art;

    let isDragging = false;
    let isSeeking = false;
    let lastPageX = 0;
    let lastPageY = 0;

    function createBtn(className, label, icon, onClick, pos = 'top') {
        const $btn = createElement('button');
        $btn.type = 'button';
        $btn.className = `art-mini-btn art-hint--rounded ${className || ''}`.trim();
        $btn.innerHTML = icon;
        tooltip($btn, label, pos);
        proxy($btn, 'click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            onClick(event);
        });
        return $btn;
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

    function initMini() {
        const { $mini } = art.template;
        if (!$mini) return;
        const rect = getRect($mini);
        const pos = clampPosition($mini, window.innerWidth - rect.width - 20, window.innerHeight - rect.height - 48);
        storage.set('left', pos.left);
        storage.set('top', pos.top);
    }

    function hideMini() {
        const { $mini } = art.template;
        if ($mini && hasClass($player, 'art-mini')) {
            removeClass($player, 'art-mini');
            setStyle($mini, 'display', 'none');
            $player.prepend($video);
            art.emit('mini', false);
        }
    }

    function createMini() {
        const { $mini } = art.template;
        if ($mini) {
            $mini.prepend($video);
            setStyle($mini, 'display', 'flex');
            return $mini;
        }

        const $popup = createElement('div');
        addClass($popup, 'art-mini-popup');
        append(document.body, $popup);
        art.template.$mini = $popup;
        append($popup, $video);

        // 顶部栏：标题 + 收起 / 展开 / 关闭
        const $header = append($popup, '<div class="art-mini-header"></div>');
        const $title = append($header, '<div class="art-mini-title"></div>');
        const $topActions = append($header, '<div class="art-mini-actions"></div>');
        append(
            $topActions,
            createBtn('art-mini-minimize', i18n.get('Minimize') || '收起', MINI_ICONS.minimize, () => hideMini(), 'bottom-left'),
        );
        append(
            $topActions,
            createBtn(
                'art-mini-expand',
                i18n.get('Expand') || '展开播放器',
                MINI_ICONS.expand,
                () => {
                    hideMini();
                    art.emit('mini:expand');
                },
                'bottom-left',
            ),
        );
        append(
            $topActions,
            createBtn(
                'art-mini-close',
                i18n.get('Close') || '关闭',
                MINI_ICONS.close,
                () => {
                    art.pause();
                    hideMini();
                    art.emit('mini:close');
                },
                'bottom-left',
            ),
        );

        // 中央主控制：上一曲 / 播放暂停 / 下一曲
        const $center = append($popup, '<div class="art-mini-center"></div>');
        const $prev = createBtn('art-mini-prev', i18n.get('Previous') || '上一项', MINI_ICONS.prev, () => {
            if (art.playlist?.items?.length) art.playlistPrev();
            else art.emit('mini:prev');
        });
        const $toggle = createBtn('art-mini-toggle', i18n.get('Play') || '播放/暂停', MINI_ICONS.play, () => {
            art.toggle();
        });
        const $next = createBtn('art-mini-next', i18n.get('Next') || '下一项', MINI_ICONS.next, () => {
            if (art.playlist?.items?.length) art.playlistNext();
            else art.emit('mini:next');
        });
        append($center, $prev);
        append($center, $toggle);
        append($center, $next);

        // 底部栏：时间 + 快退/快进/静音/PiP + 迷你进度条
        const $footer = append($popup, '<div class="art-mini-footer"></div>');
        const $bar = append($footer, '<div class="art-mini-bar"></div>');
        const $time = append($bar, '<div class="art-mini-time">00:00 / 00:00</div>');
        const $bottomActions = append($bar, '<div class="art-mini-actions"></div>');
        append(
            $bottomActions,
            createBtn('art-mini-back', '-10s', MINI_ICONS.back, () => {
                art.backward = 10;
            }),
        );
        append(
            $bottomActions,
            createBtn('art-mini-forward', '+10s', MINI_ICONS.forward, () => {
                art.forward = 10;
            }),
        );
        const $mute = createBtn(
            'art-mini-mute',
            i18n.get('Mute') || '静音',
            MINI_ICONS.volume,
            () => {
                art.muted = !art.muted;
            },
            'top-left',
        );
        append($bottomActions, $mute);

        const $progress = append($footer, '<div class="art-mini-progress"></div>');
        const $played = append($progress, '<div class="art-mini-played"></div>');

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
        const syncTitle = (media = art.currentMedia) => {
            $title.textContent = media?.title || media?.name || '';
        };
        const syncPlayState = () => {
            const playing = !!art.playing;
            $toggle.innerHTML = playing ? MINI_ICONS.pause : MINI_ICONS.play;
            tooltip($toggle, i18n.get(playing ? 'Pause' : 'Play'), 'top');
        };
        const syncMute = () => {
            const muted = !!art.muted || art.volume === 0;
            $mute.innerHTML = muted ? MINI_ICONS.muted : MINI_ICONS.volume;
            tooltip($mute, i18n.get(muted ? 'Volume' : 'Mute'), 'top-left');
        };
        const syncProgress = () => {
            const current = Number(art.currentTime) || 0;
            const duration = Number(art.duration) || 0;
            $time.textContent = `${secondToTime(current)} / ${secondToTime(duration)}`;
            setStyle($played, 'width', `${duration > 0 ? clamp((current / duration) * 100, 0, 100) : 0}%`);
        };

        syncTitle();
        syncPlayState();
        syncMute();
        syncProgress();

        art.on('media:change', syncTitle);
        art.on('playlist:item', syncTitle);
        art.on('video:playing', syncPlayState);
        art.on('video:play', syncPlayState);
        art.on('video:pause', syncPlayState);
        art.on('video:ended', syncPlayState);
        art.on('video:volumechange', syncMute);
        art.on('video:timeupdate', () => {
            syncPlayState();
            if (!isSeeking) syncProgress();
        });
        art.on('video:loadedmetadata', syncProgress);
        art.on('video:seeked', syncProgress);

        // 拖拽移动（排除按钮和进度条）
        proxy($popup, 'mousedown', (event) => {
            if (event.button !== 0 || event.target?.closest?.('.art-mini-btn, .art-mini-progress')) return;
            isDragging = true;
            lastPageX = event.pageX;
            lastPageY = event.pageY;
        });

        art.on('document:mousemove', (event) => {
            if (isSeeking) {
                seekByEvent(event);
                return;
            }
            if (isDragging) {
                addClass($popup, 'art-mini-droging');
                setStyle($popup, 'transform', `translate(${event.pageX - lastPageX}px, ${event.pageY - lastPageY}px)`);
            }
        });

        art.on('document:mouseup', () => {
            if (isSeeking) isSeeking = false;
            if (isDragging) {
                isDragging = false;
                removeClass($popup, 'art-mini-droging');
                const rect = getRect($popup);
                setStyle($popup, 'transform', null);
                const pos = clampPosition($popup, rect.left, rect.top);
                storage.set('left', pos.left);
                storage.set('top', pos.top);
            }
        });

        proxy(window, 'resize', () => {
            if (art.mini && art.template.$mini) {
                const rect = getRect(art.template.$mini);
                clampPosition(art.template.$mini, rect.left, rect.top);
            }
        });

        art.once('destroy', () => {
            hideMini();
            art.template.$mini?.remove();
            art.template.$mini = null;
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
                const top = storage.get('top');
                const left = storage.get('left');
                if (typeof top === 'number' && typeof left === 'number') {
                    clampPosition($mini, left, top);
                    if (!isInViewport($mini)) initMini();
                } else {
                    initMini();
                }
                art.emit('mini', true);
            } else {
                hideMini();
            }
        },
    });
}
