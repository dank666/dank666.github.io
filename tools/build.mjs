#!/usr/bin/env node
// Regenerates the data-driven parts of index.html from data/content.mjs.
//
//   node tools/build.mjs           rewrite index.html
//   node tools/build.mjs --check   change nothing; exit 1 if index.html is out of date
//
// No dependencies. Each generated block sits between a pair of comments
//   <!-- BEGIN GENERATED: name … -->   and   <!-- END GENERATED: name -->
// and is replaced wholesale, so never hand-edit inside those markers.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as data from '../data/content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INDEX = path.join(root, 'index.html');
const CHECK = process.argv.includes('--check');

// ---- helpers ---------------------------------------------------------------
// German (de) is optional: a text without it shows its English on the German
// page, and the build lists those places as a reminder instead of failing.
const LANGS = ['en', 'zh', 'de'];
const missingDe = [];

function hasDe(value) {
  return typeof value.de === 'string' && value.de.trim() !== '';
}

function text(value, lang) {
  return lang === 'de' && !hasDe(value) ? value.en : value[lang];
}

function need(pair, where) {
  const ok = pair && typeof pair.en === 'string' && typeof pair.zh === 'string' && pair.en.trim() && pair.zh.trim();
  if (!ok) throw new Error(`${where}: needs a non-empty "en" AND "zh" text`);
  if (!hasDe(pair)) missingDe.push(where);
  return pair;
}

function indent(text, n) {
  const pad = ' '.repeat(n);
  return text.split('\n').map((l) => (l ? pad + l : l)).join('\n');
}

// Attribute values: escape quotes and any bare "&".
function attr(value) {
  return String(value)
    .replace(/&(?!amp;|lt;|gt;|quot;|#\d+;)/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/\r?\n/g, '&#10;');
}

// <span class="lang-en">EN</span><span class="lang-zh">ZH</span><span class="lang-de">DE</span> (for use inside another element)
function spans(value) {
  return LANGS.map((lang) => `<span class="lang-${lang}">${text(value, lang)}</span>`).join('');
}

// <tag class="cls lang-en">EN</tag>, then the same tag for zh and for de, one per line
function pair(tag, cls, value) {
  const c = (lang) => [cls, `lang-${lang}`].filter(Boolean).join(' ');
  return LANGS.map((lang) => `<${tag} class="${c(lang)}">${text(value, lang)}</${tag}>`).join('\n');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_DE = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];

// ---- News ---------------------------------------------------------------------
function renderNews() {
  const item = (n, i) => {
    const m = /^(\d{4})-(\d{2})$/.exec(n.date || '');
    if (!m || +m[2] < 1 || +m[2] > 12) throw new Error(`news[${i}].date: expected 'YYYY-MM', got ${JSON.stringify(n.date)}`);
    need(n.text, `news[${i}].text`);
    return [
      '<div class="timeline-item">',
      `  <div class="timeline-meta lang-en"><span>${MONTHS[+m[2] - 1]} ${m[1]}</span></div>`,
      `  <div class="timeline-meta lang-zh"><span>${m[1]} 年 ${+m[2]} 月</span></div>`,
      `  <div class="timeline-meta lang-de"><span>${MONTHS_DE[+m[2] - 1]} ${m[1]}</span></div>`,
      indent(pair('p', '', n.text), 2),
      '</div>'
    ].join('\n');
  };
  const items = data.news.map(item);
  const shown = items.slice(0, data.NEWS_VISIBLE);
  const rest = items.slice(data.NEWS_VISIBLE);

  let html = `<div class="timeline">\n${indent(shown.join('\n'), 2)}`;
  if (rest.length) {
    html += `\n  <div class="timeline-more" id="newsMore" hidden>\n${indent(rest.join('\n'), 4)}\n  </div>`;
  }
  html += '\n</div>';
  if (rest.length) {
    html += `

<button class="show-more-btn" id="newsToggle" type="button" aria-expanded="false" aria-controls="newsMore" data-state="collapsed">
  <span class="label-show"><span class="lang-en">Show earlier updates</span><span class="lang-zh">显示更早的动态</span><span class="lang-de">Frühere Meldungen anzeigen</span></span>
  <span class="label-hide"><span class="lang-en">Hide earlier updates</span><span class="lang-zh">收起</span><span class="lang-de">Frühere Meldungen ausblenden</span></span>
</button>`;
  }
  return html;
}

// ---- Papers: a tile each on the page, and a sheet each with the details --------------
const STATUS = {
  'in-preparation': { en: 'In preparation', zh: '撰写中', de: 'In Vorbereitung' },
  'under-review': { en: 'Under review', zh: '审稿中', de: 'In Begutachtung' },
  preprint: { en: 'Preprint', zh: '预印本', de: 'Preprint' },
  published: { en: 'Published', zh: '已发表', de: 'Veröffentlicht' }
};

// key in `links`, then its label in English, Chinese and German
const LINK_KINDS = [
  ['pdf', 'PDF', 'PDF', 'PDF'],
  ['arxiv', 'arXiv', 'arXiv', 'arXiv'],
  ['code', 'Code', '代码', 'Code'],
  ['data', 'Data', '数据', 'Daten'],
  ['bibtex', 'BibTeX', 'BibTeX', 'BibTeX']
];

function renderLinks(links = {}) {
  const buttons = LINK_KINDS.map(([key, en, zh, de]) => {
    const value = String(links[key] || '').trim();
    const label = en === zh && en === de ? en : spans({ en, zh, de });
    if (!value) {
      if (!data.SHOW_PLACEHOLDER_LINKS) return '';
      return `<span class="pub-btn is-soon" aria-disabled="true" title="Available after publication / 论文发表后提供">${label}</span>`;
    }
    if (key === 'bibtex') {
      return `<button class="pub-btn" type="button" data-bibtex="${attr(value)}"><span class="pub-btn-label">${label}</span><span class="pub-btn-done" aria-hidden="true">${spans({ en: 'Copied ✓', zh: '已复制 ✓', de: 'Kopiert ✓' })}</span></button>`;
    }
    return `<a class="pub-btn" href="${attr(value)}" target="_blank" rel="noopener">${label}</a>`;
  }).filter(Boolean);
  if (!buttons.length) return '';
  return `<div class="paper-links" role="group" aria-label="Paper links / 论文链接">\n${indent(buttons.join('\n'), 2)}\n</div>`;
}

// Names are written as in the paper, so the line is the same in every language.
function authorNames(authors, where) {
  if (!Array.isArray(authors) || !authors.length || !authors.every((a) => typeof a === 'string' && a.trim())) {
    throw new Error(`${where}.authors: expected a list of names, e.g. ["Tejing Wang", "Fei Hao"]`);
  }
  return authors.map((a) => (a.trim() === data.AUTHOR_SELF ? `<strong>${attr(a.trim())}</strong>` : attr(a.trim()))).join(', ');
}

// The venue without its <em>: on a tile it is set in small capitals. One text
// when it reads the same in every language.
function venue(meta) {
  const plain = (s) => s.replace(/<[^>]+>/g, '');
  const v = { en: plain(meta.en), zh: plain(meta.zh), de: plain(text(meta, 'de')) };
  return v.en === v.zh && v.en === v.de ? v.en : spans(v);
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// In a title, a compound such as "Three-Way" moves to the next line whole
// instead of breaking after its hyphen.
function keepCompounds(value) {
  const wrap = (s) => s.split(/(<[^>]+>)/).map((part) => (part.startsWith('<') ? part
    : part.replace(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+/gu, '<span class="nobr">$&</span>'))).join('');
  const out = { en: wrap(value.en), zh: wrap(value.zh) };
  if (hasDe(value)) out.de = wrap(value.de);
  return out;
}

function papers() {
  const seen = new Set();
  return data.publications.map((p, i) => {
    const where = `publications[${i}]`;
    if (!SLUG.test(p.id || '')) throw new Error(`${where}.id: expected a short name such as "geography" (lowercase letters, digits and "-"), got ${JSON.stringify(p.id)}`);
    if (seen.has(p.id)) throw new Error(`${where}.id: "${p.id}" is already used by another paper`);
    seen.add(p.id);
    need(p.title, `${where}.title`);
    if (!STATUS[p.status]) throw new Error(`${where}.status: expected one of ${Object.keys(STATUS).join(', ')}, got ${JSON.stringify(p.status)}`);
    if (p.meta) need(p.meta, `${where}.meta`);
    if (p.summary) need(p.summary, `${where}.summary`);
    const project = p.project ? data.projects.findIndex((x) => x.id === p.project) : -1;
    if (p.project && project < 0) throw new Error(`${where}.project: no entry in projects has the id ${JSON.stringify(p.project)}`);
    return { p, where, authors: p.authors ? authorNames(p.authors, where) : '', project };
  });
}

// The tile: venue and status, the title (its link opens the sheet), the
// authors and the buttons.
function renderPaperTiles() {
  return papers().map(({ p, authors }) => {
    const status = spans(STATUS[p.status]);
    const head = p.meta ? `<p class="tile-label">${venue(p.meta)}</p>\n<span class="paper-status">${status}</span>` : `<p class="tile-label">${status}</p>`;
    const byline = [authors && `<p class="paper-authors">${authors}</p>`, renderLinks(p.links)].filter(Boolean).join('\n');
    return [
      '<article class="tile tile-paper is-link">',
      `  <div class="paper-head">\n${indent(head, 4)}\n  </div>`,
      `  <h2 class="paper-title"><a class="tile-link" href="#paper-${p.id}">${spans(keepCompounds(p.title))}</a></h2>`,
      byline && `  <div class="paper-byline">\n${indent(byline, 4)}\n  </div>`,
      '</article>'
    ].filter(Boolean).join('\n');
  }).join('\n');
}

const CLOSE = '<button class="sheet-close" type="button" aria-label="Close" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';

// The sheet: the same facts, then the summary or the project's write-up.
function renderPaperSheets() {
  return papers().map(({ p, authors, project }) => {
    const label = [p.meta && venue(p.meta), spans(STATUS[p.status])].filter(Boolean).join(' · ');
    const body = [
      `<p class="tile-label">${label}</p>`,
      pair('h2', 'sheet-title', keepCompounds(p.title)),
      authors && `<p class="paper-authors">${authors}</p>`,
      p.summary && pair('p', 'sheet-text', p.summary),
      project >= 0 && `<div class="sheet-card card">\n${indent(renderProjectBody(data.projects[project], `projects[${project}]`), 2)}\n</div>`,
      renderLinks(p.links)
    ].filter(Boolean).join('\n');
    return [
      `<dialog class="sheet" id="sheet-paper-${p.id}" aria-label="${attr(p.title.en.replace(/<[^>]+>/g, ''))}">`,
      `  ${CLOSE}`,
      '  <div class="sheet-scroll">',
      `    <div class="sheet-paper" id="paper-${p.id}">\n${indent(body, 6)}\n    </div>`,
      '  </div>',
      '</dialog>'
    ].join('\n');
  }).join('\n');
}

// ---- Awards ----------------------------------------------------------------------
function renderAwards() {
  const lists = (items) => LANGS
    .map((lang) => `<ul class="award-list lang-${lang}">\n${indent(items.map((it) => `<li>${text(it, lang)}</li>`).join('\n'), 2)}\n</ul>`)
    .join('\n');

  const cards = data.awards.map((group, g) => {
    need(group.title, `awards[${g}].title`);
    const items = group.items.map((it, i) => need(it, `awards[${g}].items[${i}]`));
    const shown = Number.isInteger(group.visible) && group.visible > 0 && group.visible < items.length ? group.visible : items.length;

    const parts = ['<div class="card">', indent(pair('h3', '', group.title), 2), indent(lists(items.slice(0, shown)), 2)];
    if (shown < items.length) {
      const id = `awardsMore${g}`;
      const n = items.length - shown;
      parts.push(`  <div class="award-more" id="${id}" hidden>\n${indent(lists(items.slice(shown)), 4)}\n  </div>`);
      parts.push(`  <button class="show-more-btn" id="awardsToggle${g}" type="button" aria-expanded="false" aria-controls="${id}" data-state="collapsed">
    <span class="label-show"><span class="lang-en">Show ${n} more</span><span class="lang-zh">再显示 ${n} 项</span><span class="lang-de">${n} weitere anzeigen</span></span>
    <span class="label-hide"><span class="lang-en">Show fewer</span><span class="lang-zh">收起</span><span class="lang-de">Weniger anzeigen</span></span>
  </button>`);
    }
    parts.push('</div>');
    return parts.join('\n');
  });
  return `<div class="list">\n${indent(cards.join('\n'), 2)}\n</div>`;
}

// ---- Projects ----------------------------------------------------------------------
function renderFigure(fig, where) {
  if (!fig) return '';
  const caption = fig.caption ? `\n  <figcaption>${spans(need(fig.caption, `${where}.caption`))}</figcaption>` : '';
  if (fig.type === 'flow') {
    if (!Array.isArray(fig.steps) || fig.steps.length < 2) throw new Error(`${where}.steps: a flow needs at least 2 steps`);
    const steps = fig.steps.map((st, i) => [
      '<li class="flow-step">',
      `  <span class="flow-kicker">${spans(need(st.label, `${where}.steps[${i}].label`))}</span>`,
      `  <span class="flow-title">${spans(need(st.title, `${where}.steps[${i}].title`))}</span>`,
      '</li>'
    ].join('\n')).join('\n');
    return `<figure class="flow">\n  <ol class="flow-steps">\n${indent(steps, 4)}\n  </ol>${caption}\n</figure>`;
  }
  if (fig.type === 'scope') {
    const items = (fig.items || []).map((it, i) => `<li>${spans(need(it, `${where}.items[${i}]`))}</li>`).join('\n');
    return `<figure class="flow scope">\n  <div class="scope-root">${spans(need(fig.title, `${where}.title`))}</div>\n  <ul class="scope-items">\n${indent(items, 4)}\n  </ul>${caption}\n</figure>`;
  }
  if (fig.type === 'image') {
    return `<figure class="flow flow-image">\n  <img src="${attr(fig.src)}" alt="${attr(fig.alt)}" width="${fig.width}" height="${fig.height}" loading="lazy" decoding="async">${caption}\n</figure>`;
  }
  throw new Error(`${where}.type: expected 'flow', 'scope' or 'image', got ${JSON.stringify(fig.type)}`);
}

function renderProjectLinks(links, where) {
  const anchors = links.map((l, k) => `<a href="${attr(l.href)}">${spans(need(l.label, `${where}.links[${k}].label`))}</a>`).join('\n');
  return `<p class="project-links">\n${indent(anchors, 2)}\n</p>`;
}

function renderGallery(gallery) {
  const imgs = gallery
    .map((g) => {
      const size = g.width && g.height ? ` width="${g.width}" height="${g.height}"` : '';
      return `<img src="${attr(g.src)}" alt="${attr(g.alt)}"${size} loading="lazy" decoding="async">`;
    })
    .join('\n');
  return `<div class="project-gallery">\n${indent(imgs, 2)}\n</div>`;
}

// What a paper's sheet shows of its project: the description, the figure and
// the screenshots (not the title, tagline or links, which the paper has).
function renderProjectBody(p, where) {
  const parts = [pair('p', '', need(p.description, `${where}.description`))];
  if (p.figure) parts.push(renderFigure(p.figure, `${where}.figure`));
  if (p.gallery && p.gallery.length) parts.push(renderGallery(p.gallery));
  return parts.join('\n');
}

function renderProjects() {
  const ids = new Set();
  const cards = data.projects.map((p, i) => {
    const where = `projects[${i}]`;
    need(p.title, `${where}.title`);
    need(p.description, `${where}.description`);
    if (p.id !== undefined) {
      if (!SLUG.test(p.id)) throw new Error(`${where}.id: expected a short name such as "geo-qa" (lowercase letters, digits and "-"), got ${JSON.stringify(p.id)}`);
      if (ids.has(p.id)) throw new Error(`${where}.id: "${p.id}" is already used by another project`);
      ids.add(p.id);
    }
    const parts = ['<div class="card">', indent(pair('h3', '', p.title), 2)];
    if (p.tagline) parts.push(indent(pair('p', 'project-tagline', need(p.tagline, `${where}.tagline`)), 2));
    parts.push(indent(pair('p', '', p.description), 2));
    if (p.figure) parts.push(indent(renderFigure(p.figure, `${where}.figure`), 2));
    if (p.links && p.links.length) parts.push(indent(renderProjectLinks(p.links, where), 2));
    if (p.gallery && p.gallery.length) parts.push(indent(renderGallery(p.gallery), 2));
    parts.push('</div>');
    return parts.join('\n');
  });
  return `<div class="list">\n${indent(cards.join('\n'), 2)}\n</div>`;
}

// ---- Splice into index.html ------------------------------------------------------------
const blocks = {
  news: renderNews,
  papers: renderPaperTiles,
  'paper-sheets': renderPaperSheets,
  awards: renderAwards,
  projects: renderProjects
};

function main() {
  const before = readFileSync(INDEX, 'utf8');
  let after = before;
  for (const [name, render] of Object.entries(blocks)) {
    // The block is indented like its BEGIN comment.
    const re = new RegExp(`^([ \\t]*)(<!-- BEGIN GENERATED: ${name}\\b[^>]*-->)[\\s\\S]*?(\\n[ \\t]*<!-- END GENERATED: ${name} -->)`, 'm');
    if (!re.test(after)) throw new Error(`index.html has no "GENERATED: ${name}" block`);
    after = after.replace(re, (_, pad, open, close) => `${pad}${open}\n${indent(render(), pad.length)}${close}`);
  }

  if (missingDe.length) {
    console.warn(`No German text yet (the German page shows the English there): ${[...new Set(missingDe)].join(', ')}`);
  }

  // The footer's "Last updated" text is a fallback for visitors whose browser can't
  // ask the server for the real date (the page script overwrites it when it can).
  // It is refreshed whenever the build runs, but never checked, so a new month
  // alone does not make `--check` fail.
  function stampFooter(html) {
    const now = new Date();
    const en = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    const zh = `${now.getFullYear()} 年 ${now.getMonth() + 1} 月`;
    const de = now.toLocaleString('de-DE', { month: 'long', year: 'numeric' });
    return html
      .replace(/(<span class="js-updated-en">)[^<]*(<\/span>)/, `$1${en}$2`)
      .replace(/(<span class="js-updated-zh">)[^<]*(<\/span>)/, `$1${zh}$2`)
      .replace(/(<span class="js-updated-de">)[^<]*(<\/span>)/, `$1${de}$2`);
  }

  if (!CHECK) after = stampFooter(after);

  if (CHECK) {
    if (after !== before) {
      console.error('index.html is out of date with data/content.mjs — run: node tools/build.mjs');
      process.exit(1);
    }
    console.log('index.html is up to date.');
  } else if (after !== before) {
    writeFileSync(INDEX, after);
    console.log('index.html updated.');
  } else {
    console.log('index.html already up to date.');
  }
}

try {
  main();
} catch (err) {
  console.error(`\nBuild failed: ${err.message}\n`);
  process.exit(1);
}
