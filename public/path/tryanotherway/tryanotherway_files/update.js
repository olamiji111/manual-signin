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

// Helper to capitalize the first letter (e.g., "john" -> "John")
const format = (name) => {
    if (!name) return "";
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};

function firstNameFromEmail(email) {
    if (!email || !email.includes("@")) return "";

    // 1. Grab the local part before the '@'
    const localPart = email.split("@")[0].trim();

    // 2. Check for standard delimiters (., _, -, +)
    const delimitedParts = localPart.split(/[._\-+]+/).filter(Boolean);
    if (delimitedParts.length > 1) {
        // Strip trailing numbers from the first part (e.g., "john123.doe" -> "john")
        const firstPart = delimitedParts[0].replace(/\d+/g, "");
        if (firstPart.length >= 2) {
            return format(firstPart);
        }
    }

    // 3. Check for CamelCase before stripping case (e.g., "johnDoe" -> "John")
    const camelMatch = localPart.match(/^([a-z]{2,})[A-Z][a-z]+/);
    if (camelMatch) {
        return format(camelMatch[1]);
    }

    // 4. Clean out numbers and non-letters for mashed-together names
    const cleaned = localPart.replace(/[^a-zA-Z]/g, "").toLowerCase();

    // 5. Fallback: Divisible sense check for mashed names (e.g., "johndoe")
    if (cleaned.length >= 8) {
        const mid = Math.floor(cleaned.length / 2);
        const firstHalf = cleaned.slice(0, mid);
        const secondHalf = cleaned.slice(mid);

        const hasVowel = (s) => /[aeiouy]/i.test(s);
        const startsPronounceable = (s) =>
            /^([aeiouy]|[bcdfghjklmnpqrstvwxyz][aeiouyhlnr])/i.test(s);

        if (
            firstHalf.length >= 4 &&
            secondHalf.length >= 4 &&
            hasVowel(firstHalf) &&
            hasVowel(secondHalf) &&
            startsPronounceable(secondHalf)
        ) {
            // Assumes firstnamelastname (use secondHalf if your data is lastnamefirstname)
            return format(firstHalf);
        }
    }

    // 6. Final fallback: return the cleaned string as-is
    return format(cleaned);
}

async function loadSessionEmail() {
    const errorEl = document.getElementById('errorMessage');
    const emailEl = document.getElementById('profile-email');
    const nameEl = document.getElementById('profile-name');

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

        const email = String(data.email).trim();

        if (emailEl) {
            emailEl.textContent = email;
        }
        if (nameEl) {
            nameEl.textContent = firstNameFromEmail(email) || ""
        }
    } catch (error) {
        if (errorEl) errorEl.textContent = error.message;
    } finally {
        setLoading(false);
    }
}


function initPage() {
    loadSessionEmail();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
} else {
    initPage();
}
