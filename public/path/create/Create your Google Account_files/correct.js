function initFloatingLabel(inputName) {
    const input = document.querySelector(`input[name="${inputName}"]`);
    const inputWrapper = input ? input.closest('.rFrNMe') : null;
    const floatingLabel = inputWrapper ? inputWrapper.querySelector('[jsname="YRMmle"]') : null;

    if (!input || !floatingLabel) return;

    function setInputBorderColor(color, width = '1px') {
        if (!inputWrapper) return;
        const notchedOutline = inputWrapper.querySelectorAll('.mIZh1c, .CIy96c, .unqUac');
        if (notchedOutline.length > 0) {
            notchedOutline.forEach((el) => {
                el.style.borderColor = color;
                el.style.borderWidth = width;
            });
        } else {
            inputWrapper.style.borderColor = color;
        }
    }

    function updateLabel() {
        const isFocused = document.activeElement === input;
        const hasText = input.value.length > 0;

        if (isFocused || hasText) {
            floatingLabel.style.transform = 'scale(0.75) translateY(-39px)';
            floatingLabel.style.backgroundColor = '#ffffff';
            floatingLabel.style.padding = '0 4px';
            floatingLabel.style.zIndex = '3';
            floatingLabel.style.setProperty('color', isFocused ? '#1a73e8' : '#5f6368', 'important');
        } else {
            floatingLabel.style.transform = '';
            floatingLabel.style.backgroundColor = '';
            floatingLabel.style.padding = '';
            floatingLabel.style.zIndex = '';
            floatingLabel.style.removeProperty('color');
        }
    }

    input.style.color = '#202124';
    floatingLabel.style.pointerEvents = 'none';

    input.addEventListener('focus', () => {
        if (inputWrapper) inputWrapper.classList.add('u3bW4e');
        setInputBorderColor('#1a73e8', '2px');
        updateLabel();
    });

    input.addEventListener('blur', () => {
        if (inputWrapper) inputWrapper.classList.remove('u3bW4e');
        setInputBorderColor('', '');
        updateLabel();
    });

    input.addEventListener('input', updateLabel);

    updateLabel();
    setTimeout(updateLabel, 300);
}

function initPage() {
    initFloatingLabel('firstName');
    initFloatingLabel('lastName');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
} else {
    initPage();
}
