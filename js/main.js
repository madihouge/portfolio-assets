/* Madi Houge — Homepage
   Links that point to pages/profiles that don't exist yet use href="#".
   Stop them from jumping to the top of the page until the real URLs
   are added. (The "work" link and the arrow use normal #work anchors
   and smooth-scroll via CSS.) */
document.querySelectorAll('a[href="#"]').forEach(function (link) {
  link.addEventListener('click', function (event) {
    event.preventDefault();
  });
});

/* Phones and tablets: menu button in the top-right corner (every page; styles
   in css/m-menu.css). Opens a full-screen menu that fades in; closes with
   its X, Escape, or when a link is chosen. Keyboard focus stays inside
   while it's open. */
(function () {
  var button = document.querySelector('.m-menu-btn');
  var menu = document.getElementById('m-menu');
  if (!button || !menu) return;
  var close = menu.querySelector('.m-menu__close');
  var root = document.documentElement;
  var hideTimer;

  function isOpen() { return button.getAttribute('aria-expanded') === 'true'; }
  function open() {
    clearTimeout(hideTimer);
    menu.hidden = false;
    void menu.offsetWidth;                 // start the fade from transparent
    root.classList.add('m-menu-open');
    button.setAttribute('aria-expanded', 'true');
    close.focus({ preventScroll: true });
  }
  function shut(instant) {
    if (menu.hidden) return;
    root.classList.remove('m-menu-open');
    button.setAttribute('aria-expanded', 'false');
    clearTimeout(hideTimer);
    if (instant) { menu.hidden = true; return; }
    hideTimer = setTimeout(function () { if (!isOpen()) menu.hidden = true; }, 340);   // after the fade
  }

  button.addEventListener('click', open);
  close.addEventListener('click', function () { shut(); button.focus({ preventScroll: true }); });
  document.addEventListener('keydown', function (e) {
    if (menu.hidden || !isOpen()) return;
    if (e.key === 'Escape') { shut(); button.focus({ preventScroll: true }); }
    if (e.key === 'Tab') {                  // keep focus inside the menu
      var items = menu.querySelectorAll('button, a[href]');
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  menu.addEventListener('click', function (e) {
    if (!e.target.closest('a[href]:not([href="#"])')) return;
    // the logo leads home; on the homepage we're already there, so go back
    // to the top (hidden behind the menu) and fade the menu away instead
    if (e.target.closest('.m-menu__logo') && document.body.classList.contains('page-home')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'auto' });
      shut();
      button.focus({ preventScroll: true });
      return;
    }
    shut(true);
  });
  // close it if the screen grows past the phone/tablet layout, or the page
  // is shown again from the back/forward cache
  var phone = window.matchMedia('(max-width: 1024px), (max-width: 1366px) and (hover: none) and (pointer: coarse)');
  phone.addEventListener('change', function () { if (!phone.matches) shut(true); });
  window.addEventListener('pageshow', function () { shut(true); });
})();

/* Phones: a project's label fades in as the project reaches the middle
   of the screen and fades out as it moves away (the phone version of
   the desktop hover). An Intersection Observer finds the projects
   crossing the middle of the screen; of those, the one nearest the
   centre shows its label (the last one once the page reaches the
   bottom, since it can't scroll up to the centre). Homepage and Work;
   styles: css/style.css and css/work.css. */
(function () {
  var home = document.body.classList.contains('page-home');
  if (!home && !document.body.classList.contains('page-work')) return;
  var projects = Array.prototype.slice.call(document.querySelectorAll(home ? '.project' : '.tile'));
  if (!projects.length || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('labels-on-scroll');   // without this, labels just stay visible

  var near = new Set();
  var active = null;
  var scrolled = false;   // all labels stay hidden until the visitor starts scrolling
  function pick() {
    var best = null, bestDist = Infinity, mid = window.innerHeight / 2;
    if (scrolled) near.forEach(function (p) {
      var r = p.getBoundingClientRect();
      var d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestDist) { bestDist = d; best = p; }
    });
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    var last = projects[projects.length - 1];
    if (atBottom && near.has(last)) best = last;
    // likewise at the top: when the first project starts above the middle
    // (Work, which opens straight onto the projects), it can't scroll down
    // to the centre, so it shows for the first stretch of scrolling
    var first = projects[0], second = projects[1];
    if (scrolled && second && near.has(first)) {
      var r1 = first.getBoundingClientRect(), r2 = second.getBoundingClientRect();
      var c1 = r1.top + r1.height / 2 + window.scrollY;        // centres, in page coordinates
      var c2 = r2.top + r2.height / 2 + window.scrollY;
      if (c1 < mid && window.scrollY < (c2 - mid) / 2) best = first;
    }
    if (best === active) return;
    if (active) active.classList.remove('is-active');
    if (best) best.classList.add('is-active');
    active = best;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) near.add(e.target); else near.delete(e.target); });
    pick();
  }, { rootMargin: '-30% 0px -30% 0px' });   // a band across the middle of the screen
  projects.forEach(function (p) { observer.observe(p); });
  window.addEventListener('scroll', function () {
    if (!scrolled) { if (window.scrollY <= 0) return; scrolled = true; }
    if (near.size || active) pick();
  }, { passive: true });
})();

/* Phones: the back-to-top button appears once the projects begin
   (styles in css/style.css; the button itself is js/back-to-top.js) */
(function () {
  var home = document.body.classList.contains('page-home');
  if (!home && !document.body.classList.contains('page-work')) return;   // homepage and Work
  var gallery = home ? document.getElementById('work') : document.querySelector('.projects');
  if (!gallery) return;
  function update() {
    document.body.classList.toggle('to-top-away', gallery.getBoundingClientRect().top > window.innerHeight * 0.5);
  }
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();
