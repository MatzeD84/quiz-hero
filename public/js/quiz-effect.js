// One viewport effect shared by points and abilities, so pulses never stack.
let overlay, timer;

export function clearQuizEffect() {
    clearTimeout(timer);
    if (overlay) overlay.hidden = true;
}

export function showQuizEffect(content) {
    if (!overlay?.isConnected) {
        overlay = document.createElement('div');overlay.className = 'quiz-effect';overlay.hidden = true;overlay.setAttribute('aria-hidden', 'true');document.body.append(overlay);
        overlay.addEventListener('animationend', event => { if (event.target === overlay) clearQuizEffect(); });
    }
    clearQuizEffect();content.classList.add('quiz-effect__visual');overlay.replaceChildren(content);
    void overlay.offsetWidth;
    overlay.hidden = false;
    const style = getComputedStyle(overlay);
    const duration = Number.parseFloat(style.animationDuration) * 1000;
    const fallback = Number.parseFloat(style.transitionDuration) * 1000;
    timer = setTimeout(clearQuizEffect, duration || fallback);
}

export function showPointsEffect(points) {
    if (!Number.isFinite(points) || points < 0) return;
    const text = document.createElement('span');text.className = 'quiz-effect__points';text.classList.toggle('quiz-effect__points--zero', points === 0);text.textContent = `+${points}`;
    showQuizEffect(text);
}
