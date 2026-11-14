import { ASSET_VERSION } from './config.js?v=dev';

// Release versions refresh repository images; uploads already have unique filenames.
export function cachedImageUrl(value) {
    if (!value || typeof window === 'undefined') return value;
    let url;
    try { url = new URL(value, window.location.href); } catch { return value; }
    if (url.origin !== window.location.origin || !/^\/images\/.+\.(png|jpe?g|gif|webp|svg|ico)$/i.test(url.pathname)) return value;
    if (!url.pathname.startsWith('/images/uploads/')) url.searchParams.set('asset', ASSET_VERSION);
    return url.href;
}
