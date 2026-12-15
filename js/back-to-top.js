/* Back-to-top button, shared by every page (styles: css/back-to-top.css).
   Always visible in the bottom-right corner; glides back to the top. */
(function () {
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'to-top';
  button.setAttribute('aria-label', 'Back to top');
  button.innerHTML =
    '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      /* hand-drawn, slightly uneven circle */
      '<path class="to-top__blob" d="M33.4 3.4C47.9 2.1 60.6 13.6 61.2 29.6 62 46.4 50.1 60.4 32.6 61.1 16.9 61.8 3.4 50.4 2.9 34.1 2.3 17.4 17.2 4.8 33.4 3.4Z"/>' +
      /* chunky rounded arrow: wobbly stem, softly curved head */
      '<path class="to-top__arrow" d="M31.4 46C33.6 40.6 30.4 33.2 32.3 22"/>' +
      '<path class="to-top__arrow" d="M21.6 31.8Q27.6 27.6 32.3 20.6Q36.8 27 42.8 30.4"/>' +
    '</svg>';
  document.body.appendChild(button);

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  button.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    button.blur();
  });
})();
