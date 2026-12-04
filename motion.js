/* =========================================================================
   DADON MUKTI — motion layer
   Small, dependency-free enhancements. Nothing here is required for the app
   to work: each block exits early when the pointer or motion preference says no.
   ========================================================================= */
(function () {
  'use strict';

  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var fineQuery = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  var reduced = function () { return !!(reduceQuery && reduceQuery.matches); };
  var fine = function () { return !!(fineQuery && fineQuery.matches); };

  /* ----------------------------- scroll ruler ---------------------------- */
  var bar = null;
  var lastPaint = 0;

  function paintProgress() {
    if (!bar || document.hidden) return;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.width = (ratio * 100).toFixed(2) + '%';
    bar.classList.toggle('on', ratio > 0.005);
  }
  function requestProgress() {
    // Throttled by timestamp rather than a rAF latch: background tabs pause rAF,
    // which would otherwise leave the ruler stuck at zero after a scroll.
    var now = window.performance && performance.now ? performance.now() : Date.now();
    if (now - lastPaint < 70) return;
    lastPaint = now;
    paintProgress();
  }
  function mountProgress() {
    if (bar) return;
    bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    window.addEventListener('scroll', requestProgress, { passive: true });
    window.addEventListener('resize', requestProgress, { passive: true });
    // A light polling fallback keeps the ruler honest in tabs where the browser
    // defers scroll events (background tabs, embedded previews).
    window.setInterval(paintProgress, 160);
    paintProgress();
  }

  /* ----------------------------- hero spotlight -------------------------- */
  function bindHero() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var frame = 0;
    hero.addEventListener('pointermove', function (event) {
      if (!fine() || reduced()) return;
      if (frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = 0;
        var rect = hero.getBoundingClientRect();
        var x = ((event.clientX - rect.left) / rect.width) * 100;
        var y = ((event.clientY - rect.top) / rect.height) * 100;
        hero.style.setProperty('--hero-x', Math.max(0, Math.min(100, x)).toFixed(1) + '%');
        hero.style.setProperty('--hero-y', Math.max(0, Math.min(100, y)).toFixed(1) + '%');
      });
    }, { passive: true });
  }

  /* ----------------------------- magnetic buttons ------------------------ */
  function bindMagnets(root) {
    if (!fine() || reduced()) return;
    var buttons = (root || document).querySelectorAll('.btn-primary, .btn-gold');
    Array.prototype.forEach.call(buttons, function (btn) {
      if (btn.dataset.magnet === '1') return;
      btn.dataset.magnet = '1';
      var frame = 0;
      btn.addEventListener('pointermove', function (event) {
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          frame = 0;
          var rect = btn.getBoundingClientRect();
          var dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
          var dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
          btn.style.setProperty('--magnet-x', (dx * 5).toFixed(2) + 'px');
          btn.style.setProperty('--magnet-y', (dy * 4).toFixed(2) + 'px');
        });
      }, { passive: true });
      btn.addEventListener('pointerleave', function () {
        btn.style.setProperty('--magnet-x', '0px');
        btn.style.setProperty('--magnet-y', '0px');
      });
    });
  }

  /* ----------------------------- stagger reveals ------------------------- */
  function stagger(root) {
    if (reduced()) return;
    var groups = [
      '.feature-grid', '.timeline', '.partner-grid', '.portal-grid',
      '.stat-grid', '.result-grid', '.feature-grid'
    ];
    groups.forEach(function (selector) {
      Array.prototype.forEach.call((root || document).querySelectorAll(selector), function (group) {
        Array.prototype.forEach.call(group.children, function (child, index) {
          if (!child.style.getPropertyValue('--stagger')) {
            child.style.setProperty('--stagger', String(Math.min(index, 6)));
          }
        });
      });
    });
  }

  /* ----------------------------- lifecycle ------------------------------- */
  function boot() {
    mountProgress();
    bindHero();
    bindMagnets(document);
    stagger(document);

    // Re-apply light enhancements after the app re-renders a view.
    var views = document.querySelectorAll('.view');
    if ('MutationObserver' in window) {
      var pending = 0;
      var observer = new MutationObserver(function () {
        if (pending) return;
        pending = window.setTimeout(function () {
          pending = 0;
          bindMagnets(document);
          stagger(document);
        }, 120);
      });
      Array.prototype.forEach.call(views, function (view) {
        observer.observe(view, { childList: true, subtree: true });
      });
    }
    if (reduceQuery && reduceQuery.addEventListener) {
      reduceQuery.addEventListener('change', function () { paintProgress(); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
