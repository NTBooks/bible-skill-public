# Prompt-by-Prompt Summary: Building a Local-Data-Only Text Pipeline

Use this summary to replicate the same workflow for **any** long text (not just the Bible): ingest → chunk → index → digest → query → RAG/compose from local data only. Give it to another agent or follow it yourself to build a tutorial.

---

## 1. Ingest / Download

**Prompt (concept):** "We need to add a skill that instructs users to download [the text] from [source URL], then save it to an input folder. We don't want dependencies and need this to be cross platform."

**What we did:**
- Created a **skill** that describes when to use it (setup, adding another version) and points to a script.
- Created a **script** (Node.js, built-ins only: `https`, `fs`, `path`) that:
  - Takes an optional version/identifier (e.g. `kjv`, `web`).
  - Downloads from a known URL pattern (e.g. `https://example.com/texts/<version>.txt`).
  - Saves to `input/<version>.txt`; creates `input/` if missing.
- Documented manual fallback (user downloads and saves to `input/` themselves).

**Abstract for any text:** Ingest step: get raw text from a URL or file into a single place (e.g. `input/<id>.txt`). One script, no npm deps, cross-platform.

---

## 2. Process: Chunk + Index

**Prompt (concept):** "We need a skill to break [the text] into context-friendly parts by [structural unit, e.g. book and chapter], then for each [unit] create index files based on [categories: e.g. people, places, concepts, things], plus a quick index of [frequently requested items]."

**What we did:**
- **Skill** describes: input format (e.g. `Unit Chapter:Verse\tContent`), what the script does, how to run it.
- **Script**:
  - Parses the file: split on tab (or delimiter); first column = reference/structure (e.g. "Genesis 1:1"), second = content.
  - Derives structural units (e.g. book, chapter) from the reference with a small regex.
  - Groups content by unit (e.g. book), then by sub-unit (e.g. chapter).
  - Writes **one file per chunk** under `output/<translation>/<unit-slug>/<chapter>.txt` (context-sized).
  - Loads **curated term lists** from JSON (e.g. `data/people.json`, `places.json`, `concepts.json`, `things.json`).
  - For each unit, builds an index: term → list of references where that term appears (word-boundary, case-insensitive match).
  - Writes per-unit index files (e.g. `people.json`, `places.json`, `concepts.json`, `things.json`) in each unit folder.
  - Writes a **quick index** (e.g. `popular-verses.json`): list of { ref, text } for well-known or frequently requested items.
- **Data files:** JSON arrays of terms (people, places, concepts, things) and a list of "popular" references. No code in data; script reads JSON.

**Abstract for any text:** Parse raw text into structure (e.g. book/chapter/section). Write one file per chunk for retrieval. Build term indexes from curated lists (match terms in content, store refs). Build one "quick index" of important refs + text. All paths under `output/<corpus-id>/`.

---

## 3. Exact Quoting Rule

**Prompt (concept):** "You are changing and misquoting. If you say a line is important, any snippet you quote must be exact. This is critical—update the skill."

**What we did:**
- Added a dedicated **"Exact quoting (critical)"** section to the query skill.
- Rules: any verse/snippet presented as a quote must be **word-for-word** from the source; no reword, paraphrase, or "clean up"; copy from returned data; include punctuation/brackets/spelling.
- Updated the skill **description** (frontmatter) so the rule is visible when the skill is applied.

**Abstract for any text:** In the skill that serves search/query results, add an explicit rule: "Any passage presented as a quote must be word-for-word from the retrieved data. Do not paraphrase or correct. Copy-paste from the script output."

---

## 4. Query + RAG (Questions → Index → Exact Passages → Analysis Only from Those)

**Prompt (concept):** "Convert user questions into queries against these indexes and return exact verses/lines matching their query, then a RAG analysis of the returned result that only uses returned data and no outside data."

**What we did:**
- **Skill** workflow: (1) Convert question to query (terms or refs). (2) Run query script. (3) Return exact verses to the user. (4) RAG analysis: analyze using **only** the returned verses; no training data or outside knowledge.
- **Script**:
  - Args: corpus id (e.g. translation) + list of terms or refs.
  - **Refs:** If an arg looks like a reference (e.g. "Book 1:2"), resolve it by reading the right chunk file and finding the line that starts with that ref; return { ref, text }.
  - **Terms:** Search all unit index files (people, places, concepts, things) for that term (case-insensitive key match); collect all refs; dedupe; sort (canonical order); limit (e.g. 80).
  - For each ref, **resolve text** by opening the chunk file (derived from ref: unit + chapter) and finding the matching line.
  - Output: JSON array of `{ ref, text }`.
- **RAG rule in skill:** Every claim in analysis must be traceable to a returned passage. No outside data.

**Abstract for any text:** Query script: input = corpus id + terms or refs. Resolve refs by reading chunk files; resolve terms by reading index JSONs and merging refs. For each ref, read the chunk file and return that line. Output JSON. Skill: run script → show exact passages → then analyze/summarize using **only** those passages; enforce exact quoting.

---

## 5. Summaries from Local Data Only

**Prompt (concept):** "Give me a summary of each [unit, e.g. book] using the local data."

**What we did:**
- Read only from **local output**: e.g. first chapter file (`01.txt`) of each unit under `output/<corpus>/`.
- Wrote short summaries based **only** on that content (e.g. opening lines).
- Quoted exactly from the files when citing; no paraphrase.

**Abstract for any text:** For "summarize each X": read only from the chunk files (e.g. first chunk per unit). Summarize from that content only; quote exactly; no external knowledge.

---

## 6. Multi-Version / Comparison

**Prompt (concept):** "Enhance so we can add more [texts/versions] from [source] and incorporate comparisons of versions into our responses."

**What we did:**
- **Ingest:** Document "add more" (run script once per version; each saves to `input/<version>.txt`).
- **Process:** Script accepts **no args** → process **all** `input/*.txt`; or multiple file args. Each file → one `output/<translation>/` tree.
- **Query script:** First arg = **comma-separated** corpus ids (e.g. `kjv,web`). Term search uses first id’s indexes; for each ref, resolve text from **each** requested corpus. Output: `[{ ref, texts: { kjv: "...", web: "..." } }]`.
- **Skill:** When user wants comparison, run query with comma-separated ids; present each ref with each version’s text quoted exactly.

**Abstract for any text:** Support multiple corpora (e.g. multiple editions or translations). Ingest/process each into `output/<id>/`. Query script accepts multiple ids; returns same ref with text from each id. Skill: present side-by-side; exact quotes per version.

---

## 7. Digest (Section + Whole-Unit Summaries for Large Texts)

**Prompt (concept):** "We need to create indexed digests for large texts: go through each [unit], store a summary by section, then a summary for the whole [unit]."

**What we did:**
- **Skill:** When to use (after process; need navigable digests), what the script does, how to run it.
- **Script:**
  - For each corpus under `output/`, for each unit folder, list chunk files (e.g. `01.txt`, `02.txt`).
  - For each chunk: read lines; first line = startRef + firstVerseText; last line = endRef + lastVerseText; verseCount. Build refRange (e.g. "Genesis 1:1-31").
  - For each unit: bookSummary = first ref + first text of unit, totalVerses, sectionCount; sections = array of { refRange, startRef, endRef, firstVerseText, lastVerseText, verseCount }.
  - Write `output/<corpus>/digests/index.json` (list of units with firstRef, firstText, sectionCount, totalVerses) and `output/<corpus>/digests/<unit-slug>.json` (bookSummary + sections).
- **Summaries:** Extractive only (first/last line of each section, first line of unit); no LLM or external API.

**Abstract for any text:** Digest script: read processed chunk files per unit; for each chunk store refRange, first/last line (extractive summary), count; for each unit store first line + totals + list of sections. Write digest index + per-unit digest JSON. Use for navigation and overview without reading full text.

---

## 8. Composed Output from Local Data Only (e.g. "Sermon")

**Prompt (concept):** "Create a skill that asks for a plain text description of a problem/situation/condition/event and develops [a composed output, e.g. a sermon] around it using only the locally available and indexed data. It should respond by asking [e.g. how long, and about what]."

**What we did:**
- **Skill:** When user asks for [e.g. a sermon], **do not** generate yet. Ask: (1) Length (short/medium/long or words/minutes). (2) Topic: plain text description of problem, situation, condition, or event.
- After user provides both: map topic to index terms (and optional "popular" refs); run query script; optionally read digest files for context. Compose [sermon] using **only** returned passages and digest text. Structure to requested length. Exact quotes only. No outside commentaries or illustrations.
- Skill references the main pipeline for "run query script" and "exact quoting."

**Abstract for any text:** Composed-output skill: on request, ask clarifying questions (e.g. length, topic). Map topic to index terms; run query script; optionally use digests. Compose (e.g. essay, sermon, report) from **only** retrieved passages; exact quotes; no external sources.

---

## 9. Combine All Pipeline Steps into One Skill

**Prompt (concept):** "Combine [ingest], [process], [digest], and [query] into a single skill since they rely on each other."

**What we did:**
- Created one **combined skill** (e.g. `bible-pipeline`) with: when to use (setup, query, digest, sermon, RAG); pipeline overview (1. Ingest 2. Process 3. Digest 4. Query); then one section per step with script path, args, examples, and output layout.
- Included exact quoting, RAG, version comparison, and sermon workflow in that one doc.
- Replaced the four separate skill files with **short pointer files** that said "part of [combined skill]; see [path]" plus one "quick run" command each.

**Abstract for any text:** One master skill doc that documents the full pipeline (ingest → process → digest → query) and all rules (exact quoting, RAG, comparison, composed output). Script paths and examples in one place. Optional: keep minimal "step" skills that only point to the master and show the one command.

---

## 10. One Folder for the Whole Toolset

**Prompt (concept):** "Clean up and remove skills that just point to the other skill; we want one folder users can download for the whole [text] tools."

**What we did:**
- **Moved all scripts** into the combined skill folder: `bible-pipeline/scripts/` (e.g. `download-bible.js`, `process-bible.js`, `build-digest.js`, `query-bible.js`).
- **Moved all data** (term lists, popular refs) into that folder: `bible-pipeline/scripts/data/*.json`.
- **Updated** the combined skill and the composed-output skill to use the new script paths (e.g. `.cursor/skills/bible-pipeline/scripts/query-bible.js`).
- **Deleted** the four separate skill folders (and their scripts) so only the combined skill folder and the composed-output skill folder remain.

**Abstract for any text:** Put every script and every data file inside the one "pipeline" skill folder. Update all skill docs to reference those paths. Remove duplicate/pointer-only skill folders so there is a single downloadable folder for the whole toolset.

---

## 11. Resetting Data for Testing

**Prompt (concept):** "If I want to reset our data to test these skills, do I delete the input and output folders?"

**What we did:**
- Confirmed: **Full reset** = delete both `input/` and `output/`. Then run Ingest → Process → Digest again.
- **Re-process only** = delete `output/` only; keep `input/`. Run Process (then Digest). No re-download.
- Added a short **"Resetting data (for testing)"** section to the pipeline skill.

**Abstract for any text:** Document reset clearly: delete `output/` (and optionally `input/`) to start over; say which steps to re-run in each case.

---

## Checklist for Replicating on Another Text

- [ ] **Ingest:** One script, no deps; saves raw text to `input/<id>.txt` (or equivalent).
- [ ] **Process:** Parse by structure; write one chunk file per section; build term indexes from JSON lists; write one "quick index" of key refs + text. Output under `output/<corpus-id>/`.
- [ ] **Exact quoting:** Skill rule: any quoted passage must be word-for-word from retrieved data.
- [ ] **Query:** Script: corpus id + terms/refs → search indexes and/or resolve refs → return JSON of { ref, text } (or { ref, texts: { id1, id2 } } for comparison).
- [ ] **RAG:** Analyze/answer using only returned passages; no outside data; every claim traceable.
- [ ] **Digest:** Script: per-section extractive summary (e.g. first/last line) + per-unit summary; write digest index + per-unit digest JSON.
- [ ] **Composed output:** Skill that asks (e.g. length, topic) then composes from query + digest only; exact quotes.
- [ ] **One pipeline skill:** Single doc with all steps, paths, and rules.
- [ ] **One folder:** All scripts and data in the pipeline skill folder; remove pointer-only skills.
- [ ] **Reset:** Document how to delete input/output and re-run steps for testing.
