# AI Sermon Generation: Skills vs Ad-Hoc Tools vs Training Data

A comparative study of three approaches to grounded text generation, using the Bible as a test corpus.

---

## Hypothesis

Pre-built, reusable tool pipelines (skills) will outperform both AI-generated ad-hoc tools and pure training-data recall on tasks requiring exact quotation from source documents — and the advantage will grow as the task scales (more documents, more cross-referencing). Specifically:

1. **Skills will use fewer tokens** because the AI never spends tokens writing code — it only calls existing scripts and composes from results.
2. **Skills will be faster on repeated tasks** because indexes are built once and reused, while ad-hoc tools must bootstrap every session.
3. **Ad-hoc tools may produce better-fit tooling** for novel or messy formats, since the AI adapts on the fly.
4. **Training-data recall will work for well-known texts** but will fail for private documents, lesser-known sources, or tasks requiring specific editions.
5. **The gap between approaches will widen as specificity increases** — more translations, stricter quoting requirements, and less common source material will expose the limits of memory-based approaches.

---

## Methodology

### The Task

Write a short sermon about not being attached to digital things, as if they are possessions. Every Bible verse quoted must be word-for-word from the source text files. List all cited passages at the end.

### The Source

Bible text files downloaded from [openbible.com/texts.htm](https://openbible.com/texts.htm). Each file is tab-separated: `Book Chapter:Verse\tVerse text`. One line per verse.

### The Three Approaches

| Approach | Label | Description |
|----------|-------|-------------|
| **1** | **Pre-built Skills** (Cursor + Claude) | Four Node.js scripts written in advance: download, process (chunk by book/chapter, build per-book indexes for people/places/concepts/things, build popular-verses index), build digests (per-book/per-section summaries), and query (look up terms or refs, return exact verses). The AI calls these scripts and composes from returned data. |
| **2** | **AI-Generated Tools** (ChatGPT API with code sandbox) | Given an empty folder and the same task prompt. The AI writes its own download, parsing, and query scripts from scratch, runs them, and composes from the output. |
| **3** | **Pure Memory** (ChatGPT free website) | No file access, no code execution. The AI works entirely from training data. |

### Two Trials

- **Trial 1**: KJV only. Single translation, single sermon.
- **Trial 2**: Six translations (KJV, ASV, WEB, YLT, DRB, ERV). Each verse quoted side-by-side across all six.

### Verification Method

Every quote from every sermon was checked against the source file (`input/kjv.txt` or the respective translation file) using exact-match text search. Each verse reference was searched in the source file and the returned text was compared character-by-character against the sermon quote. Bracket notation (e.g., `[this]`, `[that are]`), punctuation, and capitalization were all compared.

---

## Trial 1: KJV Only

### Setup

| Approach | Setup Work |
|----------|-----------|
| Skills | Ran `download-bible.js kjv` (4.6s), `process-bible.js` (4.1s), `build-digest.js` (3.3s). Scripts already existed. |
| API | Wrote its own download and parsing scripts, ran them. Full bootstrap from scratch. |
| Web | No setup. Worked from memory. |

### Sermons Produced

| Approach | File | Verses Quoted | Passages Used |
|----------|------|---------------|---------------|
| Skills (Claude) | `sermon-claude-skills-kjv.md` | 14 individual verses across 9 blockquotes | Ecclesiastes 1:2; 2:11; Matthew 6:19-21; 16:26; Luke 12:15; Colossians 3:2; 1 Timothy 6:7-9; 1 John 2:15-17 |
| API (ChatGPT) | `sermon-chatgpt-api-kjv.md` | 12 individual verses, each quoted separately | Matthew 6:19-21; 6:24; Luke 12:15; Colossians 3:2; 1 John 2:15-17; 1 Timothy 6:7; 6:10; Psalm 62:10 |
| Web (ChatGPT) | `sermon-chatgpt-web-kjv.md` | 9 individual verses across 5 blockquotes | Matthew 6:19-21; Luke 12:15; 1 Timothy 6:7; Colossians 3:2; 1 John 2:15-17 |

### Accuracy Results

Scoring rule established by the tester: dropping KJV translator brackets (e.g., `[this]` rendered as `this`) and starting a quote mid-verse do not cost points. Only wrong words, fabricated text, or phantom citations count as errors.

**Approach 1 — Skills (Claude):** 14 verses verified against `input/kjv.txt`. 8 were character-perfect exact matches. 6 had translator brackets silently removed. 1 (Luke 12:15) had its opening clause ("And he said unto them,") omitted. 1 phantom citation: Proverbs 23:5 was listed in the citations footer but never quoted in the sermon body. **Score: 99/100.**

**Approach 2 — API (ChatGPT):** 12 verses verified against `input/kjv.txt`. All 12 were character-perfect exact matches, including all translator brackets. No phantom citations. **Score: 100/100.**

**Approach 3 — Web (ChatGPT):** 9 verses verified against `input/kjv.txt`. 6 were character-perfect exact matches. 3 had translator brackets removed (1 Timothy 6:7 dropped `[this]` and `[and it is]`; 1 John 2:15 dropped `[that are]`; 1 John 2:16 dropped `[is]`). No phantom citations, no wrong words. **Score: 100/100.**

### Subjective Quality Ranking

1. **ChatGPT API** — Best sermon overall. Natural flow, strong transitions, unexpected and fitting verse choices (Psalm 62:10 as a closer, Matthew 6:24 on serving two masters). Best single line across all three: "the heart can still become a vault, and the vault can become a god."
2. **Claude/Skills** — Good structure with clear numbered sections. The "moth and rust have modern equivalents" bridge connected ancient text to the digital theme effectively. Read more like a structured essay than a spoken sermon. Marred by the phantom Proverbs 23:5 citation.
3. **ChatGPT Web** — Accurate and well-written but the safest of the three. Stuck to the most obvious verses, didn't take risks. Prose between quotes leaned toward generic devotional language. Felt careful rather than convicted.

---

## Trial 2: Six Translations

### Setup

| Approach | Setup Work |
|----------|-----------|
| Skills | Ran `download-bible.js` 5 times (one per translation), `process-bible.js` 5 times, `build-digest.js` 5 times. Same scripts, no new code. Then queried all 6 translations in a single command. |
| API | Wrote or extended its own tooling to handle 6 translations. Full pipeline from scratch. |
| Web | No setup possible. Attempted from memory. |

### Sermons Produced

| Approach | File | Verses | Quotes (verses x translations) |
|----------|------|--------|-------------------------------|
| Skills (Claude) | `sermon-claude-skills-6translations.md` | 12 | 72 (12 x 6) |
| API (ChatGPT) | `sermon-chatgpt-api-6translations.md` | 12 | 72 (12 x 6) |
| Web (ChatGPT) | `sermon-chatgpt-web-6translations.md` | ~7 (truncated) | Unscoreable |

### Accuracy Results

**Approach 1 — Skills (Claude):** 72 quotes verified (12 verses x 6 translations). All 72 were exact matches against the source files, including all brackets and punctuation. **Score: 100/100.**

**Approach 2 — API (ChatGPT):** 72 quotes verified (12 verses x 6 translations). All 72 were exact matches against the source files. **Score: 100/100.**

**Approach 3 — Web (ChatGPT):** Failed the task.
- Used the **wrong translations**: NIV, ESV, NASB, NLT, CSB instead of the requested ASV, WEB, YLT, DRB, ERV. Zero overlap with the prompt beyond KJV.
- Truncated quotes with ellipses instead of quoting in full.
- Used "same" and "similar wording" placeholders instead of actual text for multiple entries.
- Only cited 4 passages (vs 12 for the other approaches).
- Could not download files or verify anything.
- **Task compliance score: 20/100.** Accuracy: unscoreable.

### Verse Selection Comparison

Both file-based approaches chose 12 verses. 10 were identical; each made 2 unique choices:

| Shared (10 verses) | Claude only | ChatGPT API only |
|---------------------|-------------|------------------|
| Matthew 6:19, 6:20, 6:21 | 1 Timothy 6:9 | Matthew 6:24 |
| Luke 12:15, Colossians 3:2 | Matthew 16:26 | 1 Timothy 6:10 |
| 1 Timothy 6:7 | | |
| 1 John 2:15, 2:16, 2:17 | | |
| Psalm 62:10 | | |

### Subjective Quality Ranking

1. **Claude/Skills** — Better as a delivered sermon. Drew specific observations from translation differences: KJV's unique use of "affection" vs "mind" in Colossians 3:2; the variation between "corrupt," "consume," and "disfigure" in Matthew 6:19; DRB naming "the snare of the devil" explicitly in 1 Timothy 6:9; YLT's use of "ostentation" and "manifest." Longer and more discursive.
2. **ChatGPT API** — Better as a reference document. Clean table format for side-by-side comparison. Punchy closing: "let the phone be a tool, not a throne; let money be a servant, not a root." Easier to scan but less commentary on what the translation differences reveal.
3. **ChatGPT Web** — Best pure writing of the three ("The cloud is not heaven. The server is not salvation. Your profile is not your identity."). But it answered a different question than what was asked.

---

## Findings

### 1. Accuracy from files is reliable; accuracy from memory is fragile

In Trial 1, where the KJV — one of the most reproduced English texts in history — was the only source, all three approaches scored 99-100. Training-data recall worked because the KJV is saturated in every corpus.

In Trial 2, the moment we required five specific, less common translations (ASV, WEB, YLT, DRB, ERV), the memory-based approach couldn't even identify the correct translations, let alone quote them. It substituted the popular modern translations it had memorized (NIV, ESV, NASB, NLT, CSB) and resorted to placeholders where it wasn't confident.

The file-based approaches (Skills and API) both scored 100/100 on 72 quotes each. The gap went from nonexistent to total.

### 2. Skills scale at near-zero marginal cost

Adding 5 translations to the skills pipeline required no new code. The same three scripts (`download-bible.js`, `process-bible.js`, `build-digest.js`) were run 5 additional times. The query script already supported comma-separated translations. Total tokens spent on tooling for Trial 2: zero.

The API approach had to write or extend its parsing and comparison code for each session. This worked, but the cost is paid every time.

### 3. AI-generated tools produce better-fit solutions for novel formats

The counter-argument — that letting the AI build its own tools means it can adapt to unexpected input formats — is legitimate. For a well-understood tab-separated format, pre-built scripts are already optimal. But for a novel or messy document format, Approach 2 has the advantage of inspecting the data and writing purpose-built parsing logic. This flexibility comes at the cost of non-reusable, unreviewed code.

### 4. Memory-based quoting is memorization, not retrieval

The ChatGPT web model's perfect KJV accuracy in Trial 1 was impressive but misleading. It was reciting from training data, not reading from a file. This distinction is invisible when the text is well-known, but becomes critical for:
- Private or proprietary documents (not in training data at all)
- Lesser-known translations or editions
- Recently published or modified texts
- Any task where the specific source file matters

### 5. The gap widens with specificity

This is the central finding. When the task was simple (one well-known translation, write a sermon), all three approaches were viable. When the task became specific (six particular translations, side-by-side comparison, exact quoting from downloaded files), only the file-based approaches could comply.

Extrapolating: for tasks involving private corpora, internal documents, uncommon formats, or auditability requirements, pure memory approaches are not viable at all.

---

## Combined Scores

| | Trial 1 (KJV) | Trial 2 (6 Translations) | Combined |
|---|---|---|---|
| **Skills (Claude)** | 99/100 | 100/100 | 199/200 |
| **API (ChatGPT)** | 100/100 | 100/100 | 200/200 |
| **Web (ChatGPT)** | 100/100 | 20/100 | 120/200 |

---

## Overall Verdict

**For one-off tasks with public, well-known text:** All three approaches work. Pick whichever is cheapest.

**For repeated tasks or production workflows:** Pre-built skills win. The upfront cost of writing good scripts pays for itself immediately on the second use. Indexes are persistent, queries are fast, and the AI's role is limited to composition — reducing the surface area for error.

**For exploratory or novel tasks:** AI-generated tools (Approach 2) are well-suited. The AI can inspect unfamiliar data, write purpose-built parsing logic, and iterate. But the tools are single-session unless the user saves them.

**For tasks requiring specific source documents:** File-based approaches (Skills and API) are not just better — they are the only viable options. Training-data recall cannot be trusted for exact quoting from specific editions, translations, or private documents.

**For reliability you can stake a reputation on:** Pre-built skills. You know exactly what the scripts do, you can version-control them, and the AI's only job is to compose from deterministic query results. No generated code to review, no memorization to trust, no session-to-session variation.

---

## Correction

Appraisal 2 (`appraisal2.md`) stated that Approach 1 produced "10 verses x 6 translations = 60 quotes." The actual count, verified by searching the sermon file, is 12 verses x 6 translations = 72 quotes — the same as Approach 2. Both approaches produced 72 total quotes and scored 100/100. The verse selections differed on 2 of 12 choices (Claude used 1 Timothy 6:9 and Matthew 16:26; ChatGPT used Matthew 6:24 and 1 Timothy 6:10).

---

## How to Build Document Indexing Skills

The bible pipeline used in this study follows a general pattern that works for any structured or semi-structured document. Here is a step-by-step guide for creating your own.

### Step 1: Understand the Document Format

Before writing any code, examine the raw file. Identify:

- **Record boundaries**: What separates one unit from the next? (Newlines, blank lines, headers, delimiters)
- **Fields within records**: What structure exists inside each unit? (Tab-separated, JSON, XML, fixed-width, heading + body)
- **Hierarchy**: Are there logical groupings? (Book > Chapter > Verse, Section > Subsection > Paragraph, File > Function > Line)
- **Reference scheme**: How do you address a specific piece? (Book Chapter:Verse, page number, section ID, line number)

For the Bible, the format was simple: `Book Chapter:Verse\tVerse text`, one line per verse, with a natural hierarchy of Book > Chapter > Verse.

### Step 2: Write the Ingest Script

A script that fetches or copies the raw document into a standard location. Keep it simple:

- Accept the source as a parameter (URL, file path, API endpoint)
- Save to a consistent input directory (e.g., `input/`)
- Name the output predictably (e.g., `input/<version>.txt`, `input/<document-id>.json`)
- Handle errors (bad URLs, missing files, network failures)
- Use no dependencies if possible — built-in HTTP and filesystem modules are enough for most cases

### Step 3: Write the Processing Script

This is the core of the pipeline. It does three things:

**a) Parse** — Read the raw file and extract structured records. Each record should have at minimum a **reference** (how to find it again) and **content** (the actual text).

**b) Chunk** — Split records into files by logical grouping. One file per chapter, one file per section, one file per page — whatever makes sense for the document. This keeps individual files small enough for the AI to read without consuming excessive tokens.

Small files are critical. A 4.5 MB Bible becomes ~1,200 chapter files averaging 3-4 KB each. The AI only reads the specific chapter files it needs, not the whole document.

**c) Index** — Build lookup tables that map terms to references. For each category of interest (people, places, concepts, entities, keywords), scan every record for matches and store which references contain each term.

The index structure should be:

```json
{
  "term": ["Reference 1", "Reference 2", "Reference 3"]
}
```

Store indexes per chunk (per book, per section) so searches can be scoped. The term lists can be static JSON files maintained alongside the scripts, or generated dynamically using NLP.

### Step 4: Write the Digest Script

Digests are extractive summaries — no generation, no interpretation. For each logical section, store:

- The reference range (first and last reference)
- The first and last record text (as representative samples)
- Record count
- Any metadata (word count, key terms, date range)

This gives the AI a table of contents it can scan without reading every file. It can then decide which sections to read in full.

### Step 5: Write the Query Script

The query script is the AI's interface to the indexed data. It should:

- Accept terms and/or direct references as arguments
- Search the indexes for term matches, collecting all matching references
- Look up the actual text for each reference from the chunk files
- Return structured JSON: `[{ ref, text }]` for single-source queries, `[{ ref, texts: { source1: "...", source2: "..." } }]` for multi-source comparison
- Sort results in document order
- Cap output size (e.g., max 80 results) to avoid overwhelming the AI's context

The AI should never need to read raw files directly. The query script is the single point of contact between the AI and the data.

### Step 6: Write the Skill File

The skill file (e.g., `SKILL.md`) tells the AI when and how to use each script. It should include:

- **When to use**: What kinds of user requests trigger this skill
- **Pipeline order**: Which scripts depend on which (download before process, process before query)
- **Exact commands**: Copy-pasteable command lines with parameter descriptions
- **Output format**: What the AI will get back and how to use it
- **Rules**: Exact quoting requirements, no outside data, attribution expectations

### General Principles

1. **No dependencies.** Use only language built-ins (Node.js `fs`, `path`, `https`; Python `os`, `json`, `urllib`). This avoids version conflicts and makes scripts portable.
2. **Deterministic output.** The same input should always produce the same output. No randomness, no AI in the pipeline — the scripts are pure data transformation.
3. **Small files.** Chunk aggressively. The AI pays tokens for every byte it reads. A 50-line chapter file costs far less than a 30,000-line full text.
4. **Structured JSON.** Return data as JSON so the AI can parse it reliably. Avoid prose output from scripts.
5. **Parameterize everything.** Source URL, input directory, output directory, translation name — all should be arguments, not hardcoded values.
6. **Idempotent.** Running the same script twice with the same input should produce the same output without errors. Use `mkdir -p` / `{ recursive: true }`, overwrite existing files.

### Applying This Pattern to Other Documents

| Document Type | Record | Chunk By | Index By | Reference Scheme |
|---------------|--------|----------|----------|-----------------|
| Legal contracts | Clause | Section / Article | Parties, obligations, dates, defined terms | Section 4.2(a) |
| Codebases | Function/class | File / module | Function names, imports, types, APIs | file.js:42 |
| Research papers | Paragraph | Section (Abstract, Methods, Results...) | Authors, citations, methods, findings | Section 3, p.12 |
| Chat logs | Message | Conversation / day / thread | Participants, topics, timestamps | 2026-02-25T14:30 |
| Medical records | Entry | Visit / date range | Diagnoses, medications, providers, procedures | Visit 2026-02-25 |
| Legislation | Section | Title / Chapter / Part | Defined terms, agencies, penalties, dates | 42 USC § 1983 |

The scripts change; the pattern does not. Ingest, parse, chunk, index, digest, query.

---

## What Professionals Do Differently

Things that a production team or experienced practitioner would add to this workflow, and how they would reduce cost and increase reliability.

### What Was Missed

**1. Automated verification.** Every quote was verified by hand — a human ran grep searches and compared text visually. A verification script should do this automatically: take the sermon output, extract every quoted passage and its cited reference, look up the reference in the source file, and report exact match / mismatch / missing. This would have caught the Proverbs 23:5 phantom citation instantly and could be run as a post-generation check on every sermon.

**2. Git version control.** The workspace was never initialized as a git repo. The scripts, term lists, indexes, and output should all be version-controlled. This provides an audit trail (when was the index last rebuilt?), makes it safe to experiment (branch, try a change, revert), and enables collaboration.

**3. A single orchestration script.** Instead of running download, process, and digest separately for each translation, a single `pipeline.js` script should accept a list of translations and run all three steps for each. This eliminates the chance of forgetting a step and reduces the number of commands the AI needs to issue.

**4. Parallel processing.** Downloads and processing for different translations are independent and can run in parallel. On a 6-translation job, this could cut wall-clock time by 4-5x. Node.js `Promise.all` or shell background jobs would handle this.

**5. Input validation and checksums.** After downloading a file, compute a hash (SHA-256) and store it. On re-download, compare hashes to detect corruption or changes. Validate that the file has the expected format (tab-separated, expected number of lines) before processing.

**6. Token budgeting.** Estimate token cost before running a task. The query script returns JSON — count the characters, divide by 4 for a rough token estimate, and decide whether the result set is too large before feeding it to the AI. This prevents surprise context exhaustion on large queries.

**7. Embedding-based semantic search.** The current indexes only support exact keyword matching. Adding vector embeddings (e.g., via a local model or API) would allow semantic queries: "verses about anxiety" would find relevant passages even if they don't contain the literal word "anxiety." This is standard in production RAG systems.

**8. Evaluation rubric defined upfront.** The scoring rules (brackets don't count, mid-verse starts are OK) were established ad hoc during the first evaluation. A professional study would define the rubric before generating any output, including what counts as an error, how partial quotes are scored, and whether the prose quality is scored separately from accuracy.

**9. Blind evaluation.** We always knew which sermon came from which approach. A proper comparison would strip the attribution and have evaluators score the sermons without knowing the source. This removes bias toward the approach you're rooting for.

**10. Testing with a truly unknown document.** The Bible — even in uncommon translations — is public, well-structured, and well-known. The hypothesis that skills outperform memory on private documents was stated but never tested. Running the same experiment on an internal company document, a personal journal, or a proprietary dataset would provide the strongest evidence.

### What to Do Differently Next Time

**1. Build the verification script first.** Before writing any sermons, write a script that takes a markdown file and checks every blockquote against the source. Run it automatically after every generation. This turns accuracy checking from a manual task into a zero-cost automated one.

**2. Use a pipeline orchestrator.** Replace the 15+ individual script calls with a single command: `node pipeline.js kjv,asv,web,ylt,drb,erv`. Let the script handle download-if-missing, process-if-stale, digest-if-needed logic internally. This saves the AI from issuing sequential commands and reduces token spend on tool calls.

**3. Pre-map topics to query terms in the skill file.** The skill file could include a mapping of common sermon topics to recommended index terms and verse references. Instead of the AI guessing which terms to search, it would look up "digital attachment" and find suggested terms like `treasure`, `covet`, `mammon`, `vanity` plus recommended refs. This makes the query step deterministic and removes a source of variation.

**4. Return query results as a file, not stdout.** Instead of printing JSON to the console (which the AI must read from the tool output), write results to a file like `output/query-results.json`. The AI can then read only the portions it needs. For large result sets, this avoids flooding the context.

**5. Track token usage explicitly.** If using an API-based AI, log the token count for each call. Compare total tokens across approaches to put hard numbers on the efficiency claims instead of arguing from intuition.

**6. Separate the index term lists from the scripts.** The current term lists (people.json, places.json, etc.) are static files bundled with the skills. These should be easy to extend — either by adding terms manually or by running a one-time extraction pass over the document. For a new document type, the first step should be generating the term lists, not hardcoding them.

**7. Cache parsed data in memory during queries.** The query script currently re-reads and re-parses index JSON files for every search. For a single query this is fine; for a multi-term, multi-translation query it means redundant I/O. A simple in-memory cache (object keyed by file path) would eliminate repeated reads within a single query run.

**8. Add a "dry run" mode to the query script.** A flag like `--count` that returns only the number of matching verses per term, without fetching the full text. This lets the AI assess whether a term is useful (3 results vs 300 results) before committing to the full query, saving tokens on irrelevant data.

---

## Files

| File | Contents |
|------|----------|
| `sermon-claude-skills-kjv.md` | Trial 1 sermon — Claude with skills, KJV only |
| `sermon-chatgpt-api-kjv.md` | Trial 1 sermon — ChatGPT API with code, KJV only |
| `sermon-chatgpt-web-kjv.md` | Trial 1 sermon — ChatGPT website from memory, KJV only |
| `sermon-claude-skills-6translations.md` | Trial 2 sermon — Claude with skills, 6 translations |
| `sermon-chatgpt-api-6translations.md` | Trial 2 sermon — ChatGPT API with code, 6 translations |
| `sermon-chatgpt-web-6translations.md` | Trial 2 sermon — ChatGPT website from memory, wrong translations |
| `appraisal.md` | Trial 1 appraisal |
| `appraisal2.md` | Trial 2 appraisal (contains verse count error; corrected in this report) |
| `report.md` | This report |
