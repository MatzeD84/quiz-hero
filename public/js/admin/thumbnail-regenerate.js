import { showSaveNotice } from '../save-notice.js?v=dev';

export function createThumbnailRegenerateButton({ api, path, onSuccess }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'account-action-link';
    button.textContent = 'Vorschaubild neu erzeugen';
    button.addEventListener('click', async () => {
        if (button.disabled) return;
        button.disabled = true;
        button.textContent = 'Vorschaubild wird erzeugt …';
        try {
            const result = await api('admin-thumbnail-regenerate', { path });
            if (!result.ok) { showSaveNotice(result.error || 'Vorschaubild konnte nicht erzeugt werden.'); return; }
            await onSuccess(result.revision);
            showSaveNotice(result.message || 'Vorschaubild neu erzeugt.');
        } catch {
            showSaveNotice('Vorschaubild konnte nicht erzeugt werden. Bitte erneut versuchen.');
        } finally {
            button.disabled = false;
            button.textContent = 'Vorschaubild neu erzeugen';
        }
    });
    return button;
}
