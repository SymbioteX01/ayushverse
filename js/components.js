/* ============================================================
   AYUSHVERSE — Components
   Arsenal constellation, project dossiers, certificate gallery,
   copy-to-clipboard and optional interface sound.
   ============================================================ */
(function () {
  'use strict';

  var cfg = (window.AYUSH && window.AYUSH.config) || {};
  var projects = (window.AYUSH && window.AYUSH.projects) || {};
  var gsap = window.gsap || null;
  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function refresh() {
    if (window.AYUSH && typeof window.AYUSH.refresh === 'function') {
      window.setTimeout(window.AYUSH.refresh, 80);
    }
  }

  /* ==========================================================
     Optional interface sound (off by default, persisted opt-in)
     ========================================================== */
  var soundEnabled = false;
  var audioContext = null;
  var soundButton = document.getElementById('sound-toggle');

  try {
    soundEnabled = window.localStorage.getItem(cfg.soundKey || 'ayushverse:sound') === 'on';
  } catch (error) {
    soundEnabled = false;
  }

  function ensureAudio() {
    if (audioContext) {
      if (audioContext.state === 'suspended') audioContext.resume().catch(function () {});
      return audioContext;
    }
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioContext = new AudioCtor();
    } catch (error) {
      audioContext = null;
    }
    return audioContext;
  }

  function blip(frequency, duration, volume, type) {
    if (!soundEnabled) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var now = ctx.currentTime;
      var oscillator = ctx.createOscillator();
      var gain = ctx.createGain();
      oscillator.type = type || 'sine';
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume || 0.022), now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
    } catch (error) {
      /* Sound is decorative; never interrupt navigation. */
    }
  }

  function updateSoundUI() {
    if (!soundButton) return;
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.setAttribute('aria-label', soundEnabled ? 'Disable interface sound' : 'Enable interface sound');
    var state = soundButton.querySelector('b');
    if (state) state.textContent = soundEnabled ? 'On' : 'Off';
  }

  if (soundButton) {
    updateSoundUI();
    soundButton.addEventListener('click', function () {
      soundEnabled = !soundEnabled;
      updateSoundUI();
      try {
        window.localStorage.setItem(cfg.soundKey || 'ayushverse:sound', soundEnabled ? 'on' : 'off');
      } catch (error) { /* storage may be unavailable */ }
      if (soundEnabled) {
        ensureAudio();
        blip(620, 0.11, 0.028, 'sine');
      }
    });

    document.addEventListener('click', function (event) {
      if (!soundEnabled) return;
      var target = event.target;
      if (!target || !target.closest) return;
      if (target.closest('#sound-toggle')) return;
      var el = target.closest('[data-sonic], .btn, .filter-btn, .cert-dialog__nav button, .text-link, .copy-btn');
      if (!el) return;
      var frequency = 520;
      if (el.classList.contains('filter-btn')) frequency = 440;
      else if (el.classList.contains('btn')) frequency = 700;
      else if (el.closest('.cert-dialog')) frequency = 780;
      blip(frequency, 0.06, 0.016, 'triangle');
    });
  }

  /* ==========================================================
     Project stacks + pending links
     ========================================================== */
  document.querySelectorAll('[data-project]').forEach(function (card) {
    var id = card.getAttribute('data-project');
    var data = projects[id];
    var stack = card.querySelector('[data-stack]');
    if (!data || !stack) return;

    stack.textContent = '';
    if (!Array.isArray(data.stack) || !data.stack.length) {
      stack.hidden = true;
      return;
    }

    var label = document.createElement('span');
    label.className = 'project-stack__label';
    label.textContent = 'Stack';
    stack.appendChild(label);

    data.stack.forEach(function (item, index) {
      if (index > 0) {
        var separator = document.createElement('span');
        separator.className = 'project-stack__sep';
        separator.textContent = '/';
        stack.appendChild(separator);
      }
      var span = document.createElement('span');
      span.textContent = item;
      stack.appendChild(span);
    });
  });

  /* ==========================================================
     Arsenal — tabs, constellation and readout
     ========================================================== */
  (function arsenal() {
    var tabList = document.querySelector('.arsenal-tabs');
    if (!tabList) return;

    var tabs = Array.prototype.slice.call(tabList.querySelectorAll('[role="tab"]'));
    var pairs = tabs.map(function (tab) {
      return { tab: tab, panel: document.getElementById(tab.getAttribute('aria-controls')) };
    }).filter(function (pair) { return pair.panel; });

    var readout = document.getElementById('arsenal-readout');
    var readoutDesc = document.getElementById('arsenal-desc');

    function setReadout(name, description) {
      if (readout && name) readout.textContent = name;
      if (readoutDesc && description) readoutDesc.textContent = description;
    }

    function activePair() {
      return pairs.filter(function (pair) { return pair.tab.classList.contains('is-active'); })[0] || pairs[0];
    }

    function layoutField(panel) {
      if (!panel) return;
      var field = panel.querySelector('.tech-field');
      var svg = panel.querySelector('.field-lines');
      if (!field) return;

      var nodes = Array.prototype.slice.call(field.querySelectorAll('.tech-node'));
      var rect = field.getBoundingClientRect();
      if (!rect.width || !rect.height || !nodes.length) return;

      var total = nodes.length;
      var split = total <= 4 ? total : Math.ceil(total / 2);
      var width = rect.width;
      var height = rect.height;

      nodes.forEach(function (node, index) {
        var ring = index < split ? 0 : 1;
        var ringCount = ring === 0 ? split : total - split;
        var ringIndex = ring === 0 ? index : index - split;
        var angle = (-Math.PI / 2) +
          (ring === 0 ? 0 : Math.PI / Math.max(1, split)) +
          (ringIndex * (Math.PI * 2 / Math.max(1, ringCount)));
        var radiusX = ring === 0 ? 39 : 23.5;
        var radiusY = ring === 0 ? 36 : 21;
        var x = 50 + Math.cos(angle) * radiusX;
        var y = 50 + Math.sin(angle) * radiusY;
        node.style.setProperty('--nx', x.toFixed(2) + '%');
        node.style.setProperty('--ny', y.toFixed(2) + '%');
      });

      if (!svg) return;
      svg.innerHTML = '';
      svg.setAttribute('viewBox', '0 0 ' + Math.round(width) + ' ' + Math.round(height));
      svg.setAttribute('preserveAspectRatio', 'none');

      nodes.forEach(function (node) {
        var nx = parseFloat(node.style.getPropertyValue('--nx')) / 100;
        var ny = parseFloat(node.style.getPropertyValue('--ny')) / 100;
        var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', String(width / 2));
        line.setAttribute('y1', String(height / 2));
        line.setAttribute('x2', String(nx * width));
        line.setAttribute('y2', String(ny * height));
        svg.appendChild(line);
      });
    }

    function activate(pair, focusTab) {
      pairs.forEach(function (item) {
        var on = item === pair;
        item.tab.classList.toggle('is-active', on);
        item.tab.setAttribute('aria-selected', String(on));
        item.tab.tabIndex = on ? 0 : -1;
        item.panel.hidden = !on;
      });
      setReadout(pair.tab.getAttribute('data-label'), pair.tab.getAttribute('data-desc'));
      if (focusTab) pair.tab.focus({ preventScroll: true });
      requestAnimationFrame(function () { layoutField(pair.panel); });
    }

    pairs.forEach(function (pair, index) {
      pair.tab.addEventListener('click', function () { activate(pair, false); });
      pair.tab.addEventListener('keydown', function (event) {
        var next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % pairs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + pairs.length) % pairs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = pairs.length - 1;
        if (next === null) return;
        event.preventDefault();
        activate(pairs[next], true);
      });

      Array.prototype.slice.call(pair.panel.querySelectorAll('.tech-node')).forEach(function (node) {
        var current = function () { return activePair(); };

        node.addEventListener('mouseenter', function () {
          setReadout(node.getAttribute('data-tech'), node.getAttribute('data-desc'));
        });
        node.addEventListener('focus', function () {
          setReadout(node.getAttribute('data-tech'), node.getAttribute('data-desc'));
        });
        node.addEventListener('mouseleave', function () {
          var pairNow = current();
          setReadout(pairNow.tab.getAttribute('data-label'), pairNow.tab.getAttribute('data-desc'));
        });
        node.addEventListener('blur', function () {
          var pairNow = current();
          setReadout(pairNow.tab.getAttribute('data-label'), pairNow.tab.getAttribute('data-desc'));
        });
      });
    });

    var first = activePair();
    if (first) layoutField(first.panel);

    var layoutTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(layoutTimer);
      layoutTimer = window.setTimeout(function () {
        var pair = activePair();
        if (pair) layoutField(pair.panel);
      }, 160);
    }, { passive: true });
  })();

  /* ==========================================================
     Dialog helpers
     ========================================================== */
  var projectDialog = document.getElementById('project-dialog');
  var certDialog = document.getElementById('cert-dialog');
  var projectTrigger = null;
  var certTrigger = null;

  function syncDialogBody() {
    var open = document.querySelector('dialog[open]');
    document.body.classList.toggle('dialog-open', Boolean(open));
  }

  function showDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (typeof dialog.showModal === 'function') {
      try {
        dialog.showModal();
      } catch (error) {
        dialog.setAttribute('open', '');
      }
    } else {
      dialog.setAttribute('open', '');
    }
    syncDialogBody();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
      syncDialogBody();
    } else {
      dialog.removeAttribute('open');
      syncDialogBody();
      if (dialog === projectDialog && projectTrigger) projectTrigger.focus({ preventScroll: true });
      if (dialog === certDialog && certTrigger) certTrigger.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll('[data-dialog-close]').forEach(function (button) {
    button.addEventListener('click', function () {
      closeDialog(button.closest('dialog'));
    });
  });

  [projectDialog, certDialog].forEach(function (dialog) {
    if (!dialog) return;
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', function () {
      syncDialogBody();
      if (dialog === projectDialog && projectTrigger) projectTrigger.focus({ preventScroll: true });
      if (dialog === certDialog && certTrigger) certTrigger.focus({ preventScroll: true });
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (projectDialog && projectDialog.open && typeof projectDialog.close !== 'function') closeDialog(projectDialog);
    if (certDialog && certDialog.open && typeof certDialog.close !== 'function') closeDialog(certDialog);
  });

  function makeIcon(id, className) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    if (className) svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  /* ==========================================================
     Project dossiers
     ========================================================== */
  function openProject(id, trigger) {
    var data = projects[id];
    if (!projectDialog || !data) return;

    projectTrigger = trigger || null;

    var cover = document.getElementById('project-dialog-cover');
    var kicker = document.getElementById('project-dialog-kicker');
    var title = document.getElementById('project-dialog-title');
    var description = document.getElementById('project-dialog-desc');
    var tags = document.getElementById('project-dialog-tags');
    var stackLabel = document.getElementById('project-dialog-stack-label');
    var stack = document.getElementById('project-dialog-stack');
    var links = document.getElementById('project-dialog-links');
    var note = document.getElementById('project-dialog-note');

    if (cover) {
      cover.className = 'project-dialog__cover project-dialog__cover--' + (data.cover || 'generic');
    }
    if (kicker) kicker.textContent = data.kicker || '';
    if (title) title.textContent = data.title || 'Project';
    if (description) description.textContent = data.description || '';

    if (tags) {
      tags.textContent = '';
      (data.tags || []).forEach(function (tag) {
        var li = document.createElement('li');
        li.textContent = tag;
        tags.appendChild(li);
      });
    }

    if (stackLabel && stack) {
      var stackItems = Array.isArray(data.stack) ? data.stack : [];
      stackLabel.hidden = stackItems.length === 0;
      stack.textContent = stackItems.length ? stackItems.join(' / ') : '';
    }

    if (links) {
      links.textContent = '';
      var projectLinks = Array.isArray(data.links) ? data.links : [];
      if (!projectLinks.length) {
        var pending = document.createElement('span');
        pending.className = 'dialog-pending';
        pending.textContent = 'Repository and live demo not published yet';
        links.appendChild(pending);
      } else {
        projectLinks.forEach(function (link, index) {
          var anchor = document.createElement('a');
          anchor.className = 'btn ' + (index === 0 ? 'btn--primary' : 'btn--ghost');
          anchor.href = link.href;
          anchor.target = '_blank';
          anchor.rel = 'noopener noreferrer';
          anchor.appendChild(document.createTextNode(link.label));
          anchor.appendChild(makeIcon('i-arrow-diag', 'icon'));
          links.appendChild(anchor);
        });
      }
    }

    if (note) {
      note.textContent = data.note || '';
      note.hidden = !data.note;
    }

    showDialog(projectDialog);
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest ? event.target.closest('[data-project-open]') : null;
    if (!trigger) return;
    event.preventDefault();
    openProject(trigger.getAttribute('data-project-open'), trigger);
  });

  /* ==========================================================
     Certificate gallery — filters and lightbox
     ========================================================== */
  (function certificates() {
    var grid = document.getElementById('cert-grid');
    if (!grid) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.cert-card'));
    var filters = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var status = document.getElementById('cert-status');
    var dialog = certDialog;
    var dialogImage = document.getElementById('cert-dialog-img');
    var dialogIssuer = document.getElementById('cert-dialog-issuer');
    var dialogTitle = document.getElementById('cert-dialog-title');
    var dialogNote = document.getElementById('cert-dialog-note');
    var dialogPdf = document.getElementById('cert-dialog-pdf');
    var dialogCount = document.getElementById('cert-dialog-count');
    var prevButton = document.getElementById('cert-prev');
    var nextButton = document.getElementById('cert-next');
    var records = [];
    var visible = [];
    var activeIndex = 0;

    cards.forEach(function (card) {
      var image = card.querySelector('.cert-media img');
      var issuer = card.querySelector('.cert-issuer');
      var title = card.querySelector('.cert-body h3');
      var note = card.querySelector('.cert-note');
      var pdf = card.querySelector('.cert-link');
      if (!image || !title || !pdf) return;
      records.push({
        card: card,
        image: image,
        issuer: issuer ? issuer.textContent.trim() : '',
        title: title.textContent.trim(),
        note: note ? note.textContent.trim() : '',
        pdf: pdf.getAttribute('href') || '#'
      });
    });

    visible = records.slice();

    function setStatus(count) {
      if (!status) return;
      status.textContent = 'Showing ' + count + ' document' + (count === 1 ? '' : 's');
    }

    function applyFilter(category) {
      cards.forEach(function (card) {
        var show = category === 'all' || card.getAttribute('data-category') === category;
        card.hidden = !show;
      });

      visible = records.filter(function (record) { return !record.card.hidden; });
      setStatus(visible.length);

      filters.forEach(function (button) {
        var on = button.getAttribute('data-filter') === category;
        button.classList.toggle('is-active', on);
        button.setAttribute('aria-pressed', String(on));
      });

      if (gsap && !reduceQuery.matches) {
        visible.forEach(function (record, index) {
          gsap.fromTo(record.card,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              delay: index * 0.025,
              ease: 'power3.out',
              clearProps: 'opacity,transform'
            });
        });
      }

      refresh();
    }

    filters.forEach(function (button) {
      button.addEventListener('click', function () {
        applyFilter(button.getAttribute('data-filter') || 'all');
      });
    });

    function populate(index) {
      if (!visible.length) return;
      activeIndex = (index + visible.length) % visible.length;
      var record = visible[activeIndex];

      if (dialogImage) {
        dialogImage.setAttribute('src', record.image.getAttribute('src') || '');
        dialogImage.setAttribute('alt', record.image.getAttribute('alt') || record.title);
      }
      if (dialogIssuer) dialogIssuer.textContent = record.issuer;
      if (dialogTitle) dialogTitle.textContent = record.title;
      if (dialogNote) dialogNote.textContent = record.note;
      if (dialogPdf) dialogPdf.setAttribute('href', record.pdf);
      if (dialogCount) dialogCount.textContent = pad(activeIndex + 1) + ' / ' + pad(visible.length);
    }

    function openCertificate(record, trigger) {
      if (!dialog) return;
      var index = visible.indexOf(record);
      if (index < 0) {
        visible = records.slice();
        index = visible.indexOf(record);
      }
      certTrigger = trigger || record.card.querySelector('[data-cert-open]');
      populate(index < 0 ? 0 : index);
      showDialog(dialog);
    }

    document.addEventListener('click', function (event) {
      var trigger = event.target.closest ? event.target.closest('[data-cert-open]') : null;
      if (!trigger) return;
      var card = trigger.closest('.cert-card');
      var record = records.filter(function (item) { return item.card === card; })[0];
      if (record) openCertificate(record, trigger);
    });

    if (prevButton) {
      prevButton.addEventListener('click', function () {
        populate(activeIndex - 1);
      });
    }
    if (nextButton) {
      nextButton.addEventListener('click', function () {
        populate(activeIndex + 1);
      });
    }

    if (dialog) {
      dialog.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          populate(activeIndex + 1);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          populate(activeIndex - 1);
        }
      });
    }

    setStatus(visible.length);
    applyFilter('all');
  })();

  /* ==========================================================
     Copy email
     ========================================================== */
  (function copyEmail() {
    var copyButton = document.getElementById('copy-email');
    if (!copyButton) return;

    var email = copyButton.getAttribute('data-email') || cfg.email || '';
    var message = copyButton.querySelector('.copy-btn__label');
    var resetTimer = 0;
    var status = document.createElement('span');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    document.body.appendChild(status);

    function legacyCopy(text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (error) {
        ok = false;
      }
      document.body.removeChild(area);
      return ok;
    }

    function success() {
      copyButton.classList.add('is-copied');
      copyButton.setAttribute('aria-label', 'Email address copied');
      if (message) message.textContent = 'Copied';
      status.textContent = 'Email address copied to clipboard.';
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        copyButton.classList.remove('is-copied');
        copyButton.setAttribute('aria-label', 'Copy email address');
        if (message) message.textContent = 'Copy email';
        status.textContent = '';
      }, 2400);
    }

    function failure() {
      if (message) message.textContent = 'Select email';
      status.textContent = 'Copying failed. Select the email address instead.';
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(function () {
        if (message) message.textContent = 'Copy email';
      }, 2400);
    }

    copyButton.setAttribute('aria-label', 'Copy email address');
    copyButton.addEventListener('click', function () {
      if (!email) return;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(success).catch(function () {
          if (legacyCopy(email)) success();
          else failure();
        });
      } else if (legacyCopy(email)) {
        success();
      } else {
        failure();
      }
    });
  })();

  /* ==========================================================
     Small polish: keep only one FAQ answer open is not imposed;
     native <details> remains fully keyboard accessible.
     ========================================================== */
})();
