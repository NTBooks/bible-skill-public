#!/usr/bin/env node
/**
 * Build indexed digests for each book: per-section (chapter) and per-book summaries.
 * Reads from output/<translation>/<book-slug>/ chapter .txt files. No dependencies.
 *
 * Usage: node build-digest.js [translation(s)]
 *   No args: build for all translations under output/
 *   With args: comma-separated e.g. kjv,web
 * Output: output/<translation>/digests/index.json + <book-slug>.json
 */

const fs = require('fs');
const path = require('path');

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

const parseChapterLines = (content) => {
  const lines = [];
  for (const line of content.split(/\r?\n/)) {
    const tab = line.indexOf('\t');
    if (tab === -1) continue;
    const ref = line.slice(0, tab).trim();
    const text = line.slice(tab + 1).trim();
    if (!ref || !text) continue;
    lines.push({ ref, text });
  }
  return lines;
};

const getBookFromRef = (ref) => {
  const m = ref.match(/\s+(\d+):(\d+)$/);
  if (!m) return ref;
  return ref.slice(0, m.index).trim();
};

const buildRefRange = (startRef, endRef) => {
  const mEnd = endRef.match(/:(\d+)$/);
  const verseNum = mEnd ? mEnd[1] : '';
  const bookPart = getBookFromRef(startRef);
  const mStart = startRef.match(/(\d+):(\d+)$/);
  if (!mStart) return startRef;
  return `${bookPart} ${mStart[1]}:${mStart[2]}-${verseNum}`;
};

const buildDigestsForTranslation = (outputRoot, translation) => {
  const base = path.join(outputRoot, translation);
  if (!fs.existsSync(base)) return;
  const dirs = fs.readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'digests')
    .map((d) => d.name);
  if (dirs.length === 0) return;

  const digestsDir = path.join(base, 'digests');
  fs.mkdirSync(digestsDir, { recursive: true });

  const indexEntries = [];
  for (const bookSlug of dirs.sort()) {
    const bookPath = path.join(base, bookSlug);
    const files = fs.readdirSync(bookPath)
      .filter((f) => /^\d{2}\.txt$/.test(f))
      .sort();
    if (files.length === 0) continue;

    const sections = [];
    let totalVerses = 0;
    let bookName = '';
    let firstRef = '';
    let firstText = '';

    for (const file of files) {
      const content = fs.readFileSync(path.join(bookPath, file), 'utf8');
      const lines = parseChapterLines(content);
      if (lines.length === 0) continue;
      const startRef = lines[0].ref;
      const endRef = lines[lines.length - 1].ref;
      if (!bookName) {
        bookName = getBookFromRef(startRef);
        firstRef = startRef;
        firstText = lines[0].text;
      }
      const refRange = buildRefRange(startRef, endRef);
      sections.push({
        refRange,
        startRef,
        endRef,
        firstVerseText: lines[0].text,
        lastVerseText: lines[lines.length - 1].text,
        verseCount: lines.length,
      });
      totalVerses += lines.length;
    }

    if (sections.length === 0) continue;

    const bookSummary = {
      firstRef,
      firstText,
      totalVerses,
      sectionCount: sections.length,
    };
    const bookDigest = {
      book: bookName,
      bookSummary,
      sections,
    };
    fs.writeFileSync(
      path.join(digestsDir, bookSlug + '.json'),
      JSON.stringify(bookDigest, null, 2),
      'utf8'
    );
    indexEntries.push({
      book: bookName,
      slug: bookSlug,
      firstRef: bookSummary.firstRef,
      firstText: bookSummary.firstText,
      sectionCount: bookSummary.sectionCount,
      totalVerses: bookSummary.totalVerses,
    });
  }

  if (indexEntries.length > 0) {
    fs.writeFileSync(
      path.join(digestsDir, 'index.json'),
      JSON.stringify({ books: indexEntries }, null, 2),
      'utf8'
    );
    console.log(translation + ': ' + indexEntries.length + ' books, digests in ' + digestsDir);
  }
};

const run = () => {
  const cwd = process.cwd();
  const outputRoot = path.join(cwd, 'output');
  if (!fs.existsSync(outputRoot)) {
    console.error('output/ not found. Run process-bible first.');
    process.exit(1);
  }

  const args = process.argv.slice(2).filter(Boolean);
  let translations = [];
  if (args.length === 0) {
    const list = fs.readdirSync(outputRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    translations = list;
  } else {
    translations = args[0].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  }

  if (translations.length === 0) {
    console.error('No translations specified and none found in output/.');
    process.exit(1);
  }

  for (const tr of translations) {
    buildDigestsForTranslation(outputRoot, tr);
  }
};

try {
  run();
} catch (err) {
  console.error(err.message || err);
  process.exit(1);
}
