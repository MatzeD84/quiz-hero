import { cachedImageUrl } from './image-cache.js?v=dev';

/** One speculative image, started only after the current question image finishes. */
export function createQuestionImagePreloader({ createImage = () => new Image(), connection = () => globalThis.navigator?.connection } = {}) {
    let pending = null;
    let url = '';
    const clear = () => {
        if (pending) { pending.onload = null; pending.onerror = null; pending.removeAttribute('src'); }
        pending = null;
        url = '';
    };
    const preload = question => {
        const network = connection();
        const next = question?.type === 'image' && question.imageUrl ? cachedImageUrl(question.imageUrl) : '';
        if (!next || network?.saveData || ['slow-2g', '2g'].includes(network?.effectiveType)) { clear(); return; }
        if (next === url) return;
        clear();
        url = next;
        pending = createImage();
        pending.fetchPriority = 'low';
        pending.decoding = 'async';
        pending.src = next;
    };
    return { preload, clear };
}
