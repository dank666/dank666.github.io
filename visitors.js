/* Visitor map: records one anonymous visit per browser per day and draws
   the aggregated city-level stats on a world map.

   Everything here fails silently. The page keeps the map's place from the
   first paint (an empty frame of the map's height, see the CSS), so nothing
   below it moves when the map is drawn. If the Worker is unreachable (e.g.
   from mainland China, where *.workers.dev is generally blocked), has no
   visits yet, the libraries don't load, or anything else goes wrong, the
   block is hidden again and the rest of the page is untouched. */
(function () {
  'use strict';

  // ---- Configuration ------------------------------------------------------
  // After deploying visitor-worker/, paste its URL here (no trailing slash),
  // e.g. 'https://visitor-map.your-subdomain.workers.dev'.
  // While this is empty the block simply stays hidden.
  var API_BASE = 'https://visitor-map.dank666.workers.dev';

  // Visits are only recorded from the real site. Local previews (localhost,
  // file://, LAN addresses) can read the map but never add to the counts.
  var SITE_ORIGIN = 'https://dank666.github.io';
  var LAST_HIT_KEY = 'visitor-last-hit';
  var REQUEST_TIMEOUT_MS = 6000;
  var ANTARCTICA_ID = '010';

  var root = document.getElementById('visitors');
  var canvas = document.getElementById('visitorCanvas');
  if (!root || !canvas) return;
  if (!API_BASE) { root.hidden = true; return; }

  var state = { topo: null, stats: null, width: 0 };

  function currentLang() {
    var lang = document.documentElement.getAttribute('data-lang');
    return lang === 'zh' || lang === 'de' ? lang : 'en';
  }

  // ---- Network ------------------------------------------------------------
  function fetchJSON(url, options) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, REQUEST_TIMEOUT_MS) : null;
    var opts = Object.assign({}, options);
    if (ctrl) opts.signal = ctrl.signal;
    return fetch(url, opts)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) { clearTimeout(timer); return data; },
            function (err) { clearTimeout(timer); throw err; });
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  // Count this browser at most once per day. The date is only remembered after
  // the Worker acknowledged the hit, so a failed attempt is retried next visit.
  function recordHit() {
    if (!API_BASE || location.origin !== SITE_ORIGIN) return Promise.resolve();
    var last = null;
    try { last = localStorage.getItem(LAST_HIT_KEY); } catch (e) {}
    if (last === today()) return Promise.resolve();
    return fetchJSON(API_BASE + '/hit', { method: 'POST', keepalive: true })
      .then(function () {
        try { localStorage.setItem(LAST_HIT_KEY, today()); } catch (e) {}
      })
      .catch(function () {});
  }

  // ---- Libraries and map data (loaded lazily) ------------------------------
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('failed to load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function loadLibs() {
    // d3-geo's UMD build picks d3-array up from the shared `d3` global.
    var geo = loadScript('vendor/d3-array.min.js').then(function () {
      return loadScript('vendor/d3-geo.min.js');
    });
    var topo = loadScript('vendor/topojson-client.min.js');
    var data = fetchJSON('vendor/countries-110m.json');
    return Promise.all([geo, topo, data]).then(function (r) { return r[2]; });
  }

  // ---- Rendering ------------------------------------------------------------
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(name, attrs) {
    var el = document.createElementNS(SVG_NS, name);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function countryName(code) {
    try {
      var name = new Intl.DisplayNames([currentLang() === 'zh' ? 'zh-CN' : currentLang()], { type: 'region' }).of(code);
      if (name) return name;
    } catch (e) {}
    return code;
  }

  function tipText(p) {
    var country = countryName(p.country);
    var city = p.city;
    var more = p.places - 1;
    if (city && more > 0) {
      city += currentLang() === 'zh' ? ' 等 ' + p.places + ' 处' : currentLang() === 'de' ? ' + ' + more + ' in der Nähe' : ' + ' + more + ' nearby';
    }
    var place = city ? city + ', ' + country : country;
    var n = p.count.toLocaleString();
    if (currentLang() === 'zh') return place + ' · ' + n + ' 次访问';
    if (currentLang() === 'de') return place + ' · ' + n + (p.count === 1 ? ' Besuch' : ' Besuche');
    return place + ' · ' + n + (p.count === 1 ? ' visit' : ' visits');
  }

  // One dot per city area. The geolocation splits a big city into districts a
  // few kilometres apart (Kwai Chung, Hong Kong, Sha Tin), which would all land
  // on the same spot of the map. Busiest first, each place joins the first one
  // of its country within MERGE_KM and adds its count to it.
  var MERGE_KM = 40;

  function distanceKm(a, b) {
    var rad = Math.PI / 180;
    var h = Math.pow(Math.sin((b.lat - a.lat) * rad / 2), 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.pow(Math.sin((b.lon - a.lon) * rad / 2), 2);
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function mergeNearby(points) {
    var merged = [];
    points.slice().sort(function (a, b) { return b.count - a.count; }).forEach(function (p) {
      var home = merged.filter(function (m) { return m.country === p.country && distanceKm(m, p) <= MERGE_KM; })[0];
      if (home) {
        home.count += p.count;
        home.places += 1;
      } else {
        merged.push(Object.assign({ places: 1 }, p));
      }
    });
    return merged;
  }

  // Keep the dots from covering each other: overlapping ones are nudged apart
  // until they only just clear each other (the smaller one moves more), never
  // further than maxShift from their true place. Where that isn't enough, the
  // dots that still touch are drawn smaller.
  function separate(dots, gap, maxShift) {
    function eachOverlap(fn) {
      var sorted = dots.slice().sort(function (a, b) { return a.x - b.x; });
      var widest = dots.reduce(function (m, d) { return Math.max(m, d.r); }, 0);
      var found = false;
      for (var i = 0; i < sorted.length; i++) {
        for (var j = i + 1; j < sorted.length; j++) {
          var a = sorted[i], b = sorted[j];
          if (b.x - a.x > a.r + widest + gap + maxShift) break;
          var dx = b.x - a.x, dy = b.y - a.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          var need = a.r + b.r + gap;
          if (d < need - 0.05) { found = true; fn(a, b, dx, dy, d, need); }
        }
      }
      return found;
    }
    function move(dot, dx, dy) {
      var x = dot.x + dx - dot.x0, y = dot.y + dy - dot.y0;
      var k = Math.min(1, maxShift / (Math.sqrt(x * x + y * y) || 1));
      dot.x = dot.x0 + x * k;
      dot.y = dot.y0 + y * k;
    }
    for (var n = 0; n < 80; n++) {
      var any = eachOverlap(function (a, b, dx, dy, d, need) {
        var ux = d > 0.01 ? dx / d : 1, uy = d > 0.01 ? dy / d : 0;
        var push = need - d, share = b.r / (a.r + b.r);
        move(a, -ux * push * share, -uy * push * share);
        move(b, ux * push * (1 - share), uy * push * (1 - share));
      });
      if (!any) return;
    }
    eachOverlap(function (a, b, dx, dy, d) {
      var k = Math.max(d - gap, 0) / (a.r + b.r);
      if (k >= 1) return;
      a.r = Math.max(a.r * k, 1.2);
      b.r = Math.max(b.r * k, 1.2);
    });
  }

  function render() {
    if (!state.topo || !state.stats || !window.d3 || !window.topojson) return;
    var w = Math.round(canvas.clientWidth);
    if (w < 50) return;
    state.width = w;

    var pad = 8;
    var countries = window.topojson.feature(state.topo, state.topo.objects.countries);
    var land = {
      type: 'FeatureCollection',
      features: countries.features.filter(function (f) { return String(f.id) !== ANTARCTICA_ID; })
    };
    var projection = window.d3.geoNaturalEarth1().fitExtent([[pad, pad], [w - pad, w]], land);
    var path = window.d3.geoPath(projection);
    var b = path.bounds(land);
    var top = b[0][1] - pad;
    var height = b[1][1] - b[0][1] + pad * 2;

    var svg = svgEl('svg', {
      viewBox: '0 ' + top + ' ' + w + ' ' + height,
      role: 'group',
      'aria-label': currentLang() === 'zh' ? '访客世界地图' : currentLang() === 'de' ? 'Weltkarte der Besuche' : 'World map of visitors'
    });

    var g = svgEl('g', {});
    land.features.forEach(function (f) {
      var d = path(f);
      if (d) g.appendChild(svgEl('path', { d: d, 'class': 'visitor-land' }));
    });
    svg.appendChild(g);

    // Radius and opacity both scale with sqrt(count), so one busy city can't
    // swamp the rest. The floor on the denominator keeps a handful of visits
    // from producing one huge dot. The radii follow the width of the map, so a
    // dot covers the same area of the world on a phone as on a desktop.
    var points = mergeNearby(state.stats.points);
    var maxCount = points.reduce(function (m, p) { return Math.max(m, p.count); }, 0);
    var denom = Math.max(maxCount, 20);
    var R_MIN = Math.min(Math.max(w * 0.004, 2), 3);
    var R_MAX = Math.min(Math.max(w * 0.013, 5), 10);

    var tip = document.createElement('div');
    tip.className = 'visitor-tip';
    tip.hidden = true;
    var activeDot = null;

    function hideTip() {
      tip.hidden = true;
      if (activeDot) activeDot.classList.remove('is-active');
      activeDot = null;
    }

    function showTip(dot, p, cx, cy, r) {
      if (activeDot) activeDot.classList.remove('is-active');
      activeDot = dot;
      dot.classList.add('is-active');
      tip.textContent = tipText(p);
      tip.hidden = false;
      var half = tip.offsetWidth / 2;
      var left = Math.min(Math.max(cx, half + 4), w - half - 4);
      tip.style.left = left - half + 'px';
      tip.style.top = Math.max(cy - top - r - tip.offsetHeight - 6, 4) + 'px';
    }

    var dots = [];
    points.forEach(function (p) {
      var xy = projection([p.lon, p.lat]);
      if (!xy) return;
      var t = Math.min(Math.sqrt(p.count / denom), 1);
      dots.push({ p: p, t: t, r: R_MIN + (R_MAX - R_MIN) * t, x: xy[0], y: xy[1], x0: xy[0], y0: xy[1] });
    });
    separate(dots, 1.5, w * 0.008);

    // Busiest first, which is also the order the keyboard goes through them.
    dots.forEach(function (d) {
      var dot = svgEl('circle', {
        cx: d.x.toFixed(1),
        cy: d.y.toFixed(1),
        r: d.r.toFixed(1),
        'fill-opacity': (0.35 + 0.65 * d.t).toFixed(2),
        'class': 'visitor-dot',
        tabindex: '0',
        role: 'img',
        'aria-label': tipText(d.p)
      });
      function show() { showTip(dot, d.p, d.x, d.y, d.r); }
      dot.addEventListener('mouseenter', show);
      dot.addEventListener('mouseleave', hideTip);
      dot.addEventListener('focus', show);
      dot.addEventListener('blur', hideTip);
      dot.addEventListener('click', function (e) { e.stopPropagation(); show(); });
      svg.appendChild(dot);
    });

    svg.addEventListener('click', hideTip);

    // The first drawing fades in over the empty frame; later ones (resize,
    // language) just replace it.
    if (!canvas.classList.contains('is-drawn')) svg.setAttribute('class', 'is-new');
    canvas.textContent = '';
    canvas.appendChild(svg);
    canvas.appendChild(tip);
    canvas.classList.add('is-drawn');
  }

  function showStats(stats) {
    document.getElementById('visitorTotal').textContent = stats.total.toLocaleString();
    document.getElementById('visitorCountries').textContent = stats.countries.toLocaleString();
  }

  function normalize(raw) {
    if (!raw || !Array.isArray(raw.points)) return null;
    var points = raw.points.filter(function (p) {
      return p && isFinite(p.lat) && isFinite(p.lon) && isFinite(p.count) && p.count > 0 && typeof p.country === 'string';
    }).map(function (p) {
      return { city: typeof p.city === 'string' ? p.city : '', country: p.country, lat: +p.lat, lon: +p.lon, count: +p.count };
    });
    var total = isFinite(raw.total) ? +raw.total : 0;
    if (!points.length || total <= 0) return null;
    return { total: total, countries: isFinite(raw.countries) ? +raw.countries : 0, points: points };
  }

  // ---- Boot -----------------------------------------------------------------
  var started = false;
  function start() {
    if (started) return;
    started = true;

    // Wait for our own hit (if any) so it shows up in the numbers below, but
    // not for long: on a network that can't reach the Worker the hit would
    // otherwise burn a full timeout before /stats even starts.
    var hitSettled = Promise.race([hit, new Promise(function (r) { setTimeout(r, 2500); })]);
    var stats = hitSettled.then(function () { return fetchJSON(API_BASE + '/stats'); }).then(normalize);
    Promise.all([stats, loadLibs()])
      .then(function (r) {
        if (!r[0]) { root.hidden = true; return; }
        state.stats = r[0];
        state.topo = r[1];
        showStats(state.stats);
        render();
      })
      .catch(function () { root.hidden = true; });
  }

  var hit = recordHit();

  // Load lazily, once the reader is getting near, and never before the page
  // itself has finished loading, so the map's data (about 60 KB) does not
  // compete with the first screen.
  function startAfterLoad() {
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        startAfterLoad();
      }
    }, { rootMargin: '600px 0px' });
    io.observe(root);
  } else {
    startAfterLoad();
  }

  // Redraw on width changes and on EN/中 switch (tooltip text and country
  // names are generated in JS; everything else follows CSS).
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () {
      if (state.stats && Math.abs(canvas.clientWidth - state.width) > 1) render();
    }).observe(canvas);
  }
  if ('MutationObserver' in window) {
    new MutationObserver(function () { render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  }
})();
