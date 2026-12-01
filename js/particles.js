/* ============================================================
   AYUSHVERSE — Hero particle constellation
   Canvas 2D. Pauses off-screen, respects reduced motion.
   ============================================================ */
(function () {
  'use strict';

  var canvas = document.getElementById('hero-canvas');
  var hero = document.getElementById('hero');
  if (!canvas || !hero || !canvas.getContext) return;

  var ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceQuery.matches;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var nodes = [];
  var pointer = { x: 0, y: 0, active: false };
  var running = false;
  var inView = true;
  var frame = 0;
  var lastTime = 0;

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function nodeCount() {
    var area = width * height;
    var count = Math.round(area / 23500);
    return Math.max(30, Math.min(108, count));
  }

  function makeNode() {
    var red = Math.random() < 0.14;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: random(-0.18, 0.18),
      vy: random(-0.16, 0.16),
      r: red ? random(1.1, 2.1) : random(0.55, 1.5),
      red: red,
      alpha: random(0.35, 0.9),
      phase: Math.random() * Math.PI * 2,
      twinkle: random(0.004, 0.012)
    };
  }

  function seed() {
    var count = nodeCount();
    nodes = [];
    for (var i = 0; i < count; i += 1) nodes.push(makeNode());
  }

  function sizeCanvas() {
    var rect = hero.getBoundingClientRect();
    width = Math.max(0, Math.round(rect.width));
    height = Math.max(0, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();

    if (reduce) drawStatic();
  }

  function connectionDistance() {
    return Math.max(92, Math.min(168, Math.min(width, height) * 0.17));
  }

  function draw(now) {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);

    var maxDistance = connectionDistance();
    var maxSq = maxDistance * maxDistance;
    var step = lastTime ? Math.min((now - lastTime) / 16.667, 2.2) : 1;
    lastTime = now;

    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];

      if (!reduce) {
        node.x += node.vx * step;
        node.y += node.vy * step;
        node.phase += node.twinkle;

        if (pointer.active) {
          var pdx = node.x - pointer.x;
          var pdy = node.y - pointer.y;
          var pdist = Math.sqrt(pdx * pdx + pdy * pdy) || 1;
          if (pdist < 190) {
            var force = (1 - pdist / 190) * 0.045;
            node.vx += (pdx / pdist) * force;
            node.vy += (pdy / pdist) * force;
          }
        }

        node.vx = Math.max(-0.55, Math.min(0.55, node.vx * 0.997));
        node.vy = Math.max(-0.55, Math.min(0.55, node.vy * 0.997));

        if (node.x < -12) node.x = width + 12;
        if (node.x > width + 12) node.x = -12;
        if (node.y < -12) node.y = height + 12;
        if (node.y > height + 12) node.y = -12;
      }
    }

    /* lines */
    ctx.lineWidth = 0.65;
    for (var a = 0; a < nodes.length; a += 1) {
      var na = nodes[a];
      for (var b = a + 1; b < nodes.length; b += 1) {
        var nb = nodes[b];
        var dx = na.x - nb.x;
        var dy = na.y - nb.y;
        var distSq = dx * dx + dy * dy;
        if (distSq > maxSq) continue;

        var closeness = 1 - distSq / maxSq;
        var alpha = closeness * 0.2;
        var isRed = na.red || nb.red;

        ctx.strokeStyle = isRed
          ? 'rgba(255, 32, 56, ' + (alpha * 1.5).toFixed(3) + ')'
          : 'rgba(203, 207, 216, ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.stroke();
      }
    }

    /* pointer tether */
    if (pointer.active && !reduce) {
      for (var c = 0; c < nodes.length; c += 1) {
        var nc = nodes[c];
        var qx = nc.x - pointer.x;
        var qy = nc.y - pointer.y;
        var qd = Math.sqrt(qx * qx + qy * qy);
        if (qd > 210) continue;
        var qa = (1 - qd / 210) * 0.26;
        ctx.strokeStyle = 'rgba(255, 32, 56, ' + qa.toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(nc.x, nc.y);
        ctx.stroke();
      }
    }

    /* nodes */
    for (var n = 0; n < nodes.length; n += 1) {
      var point = nodes[n];
      var flicker = reduce ? 1 : 0.72 + Math.sin(point.phase) * 0.28;
      var alphaNode = point.alpha * flicker;

      if (point.red) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(255, 32, 56, 0.55)';
        ctx.fillStyle = 'rgba(255, 32, 56, ' + alphaNode.toFixed(3) + ')';
      } else {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(226, 229, 235, ' + (alphaNode * 0.8).toFixed(3) + ')';
      }

      ctx.beginPath();
      ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  function loop(now) {
    if (!running) return;
    draw(now);
    frame = requestAnimationFrame(loop);
  }

  function start() {
    if (reduce || running) return;
    running = true;
    lastTime = 0;
    frame = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function drawStatic() {
    if (!width || !height) return;
    draw(0);
  }

  function updateVisibility() {
    if (reduce) {
      drawStatic();
      return;
    }
    if (inView && !document.hidden) start();
    else stop();
  }

  sizeCanvas();

  if (!reduce) {
    start();
  } else {
    drawStatic();
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { inView = entry.isIntersecting; });
      updateVisibility();
    }, { threshold: 0 });
    observer.observe(hero);
  }

  document.addEventListener('visibilitychange', updateVisibility);

  var resizeTimer = 0;
  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      var wasRunning = running;
      stop();
      sizeCanvas();
      if (reduce) drawStatic();
      else if (wasRunning) start();
    }, 160);
  }

  if ('ResizeObserver' in window) {
    var resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(hero);
  } else {
    window.addEventListener('resize', onResize, { passive: true });
  }

  hero.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch' || reduce) return;
    var rect = hero.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
  }, { passive: true });

  hero.addEventListener('pointerleave', function () { pointer.active = false; });

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', function (event) {
      reduce = event.matches;
      if (reduce) {
        stop();
        pointer.active = false;
        drawStatic();
      } else {
        updateVisibility();
      }
    });
  }
})();
