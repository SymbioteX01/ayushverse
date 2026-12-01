/* ============================================================
   AYUSHVERSE — Custom cursor + magnetic controls
   Desktop fine-pointer only. Native cursor is preserved for
   touch, keyboard users and reduced-motion preferences.
   ============================================================ */
(function () {
  'use strict';

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var gsap = window.gsap || null;

  if (!finePointer.matches || reduceQuery.matches) return;

  var root = document.documentElement;
  var cursor = document.getElementById('cursor');
  var ring = cursor && cursor.querySelector('.cursor__ring');
  var dot = cursor && cursor.querySelector('.cursor__dot');
  var label = document.getElementById('cursor-label');
  if (!cursor || !ring || !dot) return;

  var pointerX = window.innerWidth / 2;
  var pointerY = window.innerHeight / 2;
  var ringX = pointerX;
  var ringY = pointerY;
  var ringRaf = 0;
  var visible = false;

  var ringToX = null;
  var ringToY = null;
  var dotToX = null;
  var dotToY = null;

  if (gsap) {
    gsap.set(ring, { xPercent: -50, yPercent: -50, x: ringX, y: ringY });
    gsap.set(dot, { xPercent: -50, yPercent: -50, x: pointerX, y: pointerY });
    ringToX = gsap.quickTo(ring, 'x', { duration: 0.42, ease: 'power3.out' });
    ringToY = gsap.quickTo(ring, 'y', { duration: 0.42, ease: 'power3.out' });
    dotToX = gsap.quickTo(dot, 'x', { duration: 0.075, ease: 'power2.out' });
    dotToY = gsap.quickTo(dot, 'y', { duration: 0.075, ease: 'power2.out' });
  }

  function showCursor() {
    if (visible) return;
    visible = true;
    root.classList.add('has-custom-cursor');
    document.body.classList.add('cursor-ready');
  }

  function hideCursor() {
    visible = false;
    document.body.classList.remove('cursor-ready');
    root.classList.remove('has-custom-cursor');
  }

  function setPosition(x, y) {
    pointerX = x;
    pointerY = y;

    if (gsap) {
      dotToX(x);
      dotToY(y);
      ringToX(x);
      ringToY(y);
    } else {
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      if (!ringRaf) {
        ringRaf = requestAnimationFrame(function follow() {
          ringRaf = 0;
          ringX += (pointerX - ringX) * 0.16;
          ringY += (pointerY - ringY) * 0.16;
          ring.style.transform = 'translate3d(' + ringX + 'px,' + ringY + 'px,0) translate(-50%,-50%)';
          if (Math.abs(pointerX - ringX) > 0.2 || Math.abs(pointerY - ringY) > 0.2) {
            ringRaf = requestAnimationFrame(follow);
          }
        });
      }
    }
  }

  document.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch') return;
    showCursor();
    setPosition(event.clientX, event.clientY);

    var card = event.target.closest ? event.target.closest('.project-card, .cert-card') : null;
    if (card) {
      var box = card.getBoundingClientRect();
      card.style.setProperty('--mx', (event.clientX - box.left) + 'px');
      card.style.setProperty('--my', (event.clientY - box.top) + 'px');
    }
  }, { passive: true });

  document.addEventListener('pointerover', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var labelled = target.closest('[data-cursor]');
    var interactive = target.closest('a, button, summary, label, .tech-node');

    if (labelled) {
      cursor.classList.add('is-active');
      cursor.classList.remove('is-link');
      if (label) label.textContent = labelled.getAttribute('data-cursor') || '';
    } else if (interactive) {
      cursor.classList.remove('is-active');
      cursor.classList.add('is-link');
      if (label) label.textContent = '';
    } else {
      cursor.classList.remove('is-active', 'is-link');
      if (label) label.textContent = '';
    }
  });

  document.addEventListener('pointerdown', function () { cursor.classList.add('is-pressed'); });
  document.addEventListener('pointerup', function () { cursor.classList.remove('is-pressed'); });

  document.addEventListener('mouseleave', hideCursor);
  document.addEventListener('mouseenter', function (event) {
    if (event.pointerType === 'touch') return;
    showCursor();
    setPosition(event.clientX, event.clientY);
  });
  window.addEventListener('blur', hideCursor);

  /* ==========================================================
     Magnetic controls
     ========================================================== */
  var magnetics = Array.prototype.slice.call(document.querySelectorAll('[data-magnetic]'));

  magnetics.forEach(function (el) {
    var base = null;
    var strength = el.classList.contains('contact-cta') ? 6 : 9;

    function move(event) {
      if (!base) base = el.getBoundingClientRect();
      var relX = event.clientX - (base.left + base.width / 2);
      var relY = event.clientY - (base.top + base.height / 2);
      var x = Math.max(-strength, Math.min(strength, relX * 0.16));
      var y = Math.max(-strength, Math.min(strength, relY * 0.2));

      if (gsap) {
        gsap.to(el, { x: x, y: y, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
      } else {
        el.style.transition = 'transform .2s ease-out';
        el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      }
    }

    function reset() {
      base = null;
      if (gsap) {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      } else {
        el.style.transform = '';
      }
    }

    el.addEventListener('pointerenter', function () {
      base = el.getBoundingClientRect();
    });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', reset);
  });

  /* Revert everything when motion preference changes to reduced. */
  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', function (event) {
      if (!event.matches) return;
      hideCursor();
      magnetics.forEach(function (el) {
        if (gsap) gsap.set(el, { clearProps: 'transform' });
        else el.style.transform = '';
      });
    });
  }
})();
