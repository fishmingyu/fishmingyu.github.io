---
layout: page
title: AMA-Bench
description: Evaluating long-horizon memory for agentic applications, on real agent trajectories instead of chat logs.
category: Agent infrastructure
importance: 4
badge: "ICML '26"
stars: 87
tags: [benchmark, memory, evaluation]
github: https://github.com/AMA-Bench/AMA-Bench
website: https://ama-bench.github.io
paper: https://arxiv.org/abs/2602.22769
image: /assets/img/projects/ama-bench.webp
image_alt: "AMA-Bench formalization: an agent interacts with an environment whose hidden state changes, the trajectory of observations and actions goes into a memory system built in two stages, construction and retrieval, and the memory capabilities tested are recall, causal inference, state updating and state abstraction"
image_caption: "How AMA-Bench frames agent memory, and the four capabilities it tests. From the [AMA-Bench repository](https://github.com/AMA-Bench/AMA-Bench)."
---

Most memory benchmarks test dialogue: a user says something, and many turns
later the model should still know it. An agent's memory is a different
problem. What it has to keep is a long trajectory of observations, actions and
tool outputs from an environment whose state keeps changing, and the questions
that matter are about that environment: what a value was at some step, what
had to happen before an action could run, what the current state is after many
updates.

AMA-Bench evaluates memory in that setting. Each episode is a full agent
trajectory, from real-world tasks and from synthetic environments (BabyAI,
TextWorld and Crafter), paired with questions that test four capabilities:
**recall**, **causal inference**, **state updating** and **state
abstraction**. Multiple-choice answers are scored by rule; open-ended answers
by an LLM judge, which agrees with human annotations 92.67% of the time.

<figure class="project-hero">
  <img src="{{ '/assets/img/projects/ama-bench-domains.webp' | relative_url }}" alt="Share of AMA-Bench episodes by domain: Text2SQL 24.5%, software 17.3%, web 14.9%, game 14.4%, embodied AI 14.4% and open-world QA 14.4%, each split across the four capability types" loading="lazy" decoding="async" data-zoomable>
  <figcaption>Episodes by domain (inner ring) and by the capability each question tests (outer ring: A recall, B causal inference, C state updating, D state abstraction).</figcaption>
</figure>

## What it finds

Current memory systems lose the causal relationships and objective facts in a
trajectory, because they lean on similarity-based retrieval. **AMA-Agent**
builds a causality graph over the trajectory and retrieves with tools; it
reaches **57.22% accuracy**, 11.16% above the strongest baseline.

## Using it

Every method implements the same two calls: `memory_construction` builds a
memory object from the trajectory, and `memory_retrieve` returns the context
for a question. Tool-using agents such as Codex and Claude Code can also be
run directly on the raw trajectory. The test set is on
[Hugging Face](https://huggingface.co/datasets/AMA-bench/AMA-bench), with a
[leaderboard](https://huggingface.co/spaces/AMA-bench/AMA-bench-Leaderboard)
for submissions.

```bash
git clone https://github.com/AMA-Bench/AMA-Bench.git
cd AMA-Bench && pip install -r requirements.txt
huggingface-cli download AMA-bench/AMA-bench --repo-type dataset --local-dir ./dataset
bash scripts/run_api.sh   # or scripts/run.sh to serve the model locally with vLLM
```

Also an oral at the ICLR 2026 Memory Agent workshop. MIT licensed.
