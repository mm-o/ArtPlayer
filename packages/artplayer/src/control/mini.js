import { append, tooltip } from '../utils';

export default function mini(option) {
    return (art) => ({
        ...option,
        tooltip: art.i18n.get(art.mini ? 'Exit Mini Player' : 'Mini Player'),
        mounted: ($control) => {
            const { proxy, icons, i18n } = art;

            append($control, icons.mini);

            proxy($control, 'click', () => {
                art.mini = !art.mini;
            });

            art.on('mini', (value) => {
                tooltip($control, i18n.get(value ? 'Exit Mini Player' : 'Mini Player'));
            });
        },
    });
}
