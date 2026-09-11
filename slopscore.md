---
slopscore: 2
spec: https://slopscore.org/spec
ai_generated: mostly
human_touch: heavy
content_rating: everyone
contains: []
category: [docs, education, ml]
status: stable
tagline: Skills vs ad-hoc tools vs training data — three ways to make an AI quote the Bible word for word, scored and appraised.
built_with: [cursor, claude, chatgpt]
interface: [headless]
audience: [developers, researchers]
data: [none]
domain: [grounded-generation, agent-skills, evaluation]
tags: [skills, rag, hallucination, kjv, benchmark, sermon]
slopbucket: [research, weekend-project]
---
A small comparative study. Same task three ways: pre-built reusable scripts (a skill), tools the model writes for itself from an empty folder, and pure recall from training data. Trial one is the KJV alone; trial two quotes every verse side by side in six translations. Every quote was checked character by character against the source files.

The short version: all three ace the KJV because the KJV is everywhere, and pure memory collapses the moment the task needs six editions. The sermons, the appraisals and the scorecards are all in the repo.
