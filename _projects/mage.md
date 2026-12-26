---
layout: page
title: MAGE
description: A multi-agent engine that writes Verilog, tests it in simulation, and debugs it from waveform checkpoints.
category: Agents for hardware
importance: 2
badge: "DAC '25"
stars: 145
tags: [rtl, verilog, multi-agent]
github: https://github.com/stable-lab/MAGE
website: https://stable-lab.github.io/MAGE/
paper: https://arxiv.org/abs/2412.07822
image: /assets/img/projects/mage.webp
image_alt: "MAGE overview: five steps from testbench generation to RTL debugging, the four agent types, high-temperature sampling and ranking of RTL candidates, and debugging with state checkpoints"
image_caption: "Figure 1 of the [MAGE paper](https://arxiv.org/abs/2412.07822) (DAC 2025), also in the [repository](https://github.com/stable-lab/MAGE)."
---

Turning a natural-language spec into Verilog takes three different jobs:
writing the design, writing a testbench that can tell whether the design is
right, and fixing whichever of the two is wrong. A single agent has to switch
between all three in one long context. MAGE splits them across four agents,
the way a hardware team would: a **testbench agent**, an **RTL agent**, a
**judge agent** and a **debug agent**.

## How it works

1. The testbench agent writes a testbench from the spec, using the reference
   testbench when there is one. Instead of only reporting pass or fail, it
   prints a text log of the waveform.
2. The RTL agent writes a first design.
3. If the design fails, the judge agent checks whether the testbench is the
   problem, and has it regenerated if so.
4. The RTL agent samples many candidates at high temperature. Each is
   simulated and scored, and the best few are kept. Higher temperature gives
   more diverse candidates, so the best one is more likely to be among them.
5. The debug agent fixes the remaining errors using Verilog-state
   checkpoints: the inputs, outputs and expected outputs at the first
   mismatch. For each candidate it keeps whichever version, fixed or not,
   scores higher in simulation, and repeats until one passes every check or
   the iteration limit is reached.

<figure class="project-hero">
  <img src="{{ '/assets/img/projects/mage-checkpoint.webp' | relative_url }}" alt="Debugging a buggy multiplexer module: without checkpoints the debug agent only sees eleven mismatches, edits the wrong line and the simulation fails; with a checkpoint it sees the first mismatching inputs and output, finds the missing logic term and the simulation passes" loading="lazy" decoding="async" data-zoomable>
  <figcaption>The same bug, debugged without and with a state checkpoint. A case study from the <a href="https://arxiv.org/abs/2412.07822">MAGE paper</a>.</figcaption>
</figure>

## Results

On VerilogEval-Human 2, **95.7%** of MAGE's designs are syntactically and
functionally correct, 23.3% higher than Claude 3.5 Sonnet. MAGE is the first
open-source multi-agent system for Verilog RTL generation, and appeared at
DAC 2025.

## Try it

```bash
git clone --recursive https://github.com/stable-lab/MAGE.git
cd MAGE && pip install .
python tests/test_top_agent.py   # set provider, model and problems in args_dict
```

It needs Icarus Verilog 12, Verilator and Pyverilog, plus an OpenAI or
Anthropic API key; the VerilogEval benchmark comes in as a git submodule. See
the [README](https://github.com/stable-lab/MAGE#environment-set-up) for
setup. MIT licensed.
