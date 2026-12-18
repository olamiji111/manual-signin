document.addEventListener('DOMContentLoaded', () => {
    const emailInput = document.getElementById('email');
    const floatingLabel = document.querySelector('[jsname="YRMmle"]');

    if (!emailInput || !floatingLabel) return;

    emailInput.style.color = '#202124';
    floatingLabel.style.pointerEvents = 'none';

    function updateLabel() {
        const isFocused = document.activeElement === emailInput;
        const hasText = emailInput.value.trim().length > 0;

        if (isFocused || hasText) {
            floatingLabel.style.transform = 'scale(0.75) translateY(-39px)';
            floatingLabel.style.backgroundColor = '#ffffff';
            floatingLabel.style.padding = '0 4px';
            floatingLabel.style.color = isFocused ? '#1a73e8' : '#5f6368';
        } else {
            floatingLabel.style.transform = '';
            floatingLabel.style.backgroundColor = '';
            floatingLabel.style.padding = '';
            floatingLabel.style.color = '';
        }
    }

    emailInput.addEventListener('focus', updateLabel);
    emailInput.addEventListener('blur', updateLabel);
    emailInput.addEventListener('input', updateLabel);

    updateLabel();
    setTimeout(updateLabel, 300);
});
