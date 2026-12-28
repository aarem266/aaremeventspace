/* AAREM — Enquiry form validation + submission */
(function () {
  const API_BASE_URL = window.AAREM_API_URL || 'http://localhost:3000';
  const form = document.getElementById('enquiry-form');
  if (!form) return;
  const successPanel = document.querySelector('.form-success');
  const submitBtn = form.querySelector('.form-submit button');

  const validators = {
    fullName: (v) => v.trim().length >= 2 || 'Please enter your full name.',
    phone: (v) => /^[+]?[\d\s()-]{7,15}$/.test(v.trim()) || 'Please enter a valid phone number.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter a valid email address.',
    eventType: (v) => v.trim().length > 0 || 'Please select an event type.',
    eventDate: (v) => v.trim().length > 0 || 'Please choose a preferred date.',
    eventLocation: (v) => v.trim().length >= 2 || 'Please tell us the event location.',
    guestCount: (v) => (v.trim().length > 0 && Number(v) > 0) || 'Please enter the expected number of guests.',
  };

  function showError(field, message) {
    const wrapper = field.closest('.field');
    if (!wrapper) return;
    wrapper.classList.add('has-error');
    const msgEl = wrapper.querySelector('.error-msg');
    if (msgEl) msgEl.textContent = typeof message === 'string' ? message : 'This field looks off — please check it.';
  }

  function clearError(field) {
    const wrapper = field.closest('.field');
    if (!wrapper) return;
    wrapper.classList.remove('has-error');
  }

  function validateField(field) {
    const rule = validators[field.name];
    if (!rule) return true;
    const result = rule(field.value);
    if (result === true) {
      clearError(field);
      return true;
    }
    showError(field, result);
    return false;
  }

  Object.keys(validators).forEach((name) => {
    const field = form.elements[name];
    if (field) {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.field').classList.contains('has-error')) validateField(field);
      });
    }
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    let isValid = true;
    Object.keys(validators).forEach((name) => {
      const field = form.elements[name];
      if (field && !validateField(field)) isValid = false;
    });
    if (!isValid) {
      const firstError = form.querySelector('.has-error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const services = Array.from(form.querySelectorAll('input[name="services"]:checked')).map((c) => c.value);

    const payload = {
      fullName: form.elements.fullName.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: form.elements.email.value.trim(),
      eventType: form.elements.eventType.value,
      eventDate: form.elements.eventDate.value,
      eventLocation: form.elements.eventLocation.value.trim(),
      guestCount: Number(form.elements.guestCount.value),
      services,
      message: form.elements.message.value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    try {
      const res = await fetch(`${API_BASE_URL}/api/enquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Request failed');
      form.classList.add('is-hidden');
      successPanel.classList.add('is-visible');
      successPanel.focus({ preventScroll: true });
      successPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      form.reset();
    } catch (err) {
      // Backend not reachable (e.g. static preview without the Node server running).
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Enquiry';
      alert(
        'We could not reach the AAREM server right now. Please try again shortly, or reach us directly using the contact details on our Contact page.'
      );
    }
  });
})();
