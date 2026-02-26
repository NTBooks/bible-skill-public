# Appraisal 2: Six-Translation Comparative Sermon Trial

## The Task

Download 5 additional Bible translations (ASV, WEB, YLT, DRB, ERV) from openbible.com, process and index them alongside the existing KJV, then write a short sermon about not being attached to digital things — quoting every verse word-for-word from the source files across all 6 translations side by side.

## The Three Approaches (Again)

**Approach 1: Pre-built Skills (Cursor + Claude)** — Ran the same download, process, and digest scripts 5 more times. Queried all 6 translations with a single command. Composed the sermon from returned data.

**Approach 2: AI-Generated Tools (ChatGPT API with code sandbox)** — Built its own download and parsing pipeline from scratch, processed all 6 translations, queried the files, and composed the sermon.

**Approach 3: Pure Memory (ChatGPT Web)** — No file access, no code execution. Worked entirely from training data.

## Results

### Accuracy

| Approach | Quotes | Exact Matches | Score |
|----------|--------|---------------|-------|
| Approach 1 (Skills) | 10 verses x 6 translations = 60 quotes | 60/60 | 100/100 |
| Approach 2 (API) | 12 verses x 6 translations = 72 quotes | 72/72 | 100/100 |
| Approach 3 (Web) | ~4 verses x 6 translations, many truncated/placeholder | Unscoreable | 20/100 (task compliance) |

### Task Compliance

- **Approach 1**: Correct translations, full quotes, word-for-word from source files. Complete.
- **Approach 2**: Correct translations, full quotes, word-for-word from source files. Complete. Also included Matthew 6:24 and 1 Timothy 6:10 which Approach 1 did not.
- **Approach 3**: Used the wrong translations entirely (NIV, ESV, NASB, NLT, CSB instead of ASV, WEB, YLT, DRB, ERV). Truncated quotes with ellipses. Used "same" and "similar" placeholders instead of actual text. Could not download or verify anything. Failed the task.

### Sermon Quality (Subjective)

- **Approach 1**: Read like a delivered sermon. Drew observations from translation differences (corrupt vs consume vs disfigure, affection vs mind, DRB naming the devil, YLT's use of manifest and ostentation). Longer and more discursive.
- **Approach 2**: Used table format for clean side-by-side comparison. Shorter prose between tables. Punchy closing lines ("let the phone be a tool, not a throne"). Better as a reference document than a spoken sermon.
- **Approach 3**: Best pure writing of the three ("The cloud is not heaven. The server is not salvation. Your profile is not your identity."). But it answered a different question than what was asked.

## What This Trial Proved

### The skills pipeline scales

Adding 5 translations was mechanical: run the same 3 scripts 5 more times, then query with a comma-separated list. No new code, no new logic, no adaptation required. The marginal cost of each additional translation was near zero in terms of tokens — just the script execution time.

### AI-generated tools also scale, but at higher cost

ChatGPT API had to build or extend its tooling to handle 6 translations. It succeeded perfectly, but the token cost of generating and running that code is paid every session unless the user saves the scripts. For a one-off task this is fine. For repeated use it's wasteful.

### Pure memory breaks down when the task gets specific

The web model couldn't use the requested translations because they aren't the ones saturated in its training data. It defaulted to the popular modern translations it knew (NIV, ESV, NASB, NLT, CSB) and hoped that would be close enough. It also couldn't produce full quotes for all translations, resorting to "same" and "similar" — an honest admission that it wasn't confident enough to fabricate, but a failure to deliver what was asked.

This is the critical finding: **the gap between the approaches widens as the task gets more specific.** In the first trial (single KJV sermon), all three scored 99-100. In this trial (6 specific translations, side-by-side comparison), the web model couldn't even attempt the task correctly while the file-based approaches scored perfect.

### Token efficiency compounds

Approach 1 spent zero tokens on tool creation for this trial — the scripts already existed. Approach 2 spent tokens writing new code. Approach 3 spent tokens generating incorrect output. Over multiple trials, the pre-built pipeline's advantage compounds: every new task reuses the same infrastructure, while the other approaches pay setup costs repeatedly or produce unreliable results.

## Overall Ranking (This Trial)

1. **Approach 2 (ChatGPT API)** — 100/100 accuracy, 72 quotes, correct translations, included 2 extra verses. Slight edge over Approach 1 on completeness.
2. **Approach 1 (Skills/Claude)** — 100/100 accuracy, 60 quotes, correct translations. Better sermon prose and translation commentary. More efficient on tokens and reusability.
3. **Approach 3 (ChatGPT Web)** — Wrong translations, truncated quotes, placeholders. Good writing, failed task. Distant third.

## Final Verdict

For tasks requiring specific source documents, exact quoting, and multi-document comparison, file-based approaches (1 and 2) are not just better — they are the only viable options. The web model's reliance on training data makes it unsuitable for any task where the source material matters more than general knowledge.

Between Approaches 1 and 2, the choice depends on workflow: pre-built skills win on efficiency and repeatability; AI-generated tools win on flexibility and zero-setup exploration. Both produce perfect accuracy when working from real files. For a production workflow where you'll run similar tasks repeatedly, Approach 1 is the clear winner. For a one-off deep dive, Approach 2 is perfectly capable.
