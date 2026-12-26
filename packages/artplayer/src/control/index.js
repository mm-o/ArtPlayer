import Component from '../utils/component';
import fullscreen from './fullscreen';
import fullscreenWeb from './fullscreenWeb';
import mini from './mini';
import pip from './pip';
import playAndPause from './playAndPause';
import progress from './progress';
import time from './time';
import volume from './volume';
import setting from './setting';
import screenshot from './screenshot';
import action from './action';
import playlist from './playlist';
import airplay from './airplay';
import {
    def,
    sleep,
    append,
    addClass,
    isMobile,
    removeClass,
    errorHandle,
    inverseClass,
    createElement,
    includeFromEvent,
} from '../utils';

export default class Control extends Component {
    constructor(art) {
        super(art);

        this.isHover = false;
        this.isPlayerHover = false;
        this.name = 'control';
        this.hideTimer = null;
        this.pinState = art.storage.get('controlPins') || {};
        this.pinItems = [];
        this.pinOptions = new Map();

        const { constructor } = art;
        const { $player, $bottom, $topbar, $controls } = this.art.template;

        this.$controls = $controls;

        const pinned = () => !!(art.option.pinControls && !art.fullscreen);
        const canHide = () => {
            if (pinned() || art.setting.show || art.adjust?.show || this.isHover) return false;
            const el = document.activeElement;
            if (art.isInput && (!el || !$player.contains(el) || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !el.isContentEditable)) {
                art.isInput = false;
            }
            return !art.isInput;
        };
        const clearHide = () => { clearTimeout(this.hideTimer); this.hideTimer = null; };
        const armHide = () => {
            clearHide();
            if (!pinned()) this.hideTimer = setTimeout(() => { this.hideTimer = null; if (this.show && canHide()) this.show = false; }, constructor.CONTROL_HIDE_TIME);
        };
        const syncHide = () => { if (this.show) (!this.isPlayerHover && canHide()) ? (this.show = false) : armHide(); };

        art.on('hover', (state) => {
            this.isPlayerHover = !!state;
            if (!state) { this.isHover = false; removeClass($player, 'art-hover'); clearHide(); if (canHide()) this.show = false; }
            else if (!isMobile) { this.show ? (removeClass($player, 'art-hide-cursor'), armHide()) : (this.show = true); }
        });
        art.on('mousemove', () => {
            if (isMobile) return;
            this.isPlayerHover = true;
            this.show ? (removeClass($player, 'art-hide-cursor'), addClass($player, 'art-hover'), armHide()) : (this.show = true);
        });
        art.on('click', () => { isMobile ? this.toggle() : this.show ? armHide() : (this.show = true); });
        art.on('document:mousemove', (event) => {
            const prev = this.isHover;
            this.isHover = includeFromEvent(event, $bottom) || includeFromEvent(event, $topbar);
            if (prev && !this.isHover && this.show) armHide();
        });
        art.on('setting', (s) => !s && syncHide());
        art.on('adjust', (s) => !s && syncHide());
        art.on('fullscreen', (s) => (!s && art.option.pinControls ? (clearHide(), (this.show = true)) : syncHide()));

        def(art, 'pinControls', {
            get: () => !!art.option.pinControls,
            set: (value) => {
                const next = !!value;
                if (art.option.pinControls === next) return;
                art.option.pinControls = next;
                next && !art.fullscreen ? (clearHide(), (this.show = true)) : !next && syncHide();
                art.emit('pinControls', next);
            },
        });

        art.on('control', (state) => {
            $player.classList.toggle('art-hide-cursor', !state && this.isPlayerHover);
            $player.classList.toggle('art-hover', state && this.isPlayerHover);
            state ? armHide() : clearHide();
        });
        art.once('destroy', clearHide);

        this.init();
        if (this.show) armHide();
    }

    init() {
        const { option } = this.art;

        this.initTopbarTitle();

        if (!option.isLive) {
            this.addPinned(
                'progress',
                'Progress',
                progress({
                    name: 'progress',
                    position: 'top',
                    index: 10,
                }),
            );
        }

        this.addPinned('thumbnails', 'Thumbnails', {
            name: 'thumbnails',
            position: 'top',
            index: 20,
        });

        this.addPinned(
            'playAndPause',
            'Play',
            playAndPause({
                name: 'playAndPause',
                position: 'left',
                index: 10,
            }),
        );

        if (option.playlist && !isMobile) {
            const playlistOption = typeof option.playlist === 'object' ? option.playlist : {};
            const playlistControls = playlistOption.controls || ['playlistPrev', 'playlistNext', 'playlist'];
            const playlistTooltips = {
                playlist: 'Playlist',
                playlistPrev: 'Previous',
                playlistNext: 'Next',
            };
            const playlistControlOptions = {
                playlist: ['top-left', 5],
                playlistPrev: ['left', 9],
                playlistNext: ['left', 11],
            };

            playlistControls.forEach((name) => {
                const control = playlistControlOptions[name];
                if (!control) return;
                this.addPinned(
                    name,
                    playlistTooltips[name],
                    playlist({
                        name,
                        position: control[0],
                        index: control[1],
                    }),
                );
            });
        }

        this.addPinned(
            'volume',
            'Volume',
            volume({
                name: 'volume',
                position: 'left',
                index: 20,
            }),
        );

        if (!option.isLive) {
            this.addPinned(
                'time',
                'Time',
                time({
                    name: 'time',
                    position: 'left',
                    index: 30,
                }),
            );
        }

        if (option.quality.length) {
            sleep().then(() => {
                this.art.quality = option.quality;
            });
        }

        const actions = option.actions === true ? ['timestamp', 'loopSegment', 'mediaNotes'] : option.actions;
        const actionOptions = {
            timestamp: ['Timestamp', 10, 'Timestamp Action'],
            loopSegment: ['Loop Segment', 11, 'Loop Segment Action'],
            mediaNotes: ['Media Notes', 12, 'Media Notes'],
        };

        if (Array.isArray(actions) && !isMobile) {
            actions.forEach((name) => {
                if (!actionOptions[name]) return;
                this.addPinned(
                    name,
                    actionOptions[name][0],
                    action({
                        name,
                        tooltip: actionOptions[name][2],
                        position: 'top-right',
                        index: actionOptions[name][1],
                    }),
                );
            });
        }

        if (option.screenshot && !isMobile) {
            this.addPinned(
                'screenshot',
                'Screenshot',
                screenshot({
                    name: 'screenshot',
                    position: 'top-right',
                    index: 20,
                }),
            );
        }

        if (option.setting) {
            this.add(
                setting({
                    name: 'setting',
                    position: 'right',
                    index: 30,
                }),
            );
        }

        if (option.mini && !isMobile) {
            this.addPinned(
                'mini',
                'Mini Player',
                mini({
                    name: 'mini',
                    position: 'right',
                    index: 39,
                    defaultPinned: true,
                }),
            );
        }

        if (option.pip && (document.pictureInPictureEnabled || this.art.template.$video?.webkitSupportsPresentationMode)) {
            this.addPinned(
                'pip',
                'PIP Mode',
                pip({
                    name: 'pip',
                    position: 'right',
                    index: 40,
                    defaultPinned: true,
                }),
            );
        }

        if (option.airplay && window.WebKitPlaybackTargetAvailabilityEvent) {
            this.addPinned(
                'airplay',
                'AirPlay',
                airplay({
                    name: 'airplay',
                    position: 'right',
                    index: 50,
                }),
            );
        }

        if (option.fullscreenWeb) {
            this.addPinned(
                'fullscreenWeb',
                'Web Fullscreen',
                fullscreenWeb({
                    name: 'fullscreenWeb',
                    position: 'right',
                    index: 60,
                }),
            );
        }

        if (option.fullscreen) {
            this.addPinned(
                'fullscreen',
                'Fullscreen',
                fullscreen({
                    name: 'fullscreen',
                    position: 'right',
                    index: 70,
                }),
            );
        }

        for (let index = 0; index < option.controls.length; index++) {
            const control = option.controls[index];
            this.addPinned(control.name, control.tooltip || control.name, control);
        }
    }

    isPinned(name) {
        if (Object.prototype.hasOwnProperty.call(this.pinState, name)) {
            return this.pinState[name] !== false;
        }
        return this.pinOptions.get(name)?.defaultPinned !== false;
    }

    setPinned(name, value) {
        this.pinState[name] = !!value;
        this.art.storage.set('controlPins', this.pinState);

        const option = this.pinOptions.get(name);
        if (!option) return value;
        option.onPinned?.(value);
        if (option.pinOnly) return value;

        if (value) {
            if (!this.cache.has(name)) this.add(option);
        } else if (this.cache.has(name)) {
            this.remove(name);
        }

        return value;
    }

    removePinned(name) {
        this.pinOptions.delete(name);
        this.pinItems = this.pinItems.filter((item) => item.name !== name);
        this.art.emit('control:pinItems', this.pinItems);
        if (this.cache.has(name)) this.remove(name);
    }

    addPinned(name, html, getOption) {
        const option = typeof getOption === 'function' ? getOption(this.art) : getOption;
        if (!option?.name) return this.add(option);

        this.pinOptions.set(option.name, option);
        const item = this.pinItems.find((item) => item.name === option.name);
        const label = this.art.i18n.get(html || option.tooltip || option.name);
        if (item) item.html = label;
        else this.pinItems.push({ name: option.name, html: label });
        option.onPinned?.(this.isPinned(option.name));

        if (option.pinOnly) {
            this.art.emit('control:pinItems', this.pinItems);
            return null;
        }

        if (this.isPinned(option.name)) {
            if (this.cache.has(option.name)) return this.update(option);
            const result = this.add(option);
            this.art.emit('control:pinItems', this.pinItems);
            return result;
        }
        this.art.emit('control:pinItems', this.pinItems);
        return null;
    }

    add(getOption) {
        const option = typeof getOption === 'function' ? getOption(this.art) : getOption;
        const { $progress, $controlsLeft, $controlsRight, $topbarLeft, $topbarRight } = this.art.template;

        switch (option.position) {
            case 'top':
                this.$parent = $progress;
                break;
            case 'top-left':
                this.$parent = $topbarLeft;
                break;
            case 'top-right':
                this.$parent = $topbarRight;
                break;
            case 'left':
                this.$parent = $controlsLeft;
                break;
            case 'right':
                this.$parent = $controlsRight;
                break;
            default:
                errorHandle(false, `Control option.position must one of 'top', 'top-left', 'top-right', 'left', 'right'`);
                break;
        }

        super.add(option);
    }

    initTopbarTitle() {
        const {
            template: { $topbarTitle },
        } = this.art;

        const update = (media = this.art.currentMedia) => {
            $topbarTitle.innerText = media?.title || media?.name || '';
        };

        this.addPinned('title', 'Title', {
            name: 'title',
            pinOnly: true,
            onPinned: (value) => {
                $topbarTitle.style.display = value ? '' : 'none';
            },
        });
        this.art.on('media:change', update);
        this.art.on('playlist:item', update);
        update();
    }

    check(target) {
        target.$control_value.innerHTML = target.html;
        for (let index = 0; index < target.$control_option.length; index++) {
            const item = target.$control_option[index];
            item.default = item === target;
            if (item.default) {
                inverseClass(item.$control_item, 'art-current');
            }
        }
    }

    selector(option, $ref, events) {
        const { proxy } = this.art.events;

        addClass($ref, 'art-control-selector');
        const $value = createElement('div');
        addClass($value, 'art-selector-value');
        append($value, option.html);
        $ref.innerText = '';
        append($ref, $value);

        const $list = createElement('div');
        addClass($list, 'art-selector-list');
        append($ref, $list);

        for (let index = 0; index < option.selector.length; index++) {
            const item = option.selector[index];
            const $item = createElement('div');
            addClass($item, 'art-selector-item');
            if (item.default) addClass($item, 'art-current');
            $item.dataset.index = index;
            $item.dataset.value = item.value;
            $item.innerHTML = item.html;
            append($list, $item);

            def(item, '$control_option', {
                get: () => option.selector,
            });

            def(item, '$control_item', {
                get: () => $item,
            });

            def(item, '$control_value', {
                get: () => $value,
            });
        }

        const event = proxy($list, 'click', async (event) => {
            const path = event.composedPath() || [];
            const item = option.selector.find(
                (item) => item.$control_item === path.find(($item) => item.$control_item === $item),
            );
            this.check(item);
            if (option.onSelect) {
                $value.innerHTML = await option.onSelect.call(this.art, item, item.$control_item, event);
            }
        });

        events.push(event);
    }
}
