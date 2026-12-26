---
layout: page
title: SWE-Milestone
description: Evaluating coding agents on continuous software evolution, one release history at a time.
category: Agent infrastructure
importance: 3
badge: "ICML '26"
stars: 86
tags: [benchmark, coding-agents, evaluation, docker]
github: https://github.com/DeepCommit-ai/SWE-Milestone
website: https://swe-milestone.com
paper: https://arxiv.org/abs/2603.13428
image: /assets/img/projects/swe-milestone.webp
image_alt: "Independent task evaluation, as in SWE-bench, next to continuous task evaluation in SWE-Milestone: a task stream gated by a dependency DAG, one agent session on one codebase, and tagged milestones graded by tests"
image_caption: "Independent versus continuous task evaluation, from the [SWE-Milestone repository](https://github.com/DeepCommit-ai/SWE-Milestone)."
---

Most coding benchmarks hand an agent one issue, take one patch, and reset the
repository. Real software is maintained: tasks build on each other, changes
depend on earlier changes, and the agent has to live with the code it wrote an
hour ago.

SWE-Milestone measures that setting. An agent works in one persistent
container on a real repository and gets an ordered stream of milestones taken
from the project's release history. A dependency DAG decides when each
milestone unlocks. The agent marks a milestone done by creating a git tag; a
watcher picks up the tag, snapshots the code, and grades it with the
milestone's tests in a separate container, without interrupting the agent's
session.

The milestones come from
[DeepCommit](https://github.com/DeepCommit-ai/DeepCommit), an agentic pipeline
that takes the commit history of a release range, turns it into milestones,
builds the dependency DAG between them, and resolves a test environment for
each.

<figure class="project-hero">
  <img src="{{ '/assets/img/projects/swe-milestone-dag.webp' | relative_url }}" alt="Milestone DAG for scikit-learn 1.5.2 to 1.6.0: twelve milestones, each with its commit, line and test counts and its change types, linked by the dependencies that gate them" loading="lazy" decoding="async" data-zoomable>
  <figcaption>The milestone DAG for scikit-learn 1.5.2 → 1.6.0. Each node is a milestone with its commits, lines changed and fail-to-pass tests; edges are the dependencies that gate when it unlocks.</figcaption>
</figure>

## What continuous evaluation shows

Across 12 frontier models and 4 agent frameworks, scores fall from **above
80% on isolated tasks to 38.03% in the continuous setting**. Per-task
benchmarks miss this drop: an early mistake carries into later milestones,
and technical debt accumulates over the session.

## What ships

- **The benchmark**: long-horizon itineraries from 7 real-world repositories.
  Workspace data is on
  [Hugging Face](https://huggingface.co/datasets/DeepCommit-ai/SWE-Milestone-data)
  and the environments are Docker images pinned by digest.
- **Four agents out of the box**: Claude Code, Codex, Gemini CLI and
  OpenHands. Your own agent plugs in through a small adapter.
- **Your own tasks**: supply task descriptions, a Docker environment, test
  lists and dependencies, and the harness handles ordering, checkpoint
  grading and per-milestone reports.

## Try it

```bash
git clone https://github.com/DeepCommit-ai/SWE-Milestone.git
cd SWE-Milestone && uv sync
cp trial_config.example.yaml trial_config.yaml   # choose the agent and model
python scripts/run_all.py --config trial_config.yaml
```

Download the workspace data and pull the Docker images first, as the
[README](https://github.com/DeepCommit-ai/SWE-Milestone#-setup) describes.
MIT licensed.
