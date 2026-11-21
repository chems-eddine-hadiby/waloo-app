// Generates ../sitemap.xml. Usage: node tools/generate-sitemap.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://waloo-app.pages.dev';
const TODAY = '2026-11-21';
const pages = ['index', 'features', 'roles', 'story', 'blog', 'join', 'contact', 'privacy', 'terms', 'delete-account'];
const langs = ['fr', 'en', 'ar'];
const rel = (lang, p) => (lang === 'fr' ? '' : `${lang}/`) + `${p}.html`;
const url = (lang, p) => `${BASE}/${rel(lang, p)}`;
const git = (...a) => execFileSync('git', a, { cwd: docs, encoding: 'utf8' }).trim();

// Uncommitted/modified files get today's date; otherwise last commit date.
const dirty = new Set(git('status', '--porcelain', '--', '.').split('\n').filter(Boolean).map((l) => l.slice(3).replace(/^"|"$/g, '')));
function lastmod(file) {
  if (dirty.has(file)) return TODAY;
  const d = git('log', '-1', '--format=%cs', '--', file);
  return d || TODAY;
}

const out = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '    xmlns:xhtml="http://www.w3.org/1999/xhtml">',
];
for (const lang of langs) {
  for (const p of pages) {
    out.push('    <url>', `        <loc>${url(lang, p)}</loc>`, `        <lastmod>${lastmod(rel(lang, p))}</lastmod>`);
    for (const l of langs) out.push(`        <xhtml:link rel="alternate" hreflang="${l}" href="${url(l, p)}"/>`);
    out.push(`        <xhtml:link rel="alternate" hreflang="x-default" href="${url('fr', p)}"/>`, '    </url>');
  }
}
out.push('</urlset>', '');
writeFileSync(path.join(docs, 'sitemap.xml'), out.join('\n'));
console.log('sitemap.xml written:', langs.length * pages.length, 'urls');
