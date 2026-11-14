import { thumbnailUrl } from './thumbnail.js?v=dev';
import { cachedImageUrl } from './image-cache.js?v=dev';
import { abilityUseReason, abilitySymbols } from './hero-abilities.js?v=dev';
import { openDialog, closeDialog } from './dialog.js?v=dev';
import { normalizeAvatarUrl } from './config.js?v=dev';
import { createAbilityTooltip, createAbilityBurst } from './ability-feedback.js?v=dev';

const views = new WeakMap();
const el = (tag, className, text) => { const node = document.createElement(tag);node.className = className || '';if (text !== undefined) node.textContent = text;return node; };

export function abilityDialogItems({ abilities = [], question, attempts, used = {}, pendingId }) {
    return abilities.filter(a => !used[a.id] && (pendingId ? a.id === pendingId : !abilityUseReason(a, question, attempts, false)));
}

function abilityImage(ability) {
    if (!ability.image) { const symbol = el('span', '', abilitySymbols[ability.effect] || '✦');symbol.setAttribute('aria-hidden', 'true');return symbol; }
    const image = el('img');image.src = thumbnailUrl(normalizeAvatarUrl(ability.image));image.alt = '';image.width = 32;image.height = 32;return image;
}

export function closeAbilityControls(bar) {
    const view = bar && views.get(bar);
    if (view) { view.tooltip.hide();view.burst.clear();closeDialog(view.dialog); }
}

async function useAbility(view, id) {
    const current = view.options;
    if (view.activating || current.busy || current.used?.[id] || !abilityDialogItems(current).some(a => a.id === id)) return;
    const ability = current.abilities.find(a => a.id === id);
    view.activating = true;view.tooltip.hide();update(view);
    try {
        await current.onUse(id);
        if (view.options.used?.[id]) { closeDialog(view.dialog);view.burst.play(ability); }
    } finally {
        view.activating = false;update(view);
        if (view.dialog.open && view.options.pendingId) [...view.dialog.querySelectorAll('button[data-ability-id]')].find(button => button.dataset.abilityId === view.options.pendingId)?.focus();
    }
}

export function renderAbilityControls(bar, options) {
    let view = views.get(bar);
    if (!view) {
        const toolbar = el('div', 'hero-abilities__toolbar');
        const quick = el('div', 'hero-abilities__quick');
        const trigger = el('button', 'hero-abilities__more');trigger.type = 'button';trigger.setAttribute('aria-haspopup', 'dialog');trigger.setAttribute('aria-controls', 'quiz-hero-abilities');trigger.setAttribute('aria-expanded', 'false');
        trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/></svg>';
        toolbar.append(quick, trigger);
        const status = el('p', 'hero-abilities__status');status.setAttribute('role', 'status');bar.replaceChildren(toolbar, status);
        const dialog = el('dialog', 'modal u-hidden');dialog.id = 'quiz-hero-abilities';
        dialog.innerHTML = '<div class="modal__content hero-preview"><div class="modal__close"><button type="button" class="modal__close-button icon-button" aria-label="Dialog schließen"></button></div><header class="hero-preview__header"><img width="96" height="96" alt=""><div><h2 class="modal__headline" data-hero-name></h2><p class="hero-preview__hint" data-ability-count></p></div></header><p class="hero-preview__hint">Jede Fähigkeit ist einmal pro Questrunde nutzbar.</p><div class="hero-abilities__overview"></div><p class="hero-abilities__status" data-status role="status" aria-live="polite"></p></div>';
        document.body.append(dialog);
        view = { bar, dialog, toolbar, trigger, quick, status, options, activating: false, tooltip: createAbilityTooltip(), burst: createAbilityBurst() };views.set(bar, view);
        const close = () => { if (!view.options.busy && !view.activating) closeDialog(dialog); };
        dialog.querySelector('.modal__close-button').addEventListener('click', close);
        dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
        dialog.addEventListener('cancel', event => { if (view.options.busy || view.activating) event.preventDefault(); });
        dialog.addEventListener('close', () => { trigger.setAttribute('aria-expanded', 'false');view.status.hidden = !view.options.message; });
        trigger.addEventListener('click', () => {
            if (view.options.busy || view.activating) return;
            view.tooltip.hide();update(view);openDialog(dialog);trigger.setAttribute('aria-expanded', 'true');view.status.hidden = true;
        });
    }
    view.options = options;
    update(view);
}

function update(view) {
    const { options, dialog } = view;
    const items = abilityDialogItems(options), ready = items.filter(a => !options.used?.[a.id]);
    const busy = Boolean(options.busy || view.activating);
    view.bar.hidden = !ready.length && !options.message;
    view.toolbar.hidden = !ready.length;
    view.trigger.disabled = busy;view.trigger.setAttribute('aria-label', `Informationen zu Heldenfähigkeiten: ${ready.length} bereit`);
    const hero = options.hero || {};
    dialog.querySelector('header img').src = cachedImageUrl(normalizeAvatarUrl(hero.url || 'images/website/avatar/quizo.png'));
    dialog.querySelector('[data-hero-name]').textContent = hero.label || 'Dein Held';
    dialog.querySelector('[data-ability-count]').textContent = `${ready.length} ${ready.length === 1 ? 'Heldenfähigkeit' : 'Heldenfähigkeiten'} verfügbar`;
    view.tooltip.hide();view.quick.replaceChildren();
    for (const ability of ready) {
        const button = el('button', 'hero-abilities__action');button.type = 'button';button.dataset.abilityId = ability.id;button.disabled = busy;
        button.setAttribute('aria-label', `${ability.title}: ${options.pendingId ? 'Einsatz erneut prüfen' : 'sofort einsetzen'}`);
        button.append(abilityImage(ability), el('span', '', ability.title));
        button.addEventListener('click', () => useAbility(view, ability.id));
        view.tooltip.bind(button, ability);view.quick.append(button);
    }
    const list = dialog.querySelector('.hero-abilities__overview');list.replaceChildren();
    for (const ability of items) {
        const used = Boolean(options.used?.[ability.id]);
        const card = el('article', 'hero-abilities__overview-card' + (used ? ' hero-abilities__spent' : ''));
        const body = el('div', 'hero-abilities__overview-body');
        body.append(el('h3', 'hero-abilities__title', ability.title), el('p', '', ability.description));
        const activate = el('button', 'btn', options.pendingId === ability.id ? 'Einsatz erneut prüfen' : 'Einsetzen');activate.type = 'button';activate.dataset.abilityId = ability.id;activate.disabled = used || busy;
        activate.setAttribute('aria-label', `${ability.title} ${used ? 'bereits eingesetzt' : 'einsetzen'}`);activate.addEventListener('click', () => useAbility(view, ability.id));
        body.append(activate);card.append(abilityImage(ability), body);list.append(card);
    }
    dialog.querySelector('.modal__close-button').disabled = busy;
    dialog.querySelector('[data-status]').textContent = options.message || '';
    view.status.textContent = options.message || '';view.status.hidden = !options.message || dialog.open;
    if (!ready.length && dialog.open && !busy) closeDialog(dialog);
}
