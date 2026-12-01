/* ============================================================
   AYUSHVERSE — Live GitHub data
   Public API, session cache, honest failures, contribution visual.
   ============================================================ */
(function () {
  'use strict';

  var cfg = (window.AYUSH && window.AYUSH.config) || {};
  var user = cfg.githubUser || 'SymbioteX01';
  var API = 'https://api.github.com/users/' + user;
  var CACHE_TTL = 20 * 60 * 1000;
  var cacheRoot = cfg.githubCacheKey || 'ayushverse:github:v1';

  function readCache(key) {
    try {
      var raw = window.sessionStorage.getItem(key);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.time || Date.now() - parsed.time > CACHE_TTL) return null;
      return parsed.data;
    } catch (error) {
      return null;
    }
  }

  function writeCache(key, data) {
    try {
      window.sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), data: data }));
    } catch (error) { /* private mode may refuse storage */ }
  }

  function getJSON(url, key) {
    var cached = readCache(key);
    if (cached) return Promise.resolve(cached);

    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = controller ? window.setTimeout(function () { controller.abort(); }, 9000) : 0;

    return fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) {
        if (!response.ok) throw new Error('GitHub responded with ' + response.status);
        return response.json();
      })
      .then(function (data) {
        writeCache(key, data);
        return data;
      })
      .finally(function () {
        if (timer) window.clearTimeout(timer);
      });
  }

  function makeIcon(id, className) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    if (className) svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  function formatPushed(value) {
    if (!value) return 'Recently pushed';
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Recently pushed';
    try {
      return 'Pushed ' + new Intl.DateTimeFormat('en-IN', {
        month: 'short',
        year: 'numeric'
      }).format(date);
    } catch (error) {
      return 'Pushed ' + date.getFullYear();
    }
  }

  /* ==========================================================
     Profile stats
     ========================================================== */
  var source = document.querySelector('.gh-source');
  var statsReady = false;

  function setStat(name, value) {
    var el = document.querySelector('[data-gh-stat="' + name + '"]');
    if (el) el.textContent = String(value);
  }

  function markApiFailure() {
    if (source) {
      source.classList.add('is-error');
      var text = source.lastChild;
      if (text && text.nodeType === 3) text.textContent = ' GitHub API unavailable right now';
      else source.textContent = 'GitHub API unavailable right now';
    }
  }

  getJSON(API, cacheRoot + ':user')
    .then(function (profile) {
      statsReady = true;
      setStat('repos', typeof profile.public_repos === 'number' ? profile.public_repos : '—');
      setStat('followers', typeof profile.followers === 'number' ? profile.followers : '—');
      setStat('following', typeof profile.following === 'number' ? profile.following : '—');
    })
    .catch(function () {
      if (!statsReady) markApiFailure();
    });

  /* ==========================================================
     Repository cards
     ========================================================== */
  var repoBox = document.getElementById('gh-repos');

  function repoFallback(message) {
    if (!repoBox) return;
    repoBox.textContent = '';
    repoBox.setAttribute('aria-busy', 'false');

    var wrap = document.createElement('div');
    wrap.className = 'gh-fallback';

    var text = document.createElement('p');
    text.textContent = message;
    wrap.appendChild(text);

    var link = document.createElement('a');
    link.href = 'https://github.com/' + user + '?tab=repositories';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Browse the repositories on GitHub';
    wrap.appendChild(link);

    repoBox.appendChild(wrap);
  }

  function makeRepoCard(repo, index) {
    var card = document.createElement('a');
    card.className = 'repo-card';
    card.href = repo.html_url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.style.setProperty('--i', String(index));

    var top = document.createElement('div');
    top.className = 'repo-card__top';

    var language = document.createElement('span');
    language.className = 'repo-lang';
    var dot = document.createElement('i');
    dot.setAttribute('aria-hidden', 'true');
    language.appendChild(dot);
    language.appendChild(document.createTextNode(repo.language || 'Repository'));

    var pushed = document.createElement('span');
    pushed.className = 'repo-pushed';
    pushed.textContent = formatPushed(repo.pushed_at);

    top.appendChild(language);
    top.appendChild(pushed);

    var name = document.createElement('h3');
    name.className = 'repo-card__name';
    name.textContent = repo.name;

    var description = document.createElement('p');
    description.className = 'repo-card__desc';
    description.textContent = repo.description || 'No description provided.';

    var meta = document.createElement('div');
    meta.className = 'repo-card__meta';

    var stars = document.createElement('span');
    stars.textContent = 'Stars ' + (repo.stargazers_count || 0);
    var forks = document.createElement('span');
    forks.textContent = 'Forks ' + (repo.forks_count || 0);

    meta.appendChild(stars);
    meta.appendChild(forks);
    meta.appendChild(makeIcon('i-arrow-diag', 'icon'));

    card.appendChild(top);
    card.appendChild(name);
    card.appendChild(description);
    card.appendChild(meta);
    return card;
  }

  if (repoBox) {
    getJSON(API + '/repos?per_page=100&sort=pushed', cacheRoot + ':repos')
      .then(function (list) {
        if (!Array.isArray(list)) throw new Error('Unexpected repository response');
        var repos = list
          .filter(function (repo) { return !repo.fork; })
          .sort(function (a, b) { return new Date(b.pushed_at) - new Date(a.pushed_at); })
          .slice(0, cfg.repoLimit || 6);

        if (!repos.length) {
          repoFallback('No public repositories were returned by the GitHub API.');
          return;
        }

        repoBox.textContent = '';
        repos.forEach(function (repo, index) {
          repoBox.appendChild(makeRepoCard(repo, index));
        });
        repoBox.setAttribute('aria-busy', 'false');
      })
      .catch(function () {
        repoFallback('Live repository data could not be loaded right now.');
      });
  }

  /* ==========================================================
     Contribution visual
     ========================================================== */
  (function contributionGraph() {
    var img = document.getElementById('gh-graph-img');
    var graph = document.getElementById('gh-graph');
    var state = document.getElementById('gh-graph-state');
    var message = document.getElementById('gh-graph-msg');
    if (!img || !graph) return;

    var requested = false;

    function fail() {
      var skeleton = graph.querySelector('.gh-graph__skeleton');
      if (skeleton) skeleton.hidden = true;
      img.hidden = true;
      if (state) {
        state.textContent = 'Visual unavailable';
        state.classList.remove('is-live');
      }
      if (message) {
        message.hidden = false;
        message.textContent = '';
        message.appendChild(document.createTextNode('The contribution visual is unavailable right now. '));
        var link = document.createElement('a');
        link.href = 'https://github.com/' + user;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'View contribution activity on GitHub';
        message.appendChild(link);
        message.appendChild(document.createTextNode('.'));
      }
    }

    function load() {
      if (requested) return;
      requested = true;

      img.addEventListener('load', function () {
        if (!img.naturalWidth) {
          fail();
          return;
        }
        img.hidden = false;
        var skeleton = graph.querySelector('.gh-graph__skeleton');
        if (skeleton) skeleton.hidden = true;
        if (message) message.hidden = true;
        if (state) {
          state.textContent = 'Live visual';
          state.classList.add('is-live');
        }
      }, { once: true });

      img.addEventListener('error', fail, { once: true });
      img.src = 'https://ghchart.rshah.org/ff2038/' + encodeURIComponent(user);
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            load();
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '320px 0px' });
      observer.observe(graph);
    } else {
      load();
    }
  })();
})();
