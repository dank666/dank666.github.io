/* Home page: the sheets (details opened from the tiles) and the live
   miniature lattice in the demo tile. */
(function () {
  'use strict';

  // ---- Sheets ----------------------------------------------------------------
  // A link to anything inside a sheet (#research, #education, #paper-geo …)
  // opens that sheet at that place; the address keeps the old section links
  // working. Closing it (×, Esc, a click beside it) takes the address back.
  var sheets = Array.prototype.slice.call(document.querySelectorAll('dialog.sheet'));
  var fromPage = false; // the open sheet was opened by a link on this page

  function find(id) {
    var el = id && document.getElementById(id);
    var sheet = el && el.closest('dialog.sheet');
    return sheet ? { sheet: sheet, target: el } : null;
  }

  function currentId() {
    try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; }
  }

  function route() {
    var id = currentId();
    var found = find(id);
    sheets.forEach(function (d) {
      if (d.open && (!found || d !== found.sheet)) d.close();
    });
    if (!found) {
      fromPage = false;
      var el = id && document.getElementById(id);
      if (el) el.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (!found.sheet.open) found.sheet.showModal();
    var scroller = found.sheet.querySelector('.sheet-scroll');
    var first = scroller.querySelector('.section, .sheet-paper');
    if (found.target === first) scroller.scrollTop = 0;
    else found.target.scrollIntoView({ block: 'start' });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && find(a.getAttribute('href').slice(1)) && !find(currentId())) fromPage = true;
  });

  sheets.forEach(function (d) {
    d.querySelector('.sheet-close').addEventListener('click', function () { d.close(); });
    // A click on the backdrop lands on the dialog itself.
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () {
      var found = find(currentId());
      if (!found || found.sheet !== d) return;
      if (fromPage) {
        fromPage = false;
        history.back();
      } else {
        history.replaceState(null, '', location.pathname + location.search);
      }
    });
  });

  // The gallery lightbox lives in <body>, under an open (modal) sheet: move it
  // into the sheet, and let Esc close only the lightbox when it is showing.
  document.addEventListener('click', function (e) {
    var img = e.target.closest && e.target.closest('.project-gallery img');
    var d = img && img.closest('dialog.sheet');
    var overlay = document.querySelector('.lightbox-overlay');
    if (d && overlay && overlay.parentNode !== d) d.appendChild(overlay);
  });
  var escForLightbox = false;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') escForLightbox = !!document.querySelector('.lightbox-overlay.visible');
  }, true);
  sheets.forEach(function (d) {
    d.addEventListener('cancel', function (e) {
      if (escForLightbox) { e.preventDefault(); escForLightbox = false; }
    });
  });

  window.addEventListener('hashchange', route);
  route();

  // ---- The miniature lattice ------------------------------------------------
  // "Living beings and water" (Ganter & Wille), the demo's classic example:
  // pointing at a concept lights up everything above and below it.
  var box = document.getElementById('miniLattice');
  if (!box) return;

  // The lattice is always the same, so it was laid out once with
  // lattice-core.js and is stored here: the home page loads no lattice code.
  // Context (objects as their attributes, 9 attributes):
  //   [0,1,6] [0,1,6,7] [0,1,2,6,7] [0,2,6,7,8] [0,1,3,5] [0,1,2,3,5] [0,2,3,4] [0,2,3,5]
  // To redo it: LatticeCore.layout(LatticeCore.analyze(table, 8, 9, 'classical')).
  // LEVEL: row of each concept, 0 at the top. X: across, 0 to 1 (times SPAN).
  // COVERS: [lower, upper] pairs of neighbouring concepts.
  var LEVELS = 6, SPAN = 5;
  var LEVEL = [5, 4, 4, 4, 3, 3, 3, 2, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 0];
  var X = [0.5, 0.7, 0.5, 0.3, 0.5, 0.9, 0.7, 0.5, 0.3, 0.1, 0.9, 0.7, 0.1, 0.3, 0.8, 0.2, 0.6, 0.4, 0.5];
  var COVERS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7], [2, 6], [3, 7], [3, 8], [3, 9], [4, 13], [5, 10],
    [5, 11], [6, 11], [6, 17], [7, 16], [7, 17], [8, 12], [8, 16], [9, 12], [9, 13], [10, 14], [10, 16], [11, 14],
    [12, 15], [13, 15], [13, 17], [14, 18], [15, 18], [16, 18], [17, 18]];
  var n = LEVEL.length;

  var up = [], down = [], i;
  for (i = 0; i < n; i++) { up.push([]); down.push([]); }
  COVERS.forEach(function (c) { up[c[0]].push(c[1]); down[c[1]].push(c[0]); });
  function reach(start, adj) {
    var seen = {}, stack = [start];
    while (stack.length) {
      var x = stack.pop();
      if (seen[x]) continue;
      seen[x] = true;
      adj[x].forEach(function (y) { stack.push(y); });
    }
    return seen;
  }

  var NS = 'http://www.w3.org/2000/svg';
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    parent.appendChild(e);
    return e;
  }

  var svg = el('svg', {}, box);
  var edges = [], nodes = [];

  function draw() {
    var w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    edges = []; nodes = [];
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var pad = 6;
    var rowH = (h - 2 * pad) / (LEVELS - 1);
    var colW = Math.min(rowH * 1.9, (w - 2 * pad) / SPAN);
    function px(k) { return w / 2 + (X[k] * SPAN - SPAN / 2) * colW; }
    function py(k) { return pad + LEVEL[k] * rowH; }
    var gE = el('g', {}, svg), gN = el('g', {}, svg);
    COVERS.forEach(function (c) {
      edges.push({ a: c[0], b: c[1], el: el('line', { class: 'mini-edge', x1: px(c[0]), y1: py(c[0]), x2: px(c[1]), y2: py(c[1]) }, gE) });
    });
    for (var k = 0; k < n; k++) {
      nodes.push(el('circle', { class: 'mini-node', cx: px(k), cy: py(k), r: 3.6, 'data-k': k }, gN));
    }
  }

  function focus(k) {
    box.classList.toggle('has-focus', k !== null);
    var ups = k === null ? {} : reach(k, up), downs = k === null ? {} : reach(k, down);
    nodes.forEach(function (c, j) {
      c.classList.toggle('is-on', !!(ups[j] || downs[j]));
      c.classList.toggle('is-here', j === k);
    });
    edges.forEach(function (e) {
      e.el.classList.toggle('is-on', !!((ups[e.a] && ups[e.b]) || (downs[e.a] && downs[e.b])));
    });
  }

  // The nearest concept to the pointer, so the small dots are easy to hit.
  box.addEventListener('pointermove', function (e) {
    var r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    var best = null, bestD = 22 * 22;
    nodes.forEach(function (c, j) {
      var dx = c.cx.baseVal.value - x, dy = c.cy.baseVal.value - y, d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = j; }
    });
    focus(best);
  });
  box.addEventListener('pointerleave', function () { focus(null); });
  box.addEventListener('click', function () {
    var link = box.closest('.tile').querySelector('.tile-link');
    if (link) link.click();
  });

  draw();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(box);
})();
