/* =========================================================================
   DADON MUKTI — cinematic story engine
   One pinned stage. Seven chapters. A single master timeline whose progress
   is owned by the scroll position (GSAP + ScrollTrigger, scrubbed).

   If GSAP is missing, JavaScript fails, or the visitor prefers reduced motion,
   the same markup becomes a readable vertical narrative — no animation, no pin.
   ========================================================================= */
(function () {
  'use strict';

  var CHAPTERS = ['prologue', 'chaos', 'cost', 'pressure', 'path', 'ledger', 'clarity'];
  var cinema = null;
  var mounted = false;
  var active = null;
  var controlsBound = false;
  var creditBound = false;
  var mm = null;

  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = function () { return !!(reduceMq && reduceMq.matches); };
  var hasGsap = function () { return !!(window.gsap && window.ScrollTrigger); };
  var isHome = function () {
    var raw = location.hash || '';
    return raw === '' || raw === '#/' || raw === '#/home' || (!raw.startsWith('#/'));
  };
  var taka = function (v) { return '৳' + Math.round(v).toLocaleString('en-US'); };

  /* ---------------------------------------------------------------------
     Layout data
     --------------------------------------------------------------------- */
  var BASE = [
    { x: 56, y: 27, r: -8, s: 1 },
    { x: 78, y: 21, r: 9, s: .92 },
    { x: 66, y: 35, r: -4, s: 1 },
    { x: 82, y: 43, r: 12, s: .88 },
    { x: 58, y: 64, r: 7, s: .9 },
    { x: 78, y: 72, r: -9, s: .95 },
    { x: 54, y: 45, r: 5, s: .82 },
    { x: 68, y: 84, r: -3, s: .86 }
  ];

  // Mobile keeps the same chapters but pushes the loose papers behind the
  // caption scrim, so the type stays readable on a small screen.
  var MOBILE_BASE = [
    { x: 30, y: 62, r: -9, s: .46 },
    { x: 64, y: 58, r: 10, s: .44 },
    { x: 46, y: 70, r: -5, s: .48 },
    { x: 76, y: 72, r: 13, s: .4 },
    { x: 34, y: 80, r: 8, s: .42 },
    { x: 62, y: 84, r: -10, s: .44 },
    { x: 22, y: 72, r: 6, s: .38 },
    { x: 52, y: 92, r: -4, s: .42 }
  ];

  var SCENES = {
    chaos: function (i, mobile, base) {
      var b = (base || BASE)[i];
      return {
        x: b.x + (i % 2 ? (mobile ? 6 : 7) : -5),
        y: b.y + (i % 3 === 0 ? -6 : 4),
        r: b.r * 1.9,
        s: b.s * 1.04,
        o: 1
      };
    },
    cost: function (i, mobile) {
      return mobile
        ? { x: 48 + (i % 4) * 6, y: 84 + Math.floor(i / 4) * 2, r: 0, s: .22, o: .12 }
        : { x: 75 + i * 1.5, y: 82 + i * .8, r: 0, s: .34, o: .3 };
    },
    risk: function (i, mobile) {
      return mobile
        ? { x: 50, y: 90, r: 0, s: .2, o: 0 }
        : { x: 34 + i * 2.4, y: 88, r: 0, s: .26, o: .16 };
    },
    compare: function (i, mobile) {
      return mobile
        ? { x: 50, y: 90, r: 0, s: .2, o: 0 }
        : { x: i % 2 ? 84 : 46, y: 84 + Math.floor(i / 2) * 1.2, r: 0, s: .3, o: .28 };
    },
    ledger: function (i, mobile) {
      return mobile
        ? { x: 50, y: 34, r: 0, s: .3, o: .22 }
        : { x: 62 + (i % 3) * 2.4, y: 40 + i * 1.7, r: 0, s: .42, o: .18 };
    },
    clarity: function (i, mobile) {
      return {
        x: mobile ? 26 + (i % 4) * 16 : 51 + (i % 4) * 10.5,
        y: (mobile ? 15 : 15) + Math.floor(i / 4) * 8,
        r: 0,
        s: .3,
        o: mobile ? 0 : .42
      };
    }
  };

  /* ---------------------------------------------------------------------
     Mount / unmount
     --------------------------------------------------------------------- */
  function setReduced() {
    if (!cinema) return;
    cinema.classList.add('is-reduced');
    cinema.classList.remove('is-cinematic');
  }

  function mount() {
    cinema = cinema || document.getElementById('cinema');
    if (!cinema) return;
    if (mounted) return;

    if (!hasGsap() || reduced() || !isHome()) {
      setReduced();
      return;
    }

    cinema.classList.remove('is-reduced');
    cinema.classList.add('is-cinematic');
    mounted = true;

    try {
      var gsap = window.gsap;
      mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', function () { return build(false); });
      mm.add('(max-width: 900px)', function () { return build(true); });
    } catch (err) {
      // Never leave the narrative hidden behind a broken animation.
      mounted = false;
      if (mm) { mm.revert(); mm = null; }
      active = null;
      setReduced();
      if (window.console && console.warn) console.warn('Story animation disabled:', err);
    }
  }

  function unmount() {
    if (mm) { mm.revert(); mm = null; }
    mounted = false;
    active = null;
    if (cinema) {
      cinema.classList.remove('is-cinematic');
      // Reverting the matchMedia context should have removed these, but the
      // styles are cheap to clear explicitly so a later mount starts clean.
      cinema.querySelectorAll('[style]').forEach(function (el) {
        if (/opacity|transform|visibility/.test(el.getAttribute('style') || '')) {
          el.style.removeProperty('opacity');
          el.style.removeProperty('transform');
          el.style.removeProperty('visibility');
        }
      });
    }
  }

  /* ---------------------------------------------------------------------
     Build
     --------------------------------------------------------------------- */
  function build(mobile) {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    var q = gsap.utils.selector(cinema);
    var one = function (sel) { return cinema.querySelector(sel); };
    var all = function (sel) { return Array.prototype.slice.call(cinema.querySelectorAll(sel)); };

    var viewport = one('#cinemaViewport');
    var hero = one('#cineHero');
    var camera = one('#cineCamera');
    var desk = one('#desk');
    var deskParallax = one('#deskParallax');
    var paperEls = all('.paper');
    var doodleEls = all('.doodle');
    var caps = all('.cap');
    var railFill = one('#cineRailFill');
    var countEl = one('#cineCount');
    var dots = all('.cine-dot');
    var warmWash = one('#warmWash');

    var calcBoard = one('#calcBoard');
    var riskBoard = one('#riskBoard');
    var compareBoard = one('#compareBoard');
    var passbookBoard = one('#passbookBoard');
    var clarityBoard = one('#clarityBoard');
    var boards = [calcBoard, riskBoard, compareBoard, passbookBoard, clarityBoard];

    var bars = all('.bar-fill');
    var ledgerRows = all('.ledger-row');
    var gaugeFill = one('#riskGaugeFill');
    var needle = one('#riskNeedle');
    var passFill = one('#passFill');
    var flowLine = one('.cf-line');
    var connectors = all('.cl');
    var tallyEls = all('[data-tally]');

    // Deterministic starting states (CSS alone keeps the reduced-motion
    // narrative readable, so these are only set once the story is cinematic).
    gsap.set(bars, { scaleX: 0 });
    gsap.set(ledgerRows, { opacity: 0, y: 12 });
    if (passFill) gsap.set(passFill, { scaleX: 0 });
    if (gaugeFill) gsap.set(gaugeFill, { strokeDasharray: 144.5, strokeDashoffset: 144.5 });

    // Base paper layout (percentage coordinates inside the stage).
    var base = mobile ? MOBILE_BASE : BASE;
    paperEls.forEach(function (p, i) {
      gsap.set(p, {
        left: base[i].x + '%',
        top: base[i].y + '%',
        xPercent: -50,
        yPercent: -50,
        rotation: base[i].r,
        scale: base[i].s
      });
    });

    // ---------------------------------------------------------------- intro
    var intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
      .fromTo(q('.cine-bg'), { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'none' }, 0)
      .fromTo(camera, { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'none' }, .1)
      .fromTo(deskParallax, { scale: 1.09, y: '3vh' }, { scale: 1, y: 0, duration: 1.6, ease: 'power2.out' }, .2)
      .fromTo(paperEls, { opacity: 0, scale: .86 }, { opacity: mobile ? .55 : 1, scale: function (i) { return base[i].s; }, duration: .8, stagger: .065, ease: 'power2.out' }, .55)
      .fromTo(q('.cine-kicker'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .7 }, .35)
      .fromTo(q('.cine-title .line > span'), { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .95, stagger: .13, ease: 'power3.out' }, .45)
      .fromTo(q('.cine-sub'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7 }, 1.05)
      .fromTo(q('.cine-cta'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7 }, 1.15)
      .fromTo(q('.cine-scrollcue'), { opacity: 0 }, { opacity: 1, duration: .7 }, 1.35)
      .fromTo(q('.cine-top'), { opacity: 0 }, { opacity: 1, duration: .8 }, .8);

    if (!reduced()) {
      gsap.to(q('.cine-scrollcue > span:first-child'), {
        scaleY: .35,
        opacity: .35,
        duration: 1.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    // -------------------------------------------------------------- master
    var tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        id: 'dm-story',
        trigger: viewport,
        start: 'top top',
        end: function () { return '+=' + Math.round(window.innerHeight * (mobile ? 6 : 7.5)); },
        pin: true,
        pinSpacing: true,
        scrub: mobile ? .55 : 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          if (active && active.setUI) active.setUI(self.progress);
        }
      }
    });

    var stageEl = one('#cineStage');

    function papersAt(scene, at, dur) {
      paperEls.forEach(function (p, i) {
        var target = SCENES[scene](i, mobile, base);
        tl.to(p, {
          x: function () { return stageEl.clientWidth * (target.x - base[i].x) / 100; },
          y: function () { return stageEl.clientHeight * (target.y - base[i].y) / 100; },
          rotation: target.r,
          scale: target.s,
          opacity: target.o,
          duration: dur,
          ease: 'power2.inOut'
        }, at + (i % 4) * .045);
      });
    }

    function boardIn(el, at, dur) {
      tl.to(el, { opacity: 1, duration: dur || .5, ease: 'power2.out' }, at);
      tl.fromTo(el.querySelector('.board-inner'),
        { y: 34, scale: .97 },
        { y: 0, scale: 1, duration: (dur || .5) + .15, ease: 'power3.out' }, at);
    }
    function boardOut(el, at, dur) {
      tl.to(el, { opacity: 0, duration: dur || .4, ease: 'power2.in' }, at);
      tl.to(el.querySelector('.board-inner'), { y: -22, scale: .985, duration: dur || .4, ease: 'power2.in' }, at);
    }
    function capIn(cap, at) {
      tl.to(cap, { opacity: 1, duration: .4, ease: 'power1.out' }, at);
      tl.fromTo(cap.querySelectorAll('h2, p, .cap-sub, .cap-stats, .cap-meta, .cap-cta'),
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: .55, stagger: .05, ease: 'power2.out' }, at + .04);
    }
    function capOut(cap, at) {
      tl.to(cap, { opacity: 0, duration: .3, ease: 'power1.in' }, at);
    }
    function tally(el, at, dur) {
      var target = parseFloat(el.getAttribute('data-tally')) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      var prefix = el.getAttribute('data-tally-prefix');
      if (prefix === null) prefix = '৳';
      var obj = { v: 0 };
      el.textContent = prefix + '0' + suffix;
      tl.to(obj, {
        v: target,
        duration: dur || .6,
        ease: 'none',
        onUpdate: function () { el.textContent = prefix + Math.round(obj.v).toLocaleString('en-US') + suffix; }
      }, at);
    }

    // ---- Prologue out → chaos
    tl.to(q('.cine-kicker, .cine-sub, .cine-cta'), { opacity: 0, y: -18, duration: .5, stagger: .04, ease: 'power2.in' }, .1)
      .to(q('.cine-title .line > span'), { yPercent: -115, opacity: 0, duration: .65, stagger: .08, ease: 'power2.in' }, .15)
      .to(q('.cine-scrollcue'), { opacity: 0, duration: .25 }, .05)
      .set(hero, { autoAlpha: 0 }, .85)
      .to(camera, { scale: mobile ? 1.03 : 1.07, duration: 1.5, ease: 'power1.inOut' }, .1)
      .to(deskParallax, { scale: mobile ? 1.04 : 1.14, y: '1.5vh', duration: 1.6 }, .1)
      .to(camera, { x: mobile ? 0 : '-1.4vw', duration: 1.6 }, .1);

    papersAt('chaos', .18, 1.15);
    tl.to(doodleEls, { opacity: .9, duration: .7, stagger: .06 }, .8);

    tl.addLabel('chaos', 1.0);
    capIn(caps[0], .92);

    // quiet drift while the visitor reads chapter one
    tl.to(paperEls[0], { y: '+=1.6vh', rotation: '+=3', duration: .7 }, 1.3)
      .to(paperEls[3], { y: '+=2vh', rotation: '-=2', duration: .8 }, 1.3)
      .to(paperEls[5], { y: '-=1.4vh', rotation: '+=2', duration: .7 }, 1.35);

    // ---- chaos → the real cost
    capOut(caps[0], 1.55);
    tl.to(desk, { opacity: mobile ? .18 : .22, duration: .9 }, 1.6)
      .to(deskParallax, { y: '5vh', scale: mobile ? .92 : .96, duration: 1.2 }, 1.6)
      .to(doodleEls, { opacity: 0, y: '-4vh', duration: .8, stagger: .04 }, 1.6);

    papersAt('cost', 1.75, 1.1);
    boardIn(calcBoard, 2.25, .55);
    capIn(caps[1], 2.4);
    tl.addLabel('cost', 2.55);

    tallyEls.forEach(function (el, i) { tally(el, 2.45 + i * .07, .55); });
    tl.fromTo(flowLine, { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power2.out' }, 2.7);
    tl.fromTo(q('.calc-cell'), { y: 14, opacity: .3 }, { y: 0, opacity: 1, duration: .5, stagger: .05, ease: 'power2.out' }, 2.35);

    // ---- cost → pressure
    capOut(caps[1], 3.4);
    boardOut(calcBoard, 3.5, .45);
    boardIn(riskBoard, 3.85, .5);
    capIn(caps[2], 3.98);
    tl.addLabel('pressure', 4.1);

    tl.to(bars, { scaleX: 1, duration: .75, stagger: .09, ease: 'power3.out' }, 4.0);
    if (gaugeFill) {
      tl.to(gaugeFill, { strokeDashoffset: 144.5 * (1 - .63), duration: .7, ease: 'power2.out' }, 4.15);
    }
    if (needle) {
      tl.fromTo(needle, { rotation: -90, svgOrigin: '60 56' }, { rotation: -90 + .63 * 180, duration: .75, ease: 'power2.out', svgOrigin: '60 56' }, 4.15);
    }

    // ---- pressure → two paths
    capOut(caps[2], 4.9);
    boardOut(riskBoard, 5.0, .4);
    boardIn(compareBoard, 5.3, .5);
    capIn(caps[3], 5.4);
    tl.addLabel('path', 5.55);

    papersAt('compare', 5.3, .9);
    tl.fromTo(q('.path'), { opacity: 0, x: function (i) { return i % 2 ? 26 : -26; } },
      { opacity: 1, x: 0, duration: .6, stagger: .1, ease: 'power3.out' }, 5.45);
    connectors.forEach(function (path, i) {
      var len = 140;
      try { len = path.getTotalLength() || 140; } catch (e) { len = 140; }
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      tl.to(path, { strokeDashoffset: 0, duration: .55, ease: 'none' }, 5.75 + i * .08);
    });
    tl.fromTo(q('.compare-save'), { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: .45, ease: 'power2.out' }, 6.0);

    // ---- two paths → Rin Khata
    capOut(caps[3], 6.5);
    boardOut(compareBoard, 6.6, .4);
    papersAt('ledger', 6.7, .9);
    boardIn(passbookBoard, 7.35, .5);
    capIn(caps[4], 7.35);
    tl.addLabel('ledger', 7.55);

    tl.to(ledgerRows, { opacity: 1, y: 0, duration: .4, stagger: .08, ease: 'power2.out' }, 7.5);
    if (passFill) {
      tl.to(passFill, { scaleX: 1, duration: .7, ease: 'power2.out' }, 7.7);
    }
    tl.fromTo(q('.pass-stat'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, stagger: .07 }, 7.45);

    // ---- Rin Khata → clarity
    capOut(caps[4], 8.4);
    boardOut(passbookBoard, 8.5, .4);
    tl.to(warmWash, { opacity: 1, duration: 1.3, ease: 'power1.inOut' }, 8.7)
      .to(camera, { scale: mobile ? .99 : .965, y: '1vh', duration: 1.2, ease: 'power2.inOut' }, 8.7)
      .to(desk, { opacity: mobile ? .3 : .34, duration: 1.0 }, 8.85)
      .to(deskParallax, { y: '-2vh', scale: 1.02, duration: 1.2 }, 8.85)
      .to(doodleEls, { opacity: 0, duration: .4 }, 8.7);

    papersAt('clarity', 8.9, 1.0);
    boardIn(clarityBoard, 9.3, .55);
    capIn(caps[5], 9.35);
    tl.addLabel('clarity', 9.5);

    tl.to({}, { duration: .7 });

    // ---------------------------------------------------------- progress UI
    var labels = {};
    CHAPTERS.forEach(function (name) {
      labels[name] = tl.labels[name] != null ? tl.labels[name] : 0;
    });
    var total = tl.duration();

    function setUI(progress) {
      var time = progress * total;
      var idx = 0;
      for (var i = 0; i < CHAPTERS.length; i++) {
        if (time >= labels[CHAPTERS[i]] - .001) idx = i;
      }
      if (railFill) railFill.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
      if (countEl) countEl.textContent = (idx < 10 ? '0' + idx : idx) + ' / 06';
      dots.forEach(function (dot, i) {
        var on = i === idx;
        dot.classList.toggle('is-active', on);
        if (on) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      });
    }

    active = {
      tl: tl,
      st: tl.scrollTrigger,
      labels: labels,
      total: total,
      setUI: setUI
    };
    setUI(tl.scrollTrigger ? tl.scrollTrigger.progress : 0);

    // ------------------------------------------------------- pointer depth
    var moveHandler = null;
    if (!reduced() && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var papersWrap = one('#papers');
      var quickX = gsap.quickTo(papersWrap, 'x', { duration: .8, ease: 'power3.out' });
      var quickY = gsap.quickTo(papersWrap, 'y', { duration: .8, ease: 'power3.out' });
      moveHandler = function (e) {
        var r = viewport.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - .5;
        var dy = (e.clientY - r.top) / r.height - .5;
        quickX(dx * 26);
        quickY(dy * 18);
      };
      viewport.addEventListener('pointermove', moveHandler, { passive: true });
    }

    // Re-measure once webfonts settle and once the page has loaded.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }

    return function cleanup() {
      if (moveHandler) viewport.removeEventListener('pointermove', moveHandler);
    };
  }

  /* ---------------------------------------------------------------------
     Controls
     --------------------------------------------------------------------- */
  function goToChapter(index) {
    if (!active || !active.st) return;
    var name = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, index))];
    var time = active.labels[name] || 0;
    var ratio = active.total ? time / active.total : 0;
    var st = active.st;
    var top = st.start + ratio * (st.end - st.start);
    window.scrollTo({ top: Math.max(0, top + 2), behavior: reduced() ? 'auto' : 'smooth' });
  }

  function bindControls() {
    if (controlsBound) return;
    controlsBound = true;
    document.addEventListener('click', function (e) {
      var go = e.target.closest ? e.target.closest('[data-story-go]') : null;
      if (go) {
        e.preventDefault();
        goToChapter(parseInt(go.getAttribute('data-story-go'), 10) || 0);
        return;
      }
      var dot = e.target.closest ? e.target.closest('.cine-dot') : null;
      if (dot) {
        e.preventDefault();
        goToChapter(parseInt(dot.getAttribute('data-chapter'), 10) || 0);
      }
    });
  }

  function refresh() {
    if (window.ScrollTrigger && mounted && active && active.st) window.ScrollTrigger.refresh();
  }

  function boot() {
    cinema = document.getElementById('cinema');
    if (!cinema) return;
    bindControls();
    if (isHome()) mount();

    if (reduceMq && reduceMq.addEventListener) {
      reduceMq.addEventListener('change', function () {
        unmount();
        if (isHome()) mount();
      });
    }
    if (!creditBound) {
      creditBound = true;
      window.addEventListener('load', refresh);
      window.addEventListener('orientationchange', function () { setTimeout(refresh, 260); });
    }
  }

  window.DMStory = {
    mount: function () { cinema = cinema || document.getElementById('cinema'); bindControls(); mount(); },
    unmount: unmount,
    refresh: refresh,
    goTo: goToChapter
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
