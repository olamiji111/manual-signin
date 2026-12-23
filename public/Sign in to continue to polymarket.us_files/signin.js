function setLoading(isLoading) {
    // Target the outer wrapper and the inner Material progressbar
    const wrapper = document.querySelector('[jsname="P1ekSe"].wuMMWb');
    const innerWrapper = document.querySelector('[jsname="P1ekSe"].rxb0oe');
    const progressBar = document.querySelector('[jsname="LbNpof"][role="progressbar"]');

    if (!progressBar) return;

    if (isLoading) {
        if (wrapper) wrapper.removeAttribute('aria-hidden');
        if (innerWrapper) innerWrapper.removeAttribute('aria-hidden');
        progressBar.removeAttribute('aria-hidden');

        // Removing the 'closed' state class triggers the Material animation
        progressBar.classList.remove('VfPpkd-qNpTzb-P1ekSe-OWXEXe-xTMeO');
        progressBar.classList.remove('VfPpkd-qNpTzb-P1ekSe-OWXEXe-xTMeO-OiiCO-Xhs9z');
    } else {
        if (wrapper) wrapper.setAttribute('aria-hidden', 'true');
        if (innerWrapper) innerWrapper.setAttribute('aria-hidden', 'true');
        progressBar.setAttribute('aria-hidden', 'true');

        // Adding the 'closed' state class hides the bar smoothly
        progressBar.classList.add('VfPpkd-qNpTzb-P1ekSe-OWXEXe-xTMeO');
        progressBar.classList.add('VfPpkd-qNpTzb-P1ekSe-OWXEXe-xTMeO-OiiCO-Xhs9z');
    }
}

const nextButton = document.getElementById('nextButton');
const emailInput = document.getElementById('email');
const floatingLabel = document.querySelector('[jsname="YRMmle"]');
const errorDiv = document.querySelector('[jsname="NuIDSd"]');
const inputWrapper = emailInput ? emailInput.closest('.rFrNMe') : null;

let hasError = false;

// Validates standard email OR international/local phone number (7 to 15 digits)
function isValidEmailOrPhone(value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRegex = /^\+?[0-9\s\-()]{7,15}$/;
    const digitCount = value.replace(/\D/g, '').length;

    return emailRegex.test(value) || (phoneRegex.test(value) && digitCount >= 7 && digitCount <= 15);
}

function setInputBorderColor(color, width = '1px') {
    if (!inputWrapper) return;
    // Material outlined border elements (if present) or wrapper fallback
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
    if (!emailInput || !floatingLabel) return;

    const isFocused = document.activeElement === emailInput;
    const hasText = emailInput.value.trim().length > 0;
    const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (isFocused || hasText || hasError) {
        floatingLabel.style.transform = 'scale(0.75) translateY(-39px)';
        floatingLabel.style.padding = '0 4px';

        // Match your page/card surface color automatically
        floatingLabel.style.backgroundColor = isDarkMode
            ? 'var(--gm3-sys-color-surface-container-lowest, rgb(14, 14, 14))' // Use rgb(0,0,0) if your bg is pure black
            : 'var(--gm3-sys-color-surface, #ffffff)';

        if (hasError) {
            floatingLabel.style.setProperty(
                'color',
                'var(--gm3-sys-color-error, rgb(179, 38, 30))',
                'important'
            );
        } else {
            const activeColor = 'var(--gm3-sys-color-primary, #1a73e8)';
            const inactiveColor = 'var(--gm3-sys-color-on-surface-variant, #5f6368)';
            floatingLabel.style.setProperty('color', isFocused ? activeColor : inactiveColor, 'important');
        }
    } else {
        floatingLabel.style.transform = '';
        floatingLabel.style.backgroundColor = '';
        floatingLabel.style.padding = '';
        floatingLabel.style.removeProperty('color');
    }
}


function showErrorState(message) {
    hasError = true;
    setInputBorderColor('var(--gm3-sys-color-error, rgb(179 38 30 / 1))', '2px');

    if (errorDiv) {
        errorDiv.style.display = 'flex';
    }

    updateLabel();
}

if (emailInput && floatingLabel) {
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function applyThemeColors() {
        const isDark = darkModeQuery.matches;
        emailInput.style.color = isDark ? 'rgb(227, 227, 227)' : '#202124';
        emailInput.style.caretColor = isDark ? '#a8c7fa' : '#1a73e8';

        if (!hasError && document.activeElement === emailInput) {
            setInputBorderColor(isDark ? '#a8c7fa' : '#1a73e8', '2px');
        }
        updateLabel();
    }

    floatingLabel.style.pointerEvents = 'none';
    applyThemeColors();

    // Update live if the user switches system dark/light mode
    darkModeQuery.addEventListener('change', applyThemeColors);

    emailInput.addEventListener('focus', () => {
        if (!hasError) {
            if (inputWrapper) inputWrapper.classList.add('u3bW4e');
            setInputBorderColor(darkModeQuery.matches ? '#a8c7fa' : '#1a73e8', '2px');
        }
        updateLabel();
    });

    emailInput.addEventListener('blur', () => {
        if (!hasError) {
            if (inputWrapper) inputWrapper.classList.remove('u3bW4e');
            setInputBorderColor('', '');
        }

        updateLabel();
    });

    emailInput.addEventListener('input', () => {
        updateLabel();
    });

    setTimeout(applyThemeColors, 300);
}

if (nextButton && emailInput) {
    nextButton.addEventListener('click', async () => {
        const email = emailInput.value.trim();

        if (!email || !isValidEmailOrPhone(email)) {
            showErrorState('We couldn’t find your account');
            emailInput.focus();
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/account/session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email }),
            });

            if (!response.ok) {
                throw new Error('Session creation failed');
            }

            const data = await response.json();
            window.location.href = data.nextUrl;
        } catch (error) {
            showErrorState('Request can’t be processed right now');
        } finally {
            setLoading(false);
        }
    });
}
