---
layout: page
title: Agent Infra Cookbook
description: Learn how agents work by building one — an agent runtime in Python's standard library, one layer at a time.
category: Agent infrastructure
importance: 2
badge: "Open course"
stars: 51
tags: [python, agent-runtime, mcp, tutorial]
github: https://github.com/fishmingyu/agent-infra-cookbook
website: https://fishmingyu.github.io/agent-infra-cookbook/
image: /assets/img/projects/agent-infra-cookbook.webp
image_alt: "The Agent Lab home page: a map of the runtime's parts, and the eleven stages of the course"
image_caption: "[The Agent Lab](https://fishmingyu.github.io/agent-infra-cookbook/): a map of the runtime's parts, and the eleven stages that build them."
---

The cookbook builds the infrastructure behind an LLM agent, one layer at a
time: HTTP model calls and streaming, tools and the agent loop, sessions and
compaction, sandboxes and permissions, subagents and MCP, durable runs, and
agents that improve their own prompts and code. Each chapter adds one layer,
with a doc, runnable examples and tests.

The `agent` package has no runtime dependencies and no provider SDK, so every
line between a prompt and the model is code you can read.

## The Agent Lab

[The Agent Lab](https://fishmingyu.github.io/agent-infra-cookbook/) is the
course built on this code. Its lessons run in the browser and need no API key;
each has a figure you can play with, the code behind it, and an example to run.
Each stage ends with a checkpoint that applies its idea to one report assistant.

1. **Basic agent**: model requests, streaming and retries, tools, the agent loop
2. **Context and memory**: sessions, compaction, prompt caching, retrieval memory
3. **Extensions**: request hooks, skills loaded on demand, MCP
4. **Safety and permissions**: tool approval, sandboxed commands, capability checks
5. **Tools at scale**: tool search, programmatic and asynchronous tools
6. **Multi-agent**: subagents, swarms, handoffs, agent teams, A2A
7. **Long-running work**: plans, durable execution, always-on agents
8. **Coding agents**: one workspace for reads, edits and commands, with undo
9. **Evaluation and cost**: repeated trials, pass rates, budgets, benchmarks
10. **Orchestration**: driving Claude Code, the Codex CLI or this agent as workers, with a merge queue
11. **Self-improvement**: prompts and skills learned from past runs, programs evolved against a grader

## Try it

```bash
git clone https://github.com/fishmingyu/agent-infra-cookbook.git
cd agent-infra-cookbook && uv sync
uv run python -m examples.04_agent_loop --offline
```

A scripted model calls real Python tools and answers in three turns, with no
API key. With an OpenRouter key in `.env`, `uv run python -m agent` starts the
CLI: it streams answers and tool calls, keeps conversations in SQLite, and runs
shell commands read-only and offline in bubblewrap, Seatbelt or Docker.
