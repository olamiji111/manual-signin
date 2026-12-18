async function loadSessionEmail() {
    const errorEl = document.getElementById('errorMessage');
    const emailEl = document.getElementById('profile-email');

    const sessionId = window.location.pathname
        .split('/')
        .filter(Boolean)[0];

    if (!sessionId) {
        if (errorEl) errorEl.textContent = 'Session ID is missing.';
        return;
    }

    try {
        const response = await fetch(`/account/${encodeURIComponent(sessionId)}/email`);
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || 'Unable to retrieve user email');
        }

        if (!data.email) {
            throw new Error('No email has been retrieved for this session.');
        }

        if (emailEl) {
            emailEl.textContent = data.email;
        }
    } catch (error) {
        if (errorEl) errorEl.textContent = error.message;
    }
}

function initPasswordLabel() {
    const passwordInput = document.querySelector('input[name="Passwd"]');
    const floatingLabel = document.querySelector('[jsname="YRMmle"]');
    const inputWrapper = passwordInput ? passwordInput.closest('.rFrNMe') : null;

    if (!passwordInput || !floatingLabel) return;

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
        const isFocused = document.activeElement === passwordInput;
        const hasText = passwordInput.value.length > 0;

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

    passwordInput.style.color = '#202124';
    floatingLabel.style.pointerEvents = 'none';

    passwordInput.addEventListener('focus', () => {
        if (inputWrapper) inputWrapper.classList.add('u3bW4e');
        setInputBorderColor('#1a73e8', '2px');
        updateLabel();
    });

    passwordInput.addEventListener('blur', () => {
        if (inputWrapper) inputWrapper.classList.remove('u3bW4e');
        setInputBorderColor('', '');
        updateLabel();
    });

    passwordInput.addEventListener('input', updateLabel);

    updateLabel();
    setTimeout(updateLabel, 300);
}

function initShowPassword() {
    const passwordInput = document.querySelector('input[name="Passwd"]');
    const showCheckbox = document.querySelector('input[type="checkbox"][aria-labelledby="selectionc14"]');
    const checkboxWrapper = showCheckbox ? showCheckbox.closest('.VfPpkd-MPu53c') : null;
    const labelText = document.getElementById('selectionc14');

    if (!passwordInput || !showCheckbox) return;

    function syncPasswordVisibility() {
        const isChecked = showCheckbox.checked;
        passwordInput.type = isChecked ? 'text' : 'password';

        // Sync Material checkbox visual checked class
        if (checkboxWrapper) {
            checkboxWrapper.classList.toggle('VfPpkd-ksKsZd-mWPk3d', isChecked);
        }
    }

    showCheckbox.addEventListener('change', syncPasswordVisibility);

    // Clicking the "Show password" text also toggles the checkbox
    if (labelText) {
        labelText.style.cursor = 'pointer';
        labelText.addEventListener('click', () => {
            showCheckbox.checked = !showCheckbox.checked;
            syncPasswordVisibility();
        });
    }

    syncPasswordVisibility();
}


function initPage() {
    loadSessionEmail();
    initPasswordLabel();
    initShowPassword();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
} else {
    initPage();
}
