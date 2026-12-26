import { isMobile } from './utils';

export default class Hotkey {
    constructor(art) {
        this.art = art;
        this.keys = {};

        if (art.option.hotkey && !isMobile) {
            this.init();
        }
    }

    init() {
        const { proxy, constructor } = this.art;

        this.add('Escape', () => {
            if (this.art.fullscreenWeb) {
                this.art.fullscreenWeb = false;
            }
        });

        this.add('Space', () => {
            this.art.toggle();
        });

        this.add('ArrowLeft', () => {
            this.art.backward = constructor.SEEK_STEP;
        });

        this.add('ArrowUp', () => {
            this.art.volume += constructor.VOLUME_STEP * Math.max(1, Number(this.art.option.volumeMax) || 1);
        });

        this.add('ArrowRight', () => {
            this.art.forward = constructor.SEEK_STEP;
        });

        this.add('ArrowDown', () => {
            this.art.volume -= constructor.VOLUME_STEP * Math.max(1, Number(this.art.option.volumeMax) || 1);
        });

        proxy(document, 'keydown', (event) => {
            if (this.art.isFocus) {
                const active = document.activeElement;
                const tag = active?.tagName?.toUpperCase() || '';
                const isEditable =
                    tag === 'INPUT' ||
                    tag === 'TEXTAREA' ||
                    tag === 'SELECT' ||
                    !!active?.isContentEditable;
                const isButton = tag === 'BUTTON' || active?.getAttribute?.('role') === 'button';
                if (
                    !isEditable &&
                    !(isButton && (event.code === 'Space' || event.code === 'Enter')) &&
                    !event.altKey &&
                    !event.ctrlKey &&
                    !event.metaKey &&
                    !event.shiftKey
                ) {
                    const events = this.keys[event.code];
                    if (events) {
                        event.preventDefault();
                        for (let index = 0; index < events.length; index++) {
                            events[index].call(this.art, event);
                        }
                        this.art.emit('hotkey', event);
                    }
                }
            }
            this.art.emit('keydown', event);
        });
    }

    add(key, event) {
        if (this.keys[key]) {
            this.keys[key].push(event);
        } else {
            this.keys[key] = [event];
        }
        return this;
    }

    remove(key, event) {
        if (this.keys[key]) {
            const index = this.keys[key].indexOf(event);
            if (index !== -1) {
                this.keys[key].splice(index, 1);
            }
        }
        return this;
    }
}
