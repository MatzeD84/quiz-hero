import { thumbnailUrl } from './thumbnail.js?v=dev';
import { normalizeAvatarUrl } from './config.js?v=dev';
import { abilitySymbols } from './hero-abilities.js?v=dev';
import { showQuizEffect, clearQuizEffect } from './quiz-effect.js?v=dev';

export function createAbilityTooltip() {
    const bubble = document.createElement('div');bubble.className = 'hero-abilities__tooltip';bubble.id = 'quiz-ability-tooltip';bubble.setAttribute('role', 'tooltip');bubble.hidden = true;
    const title = document.createElement('strong'), description = document.createElement('p');bubble.append(title, description);document.body.append(bubble);
    let timer;
    const hide = () => { clearTimeout(timer);bubble.hidden = true; };
    const leave = () => { clearTimeout(timer);timer = setTimeout(hide, Number.parseFloat(getComputedStyle(bubble).transitionDuration) * 1000 || 0); };
    const show = (button, ability) => {
        clearTimeout(timer);title.textContent = ability.title;description.textContent = ability.description;bubble.hidden = false;
        const anchor = button.getBoundingClientRect(), bounds = bubble.getBoundingClientRect();
        const gutter = Number.parseFloat(getComputedStyle(bubble).paddingLeft);
        const left = Math.max(gutter, Math.min(anchor.left + anchor.width / 2 - bounds.width / 2, innerWidth - bounds.width - gutter));
        const below = anchor.top < bounds.height + gutter * 2;
        const top = below ? anchor.bottom + gutter : anchor.top - bounds.height - gutter;
        bubble.classList.toggle('hero-abilities__tooltip--below', below);
        bubble.style.left = `${left}px`;bubble.style.top = `${Math.max(gutter, Math.min(top, innerHeight - bounds.height - gutter))}px`;
        bubble.style.setProperty('--ability-tooltip-arrow', `${Math.max(gutter, Math.min(anchor.left + anchor.width / 2 - left, bounds.width - gutter))}px`);
    };
    bubble.addEventListener('pointerenter', () => clearTimeout(timer));bubble.addEventListener('pointerleave', leave);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
    window.addEventListener('resize', hide);window.addEventListener('scroll', hide, { passive: true, capture: true });
    return { hide, bind(button, ability) {
        button.setAttribute('aria-describedby', bubble.id);
        button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(button, ability); });
        button.addEventListener('pointerleave', leave);
        button.addEventListener('focus', () => show(button, ability));button.addEventListener('blur', hide);
    } };
}

export function createAbilityBurst() {
    return { clear: clearQuizEffect, play(ability) {
        const icon = document.createElement(ability.image ? 'img' : 'span');
        if (ability.image) { icon.src = thumbnailUrl(normalizeAvatarUrl(ability.image));icon.alt = '';icon.width = 160;icon.height = 160; }
        else icon.textContent = abilitySymbols[ability.effect] || '✦';
        showQuizEffect(icon);
    } };
}
