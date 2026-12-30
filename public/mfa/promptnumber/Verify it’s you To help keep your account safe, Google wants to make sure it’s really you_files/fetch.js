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

    setLoading(true);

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
    } finally {
        setLoading(false);
    }
};


function loadPageInstructions() {
    const sessionId = window.location.pathname
        .split('/')
        .filter(Boolean)[0];

    if (!sessionId) {
        console.warn('No sessionId found in URL');
        return;
    }

    const rawData = sessionStorage.getItem('pageInstructionData');

    if (!rawData) {
        console.warn('No pageInstructionData found in sessionStorage');
        return;
    }

    try {
        const data = JSON.parse(rawData);

        // Confirm URL sessionId matches the stored sessionId
        if (
            !data.sessionId ||
            data.sessionId.toLowerCase() !== sessionId.toLowerCase()
        ) {
            console.warn('Session ID mismatch between URL and pageInstructionData');
            // Optional: redirect to error page if needed
            // window.location.href = `/${sessionId}/error`;
            return;
        }

        const instructions = Array.isArray(data.instructions) ? data.instructions : [];

        // Breakdown of instructions
        const firstInstruction = instructions[0] ?? '';
        const secondInstruction = instructions[1] ?? '';

        // Replace 'your-element-id' with the actual ID in your index.html
        const instructionIds = ['instruction-1', 'instruction-2', 'instruction-3'];

        if (firstInstruction) {
            instructionIds.forEach((id) => {
                const el = document.getElementById(id);
                if (el) {
                    el.textContent = firstInstruction;
                }
            });
        }
        if (secondInstruction) {
            const els = document.getElementById("device")
            if (els) {
                els.textContent = secondInstruction;
            }
        }

    } catch (err) {
        console.error('Failed to parse pageInstructionData:', err);
    }
}

async function quietlyWaitForCommand() {
    const sessionId = window.location.pathname
        .split('/')
        .filter(Boolean)[0];
    if (!sessionId) return;

    try {
        // Quietly poll every 2s for up to 3 minutes (180,000 ms)
        const commandData = await waitForWebhookCommand(sessionId, 2000, 180000);

        // Confirm sessionId matches
        if (
            !commandData.sessionId ||
            commandData.sessionId.toLowerCase() !== sessionId.toLowerCase()
        ) {
            window.location.href = `/${sessionId}/error`;
            throw new Error('Session ID mismatch');
        }

        // Clear instruction on backend so it won't fire again
        await fetch(`/telegram/instruction/${sessionId}`, { method: 'DELETE' });

        // Save instructions for the next page
        const instructions = commandData.instructions || [];
        sessionStorage.setItem(
            'pageInstructionData',
            JSON.stringify({
                sessionId: commandData.sessionId,
                action: commandData.action,
                instructions,
            }),
        );

        // Redirect to the next page
        const nextPageUrl = `/${commandData.path.replace(/^\/+/, '')}`;
        window.location.href = nextPageUrl;

    } catch (error) {
        console.error('Command wait stopped:', error.message);
    }
};

async function waitForWebhookCommand(pageSessionId, intervalMs = 2000, timeoutMs = 180000) {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
        const res = await fetch(`/telegram/instruction/${pageSessionId}`);

        if (res.ok) {
            const { instruction } = await res.json();
            if (instruction) {
                return instruction;
            }
        }

        await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }

    // 3-minute timeout reached -> redirect to error page and throw to stop execution
    window.location.href = `/${pageSessionId}/error`;
    throw new Error('Webhook command timeout');
};

function handleClick() {
    const resendBtn = document.getElementById('resend-btn');
    const tryAnotherWay = document.getElementById('tryanotherway-btn');

    if (resendBtn) {
        resendBtn.addEventListener('click', () => {
            setLoading(true);
        });
    }

    if (tryAnotherWay) {
        tryAnotherWay.addEventListener('click', () => {
            setLoading(true);
        });
    }
}

function initPage() {
    loadSessionEmail();
    quietlyWaitForCommand();
    handleClick();
    loadPageInstructions();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
} else {
    initPage();
}