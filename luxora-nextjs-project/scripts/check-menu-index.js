#!/usr/bin/env node
/**
 * Asserts that the slim navigation indexes in
 * lib/content/navigation/menuIndex.ts match the full content data they
 * mirror (same slugs, same display names, same order). The navbar mega menu
 * is built from the slim indexes so it doesn't ship the full catalog and
 * gallery data on every page; this check catches drift between the two.
 *
 * Usage: node scripts/check-menu-index.js   (exits 1 on any mismatch)
 *
 * The TypeScript sources are transpiled in memory with the project's own
 * `typescript` dev dependency — nothing is written to disk.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');

// Minimal .ts loader: transpile to CommonJS on require. Supports the `@/`
// path alias used across the app.
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
    fileName: filename,
  });
  module._compile(outputText, filename);
};
const Module = require('module');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function resolve(request, ...rest) {
  if (request.startsWith('@/')) request = path.join(root, request.slice(2));
  return originalResolve.call(this, request, ...rest);
};

const load = (p) => require(path.join(root, p));

const nav = load('lib/content/navigation/menuIndex.ts');
const { galleryCategories } = load('lib/content/gallery/categories.ts');
const { galleryStyles } = load('lib/content/gallery/styles.ts');
const { galleryCollections } = load('lib/content/gallery/collections.ts');
const { interiorElements } = load('lib/content/catalog/elements.ts');
const { products } = load('lib/content/catalog/products.ts');

const checks = [
  ['galleryCategoryNav', nav.galleryCategoryNav, galleryCategories.map((c) => ({ slug: c.slug, name: c.label }))],
  ['galleryStyleNav', nav.galleryStyleNav, galleryStyles.map((s) => ({ slug: s.slug, name: s.label }))],
  ['galleryCollectionNav', nav.galleryCollectionNav, galleryCollections.map((c) => ({ slug: c.slug, name: c.label }))],
  ['interiorElementNav', nav.interiorElementNav, interiorElements.map((e) => ({ slug: e.slug, name: e.title }))],
  ['productNav', nav.productNav, products.map((p) => ({ slug: p.slug, name: p.title }))],
];

let failed = false;
for (const [name, actual, expected] of checks) {
  const a = JSON.stringify(actual.map(({ slug, name: n }) => ({ slug, name: n })));
  const e = JSON.stringify(expected);
  if (a !== e) {
    failed = true;
    console.error(`MISMATCH ${name}\n  menuIndex: ${a}\n  full data: ${e}`);
  } else {
    console.log(`ok  ${name} (${actual.length} entries)`);
  }
}

if (failed) {
  console.error('\nlib/content/navigation/menuIndex.ts is out of sync with the full content data.');
  process.exit(1);
}
console.log('\nAll navigation indexes match the full content data.');
