export function createCorrectAnswerPicker(root, valueField, displayField) {
    const buttons = Array.from(root.querySelectorAll('[data-correct-answer]'));
    function sync() {
        const selected = Number(valueField.value);
        displayField.value = `Antwort ${selected + 1}`;
        for (const button of buttons) {
            const active = Number(button.dataset.correctAnswer) === selected;
            button.setAttribute('aria-pressed', String(active));
            button.querySelector('[aria-hidden="true"]').textContent = active ? '✓' : '×';
            button.setAttribute('aria-label', active
                ? `Antwort ${selected + 1} ist die richtige Antwort`
                : `Antwort ${Number(button.dataset.correctAnswer) + 1} als richtig markieren`);
        }
    }
    for (const button of buttons) button.addEventListener('click', () => {
        if (button.disabled || button.closest('[inert]')) return;
        const value = button.dataset.correctAnswer;
        if (valueField.value === value) return;
        valueField.value = value;
        sync();
        valueField.dispatchEvent(new Event('change', { bubbles: true }));
    });
    valueField.addEventListener('change', sync);
    valueField.form?.addEventListener('reset', () => queueMicrotask(sync));
    sync();
    return { sync };
}
