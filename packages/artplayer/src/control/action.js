import { append, getIcon } from '../utils';

const svg = (body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">${body}</svg>`;

const icons = {
    // Lucide clock-plus: open circle around bottom-right plus
    timestamp: svg(
        '<path d="M12 6v6l3.644 1.822"></path><path d="M16 19h6"></path><path d="M19 16v6"></path><path d="M21.92 13.267a10 10 0 1 0-8.653 8.653"></path>',
    ),
    // Segment A-B loop: vertical start/end markers with loop arrows between
    loopSegment: svg(
        '<path d="M3 5v14"></path><path d="M21 5v14"></path><path d="m14 6 3 3-3 3"></path><path d="M7 9h10"></path><path d="m10 18-3-3 3-3"></path><path d="M17 15H7"></path>',
    ),
    // Lucide file-text
    mediaNotes: svg(
        '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path>',
    ),
};

export default function action(option) {
    return (art) => ({
        ...option,
        tooltip: option.tooltip,
        mounted: ($control) => {
            append($control, getIcon(option.name, icons[option.name]));
            if (option.name === 'loopSegment') {
                const syncActive = (segment) => $control.classList.toggle('art-control-active', Boolean(segment));
                syncActive(art.loopSegment);
                art.on('loopSegment:change', syncActive);
            }
        },
        click(_, event) {
            const shifted = !!(event?.shiftKey || event?.getModifierState?.('Shift') || window.event?.shiftKey);
            switch (option.name) {
                case 'timestamp':
                    if (shifted) {
                        art.adjust.open('timestamp');
                    } else {
                        art.captureTimestamp();
                    }
                    break;
                case 'loopSegment':
                    if (shifted) {
                        art.adjust.open('loop');
                    } else {
                        art.captureLoopSegment();
                    }
                    break;
                case 'mediaNotes':
                    art.emitAction('mediaNotes');
                    break;
            }
        },
    });
}
