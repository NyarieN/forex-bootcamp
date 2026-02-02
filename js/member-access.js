/**
 * Member Access — verify email, show live links if registered
 */

(function () {
    const gateForm = document.getElementById('memberGateForm');
    const gateFormWrap = document.getElementById('gateForm');
    const accessGranted = document.getElementById('accessGranted');
    const accessDenied = document.getElementById('accessDenied');
    const accessError = document.getElementById('accessError');
    const accessErrorText = document.getElementById('accessErrorText');
    const retryBtn = document.getElementById('retryBtn');
    const gateSubmitBtn = document.getElementById('gateSubmitBtn');
    const liveZoomLink = document.getElementById('liveZoomLink');
    const lessonsLink = document.getElementById('lessonsLink');

    // Same origin when served from Render (or local server)
    const API_BASE = window.API_BASE || '';

    function showPanel(panel) {
        [gateFormWrap, accessGranted, accessDenied, accessError].forEach(el => {
            if (el) el.hidden = el !== panel;
        });
    }

    if (gateForm) {
        gateForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('memberEmail');
            const email = (emailInput && emailInput.value && emailInput.value.trim()) || '';
            if (!email) return;

            if (gateSubmitBtn) {
                gateSubmitBtn.disabled = true;
                gateSubmitBtn.innerHTML = '<span>Checking...</span>';
            }
            showPanel(gateFormWrap);

            try {
                const res = await fetch(API_BASE + '/api/check-member?email=' + encodeURIComponent(email));
                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(data.error || 'Request failed.');
                }

                if (data.allowed) {
                    if (liveZoomLink) liveZoomLink.href = data.liveZoomLink || '#';
                    if (lessonsLink) lessonsLink.href = data.lessonsLink || '#';
                    showPanel(accessGranted);
                } else {
                    showPanel(accessDenied);
                }
            } catch (err) {
                if (accessErrorText) accessErrorText.textContent = err.message || 'Could not verify. Is the server running?';
                showPanel(accessError);
            } finally {
                if (gateSubmitBtn) {
                    gateSubmitBtn.disabled = false;
                    gateSubmitBtn.innerHTML = '<span>Verify & Get Access</span><span class="btn-shine"></span>';
                }
            }
        });
    }

    if (retryBtn) {
        retryBtn.addEventListener('click', () => showPanel(gateFormWrap));
    }
})();
