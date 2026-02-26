#!/usr/bin/env node
/**
 * Process Bible text file(s): chunk by book/chapter, build indexes (people, places,
 * concepts, things) and popular-verses quick index. No dependencies; Node built-ins only.
 * Cross-platform.
 *
 * Usage: node process-bible.js [input-file ...]
 *   No args: process all input/*.txt
 *   With args: process each input-file (e.g. input/kjv.txt input/web.txt)
 * Output: output/<translation>/<book-slug>/ chapters + index files; popular-verses.json
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DEFAULT_INPUT = path.join(process.cwd(), 'input', 'kjv.txt');

const slug = (name) =>
  name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseRef = (ref) => {
  const m = ref.match(/\s+(\d+):(\d+)$/);
  if (!m) return null;
  return {
    book: ref.slice(0, m.index).trim(),
    chapter: m[1],
    verse: m[2],
  };
};

const parseFile = (content) => {
  const lines = content.split(/\r?\n/);
  const verses = [];
  for (const line of lines) {
    const tab = line.indexOf('\t');
    if (tab === -1) continue;
    const ref = line.slice(0, tab).trim();
    const text = line.slice(tab + 1).trim();
    if (!ref || !text) continue;
    const parsed = parseRef(ref);
    if (!parsed) continue;
    verses.push({
      ref,
      text,
      book: parsed.book,
      chapter: parsed.chapter,
      verse: parsed.verse,
    });
  }
  return verses;
};

const loadJson = (file) => {
  const p = path.join(DATA_DIR, file);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
};

const buildTermIndex = (verses, terms) => {
  const index = {};
  for (const term of terms) {
    const re = new RegExp('\\b' + escapeRegex(term) + '\\b', 'gi');
    const refs = verses.filter((v) => re.test(v.text)).map((v) => v.ref);
    if (refs.length > 0) index[term] = refs;
  }
  return index;
};

const processOneFile = (inputPath) => {
  const cwd = process.cwd();
  const translation = path.basename(inputPath, path.extname(inputPath)).toLowerCase();
  const outRoot = path.join(cwd, 'output', translation);

  const content = fs.readFileSync(inputPath, 'utf8');
  const verses = parseFile(content);
  if (verses.length === 0) {
    console.error('No verses parsed from', inputPath);
    return;
  }

  const byBook = {};
  for (const v of verses) {
    if (!byBook[v.book]) byBook[v.book] = [];
    byBook[v.book].push(v);
  }

  const people = loadJson('people.json');
  const places = loadJson('places.json');
  const concepts = loadJson('concepts.json');
  const things = loadJson('things.json');
  const popularRefs = loadJson('popular-verses.json');

  const refToText = {};
  for (const v of verses) refToText[v.ref] = v.text;

  for (const book of Object.keys(byBook)) {
    const bookVerses = byBook[book];
    const bookSlug = slug(book);
    const bookDir = path.join(outRoot, bookSlug);
    fs.mkdirSync(bookDir, { recursive: true });

    const byChapter = {};
    for (const v of bookVerses) {
      if (!byChapter[v.chapter]) byChapter[v.chapter] = [];
      byChapter[v.chapter].push(v);
    }

    const chapters = Object.keys(byChapter).sort(
      (a, b) => parseInt(a, 10) - parseInt(b, 10)
    );
    for (const ch of chapters) {
      const chunk = byChapter[ch]
        .sort((a, b) => parseInt(a.verse, 10) - parseInt(b.verse, 10))
        .map((v) => `${v.ref}\t${v.text}`)
        .join('\n');
      const num = ch.padStart(2, '0');
      fs.writeFileSync(path.join(bookDir, num + '.txt'), chunk, 'utf8');
    }

    const peopleIndex = buildTermIndex(bookVerses, people);
    const placesIndex = buildTermIndex(bookVerses, places);
    const conceptsIndex = buildTermIndex(bookVerses, concepts);
    const thingsIndex = buildTermIndex(bookVerses, things);

    fs.writeFileSync(
      path.join(bookDir, 'people.json'),
      JSON.stringify(peopleIndex, null, 2),
      'utf8'
    );
    fs.writeFileSync(
      path.join(bookDir, 'places.json'),
      JSON.stringify(placesIndex, null, 2),
      'utf8'
    );
    fs.writeFileSync(
      path.join(bookDir, 'concepts.json'),
      JSON.stringify(conceptsIndex, null, 2),
      'utf8'
    );
    fs.writeFileSync(
      path.join(bookDir, 'things.json'),
      JSON.stringify(thingsIndex, null, 2),
      'utf8'
    );
  }

  const popular = popularRefs
    .map((ref) => ({ ref, text: refToText[ref] }))
    .filter((e) => e.text != null);
  fs.mkdirSync(outRoot, { recursive: true });
  fs.writeFileSync(
    path.join(outRoot, 'popular-verses.json'),
    JSON.stringify(popular, null, 2),
    'utf8'
  );

  console.log('Output:', outRoot);
  console.log('Books:', Object.keys(byBook).length);
  console.log('Popular verses indexed:', popular.length);
};

const run = () => {
  const cwd = process.cwd();
  const args = process.argv.slice(2).filter(Boolean);
  let inputPaths = [];

  if (args.length === 0) {
    const inputDir = path.join(cwd, 'input');
    if (!fs.existsSync(inputDir)) {
      console.error('No input folder and no file given. Create input/ and add .txt files, or pass input/kjv.txt');
      process.exit(1);
    }
    const files = fs.readdirSync(inputDir);
    inputPaths = files
      .filter((f) => f.endsWith('.txt'))
      .map((f) => path.join(inputDir, f));
    if (inputPaths.length === 0) {
      console.error('No .txt files in input/. Add Bible .txt files or pass input/kjv.txt');
      process.exit(1);
    }
  } else {
    inputPaths = args.map((a) => path.resolve(cwd, a));
  }

  for (const p of inputPaths) {
    if (!fs.existsSync(p)) {
      console.error('Input file not found:', p);
      continue;
    }
    processOneFile(p);
  }
};

try {
  run();
} catch (err) {
  console.error(err);
  process.exit(1);
}
