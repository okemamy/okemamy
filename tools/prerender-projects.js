#!/usr/bin/env node
// Writes the French project list into index.html and realisations.html so that
// search engines and AI crawlers that do not run JavaScript still see the projects.
// projects.js re-renders these containers in the browser (and on language change).
// Run after editing projects.js:  node tools/prerender-projects.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
// i18n.js auto-inits on load; give it a minimal browser stub that does nothing.
const stub = 'const window = { location: { search: "", href: "http://localhost/" } }; const document = { readyState: "loading", addEventListener() {} }; const localStorage = { getItem() {} }; const navigator = {};';
const Projects = new Function(`${stub}\n${read('i18n.js')}\n${read('projects.js')}\nreturn Projects;`)();

const featuredFirst = [...Projects.items.filter((p) => p.featured), ...Projects.items.filter((p) => !p.featured)];
const list = featuredFirst.slice(0, 7).map((p, i) => Projects.rowHtml(p, 'fr', i)).join('');
const grid = Projects.items.map((p) => Projects.cardHtml(p, 'fr')).join('');

const START = '<!-- prerender:start -->';
const END = '<!-- prerender:end -->';
function inject(file, openTagRe, html) {
  const p = path.join(root, file);
  let s = fs.readFileSync(p, 'utf8');
  const m = s.match(openTagRe);
  if (!m) throw new Error(`container not found in ${file}`);
  const from = m.index + m[0].length;
  const closeTag = m[0].startsWith('<ul') ? '</ul>' : '</div>';
  let to;
  if (s.startsWith(START, from)) {
    to = s.indexOf(END, from) + END.length;
  } else {
    to = from; // empty container
    if (!s.startsWith(closeTag, from)) throw new Error(`container in ${file} is not empty and has no prerender markers`);
  }
  const body = html.replace(/\n\s*/g, ' ').replace(/>\s+</g, '><').trim();
  s = s.slice(0, from) + START + body + END + s.slice(to);
  fs.writeFileSync(p, s);
  console.log(`${file}: updated`);
}

inject('index.html', /<ul id="projects-home-list"[^>]*>/, list);
inject('realisations.html', /<div id="projects-page-grid"[^>]*>/, grid);
