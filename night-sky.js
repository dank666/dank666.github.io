/* The night sky behind the top of the homepage, in dark mode only: the same
   stars as on the Constellation page (one for each day the plan got done), in
   the same arrangement, very faint.

   The stars light up once, in the order of their days, and then stay still.
   They fade out wherever there is text. Beside the text there is room for the
   constellation only on a wide window; on a narrower one its stars are spread
   over the whole area, without the lines. In light mode nothing is loaded or
   drawn, and if the Worker does not answer the page simply has no stars. */
(function () {
  'use strict';

  var API_BASE = 'https://constellation-log.dank666.workers.dev';

  var hero = document.querySelector('.hero');
  if (!hero || !window.fetch) return;

  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- The arrangement: the same formulas as in constellation.js ------------

  var GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  var RADIUS_K = 0.46 / Math.sqrt(365);
  var MAX_RADIUS = 0.48;
  var JITTER = 0.055;
  var ZOOM_FILL = 0.3;
  var ZOOM_MAX = 4;
  var MILESTONES = [7, 30, 100, 200, 365, 500, 1000];

  function hashString(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
    return h;
  }

  function random(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Places relative to the centre of the spiral; `from` is the earlier star
  // that a star is joined to (the nearest one).
  function arrange(days) {
    var n = days.length;
    var zoom = Math.max(1, Math.min(ZOOM_MAX, ZOOM_FILL / (RADIUS_K * Math.sqrt(n) + 0.03)));
    var stars = days.map(function (day, i) {
      var rnd = random(hashString(day.date));
      var r = Math.min(MAX_RADIUS, RADIUS_K * Math.sqrt(i + 1));
      var angle = (i + 1) * GOLDEN_ANGLE;
      return {
        x: zoom * (r * Math.cos(angle) + (rnd() - 0.5) * JITTER),
        y: zoom * (r * Math.sin(angle) + (rnd() - 0.5) * JITTER),
        milestone: MILESTONES.indexOf(i + 1) !== -1,
        from: null
      };
    });
    stars.forEach(function (s, i) {
      var nearest = Infinity;
      for (var j = 0; j < i; j++) {
        var d = Math.pow(s.x - stars[j].x, 2) + Math.pow(s.y - stars[j].y, 2);
        if (d < nearest) { nearest = d; s.from = stars[j]; }
      }
    });
    return stars;
  }

  // ---- Drawing ---------------------------------------------------------------

  var STAR = '214, 224, 255';
  var GOLD = '255, 226, 158'; // the 7th, 30th, 100th … star
  var LIGHT_UP_MS = 1800;     // from the first star to the last
  var FADE_MS = 500;          // each star

  var canvas = null, ctx = null, stars = null, dust = null;
  var width = 0, height = 0, textBoxes = [];
  var startedAt = 0, frame = 0, requested = false;

  function measure() {
    var box = hero.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    width = document.documentElement.clientWidth;
    height = box.height;
    canvas.style.left = -box.left + 'px';
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // One box for each line of text, and for the portrait and the cipher.
    var range = document.createRange();
    textBoxes = [];
    hero.querySelectorAll('.hero-text > *, .avatar-wrap, .dancing-men').forEach(function (el) {
      range.selectNodeContents(el);
      Array.prototype.forEach.call(range.getClientRects(), function (r) {
        if (r.width > 1) textBoxes.push({ x: r.left, y: r.top - box.top, w: r.width, h: r.height });
      });
    });
  }

  function dot(x, y, r, colour, alpha) {
    ctx.fillStyle = 'rgba(' + colour + ', ' + alpha + ')';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 0 for a star touching the text, 1 from a little distance on.
  function clearOfText(x, y) {
    var nearest = Infinity;
    textBoxes.forEach(function (b) {
      var dx = Math.max(b.x - x, 0, x - b.x - b.w);
      var dy = Math.max(b.y - y, 0, y - b.y - b.h);
      nearest = Math.min(nearest, Math.sqrt(dx * dx + dy * dy));
    });
    return Math.max(0, Math.min(1, (nearest - 10) / 12));
  }

  function draw(now) {
    var elapsed = reduceMotion ? Infinity : now - startedAt;
    var step = LIGHT_UP_MS / Math.max(1, stars.length - 1);
    var wide = width >= 1100;
    // The size of the square around the spiral, and where its centre sits.
    var sx = wide ? Math.min(560, height * 1.2, width * 0.37) : width * 1.6;
    var sy = wide ? sx : height * 1.5;
    var cx = wide ? Math.max(width * 0.84, width / 2 + 445) : width / 2;
    var cy = wide ? height * 0.46 : height / 2;

    stars.forEach(function (s, i) {
      s.px = cx + s.x * sx;
      s.py = cy + s.y * sy;
      s.on = Math.max(0, Math.min(1, (elapsed - i * step) / FADE_MS));
      s.clear = clearOfText(s.px, s.py);
    });

    ctx.clearRect(0, 0, width, height);

    var all = Math.min(1, elapsed / LIGHT_UP_MS);
    dust.forEach(function (p) { dot(p.x * width, p.y * height, p.r, STAR, p.a * all); });

    if (wide) {
      ctx.lineWidth = 1;
      stars.forEach(function (s) {
        var f = s.from;
        if (!f || !s.on) return;
        ctx.strokeStyle = 'rgba(' + STAR + ', ' + 0.2 * Math.min(s.clear, f.clear) + ')';
        ctx.beginPath();
        ctx.moveTo(f.px, f.py);
        ctx.lineTo(f.px + (s.px - f.px) * s.on, f.py + (s.py - f.py) * s.on);
        ctx.stroke();
      });
    }

    // Rub out the dust and the lines behind the text, with a soft edge (the
    // shadow of a box drawn far off the canvas).
    var dpr = window.devicePixelRatio || 1;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 22 * dpr;
    ctx.shadowOffsetX = 9999 * dpr;
    textBoxes.forEach(function (b) { ctx.fillRect(b.x - 9999 - 12, b.y - 6, b.w + 24, b.h + 12); });
    ctx.restore();

    stars.forEach(function (s) {
      var alpha = s.on * s.clear;
      if (!alpha) return;
      var colour = s.milestone ? GOLD : STAR;
      var r = s.milestone ? 2.2 : 1.5;
      var glow = ctx.createRadialGradient(s.px, s.py, 0, s.px, s.py, r * 5);
      glow.addColorStop(0, 'rgba(' + colour + ', ' + 0.35 * alpha + ')');
      glow.addColorStop(1, 'rgba(' + colour + ', 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(s.px - r * 5, s.py - r * 5, r * 10, r * 10);
      dot(s.px, s.py, r, colour, 0.85 * alpha);
    });

    frame = elapsed < LIGHT_UP_MS + FADE_MS ? requestAnimationFrame(draw) : 0;
  }

  function redraw() {
    if (!canvas || canvas.hidden) return;
    measure();
    if (!frame) frame = requestAnimationFrame(draw);
  }

  // ---- Switching on and off with the theme -------------------------------------

  function isDark() {
    var chosen = document.documentElement.getAttribute('data-theme');
    return chosen ? chosen === 'dark' : systemDark.matches;
  }

  function build(days) {
    if (!days.length) return;
    stars = arrange(days);
    var rnd = random(1337);
    dust = [];
    for (var i = 0; i < 90; i++) dust.push({ x: rnd(), y: rnd(), r: 0.4 + rnd() * 0.5, a: 0.12 + rnd() * 0.25 });
    canvas = document.createElement('canvas');
    canvas.className = 'night-sky';
    canvas.setAttribute('aria-hidden', 'true');
    ctx = canvas.getContext('2d');
    hero.insertBefore(canvas, hero.firstChild);
    canvas.hidden = !isDark();
    startedAt = performance.now();
    redraw();
    // The text moves when the language, the window or the fonts change.
    if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(hero);
    window.addEventListener('resize', redraw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
  }

  function update() {
    if (canvas) {
      canvas.hidden = !isDark();
      redraw();
    } else if (isDark() && !requested) {
      requested = true;
      fetch(API_BASE + '/checkins')
        .then(function (res) { return res.ok ? res.json() : { days: [] }; })
        .then(function (data) { build(data.days || []); })
        .catch(function () {});
    }
  }

  new MutationObserver(update)
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-lang'] });
  if (systemDark.addEventListener) systemDark.addEventListener('change', update);
  update();
})();
