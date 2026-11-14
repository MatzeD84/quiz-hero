import { ASSET_VERSION } from './config.js?v=dev';

/** Small gallery image; detail views keep the original URL. */
export function thumbnailUrl(value, revision = '') {
    if (!value || typeof window === 'undefined') return value;
    let url;
    try { url = new URL(value, window.location.href); } catch { return value; }
    if (url.origin !== window.location.origin) return value;
    let path;
    try { path = decodeURIComponent(url.pathname).replace(/^\//, ''); } catch { return value; }
    if (!/^images\/.+\.(png|jpe?g|webp)$/i.test(path)) return value;
    return '/thumbnail.php?image=' + encodeURIComponent(path) + (path.startsWith('images/uploads/') ? '' : '&asset=' + encodeURIComponent(ASSET_VERSION)) + (revision ? '&revision=' + encodeURIComponent(revision) : '');
}
