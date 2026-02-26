#!/usr/bin/env node
/**
 * Download a Bible text file from Open Bible (https://openbible.com/texts.htm)
 * and save it to the project input folder. Uses only Node built-ins; no dependencies.
 * Cross-platform (Windows, macOS, Linux).
 *
 * Usage: node download-bible.js [version]
 *   version: e.g. kjv, web, asv (default: kjv)
 * Saves to: input/<version>.txt (relative to current working directory)
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://openbible.com/textfiles/';
const DEFAULT_VERSION = 'kjv';

const getVersion = () => {
  const arg = process.argv[2];
  if (!arg || typeof arg !== 'string') return DEFAULT_VERSION;
  return arg.trim().toLowerCase() || DEFAULT_VERSION;
};

const download = (url) =>
  new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        const loc = res.headers.location;
        if (loc) return download(loc).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    req.on('error', reject);
  });

const run = async () => {
  const version = getVersion();
  const url = `${BASE_URL}${version}.txt`;
  const outDir = path.join(process.cwd(), 'input');
  const outPath = path.join(outDir, `${version}.txt`);

  try {
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }
    const data = await download(url);
    fs.writeFileSync(outPath, data, 'utf8');
    console.log(`Saved: ${outPath}`);
    process.exit(0);
  } catch (err) {
    console.error(`Download failed: ${err.message}`);
    console.error(`URL: ${url}`);
    process.exit(1);
  }
};

run();
