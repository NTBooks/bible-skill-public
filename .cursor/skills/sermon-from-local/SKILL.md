---
name: sermon-from-local
description: When the user asks for a sermon, the agent asks for length and a plain-text topic (problem, situation, condition, or event), then develops the sermon using only locally available and indexed Bible data—no outside sources. Uses the bible-pipeline (query + digest). Use when the user requests a sermon, preaching help, or a message on a topic.
---

# Sermon from Local Bible Data

## When to Use

- User asks for a **sermon** (e.g. "I need a sermon", "Write me a message", "Can you help me preach on…?")
- User wants preaching material or a talk grounded in Scripture
- User requests a message on a problem, situation, condition, or event

## Step 1: Ask Before Building

When the user first asks for a sermon, **do not** generate the sermon yet. Respond by asking:

1. **Length**: How long should it be?  
   - Options: short (e.g. 5–10 min / ~500–800 words), medium (15–20 min / ~1,200–1,600 words), long (30+ min / ~2,000+ words), or their preference (words/minutes).
2. **Topic**: What is it about?  
   - Ask for a **plain text description** of a problem, situation, condition, or event (e.g. "facing loss", "when faith is tested", "starting a new job", "anxiety about the future", "a church dealing with conflict").

Only after the user has given **both** length and topic should you proceed to build the sermon.

## Step 2: Convert Topic to Query

From the user’s plain-text topic:

- Map the description to **index terms** (people, places, concepts, things) used by the query-bible script:
  - **Concepts**: faith, hope, love, fear, peace, anxiety, suffering, comfort, grace, mercy, obedience, etc.
  - **People**: Jesus, Paul, Moses, David, etc., if the situation suggests a character or author.
  - **Places/things**: only if clearly relevant (e.g. Jerusalem, cross).
- Choose 2–5 terms that best match the topic. Prefer terms that exist in the process-bible index data (see process-bible skill).
- Optionally include 1–2 **popular verse** refs if they fit (e.g. Psalm 23:1, John 3:16, Philippians 4:6–7) by running a ref query or using `output/<translation>/popular-verses.json` for well-known passages on the theme.

## Step 3: Gather Local Data Only

From the **project root**, run the query script to get verses:

```bash
node .cursor/skills/bible-pipeline/scripts/query-bible.js <translation> <term1> [term2 ...] [ref ...]
```

- Use the translation that exists under `output/` (e.g. `kjv`).
- Use the terms and any refs you chose. The script returns a JSON array of `{ ref, text }` (exact verses).
- Optionally use **digests** for context: read `output/<translation>/digests/index.json` or `output/<translation>/digests/<book-slug>.json` for section/book summaries if you need to frame a passage (e.g. “In the opening of Romans…”). Only use text that appears in those digest files or in the query result.
- Do **not** use training data, commentaries, or any source outside the project’s `output/` and `input/` data.

For full pipeline steps and exact-quoting rules, see **[.cursor/skills/bible-pipeline/SKILL.md](../bible-pipeline/SKILL.md)**.

## Step 4: Compose the Sermon

- **Structure** the sermon to fit the requested length (e.g. intro, 2–4 main points, conclusion).
- **Content**: Use **only** the verses returned by the query (and any digest excerpts you read). Every claim, illustration from Scripture, or “the Bible says” must be traceable to a verse or digest line you actually retrieved.
- **Quoting**: Any verse or phrase presented as Scripture must be **word-for-word exact** from the returned `text` (or digest) — no paraphrasing or misquoting.
- **No outside material**: Do not add stories, illustrations, doctrine, or applications that are not clearly supported by the retrieved verses or digest text. If the retrieved set is thin, say so and keep the sermon limited to what the text explicitly supports.

## Step 5: Deliver the Sermon

- Present the sermon in clear sections (e.g. Introduction, Point 1, Point 2, Conclusion).
- Cite references (e.g. “As we read in Romans 8:28, …”) and quote the verse exactly from your local data.
- Optionally list the main passages used at the end (refs + exact text) so the user can verify against their Bible.

## Summary

1. **User asks for a sermon** → Ask for **length** and **topic** (plain text: problem, situation, condition, or event).
2. **User provides both** → Map topic to index terms (and optional refs); run **query-bible.js**; optionally use **digests**.
3. **Compose** the sermon from **only** the returned verses and digest text; respect requested length; **exact quotes only**; no outside data.
4. **Deliver** the sermon with clear structure and citations; optionally list passages used.
