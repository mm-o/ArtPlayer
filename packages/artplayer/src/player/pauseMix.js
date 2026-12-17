import { def } from '../utils';

export default function pauseMix(art) {
    const {
        template: { $video },
        i18n,
        notice,
    } = art;

    def(art, 'pause', {
        value() {
            if (art.isEmbed) {
                art.embed.pause();
                art.emit('pause');
                return;
            }
            const result = $video.pause();
            notice.show = i18n.get('Pause');
            art.emit('pause');
            return result;
        },
    });
}
