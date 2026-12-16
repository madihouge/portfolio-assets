/* Contact form
   Sends the form in the background through FormSubmit's AJAX endpoint so
   visitors stay on the page (see the note in contact.html). Without
   JavaScript the form still posts to FormSubmit normally. */
(function () {
  var form = document.querySelector('.contact__form');
  if (!form) return;
  var button = form.querySelector('.contact__send');
  var status = form.querySelector('.contact__status');
  var label = button.textContent;

  // Field focus colour for keyboard users only (see css/contact.css)
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Tab') form.setAttribute('data-focus', 'keyboard');
  });
  document.addEventListener('pointerdown', function () {
    form.removeAttribute('data-focus');
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var endpoint = form.getAttribute('action');
    if (!endpoint) {
      console.warn('Contact form: no endpoint set. Add your form service URL to action="" in contact.html.');
      status.textContent = 'This form is not connected yet.';
      return;
    }
    // formsubmit.co/<address or ID>  ->  formsubmit.co/ajax/<address or ID>
    endpoint = endpoint.replace(/^https:\/\/formsubmit\.co\/(?!ajax\/)/, 'https://formsubmit.co/ajax/');
    button.disabled = true;
    button.textContent = 'sending…';
    fetch(endpoint, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    }).then(function (result) {
      if (result && String(result.success) === 'false') throw new Error(result.message);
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
