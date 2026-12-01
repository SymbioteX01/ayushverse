/* ============================================================
   AYUSHVERSE — Core runtime
   Loader, navigation, menu, scroll reading, clock.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var cfg = (window.AYUSH && window.AYUSH.config) || {};
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceQuery.matches;

  window.AYUSH = window.AYUSH || {};
  window.AYUSH.reduceMotion = function () { return reduce; };
  window.AYUSH.isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ==========================================================
     Preloader
     ========================================================== */
  (function preloader() {
    var loader = document.getElementById('loader');
    if (!loader) return;

    var bar = document.getElementById('loader-bar');
    var percent = document.getElementById('loader-percent');
    var track = loader.querySelector('[role="progressbar"]');
    var started = performance.now();
    var shown = 0;
    var loaded = false;
    var finished = false;
    var rafId = 0;
    var minDuration = reduce ? 420 : 1500;

    body.classList.add('is-loading');

    function render(value) {
      var v = Math.max(0, Math.min(100, Math.round(value)));
      if (bar) bar.style.transform = 'scaleX(' + (v / 100) + ')';
      if (percent) percent.textContent = String(v).padStart(2, '0');
      if (track) track.setAttribute('aria-valuenow', String(v));
    }

    function complete() {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      shown = 100;
      render(100);

      root.classList.add('is-ready');
      loader.classList.add('is-leaving');
      window.setTimeout(function () {
        loader.classList.add('is-done');
        loader.setAttribute('aria-hidden', 'true');
        body.classList.remove('is-loading');
        root.classList.add('is-complete');
        window.dispatchEvent(new CustomEvent('ayush:ready'));
      }, reduce ? 80 : 1050);
    }

    function tick(now) {
      var elapsed = now - started;
      var target = Math.min(92, 14 + (elapsed / (minDuration * 1.6)) * 78);
      shown += (target - shown) * 0.09;

      if (loaded && elapsed >= minDuration) {
        complete();
        return;
      }
      if (elapsed > 5200) {
        complete();
        return;
      }
      render(shown);
      rafId = requestAnimationFrame(tick);
    }

    render(0);
    rafId = requestAnimationFrame(tick);

    if (document.readyState === 'complete') {
      loaded = true;
    } else {
      window.addEventListener('load', function () { loaded = true; }, { once: true });
    }
    /* Never let a slow third-party font keep the page hostage. */
    window.setTimeout(function () { loaded = true; }, reduce ? 900 : 4200);

    /* Absolute safety: unlock scrolling even if something above failed. */
    window.setTimeout(function () {
      if (!root.classList.contains('is-ready')) {
        root.classList.add('is-ready');
        root.classList.add('fallback');
      }
      body.classList.remove('is-loading');
      if (loader && !loader.classList.contains('is-leaving')) {
        loader.classList.add('is-done');
      }
    }, 9000);
  })();

  /* ==========================================================
     Header / navigation / mobile menu
     ========================================================== */
  var header = document.getElementById('nav');
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('menu');
  var brand = document.querySelector('.brand');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var menuOpen = false;
  var lastFocused = null;
  var lastScroll = window.scrollY;

  function desktopMenu() {
    return window.matchMedia('(min-width: 1025px)').matches;
  }

  function visibleFocusable() {
    var nodes = [];
    if (brand) nodes.push(brand);
    if (toggle) nodes.push(toggle);
    if (menu) {
      nodes = nodes.concat(Array.prototype.slice.call(menu.querySelectorAll('a[href], button:not([disabled])')));
    }
    return nodes.filter(function (el) {
      return el.getClientRects().length > 0 && el.getAttribute('aria-hidden') !== 'true';
    });
  }

  function setMenu(open, restoreFocus) {
    if (!toggle || !menu) return;
    menuOpen = open;
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    var label = toggle.querySelector('.menu-toggle__label');
    if (label) label.textContent = open ? 'Close' : 'Menu';

    if (open) {
      lastFocused = document.activeElement;
      window.setTimeout(function () {
        var first = menu.querySelector('a[href]');
        if (first) first.focus({ preventScroll: true });
      }, 80);
    } else if (restoreFocus !== false) {
      var target = lastFocused && lastFocused.focus ? lastFocused : toggle;
      /* Only return focus to the toggle if the user was inside the overlay. */
      if (menu.contains(document.activeElement) || document.activeElement === document.body) {
        target.focus({ preventScroll: true });
      }
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      if (menuOpen) {
        setMenu(false, true);
      } else {
        setMenu(true, false);
      }
    });

    menu.addEventListener('click', function (event) {
      var link = event.target.closest('a[href]');
      if (link) setMenu(false, false);
    });

    document.addEventListener('keydown', function (event) {
      if (!menuOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false, true);
        if (toggle) toggle.focus({ preventScroll: true });
        return;
      }
      if (event.key !== 'Tab') return;

      var focusable = visibleFocusable();
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    var desktopMq = window.matchMedia('(min-width: 1025px)');
    var onDesktop = function (event) {
      if (!event.matches || !menuOpen) return;
      var focusWasInside = menu.contains(document.activeElement) || document.activeElement === document.body;
      setMenu(false, false);
      if (focusWasInside) {
        var target = brand || toggle;
        if (target) target.focus({ preventScroll: true });
      }
    };
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', onDesktop);
    else if (desktopMq.addListener) desktopMq.addListener(onDesktop);
  }

  if (header) {
    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
  }

  /* ==========================================================
     Active navigation link + indicator
     ========================================================== */
  var navById = {};
  var sectionIds = [];
  navLinks.forEach(function (link) {
    var id = (link.getAttribute('href') || '').replace('#', '');
    if (!id) return;
    navById[id] = link;
    sectionIds.push(id);
  });

  var indicator = document.querySelector('.nav-indicator');
  function moveIndicator(link) {
    if (!indicator || !link) return;
    var inner = link.parentElement && link.parentElement.parentElement;
    if (!inner) return;
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + link.offsetLeft + 'px)';
    indicator.classList.add('is-visible');
  }

  var activeId = '';
  function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    Object.keys(navById).forEach(function (key) {
      var link = navById[key];
      var on = key === id;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (navById[id]) moveIndicator(navById[id]);
    else if (indicator) indicator.classList.remove('is-visible');
  }

  function readActiveSection() {
    var line = window.innerHeight * 0.38;
    var current = '';
    for (var i = 0; i < sectionIds.length; i += 1) {
      var section = document.getElementById(sectionIds[i]);
      if (!section) continue;
      var rect = section.getBoundingClientRect();
      if (rect.top <= line && rect.bottom > line) {
        current = sectionIds[i];
        break;
      }
    }
    if (!current && sectionIds.length) {
      var first = document.getElementById(sectionIds[0]);
      if (first && first.getBoundingClientRect().top > line) current = '';
    }
    setActive(current);
  }

  /* ==========================================================
     Page progress, header state, back to top
     ========================================================== */
  var progressBar = document.getElementById('progress');
  var toTop = document.getElementById('to-top');
  var toTopFill = document.getElementById('to-top-fill');
  var topCircumference = 2 * Math.PI * 21;
  var ticking = false;

  function onFrame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var pageProgress = Math.max(0, Math.min(1, y / max));

    if (progressBar) progressBar.style.transform = 'scaleX(' + pageProgress + ')';
    if (toTopFill) toTopFill.style.strokeDashoffset = String(topCircumference * (1 - pageProgress));
    if (toTop) toTop.classList.toggle('is-visible', y > 560);

    if (header) {
      header.classList.toggle('is-scrolled', y > 18);
      if (!menuOpen) {
        if (y > lastScroll + 8 && y > 280) header.classList.add('is-hidden');
        else if (y < lastScroll - 8 || y < 100) header.classList.remove('is-hidden');
      } else {
        header.classList.remove('is-hidden');
      }
    }

    readActiveSection();
    lastScroll = y;
  }

  function requestFrame() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onFrame);
  }

  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', function () {
    requestFrame();
    if (indicator && activeId && navById[activeId]) moveIndicator(navById[activeId]);
  }, { passive: true });

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  requestFrame();

  /* ==========================================================
     Clock / year / footer details
     ========================================================== */
  var yearEl = document.getElementById('year');
  var clockEl = document.getElementById('clock');

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function renderClock() {
    if (!clockEl) return;
    try {
      clockEl.textContent = new Intl.DateTimeFormat('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: cfg.timeZone || 'Asia/Kolkata'
      }).format(new Date());
    } catch (error) {
      var d = new Date();
      clockEl.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
  }
  renderClock();
  window.setInterval(renderClock, 30000);

  /* If a reduced-motion preference changes, update the shared flag. */
  function onReduceChange(event) {
    reduce = event.matches;
    window.AYUSH.reduceMotion = function () { return reduce; };
  }
  if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onReduceChange);
  else if (reduceQuery.addListener) reduceQuery.addListener(onReduceChange);
})();
