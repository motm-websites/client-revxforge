/* RevXForge — About page interactions (about.html only).
   Links the "What We Actually Build" ecosystem map with the matching words
   in the paragraph, and gently cycles through them while the map is in view.
   Purely decorative: content and links work without it. */
(function () {
  'use strict';
  var map = document.querySelector('.ab-map');
  if (!map) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var links = document.querySelectorAll('.ab-build-copy a[data-key]');
  var order = ['research', 'benchmarks', 'calculators', 'frameworks', 'playbooks', 'reports', 'diagnostic'];
  var idx = 0, timer = null, hovering = false, visible = false;

  function activate(key) {
    if (key) { map.setAttribute('data-active', key); } else { map.removeAttribute('data-active'); }
    links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-key') === key); });
  }
  function start() {
    if (reduced || timer || hovering || !visible) return;
    timer = setInterval(function () { idx = (idx + 1) % order.length; activate(order[idx]); }, 2200);
  }
  function stop() { clearInterval(timer); timer = null; }

  links.forEach(function (a) {
    var key = a.getAttribute('data-key');
    a.addEventListener('mouseenter', function () { hovering = true; stop(); activate(key); });
    a.addEventListener('focus', function () { hovering = true; stop(); activate(key); });
    a.addEventListener('mouseleave', function () { hovering = false; start(); });
    a.addEventListener('blur', function () { hovering = false; start(); });
  });
  map.querySelectorAll('[data-key]').forEach(function (el) {
    var key = el.getAttribute('data-key');
    el.addEventListener('mouseenter', function () { hovering = true; stop(); activate(key); });
    el.addEventListener('mouseleave', function () { hovering = false; start(); });
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { start(); } else { stop(); }
    }, { threshold: 0.4 }).observe(map);
  }
  activate(order[0]);
})();
