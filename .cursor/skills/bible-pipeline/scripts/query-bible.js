#!/usr/bin/env node
/**
 * Query Bible indexes: resolve terms (people, places, concepts, things) and/or
 * verse refs, return exact verses as JSON. Supports multiple translations for comparison.
 * No dependencies; Node built-ins only.
 *
 * Usage: node query-bible.js <translation(s)> [term-or-ref ...]
 *   translation(s): one code (kjv) or comma-separated (kjv,web,asv) for comparison
 *   term-or-ref: index term (faith, Abraham) or verse ref (John 3:16)
 * Output: single translation: [{ ref, text }]; multiple: [{ ref, texts: { kjv: "...", web: "..." } }]
 */

const fs = require('fs');
const path = require('path');

const MAX_VERSES = 80;
const BOOK_ORDER = [
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges',
  'Ruth', '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', '1 Chronicles', '2 Chronicles',
  'Ezra', 'Nehemiah', 'Esther', 'Job', 'Psalm', 'Proverbs', 'Ecclesiastes',
  'Song of Solomon', 'Isaiah', 'Jeremiah', 'Lamentations', 'Ezekiel', 'Daniel',
  'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah', 'Micah', 'Nahum', 'Habakkuk',
  'Zephaniah', 'Haggai', 'Zechariah', 'Malachi', 'Matthew', 'Mark', 'Luke', 'John',
  'Acts', 'Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians',
  'Philippians', 'Colossians', '1 Thessalonians', '2 Thessalonians', '1 Timothy',
  '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James', '1 Peter', '2 Peter',
  '1 John', '2 John', '3 John', 'Jude', 'Revelation'
];

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

const isRef = (s) => /^.+\s+\d+:\d+$/.test(s && s.trim());

const refToBookChapter = (ref) => {
  const m = ref.match(/\s+(\d+):(\d+)$/);
  if (!m) return null;
  return {
    book: ref.slice(0, m.index).trim(),
    chapter: m[1],
    verse: m[2],
  };
};

const bookOrder = (book) => {
  const i = BOOK_ORDER.indexOf(book);
  return i === -1 ? 999 : i;
};

const sortRefs = (refs) => {
  return refs.slice().sort((a, b) => {
    const pa = refToBookChapter(a);
    const pb = refToBookChapter(b);
    if (!pa || !pb) return 0;
    const oa = bookOrder(pa.book);
    const ob = bookOrder(pb.book);
    if (oa !== ob) return oa - ob;
    const ca = parseInt(pa.chapter, 10);
    const cb = parseInt(pb.chapter, 10);
    if (ca !== cb) return ca - cb;
    return parseInt(pa.verse, 10) - parseInt(pb.verse, 10);
  });
};

const getVerseText = (outputRoot, translation, ref) => {
  const parsed = refToBookChapter(ref);
  if (!parsed) return null;
  const bookSlug = slug(parsed.book);
  const ch = parsed.chapter.padStart(2, '0');
  const filePath = path.join(outputRoot, translation, bookSlug, ch + '.txt');
  if (!fs.existsSync(filePath)) return null;
  const content = fs.readFileSync(filePath, 'utf8');
  const refLower = ref.toLowerCase();
  for (const line of content.split(/\r?\n/)) {
    const tab = line.indexOf('\t');
    if (tab === -1) continue;
    const lineRef = line.slice(0, tab);
    if (lineRef.toLowerCase() === refLower) {
      return { ref: lineRef, text: line.slice(tab + 1).trim() };
    }
  }
  return null;
};

const searchIndexes = (outputRoot, translation, term) => {
  const refs = new Set();
  const base = path.join(outputRoot, translation);
  if (!fs.existsSync(base)) return refs;
  const dirs = fs.readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
  const indexNames = ['people.json', 'places.json', 'concepts.json', 'things.json'];
  const termLower = term.toLowerCase().trim();
  for (const dir of dirs) {
    for (const name of indexNames) {
      const fp = path.join(base, dir, name);
      if (!fs.existsSync(fp)) continue;
      try {
        const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
        for (const key of Object.keys(data)) {
          if (key.toLowerCase() === termLower) {
            for (const r of data[key]) refs.add(r);
            break;
          }
        }
      } catch (_) {}
    }
  }
  return refs;
};

const run = () => {
  const cwd = process.cwd();
  const outputRoot = path.join(cwd, 'output');
  const args = process.argv.slice(2).filter(Boolean);
  if (args.length === 0) {
    console.error('Usage: node query-bible.js <translation(s)> [term-or-ref ...]');
    console.error('  translation(s): kjv or kjv,web,asv for comparison');
    process.exit(1);
  }
  const translations = args[0].toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
  if (translations.length === 0) {
    console.error('Provide at least one translation (e.g. kjv or kjv,web).');
    process.exit(1);
  }
  const rest = args.slice(1);
  if (rest.length === 0) {
    console.error('Provide at least one term or verse ref.');
    process.exit(1);
  }

  const primary = translations[0];
  const refs = new Set();
  for (const x of rest) {
    const t = x.trim();
    if (!t) continue;
    if (isRef(t)) {
      refs.add(t);
    } else {
      const found = searchIndexes(outputRoot, primary, t);
      found.forEach((r) => refs.add(r));
    }
  }

  const sorted = sortRefs(Array.from(refs));
  const limited = sorted.slice(0, MAX_VERSES);

  if (translations.length === 1) {
    const results = [];
    for (const ref of limited) {
      const out = getVerseText(outputRoot, primary, ref);
      if (out != null) results.push(out);
    }
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  const results = [];
  for (const ref of limited) {
    const texts = {};
    let canonicalRef = ref;
    for (const tr of translations) {
      const out = getVerseText(outputRoot, tr, ref);
      if (out != null) {
        texts[tr] = out.text;
        if (tr === primary) canonicalRef = out.ref;
      }
    }
    if (Object.keys(texts).length > 0) {
      results.push({ ref: canonicalRef, texts });
    }
  }
  console.log(JSON.stringify(results, null, 2));
};

try {
  run();
} catch (err) {
  console.error(err.message || err);
  process.exit(1);
}
