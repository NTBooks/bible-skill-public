# Appraisal: Three Approaches to Bible Sermon Generation

## The Three Approaches

**Approach 1: Pre-built Skills (Cursor + Claude)** — Tools written once, reused for every query. Download, process, index, query are all standardized scripts. The AI's job is just to call them correctly and compose from the results.

**Approach 2: AI-Generated Tools (ChatGPT API)** — Empty folder, full autonomy. The AI writes its own download and parsing code, runs it, and works from the output. Tools are bespoke to the task.

**Approach 3: Pure Memory (ChatGPT Web)** — No files, no code, no tools. Everything comes from training data.

## Token Efficiency

Approach 1 wins here decisively. The scripts already exist, so the AI never spends tokens writing code — it just runs commands and reads results. Approach 2 had to generate all that tooling code, which is a one-time cost but a real one. Approach 3 technically uses zero "tool" tokens but pays a hidden cost: the model has to hold the entire KJV in its weights and retrieve accurately, which is a different kind of expense baked into training.

For repeated use — a second sermon, a comparison, a summary — Approach 1 pulls further ahead because the indexes are already built. Approach 2 would either rebuild or need to save its tools. Approach 3 doesn't care, but its reliability degrades the more obscure the request gets.

## Speed

Approach 1 is fastest for subsequent tasks. We downloaded and indexed once, and every query after that was a few seconds of grep-like lookups across small files. Approach 2 has to bootstrap every session unless the user saves the generated scripts. Approach 3 is fast per-request but has no persistence at all.

## Accuracy

All three scored 99-100 on KJV quotes, but for very different reasons:

- **Approach 1**: Accurate because it reads from the file through a deterministic pipeline. The AI can't hallucinate what grep returns.
- **Approach 2**: Accurate because it also reads from the file, but through self-written code. There's a small risk the code has bugs, though in this case it didn't.
- **Approach 3**: Accurate because the KJV is one of the most reproduced texts in the English language and is saturated in training data. This is the weakest form of accuracy — it's memorization, not retrieval. It would not hold up for a private document, a lesser-known translation, or an obscure passage.

## The "Best Methods" Counterargument

The argument that letting the AI build its own tools produces better-fit tooling is legitimate but situational. For a well-understood format like tab-separated Bible text, pre-built scripts are already near-optimal. Where Approach 2 shines is when the input format is unknown or messy — the AI can adapt on the fly. But that flexibility comes at a cost: you're trusting generated code you haven't reviewed, and every session might produce slightly different tooling.

## The Training Data Argument

Approach 3 only works because the KJV is the OG. It's been in print for 400+ years, it's in every corpus, and the specific phrasing is essentially frozen. Try this same test with a proprietary document, an internal report, or even a less common Bible translation like the CPDV, and Approach 3 falls apart completely. Approaches 1 and 2 don't care what the document is — they read the file.

## Overall Verdict

**For one-off tasks with public, well-known text**: All three work. Pick whichever is cheapest.

**For repeated tasks or workflows**: Approach 1 wins. The upfront cost of writing good skills pays for itself quickly, and the deterministic pipeline means consistent, auditable results every time.

**For unknown or private documents**: Approaches 1 and 2 are the only viable options. Approach 2 is better for exploration; Approach 1 is better for production.

**For reliability you can stake a reputation on**: Approach 1. You know exactly what the scripts do, you can version them, and the AI's only job is to compose — not to build infrastructure and compose at the same time.

## Final Note

The surprise of this contest isn't that the skill-based approach won on efficiency — that was expected. The surprise is that all three produced genuinely good sermons with near-perfect quoting accuracy. That says more about the KJV's presence in training data than it does about any of the methods. Run this test on a private corpus and the gap would be enormous.
