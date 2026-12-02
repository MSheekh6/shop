const appointmentForm = document.getElementById('appointmentForm');

if (appointmentForm) {
  const appointmentStatus = document.getElementById('appointmentStatus');
  const submitButton = appointmentForm.querySelector('button[type="submit"]');

  appointmentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (window.location.protocol === 'file:') {
      appointmentStatus.textContent = 'Appointment submissions are available on the deployed website, not in the local file preview.';
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    appointmentStatus.textContent = '';

    try {
      const response = await fetch(appointmentForm.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(Object.fromEntries(new FormData(appointmentForm)))
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error('The booking service returned an unexpected response. Please try again or call +44 7447743370.');
      }

      if (!response.ok) {
        throw new Error(result.error || 'We could not send your request. Please try again or call +44 7447743370.');
      }

      appointmentStatus.textContent = result.message;
      appointmentForm.reset();
    } catch (error) {
      appointmentStatus.textContent = error instanceof Error
        ? error.message
        : 'We could not send your request. Please try again or call +44 7447743370.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Confirm Appointment';
    }
  });
}
