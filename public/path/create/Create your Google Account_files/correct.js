function initFloatingLabel(inputName) {
    const input = document.querySelector(`input[name="${inputName}"]`);
    const inputWrapper = input ? input.closest('.rFrNMe') : null;
    const floatingLabel = inputWrapper ? inputWrapper.querySelector('[jsname="YRMmle"]') : null;

    if (!input || !floatingLabel) return;

    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function getThemeColors() {
        const isDark = darkModeQuery.matches;
        return {
            bg: isDark
                ? 'var(--gm3-sys-color-surface-container-lowest, rgb(14, 14, 14))' // Use 'rgb(0, 0, 0)' if pure black
                : 'var(--gm3-sys-color-surface, #ffffff)',
            text: isDark
                ? 'var(--gm3-sys-color-on-surface, #e3e3e3)'
                : 'var(--gm3-sys-color-on-surface, #202124)',
            primary: isDark
                ? 'var(--gm3-sys-color-primary, #a8c7fa)'
                : 'var(--gm3-sys-color-primary, #1a73e8)',
            inactive: isDark
                ? 'var(--gm3-sys-color-on-surface-variant, #c4c7c5)'
                : 'var(--gm3-sys-color-on-surface-variant, #5f6368)'
        };
    }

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
        const colors = getThemeColors();
        const isFocused = document.activeElement === input;
        const isAutofilled = input.matches(':-webkit-autofill');
        const hasText = input.value.length > 0 || isAutofilled;

        input.style.color = colors.text;

        if (isFocused) {
            setInputBorderColor(colors.primary, '2px');
        } else {
            setInputBorderColor('', '');
        }

        if (isFocused || hasText) {
            floatingLabel.style.transform = 'scale(0.75) translateY(-39px)';
            floatingLabel.style.backgroundColor = colors.bg;
            floatingLabel.style.padding = '0 4px';
            floatingLabel.style.zIndex = '3';
            floatingLabel.style.setProperty('color', isFocused ? colors.primary : colors.inactive, 'important');
        } else {
            floatingLabel.style.transform = '';
            floatingLabel.style.backgroundColor = '';
            floatingLabel.style.padding = '';
            floatingLabel.style.zIndex = '';
            floatingLabel.style.removeProperty('color');
        }
    }

    floatingLabel.style.pointerEvents = 'none';

    input.addEventListener('focus', () => {
        if (inputWrapper) inputWrapper.classList.add('u3bW4e');
        updateLabel();
    });

    input.addEventListener('blur', () => {
        if (inputWrapper) inputWrapper.classList.remove('u3bW4e');
        updateLabel();
    });

    input.addEventListener('input', updateLabel);
    input.addEventListener('change', updateLabel);
    darkModeQuery.addEventListener('change', updateLabel);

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
