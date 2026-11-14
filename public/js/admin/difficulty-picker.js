export function createDifficultyPicker(root, valueField) {
    const radios = Array.from(root.querySelectorAll('input[type="radio"]'));
    function sync() {
        root.dataset.level = valueField.value;
        for (const radio of radios) radio.checked = radio.value === valueField.value;
    }
    for (const radio of radios) radio.addEventListener('change', () => {
        if (!radio.checked || radio.disabled || radio.closest('[inert]')) return;
        valueField.value = radio.value;
        sync();
        valueField.dispatchEvent(new Event('change', { bubbles: true }));
    });
    valueField.addEventListener('change', sync);
    valueField.form?.addEventListener('reset', () => queueMicrotask(sync));
    sync();
    return { sync };
}
