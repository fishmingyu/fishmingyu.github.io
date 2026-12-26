---
layout: page
title: Projects
permalink: /projects/
description: Things I build and maintain.
nav: true
nav_order: 2
display_categories: [Agent infrastructure, Agents for hardware, ML systems]
---

<!-- pages/projects.md -->
{%- for category in page.display_categories %}
{%- assign categorized = site.projects | where: "category", category -%}
{%- if categorized.size > 0 %}
<h2 class="work-section">{{ category }}</h2>
<div class="work-grid">
  {%- assign sorted = categorized | sort: "importance" -%}
  {%- for project in sorted %}
  {% include work_card.html project=project %}
  {%- endfor %}
</div>
{%- endif %}
{%- endfor %}
