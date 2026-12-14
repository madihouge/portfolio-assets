/* Contact form
   Sends the form in the background so visitors stay on the page.
   It needs a form service endpoint in the form's action attribute
   (for example a Formspree URL); see the note in contact.html. */
(function () {
  var form = document.querySelector('.contact__form');
  if (!form) return;
  var button = form.querySelector('.contact__send');
  var status = form.querySelector('.contact__status');
  var label = button.textContent;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var endpoint = form.getAttribute('action');
    if (!endpoint) {
      console.warn('Contact form: no endpoint set. Add your form service URL to action="" in contact.html.');
      status.textContent = 'This form is not connected yet.';
      return;
    }
    button.disabled = true;
    button.textContent = 'sending…';
    fetch(endpoint, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error(response.status);
      form.reset();
      button.textContent = 'sent!';
      status.textContent = 'Thanks! Your message was sent.';
    }).catch(function () {
      button.textContent = label;
      status.textContent = 'Sorry, your message could not be sent. Please try again.';
    }).finally(function () {
      button.disabled = false;
      setTimeout(function () { button.textContent = label; }, 4000);
    });
  });
})();
