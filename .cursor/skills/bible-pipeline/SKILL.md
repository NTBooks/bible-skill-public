---
name: bible-pipeline
description: Single skill for the full Bible workflow: download from Open Bible, process into chunks and indexes, build digests, then query and compare. Use for Bible setup, verse lookup, version comparison, indexed digests, RAG-style answers, or sermons from local data only. All steps rely on each other; follow the pipeline order.
---

# Bible Pipeline (Download → Process → Digest → Query)

This skill combines **download**, **process**, **digest**, and **query** into one pipeline. Steps depend on each other: run in order when setting up; use query/digest after process is done.

## When to Use

- **Setup**: User needs Bible text, another translation, or multiple Bibles for comparison
- **Query**: User asks a Bible question, wants verses on a topic, or wants to compare translations
- **Digest**: User needs book/section summaries or navigable overviews without reading full text
- **Sermon**: User asks for a sermon — ask length and topic, then build from local data only
- **RAG / analysis**: Answer or analyze using only returned verses; no outside data

## Pipeline Overview

1. **Download** → Saves Bible .txt to `input/` (Open Bible).
2. **Process** → Chunks by book/chapter, builds indexes (people, places, concepts, things) and popular-verses; writes to `output/<translation>/`.
3. **Digest** → Builds per-section and per-book summaries from processed output; writes to `output/<translation>/digests/`.
4. **Query** → Looks up terms/refs in indexes, returns exact verses (single or multi-translation). Use for answers, comparison, and sermons.

---

## Step 1: Download

**When:** Setting up, adding a translation, or adding more Bibles for comparison.

**Source:** https://openbible.com/texts.htm  
Available (lowercase): **akjv**, **asv**, **cpdv**, **dbt**, **drb**, **erv**, **jps**, **kjv**, **slt**, **wbt**, **web**, **ylt**.

From **project root**:

```bash
node .cursor/skills/bible-pipeline/scripts/download-bible.js [version]
```

- **version**: e.g. `kjv`, `web`. Defaults to `kjv` if omitted.
- Saves to `input/<version>.txt`. Creates `input/` if needed.
- To add more: run once per translation; then run **Process** (Step 2) on each.

**Manual:** Save from https://openbible.com/textfiles/<version>.txt into `input/<version>.txt`.

---

## Step 2: Process

**When:** After download (or when new .txt files are in `input/`). Required before digest and query.

From **project root**:

```bash
node .cursor/skills/bible-pipeline/scripts/process-bible.js [input-file ...]
```

- **No args**: Processes **all** `input/*.txt`.
- **With args**: e.g. `input/kjv.txt`, `input/web.txt`.
- **Output**: `output/<translation>/` with:
  - `<book-slug>/01.txt`, `02.txt`, … (one file per chapter)
  - `<book-slug>/people.json`, `places.json`, `concepts.json`, `things.json`
  - `popular-verses.json`

Input format: lines like `Book Chapter:Verse\tVerse text` (tab-separated).

---

## Step 3: Digest

**When:** After process. Use when you need book/section summaries or navigable digests.

From **project root**:

```bash
node .cursor/skills/bible-pipeline/scripts/build-digest.js [translation(s)]
```

- **No args**: Builds digests for **all** translations under `output/`.
- **With args**: Comma-separated e.g. `kjv`, `kjv,web`.
- **Output**: `output/<translation>/digests/index.json` (list of books with firstRef, firstText, sectionCount, totalVerses) and `output/<translation>/digests/<book-slug>.json` (bookSummary + sections with refRange, firstVerseText, lastVerseText, verseCount).

Summaries are extractive (first/last verse per section, first verse per book).

---

## Step 4: Query

**When:** User asks a Bible question, wants verses on a topic, comparison, or data for a sermon.

### 4a. Convert to query

- **Verse ref**: e.g. "John 3:16" → use as ref.
- **Terms**: Map to index terms (people, places, concepts, things). Use 1–5 terms; prefer terms in process-bible index data. Normalize to lowercase; refs stay "Book C:V".

### 4b. Run query script

From **project root**:

```bash
node .cursor/skills/bible-pipeline/scripts/query-bible.js <translation(s)> [terms or refs...]
```

- **translation(s)**: One code (`kjv`) or comma-separated for comparison (`kjv,web`).
- **terms or refs**: Space-separated terms (e.g. `faith`, `Abraham`) or refs (e.g. `"John 3:16"`).
- **Output**: Single translation → `[{ ref, text }]`. Multiple → `[{ ref, texts: { kjv: "...", web: "..." } }]`.

### 4c. Present results and exact quoting

- Show the exact verses the script returned. If comparison, show each ref with each translation’s text.
- **Exact quoting (critical):** Any verse or snippet presented as a quote must be **word-for-word** from the returned data. No paraphrasing or misquoting. Copy from the `text` / `texts` field exactly.

### 4d. RAG / analysis

- Analyze or answer using **only** the returned verses (and any digest text you read). No training data or outside sources.
- Every claim must be traceable to a returned verse or digest. If the set is small or irrelevant, say so and do not fill in from elsewhere.

### 4e. Version comparison

- When user wants comparison, run with comma-separated translations. Present each ref with each translation’s text quoted exactly from the `texts` object.

---

## Sermon Workflow

**When:** User asks for a sermon.

1. **Ask first:** Do not generate yet. Ask:
   - **Length**: short / medium / long (or words/minutes).
   - **Topic**: Plain text description of a problem, situation, condition, or event (e.g. "facing loss", "when faith is tested", "anxiety about the future").
2. **After both given:** Map topic to 2–5 index terms (and optional popular refs). Run query script; optionally read digests for context.
3. **Compose:** Use **only** returned verses and digest text. Structure to requested length (intro, points, conclusion). Every claim traceable to retrieved data; **exact quotes only**.
4. **Deliver:** Present with clear sections and citations; optionally list passages used at the end.

No outside commentaries or illustrations; only local `output/` (and `input/`) data.

---

## Prerequisites and Order

- **Query** and **digest** require **process** to be run first (`output/<translation>/` with book folders and indexes).
- **Digest** requires **process** (chapter files exist).
- **Process** requires **download** (or manual file) in `input/`.
- For **comparison**, at least two translations must be downloaded and processed.

## Resetting data (for testing)

- **Full reset:** Delete both `input/` and `output/`. Then run Download → Process → Digest again.
- **Re-process only:** Delete `output/` only. Keep `input/` and run Process (then Digest). No need to re-download.

---

## Summary

1. **Download** → `input/<version>.txt` (Open Bible).
2. **Process** → `output/<translation>/` (chapters + indexes + popular-verses).
3. **Digest** → `output/<translation>/digests/` (section + book summaries).
4. **Query** → terms/refs → exact verses; **exact quoting**; RAG from returned data only; optional comparison.
5. **Sermon** → Ask length + topic → query (+ digest) → compose from local data only.
