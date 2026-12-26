---
layout: about
title: About
permalink: /

# Hero
role: Ph.D. Candidate
org: UC San Diego CSE
org_url: https://cse.ucsd.edu/
advisor: Jishen Zhao
advisor_url: https://cseweb.ucsd.edu/~jzhao/
tagline: >
  I build infrastructure for LLM agents — systems where agents are
  first-class computational entities rather than an application layer
  bolted onto a chat API.

profile:
  align: right
  image: image.png
  image_circular: false
  address: >
    San Diego, California

news: true
selected_papers: true
social: true
---

I am a fifth-year Ph.D. candidate at UC San Diego, advised by
[Prof. Jishen Zhao](https://cseweb.ucsd.edu/~jzhao/). From June to September
2026 I was a Deep Learning Compiler Intern at NVIDIA, working on
compiler-agent co-design for GPU kernels.
Before UCSD I received my B.E. from the Department of Electronic Engineering at
Tsinghua University.

My work sits between machine learning and computer systems, and the through-line
is that I keep treating model-shaped problems as systems problems. What an agent
needs is rarely a bigger prompt — it is a memory hierarchy, an index that
survives edits, and a serving layer with measurable lifecycle costs. That
premise drives most of what I build now:
[repository context serving](https://codenib.ai),
[accounting for what that context physically costs](https://arxiv.org/abs/2610.34763),
[memory protocols for multi-agent systems](https://arxiv.org/abs/2603.10062)
and [where facts get lost between agents](https://arxiv.org/abs/2611.22245),
and [benchmarks that measure software as it evolves](https://arxiv.org/abs/2603.13428)
rather than one patch at a time. A parallel thread puts agents to work on
hardware: [generating](https://arxiv.org/abs/2412.07822) and
[verifying](https://arxiv.org/abs/2602.16953) RTL, and training them with RL in
[environments built on EDA feedback](https://arxiv.org/abs/2611.25658).

The same lens started in sparse computation — [dgSPARSE](https://dgsparse.github.io/),
[CogDL](https://cogdl.ai/), GPU sparse linear algebra — and now extends to
[compiler-agent co-design for frontier GPU kernels](https://arxiv.org/abs/2608.12629)
and sparse attention for long-context inference, both
[on GPUs](https://arxiv.org/abs/2602.05191) and
[on mobile SoCs](https://arxiv.org/abs/2611.00408).

<ul class="focus-list">
  <li>
    <b>Coding-agent infrastructure:</b>
    <a href="https://arxiv.org/abs/2607.25431">CodeNib</a> (arXiv),
    <a href="https://arxiv.org/abs/2610.34763">The Physical Cost of Context</a> (NeurIPS'26 RAAAI Workshop),
    <a href="https://proceedings.mlr.press/v267/yu25x.html">OrcaLoca</a> (ICML'25)
  </li>
  <li>
    <b>Agent memory and evaluation:</b>
    <a href="https://arxiv.org/abs/2603.13428">SWE-Milestone</a> (ICML'26),
    <a href="https://arxiv.org/abs/2602.22769">AMA-Bench</a> (ICML'26),
    <a href="https://arxiv.org/abs/2603.10062">Multi-Agent Memory</a> (Arch 2.0 @ ASPLOS'26),
    <a href="https://arxiv.org/abs/2611.22245">Multi-Agent Memory Inconsistency</a> (arXiv)
  </li>
  <li>
    <b>Agents for hardware design and verification:</b>
    <a href="https://arxiv.org/abs/2602.16953">LLM4Cov</a> (ICML'26),
    <a href="https://arxiv.org/abs/2608.10090">CHORUS</a> (arXiv),
    <a href="https://arxiv.org/abs/2611.25658">SiliconGym</a> (arXiv),
    <a href="https://arxiv.org/abs/2412.07822">MAGE</a> (DAC'25),
    <a href="https://arxiv.org/abs/2506.12200">PRO-V-R1</a> (DAC'26)
  </li>
  <li>
    <b>Hardware-aware ML systems:</b>
    <a href="https://arxiv.org/abs/2608.12629">CAKE</a> (arXiv),
    <a href="https://arxiv.org/abs/2602.05191">Double-P</a> (arXiv),
    <a href="https://arxiv.org/abs/2611.00408">TileWeave</a> (arXiv),
    <a href="https://dl.acm.org/doi/10.1145/3613424.3614303">TorchSparse++</a> (MICRO'23),
    <a href="https://proceedings.mlsys.org/paper_files/paper/2023/hash/c0987e6b6da2428e8cd43efa74790ccb-Abstract-mlsys2023.html">HyperGef</a> (MLSys'23)
  </li>
</ul>

I also maintain [SysEvol](https://github.com/sysevol-ai), an open-source effort
around AI-driven system evolution.

## Current work

<div class="work-grid">
{%- assign featured = "cake,codenib,agent-infra-cookbook" | split: "," -%}
{%- for slug in featured -%}
{%- assign project = site.projects | where: "slug", slug | first -%}
{%- if project %}{% include work_card.html project=project %}{% endif -%}
{%- endfor -%}
</div>

Everything else — agent evaluation, RTL agents, the sparse computation work —
is on the [projects]({{ '/projects/' | relative_url }}) page.

Feel free to reach out if any of this overlaps with what you are working on.
