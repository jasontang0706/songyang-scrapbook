const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');

if (form) {
  form.addEventListener('submit', async function (event) {
    event.preventDefault(); // Prevent Formspree redirect

    const button = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);

    button.disabled = true;
    button.textContent = 'Sending...';
    status.textContent = 'Sending your message...';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });

      if (response.ok) {
        status.textContent = 'Message sent successfully! Thank you :)';
        form.reset();
      } else {
        status.textContent = 'Something went wrong. Please try again.';
      }
    } catch (error) {
      status.textContent = 'Unable to send your message. Please try again.';
      console.error('Form submission error:', error);
    } finally {
      button.disabled = false;
      button.textContent = 'Send Message';
    }
  });
}
