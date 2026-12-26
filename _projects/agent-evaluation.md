---
layout: page
title: Agent Evaluation
description: Benchmarks for what agents actually have to do — evolve software and remember things.
category: Agent infrastructure
importance: 4
badge: "ICML '26"
tags: [benchmarks, memory, evaluation]
paper: https://arxiv.org/abs/2602.22769
website: https://ama-bench.github.io
image: /assets/img/projects/agent-evaluation.webp
image_alt: "Memory in reasoning, chatbot and agentic applications: agent trajectories are long streams of observations and actions"
image_caption: "Figure 1 of the [AMA-Bench paper](https://arxiv.org/abs/2602.22769) (ICML 2026)."
---

Two benchmarks built around the same complaint: the standard evaluations
measure a setting agents are not deployed in.

### SWE-Milestone — continuous software evolution

Agents are scored on ordered streams of milestones from real release
histories instead of isolated patches; frontier agents drop from **>80% to
38.03%**. It has its own [project page]({{ '/projects/swe-milestone/' | relative_url }}).

### AMA-Bench — long-horizon agent memory

Memory benchmarks are mostly about dialogue. AMA-Bench instead measures
retention across realistic agent–environment interaction: states, actions,
observations, tool outputs. It shows current memory systems fail to preserve
causal relationships and objective facts, leaning too hard on
similarity-based retrieval.

The accompanying **AMA-Agent** uses causality-graph construction and
tool-augmented retrieval to reach 57.22% accuracy, beating the strongest
baseline by 11.16 points.
