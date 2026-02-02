/**
 * Register page — form, POP upload, banking copy, submit to API
 * Validates email format and all fields before submit; data written to Excel on server.
 */

(function () {
    const form = document.getElementById('registerForm');
    const popInput = document.getElementById('pop');
    const fileNameEl = document.getElementById('fileName');
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const cellInput = document.getElementById('cell');
    const referenceInput = document.getElementById('reference');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const submitBtn = document.getElementById('submitBtn');

    if (!form) return;

    // Same origin when served from Render (or local server)
    const API_BASE = window.API_BASE || '';

    // Email format validation (must look like user@domain.tld)
    function isValidEmail(email) {
        if (!email || typeof email !== 'string') return false;
        const trimmed = email.trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 254;
    }

    // Validate full form before submit
    function validateForm() {
        const name = (fullNameInput && fullNameInput.value) ? fullNameInput.value.trim() : '';
        const email = (emailInput && emailInput.value) ? emailInput.value.trim() : '';
        const cell = (cellInput && cellInput.value) ? cellInput.value.trim() : '';
        const ref = (referenceInput && referenceInput.value) ? referenceInput.value.trim() : '';
        const hasPop = popInput && popInput.files && popInput.files.length > 0;

        if (!name) return 'Please enter your full name.';
        if (!email) return 'Please enter your email address.';
        if (!isValidEmail(email)) return 'Please enter a valid email address.';
        if (!cell) return 'Please enter your cell number.';
        if (!ref) return 'Payment reference (name + cell) is required.';
        if (!hasPop) return 'Please upload your proof of payment (POP).';

        return null;
    }

    // Auto-fill reference from name + cell
    function updateReference() {
        const name = (fullNameInput && fullNameInput.value) || '';
        const cell = (cellInput && cellInput.value) || '';
        if (referenceInput) referenceInput.value = [name, cell].filter(Boolean).join(' ');
    }
    if (fullNameInput) fullNameInput.addEventListener('input', updateReference);
    if (cellInput) cellInput.addEventListener('input', updateReference);

    // File name display
    if (popInput && fileNameEl) {
        popInput.addEventListener('change', () => {
            const file = popInput.files && popInput.files[0];
            fileNameEl.textContent = file ? file.name : 'No file chosen';
        });
    }

    // Copy buttons (banking)
    document.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-copy');
            const el = document.getElementById(id);
            if (el && el.textContent && !el.textContent.startsWith('[')) {
                navigator.clipboard.writeText(el.textContent.trim()).then(() => {
                    btn.textContent = 'Copied!';
                    setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
                });
            }
        });
    });

    // Submit — validate everything first, then send to API (writes to Excel)
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const validationError = validateForm();
        if (validationError) {
            showError(validationError);
            return;
        }

        const formData = new FormData();
        formData.append('fullName', (document.getElementById('fullName') && document.getElementById('fullName').value) || '');
        formData.append('email', (document.getElementById('email') && document.getElementById('email').value) || '');
        formData.append('cell', (document.getElementById('cell') && document.getElementById('cell').value) || '');
        formData.append('reference', (document.getElementById('reference') && document.getElementById('reference').value) || '');
        formData.append('pop', popInput.files[0]);

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
        }
        hideError();
        successMessage && (successMessage.hidden = true);

        try {
            const res = await fetch(API_BASE + '/api/register', {
                method: 'POST',
                body: formData
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.error || 'Registration failed.');
            }
            form.style.display = 'none';
            if (successMessage) {
                successMessage.hidden = false;
                successMessage.classList.add('revealed');
            }
        } catch (err) {
            let msg = err.message;
            if (err.message === 'Failed to fetch' || err.message === 'Load failed' || err.message.indexOf('NetworkError') !== -1 || err.message === 'Registration failed.') {
                msg = 'Cannot reach the server. 1) Start the server: open a terminal in the forex-bootcamp folder, run "cd server" then "npm start". 2) Open this page at http://localhost:3001 (not by double-clicking the HTML file).';
            }
            showError(msg);
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Complete Registration</span><span class="btn-shine"></span>';
            }
        }
    });

    function showError(msg) {
        if (errorText) errorText.textContent = msg;
        if (errorMessage) errorMessage.hidden = false;
    }

    function hideError() {
        if (errorMessage) errorMessage.hidden = true;
    }
})();
