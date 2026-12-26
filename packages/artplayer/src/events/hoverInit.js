import { addClass, removeClass } from '../utils';

export default function hoverInit(art, events) {
    const { $player } = art.template;

    const leave = (event) => {
        removeClass($player, 'art-hover');
        art.emit('hover', false, event);
    };

    events.hover(
        $player,
        (event) => {
            addClass($player, 'art-hover');
            art.emit('hover', true, event);
        },
        leave,
    );

    events.proxy(window, 'blur', leave);
}
