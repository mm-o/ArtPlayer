import { def } from '../utils';

export default function durationMix(art) {
    def(art, 'duration', {
        get: () => {
            const { duration } = art.template.$video;
            if (Number.isFinite(duration) && duration > 0) return duration;
            const fallback = Number(art.currentMedia?.duration);
            return Number.isFinite(fallback) && fallback > 0 ? fallback : 0;
        },
    });
}
