/* ============================================================
   AYUSHVERSE — Scroll, split-text and cinema motion
   GSAP + ScrollTrigger when available; robust IO fallbacks.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceQuery.matches;

  var gsap = window.gsap || null;
  var ScrollTrigger = window.ScrollTrigger || null;
  var hasGsap = Boolean(gsap && ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  window.AYUSH = window.AYUSH || {};
  window.AYUSH.gsap = gsap;
  window.AYUSH.ScrollTrigger = ScrollTrigger;
  window.AYUSH.refresh = function () {
    if (ScrollTrigger) ScrollTrigger.refresh();
  };

  /* ==========================================================
     Split headings into masked words
     ========================================================== */
  function splitHeading(el) {
    if (!el || el.classList.contains('is-split')) return;
    var source = el.textContent.replace(/\s+/g, ' ').trim();
    if (!source) return;
    el.setAttribute('aria-label', source);

    var index = 0;

    function walk(parent) {
      Array.prototype.slice.call(parent.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var text = node.textContent;
          if (!text || !text.trim()) return;

          var frag = document.createDocumentFragment();
          text.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(' '));
              return;
            }
            var word = document.createElement('span');
            word.className = 'word';
            word.style.setProperty('--wi', String(index));
            index += 1;

            var inner = document.createElement('span');
            inner.className = 'word__inner';
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
          });
          parent.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          walk(node);
        }
      });
    }

    walk(el);
    el.classList.add('is-split');
  }

  document.querySelectorAll('[data-split]').forEach(splitHeading);

  /* ==========================================================
     Stagger indices + scroll reveal
     ========================================================== */
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty('--i', String(i));
    });
  });

  var revealTargets = Array.prototype.slice.call(
    document.querySelectorAll('[data-reveal], [data-split]')
  );

  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child) {
      revealTargets.push(child);
    });
  });

  if (reduce) {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  } else if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ==========================================================
     Journey timeline readout
     ========================================================== */
  var timeline = document.getElementById('timeline');
  var journeyYear = document.getElementById('journey-year');
  var journeyIndex = document.getElementById('journey-index');
  var journeyProgress = document.getElementById('journey-progress');

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateTimeline() {
    if (!timeline) return;
    var items = Array.prototype.slice.call(timeline.querySelectorAll('.timeline-item'));
    if (!items.length) return;

    var rect = timeline.getBoundingClientRect();
    var readLine = window.innerHeight * 0.55;
    var progress = rect.height > 0
      ? clamp((readLine - rect.top) / rect.height, 0, 1)
      : 0;

    timeline.style.setProperty('--prog', progress.toFixed(4));
    if (journeyProgress) journeyProgress.style.transform = 'scaleX(' + progress.toFixed(4) + ')';

    var active = items[0];
    items.forEach(function (item) {
      if (item.getBoundingClientRect().top <= readLine) active = item;
    });

    items.forEach(function (item) {
      item.classList.toggle('is-active', item === active);
    });

    if (journeyYear) {
      var year = active.getAttribute('data-year') || '';
      if (journeyYear.textContent !== year) journeyYear.textContent = year;
    }
    if (journeyIndex) {
      var number = String(items.indexOf(active) + 1).padStart(2, '0');
      if (journeyIndex.textContent !== number) journeyIndex.textContent = number;
    }
  }

  var timelineTicking = false;
  function requestTimeline() {
    if (timelineTicking) return;
    timelineTicking = true;
    requestAnimationFrame(function () {
      timelineTicking = false;
      updateTimeline();
    });
  }
  if (timeline) {
    window.addEventListener('scroll', requestTimeline, { passive: true });
    window.addEventListener('resize', requestTimeline, { passive: true });
    updateTimeline();
  }

  /* ==========================================================
     Project archive — native scroll and pinned horizontal rail
     ========================================================== */
  var projectsSection = document.querySelector('.section--projects');
  var projectsViewport = document.getElementById('projects-viewport');
  var projectTrack = document.getElementById('project-track');
  var projectCount = document.getElementById('projects-count');
  var projectProgress = document.getElementById('projects-progress');
  var pinnedProgress = 0;

  function setArchiveProgress(progress) {
    var p = clamp(progress, 0, 1);
    if (projectProgress) {
      projectProgress.style.transform = 'scaleX(' + Math.max(0.02, p).toFixed(4) + ')';
    }
    if (projectCount && projectTrack) {
      var total = projectTrack.querySelectorAll('.project-card').length;
      var index = total > 1 ? Math.round(p * (total - 1)) + 1 : 1;
      projectCount.textContent = String(index).padStart(2, '0');
    }
  }

  function nativeArchiveProgress() {
    if (!projectsViewport) return;
    var max = projectsViewport.scrollWidth - projectsViewport.clientWidth;
    setArchiveProgress(max > 0 ? projectsViewport.scrollLeft / max : 0);
  }

  if (projectsViewport) {
    var archiveFrame = false;
    projectsViewport.addEventListener('scroll', function () {
      if (root.classList.contains('has-pin')) return;
      if (archiveFrame) return;
      archiveFrame = true;
      requestAnimationFrame(function () {
        archiveFrame = false;
        nativeArchiveProgress();
      });
    }, { passive: true });
    nativeArchiveProgress();
  }

  /* Keyboard access to the horizontal archive. */
  if (projectTrack && projectsViewport) {
    projectTrack.addEventListener('keydown', function (event) {
      if (event.target !== projectTrack) return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

      event.preventDefault();
      var card = projectTrack.querySelector('.project-card');
      var step = card ? card.getBoundingClientRect().width + 20 : projectsViewport.clientWidth * 0.8;
      var direction = event.key === 'ArrowRight' ? 1 : -1;
      var behavior = reduce ? 'auto' : 'smooth';

      if (root.classList.contains('has-pin')) {
        window.scrollBy({ top: step * direction, behavior: behavior });
      } else {
        projectsViewport.scrollBy({ left: step * direction, behavior: behavior });
      }
    });
  }

  var horizontalMatchMedia = null;

  if (hasGsap && projectsSection && projectsViewport && projectTrack) {
    horizontalMatchMedia = gsap.matchMedia();
    horizontalMatchMedia.add(
      '(min-width: 1100px) and (prefers-reduced-motion: no-preference)',
      function () {
        function distance() {
          return Math.max(0, projectTrack.scrollWidth - projectsViewport.clientWidth);
        }

        if (distance() < 60) return;

        var trigger = null;

        try {
          root.classList.add('has-pin');
          gsap.set(projectTrack, { willChange: 'transform' });

          trigger = ScrollTrigger.create({
            trigger: projectsSection,
            start: 'top top',
            end: function () { return '+=' + Math.max(260, distance()); },
            pin: '.projects-pin',
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: function (self) {
              var d = distance();
              pinnedProgress = self.progress;
              gsap.set(projectTrack, { x: -d * self.progress });
              setArchiveProgress(self.progress);
            }
          });

          setArchiveProgress(0);
        } catch (error) {
          if (trigger) trigger.kill();
          root.classList.remove('has-pin');
          gsap.set(projectTrack, { clearProps: 'transform,willChange' });
          pinnedProgress = 0;
          setArchiveProgress(0);
          nativeArchiveProgress();
          if (window.console && console.warn) {
            console.warn('AYUSHVERSE: pinned project archive disabled.', error);
          }
          return;
        }

        return function () {
          if (trigger) trigger.kill();
          root.classList.remove('has-pin');
          gsap.set(projectTrack, { clearProps: 'transform,willChange' });
          pinnedProgress = 0;
          setArchiveProgress(0);
          nativeArchiveProgress();
        };
      }
    );
  }

  /* ==========================================================
     Subtle cinematic parallax (never content-critical)
     ========================================================== */
  if (hasGsap && !reduce) {
    var glow = document.querySelector('.hero-glow');
    var grid = document.querySelector('.hero-grid');

    if (glow) {
      gsap.to(glow, {
        yPercent: 22,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }
    if (grid) {
      gsap.to(grid, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }
  }

  /* ==========================================================
     Refresh after fonts / images settle
     ========================================================== */
  var refreshTimer = 0;
  var lastScrollAt = -Infinity;

  window.addEventListener('scroll', function () {
    lastScrollAt = performance.now();
  }, { passive: true });

  function runRefresh() {
    var html = document.documentElement;
    var previous = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    try {
      if (ScrollTrigger) ScrollTrigger.refresh();
    } finally {
      html.style.scrollBehavior = previous;
    }
  }

  function scheduleRefresh() {
    if (!ScrollTrigger) return;
    clearTimeout(refreshTimer);
    var sinceScroll = performance.now() - lastScrollAt;
    var wait = Math.max(140, 220 - sinceScroll);
    refreshTimer = window.setTimeout(function () {
      if (performance.now() - lastScrollAt < 140) {
        scheduleRefresh();
        return;
      }
      runRefresh();
    }, wait);
  }

  function refreshAll() {
    updateTimeline();
    if (root.classList.contains('has-pin')) setArchiveProgress(pinnedProgress);
    else nativeArchiveProgress();
    scheduleRefresh();
  }

  window.addEventListener('load', function () {
    window.setTimeout(refreshAll, 60);
  }, { once: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      window.setTimeout(refreshAll, 60);
    }).catch(function () {});
  }

  window.addEventListener('resize', function () {
    window.setTimeout(refreshAll, 120);
  }, { passive: true });

  /* Exposed so the certificate filter can re-measure page height. */
  window.AYUSH.refresh = refreshAll;

  /* Keep the archive progress sensible after media changes. */
  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', function (event) {
      reduce = event.matches;
      if (reduce) refreshAll();
    });
  }
})();
