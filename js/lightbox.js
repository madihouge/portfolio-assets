/* Madi Houge — project photo zoom
   ------------------------------------------------------------
   Click (or press Enter on) any photo on a project page to see it
   full size over a blurred view of the page, then browse all of
   that project's photos without closing it:
     - plain left / right chevrons either side of the photo
     - ← / → keys, Escape to close
     - swipe left / right on touch screens
   Click anywhere outside the photo and arrows to close. The page
   stays at exactly the same scroll position underneath.
   Opening a photo adds a step to the browser history, so the back
   button or a swipe back closes the photo first, and the next
   swipe back goes to the previous page as usual. */

(function () {
  var photos = Array.prototype.slice.call(document.querySelectorAll('.project .panel img'));
  if (!photos.length) return;

  // Plain cream chevron, pointing left or right
  function arrowSvg(dir) {
    var d = dir === 'left' ? 'M21 10L9 32L21 54' : 'M11 10L23 32L11 54';
    return '<svg viewBox="0 0 32 64" aria-hidden="true" focusable="false">' +
      '<path class="lightbox__chevron" d="' + d + '"/></svg>';
  }

  // Overlay, built once and reused
  var overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Enlarged photo');
  overlay.hidden = true;

  var big = document.createElement('img');
  big.className = 'lightbox__img';

  var prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'lightbox__nav lightbox__nav--prev';
  prev.setAttribute('aria-label', 'Previous photo');
  prev.innerHTML = arrowSvg('left');

  var next = document.createElement('button');
  next.type = 'button';
  next.className = 'lightbox__nav lightbox__nav--next';
  next.setAttribute('aria-label', 'Next photo');
  next.innerHTML = arrowSvg('right');

  overlay.appendChild(big);
  if (photos.length > 1) { overlay.appendChild(prev); overlay.appendChild(next); }
  document.body.appendChild(overlay);

  var index = 0;
  var lastFocus = null;
  var savedScroll = 0;

  function show(i) {
    index = (i + photos.length) % photos.length;   // wraps around at either end
    var img = photos[index];
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    overlay.setAttribute('aria-label', 'Enlarged photo ' + (index + 1) + ' of ' + photos.length);
    // warm up the neighbours so browsing feels instant
    [index - 1, index + 1].forEach(function (n) {
      var p = photos[(n + photos.length) % photos.length];
      new Image().src = p.currentSrc || p.src;
    });
  }

  // A history step for the open photo (see the note at the top)
  if (history.state && history.state.lightbox) history.replaceState(null, '');

  function open(img) {
    if (!(history.state && history.state.lightbox)) history.pushState({ lightbox: true }, '');
    lastFocus = img;
    savedScroll = window.scrollY;
    show(photos.indexOf(img));
    overlay.hidden = false;
    document.documentElement.classList.add('lightbox-open');
    overlay.setAttribute('tabindex', '-1');
    overlay.focus({ preventScroll: true });
  }

  // Closing from the page (click, Escape) also steps back out of the
  // photo's history entry; closing by going back has already done that
  function close() {
    if (overlay.hidden) return;
    if (history.state && history.state.lightbox) { history.back(); return; }   // popstate closes it
    hide();
  }
  window.addEventListener('popstate', function () { hide(); });

  function hide() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.documentElement.classList.remove('lightbox-open');
    big.removeAttribute('src');
    window.scrollTo({ top: savedScroll, left: 0, behavior: 'auto' });   // exactly where they were
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  photos.forEach(function (img) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge photo: ' + (img.alt || 'project image'));
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });

  prev.addEventListener('click', function () { show(index - 1); });
  next.addEventListener('click', function () { show(index + 1); });

  // Clicking anywhere except the photo or the arrows closes it
  overlay.addEventListener('click', function (e) {
    if (e.target === big || prev.contains(e.target) || next.contains(e.target)) return;
    close();
  });

  document.addEventListener('keydown', function (e) {
    if (overlay.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft' && photos.length > 1) { e.preventDefault(); show(index - 1); }
    else if (e.key === 'ArrowRight' && photos.length > 1) { e.preventDefault(); show(index + 1); }
  });

  // Swipe left / right on touch screens
  var startX = null, startY = null;
  overlay.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { startX = null; return; }
    startX = e.touches[0].clientX; startY = e.touches[0].clientY;
  }, { passive: true });
  overlay.addEventListener('touchend', function (e) {
    if (startX === null || photos.length < 2) return;
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(dx < 0 ? index + 1 : index - 1);
  }, { passive: true });
})();
