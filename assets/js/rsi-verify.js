// Mechanism diagrams for the "Is infra ready for RSI?" post.
// They are schematics: shapes and proportions are illustrative, not measurements.
// Colour roles (see rsi-verify.css): the accent marks verification and the mechanism the text
// argues for, ink what it is compared against, grey the baseline, the proposer and what is given.
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function text(parent, x, y, str, cls, anchor) {
    var t = el("text", { x: x, y: y, "class": cls || "rv-dlabel", "text-anchor": anchor || "start" }, parent);
    t.textContent = str;
    if (/\brv-halo\b/.test(cls || "")) Promise.resolve().then(function () { lift(t); });
    return t;
  }
  // A label that sits on lines gets a page-coloured plate behind it, and both
  // move to the top of the drawing once the current render has finished, so
  // curves drawn after the label pass under it. (A stroke halo in the page
  // colour, the earlier approach, eats into the glyphs on some renderers.)
  function lift(t) {
    var svg = t.parentNode;
    if (!svg || !t.isConnected) return;
    var b;
    try { b = t.getBBox(); } catch (e) { return; }
    if (!b || !b.width) return;
    var plate = el("rect", { x: b.x - 3, y: b.y - 1, width: b.width + 6, height: b.height + 2, "class": "rv-halo-bg" });
    svg.appendChild(plate);
    svg.appendChild(t);
  }
  function linScale(lo, hi, x0, x1) {
    return function (v) { return x0 + (v - lo) / (hi - lo) * (x1 - x0); };
  }
  // Wire a group of pill buttons to a single choice; returns nothing, calls onPick(value).
  function pills(root, sel, attr, onPick) {
    var bs = root.querySelectorAll(sel);
    bs.forEach(function (b) {
      b.addEventListener("click", function () {
        bs.forEach(function (o) {
          o.classList.toggle("is-active", o === b);
          o.setAttribute("aria-pressed", o === b ? "true" : "false");
        });
        onPick(b.getAttribute(attr));
      });
    });
  }

  // ---------- diagram: the loop's clock ----------
  // One unit of time per iteration today; shares are hypothetical scenarios.
  var LOOP_SHARE = { math: 0.05, kernel: 0.5, train: 0.95 };
  var LOOP_NAME = { math: "math-like", kernel: "kernel-like", train: "training-like" };
  var PROXY_COST = 0.05, PROXY_EVERY = 5;

  function loopRounds(share, opt, window) {
    // Returns the blocks of each iteration that fits in the window.
    var g = (1 - share) / (opt.gen ? 10 : 1), out = [], t = 0, i = 0;
    while (i < 400) {
      var full = !opt.proxy || i % PROXY_EVERY === 0;
      var v = share * (full ? 1 : PROXY_COST) / (opt.ver ? 10 : 1);
      if (t + g + v > window + 1e-9) break;
      out.push({ t: t, g: g, v: v, full: full });
      t += g + v; i++;
    }
    return out;
  }

  function drawLoop(root, st) {
    var host = root.querySelector(".rv-diagram-host");
    var W = Math.max(280, host.clientWidth), H = 178;
    var svg = figSvg(host, W, H, "Two timelines over the same wall-clock window: iterations of propose then verify, today and after the chosen speedups.");
    var x0 = 52, x1 = W - 56, WINDOW = 3;
    var x = linScale(0, WINDOW, x0, x1);
    var share = LOOP_SHARE[st.task];
    var rows = [
      { label: "today", y: 40, rounds: loopRounds(share, {}, WINDOW) },
      { label: "after", y: 116, rounds: loopRounds(share, st, WINDOW) }
    ];
    text(svg, x0, 16, W < 450 ? "equal time window" : "same wall-clock window →", "rv-axis", "start");
    text(svg, x1 + 10, 16, "rounds", "rv-axis", "start");
    el("line", { x1: x0, x2: x0, y1: 26, y2: 168, "class": "rv-guide" }, svg);
    el("line", { x1: x1, x2: x1, y1: 26, y2: 168, "class": "rv-guide" }, svg);
    rows.forEach(function (r) {
      var bh = 28;
      text(svg, x0 - 12, r.y + bh / 2 + 4, r.label, "rv-dlabel", "end");
      el("rect", { x: x0, y: r.y, width: x1 - x0, height: bh, "class": "rv-track" }, svg);
      r.rounds.forEach(function (it) {
        var gx = x(it.t), gw = x(it.t + it.g) - gx, vw = x(it.t + it.g + it.v) - x(it.t + it.g);
        var gap = Math.min(1, gw / 4);
        if (gw > 0.3) el("rect", { x: gx + gap, y: r.y, width: Math.max(0.3, gw - 2 * gap), height: bh, "class": "rv-blk-gen" }, svg);
        el("rect", { x: gx + gw, y: r.y, width: Math.max(0.6, vw - gap), height: bh,
          "class": it.full ? "rv-blk-ver" : "rv-blk-proxy" }, svg);
      });
      text(svg, x1 + 10, r.y + bh / 2 + 4.5, String(r.rounds.length), "rv-count", "start");
    });
    var a = rows[0].rounds.length, b = rows[1].rounds.length;
    var name = LOOP_NAME[st.task];
    var msg = name.charAt(0).toUpperCase() + name.slice(1) + " task (" + Math.round(share * 100) + "% of an iteration is verification): " + a + " → " + b + " rounds in the same window. ";
    if (!st.gen && !st.ver && !st.proxy) msg += "Turn on a speedup to see which side sets the clock.";
    else if (st.gen && !st.ver && !st.proxy && share > 0.5) msg += "Faster generation barely helps: the verify blocks still fill the window.";
    else if (st.proxy) msg += "The proxy makes most checks short, but every " + PROXY_EVERY + "th round still pays for ground truth, and those rounds set the pace.";
    else msg += "The side that dominates the iteration decides how much a speedup is worth.";
    root.querySelector(".rv-step-caption").textContent = msg;
  }

  function initLoop(root) {
    var st = { task: "train", gen: false, ver: false, proxy: false };
    pills(root, "[data-task]", "data-task", function (v) { st.task = v; drawLoop(root, st); });
    root.querySelectorAll("[data-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-toggle");
        st[k] = !st[k];
        b.classList.toggle("is-active", st[k]);
        b.setAttribute("aria-pressed", st[k] ? "true" : "false");
        drawLoop(root, st);
      });
    });
    root._redraw = function () { drawLoop(root, st); };
    drawLoop(root, st);
  }

  // ---------- mechanism diagrams: shared pieces ----------
  // Small solid arrowheads, one per colour role, scoped to a single svg by prefix.
  function markers(svg, pfx) {
    var defs = el("defs", {}, svg);
    ["ink", "acc", "faint"].forEach(function (c) {
      var m = el("marker", { id: pfx + "-" + c, viewBox: "0 0 10 10", refX: 10, refY: 5,
        markerWidth: 7, markerHeight: 7, markerUnits: "userSpaceOnUse", orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0 1L10 5L0 9z", "class": "mk-" + c }, m);
    });
    return function (c) { return "url(#" + pfx + "-" + c + ")"; };
  }
  function arrow(svg, d, cls, mk, c) {
    return el("path", { d: d, "class": cls, "marker-end": mk(c) }, svg);
  }
  // Diagonal hatching for an area that should read as "wrong", without a second hue.
  function hatch(svg, id) {
    var defs = el("defs", {}, svg);
    var p = el("pattern", { id: id, width: 5, height: 5, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 5, "class": "rv-hatch-line" }, p);
    return "url(#" + id + ")";
  }
  // A small grid of cells standing in for a tensor.
  function tensor(svg, x, y, cls, seed) {
    var r = rng(seed || 1), s = 6, g = el("g", { "class": cls }, svg);
    for (var i = 0; i < 3; i++) for (var j = 0; j < 4; j++) {
      el("rect", { x: x + j * (s + 1), y: y + i * (s + 1), width: s, height: s,
        "fill-opacity": (0.35 + 0.65 * r()).toFixed(2) }, g);
    }
    return g;
  }
  function figSvg(host, W, H, label) {
    host.innerHTML = "";
    return el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img", "aria-label": label,
      "class": "rv-diagram", preserveAspectRatio: "xMidYMid meet" }, host);
  }
  function badge(svg, x, y, str, cls) {
    var g = el("g", { "class": "rv-badge " + cls }, svg);
    var w = str.length * 6.4 + 16;
    el("rect", { x: x - w / 2, y: y - 10, width: w, height: 20 }, g);
    text(g, x, y + 4, str, "rv-badge-text", "middle");
    return g;
  }
  // A numbered disc marking the order of operations.
  function disc(svg, x, y, n) {
    el("circle", { cx: x, cy: y, r: 8, "class": "rv-disc" }, svg);
    text(svg, x, y + 3.5, String(n), "rv-disc-text", "middle");
  }

  function splitPanels(host, leftTitle, rightTitle) {
    host.classList.add("rv-split");
    host.innerHTML = "";
    return [leftTitle, rightTitle].map(function (title) {
      var panel = document.createElement("div");
      panel.className = "rv-panel";
      var heading = document.createElement("h4");
      heading.className = "rv-panel-title";
      heading.textContent = title;
      var canvas = document.createElement("div");
      panel.appendChild(heading);
      panel.appendChild(canvas);
      host.appendChild(panel);
      return { panel: panel, canvas: canvas };
    });
  }

  // Legend above the drawing, as in the reference figures.
  function legend(p, entries) {
    var list = document.createElement("div");
    list.className = "rv-legend";
    entries.forEach(function (entry) {
      var item = document.createElement("span"), key = document.createElement("i");
      key.className = "rv-key-" + entry[0];
      item.appendChild(key);
      item.appendChild(document.createTextNode(entry[1]));
      list.appendChild(item);
    });
    p.panel.insertBefore(list, p.canvas);
  }

  function htmlNode(parent, tag, cls, value) {
    var node = document.createElement(tag);
    node.className = cls || "";
    if (value !== undefined) node.textContent = value;
    parent.appendChild(node);
    return node;
  }

  function curvePath(f, start, end, x, y) {
    var d = "";
    for (var i = 0; i <= 120; i++) {
      var s = start + (end - start) * i / 120;
      d += (i ? "L" : "M") + x(s).toFixed(2) + " " + y(f(s)).toFixed(2);
    }
    return d;
  }

  // ---------- diagram: boundary graph replay ----------
  var RP = ["RMSNorm", "QKV", "Attention", "O-proj", "MLP"];
  var RP_EDGE = ["x̂", "qkv", "attn", "h"];
  var RP_STEPS = [
    "Run the parent megakernel once on a real workload. Every tensor that crosses a region boundary is copied into the boundary store, keyed by the parent's hash and the edge.",
    "The child edits Attention. (1) The recorded qkv is read from the store, (2) only Attention′ runs on it, and (3) its output is compared with the recorded attn, bitwise if the edit should preserve numerics, within tolerance otherwise. No full decode runs.",
    "Small numerical differences, such as bf16 rounding or a reordered reduction, are carried from region to region and from token to token in the fused decode, and they compound until a greedy token flips. Replay resets every region's inputs to the recorded reference, so it measures each region's own error without that compounding. It can say where drift starts; whether the accumulated drift stays inside the budget is a property of the full decode.",
    "Replay only sees Attention′ in isolation. If the edit changes shared memory or a barrier that O-proj also uses, Attention′ still matches its recording, but O-proj breaks inside the fused kernel. Only the periodic end-to-end run catches it."
  ];

  function markStep(root, step) {
    root.querySelector(".rv-step-caption").textContent = RP_STEPS[step];
    root.querySelectorAll(".rv-steps button").forEach(function (b, i) {
      b.classList.toggle("is-active", i === step);
      b.setAttribute("aria-pressed", i === step ? "true" : "false");
    });
  }

  // Step 3: numerical drift. Per-region error is small; carried through the
  // fused decode it compounds until a greedy token flips. Shapes are illustrative.
  function drawReplayDrift(root) {
    var host = root.querySelector(".rv-diagram-host");
    var W = Math.max(300, Math.min(720, host.clientWidth || 720)), H = 330;
    var svg = figSvg(host, W, H, "Numerical drift: each region's own error stays small under replay, while the error carried through a full decode compounds until a token flips.");
    var nar = W < 600, x0 = 48, x1 = W - 14, y0 = 70, y1 = 292, N = 60;
    var x = linScale(0, N, x0, x1);
    var ly = function (v) { return y1 - (Math.log10(v) + 4) / 4 * (y1 - y0); };   // 1e-4 .. 1
    // legend row
    var lg = [["rv-curve-ink", "child, full decode"], ["rv-curve-ghost", "parent, full decode"], ["dot", "replay: each region alone"]];
    var lx = 6, lyy = 14;
    lg.forEach(function (l) {
      if (l[0] === "dot") el("circle", { cx: lx + 8, cy: lyy - 4, r: 4, "class": "rv-pt-replay" }, svg);
      else el("line", { x1: lx, x2: lx + 18, y1: lyy - 4, y2: lyy - 4, "class": l[0] }, svg);
      text(svg, lx + 24, lyy, l[1], "rv-elabel", "start");
      lx += 24 + l[1].length * 5.7 + (nar ? 10 : 22);
      if (nar && lx > W - 120) { lx = 6; lyy += 18; }
    });
    text(svg, x0 - 42, y0 - 18, "deviation from the reference (log)", "rv-axis", "start");
    [[1e-4, "1e-4"], [1e-3, "1e-3"], [1e-2, "1e-2"], [1e-1, "0.1"], [1, "1"]].forEach(function (t) {
      el("line", { x1: x0, x2: x1, y1: ly(t[0]), y2: ly(t[0]), "class": "rv-grid" }, svg);
      text(svg, x0 - 8, ly(t[0]) + 4, t[1], "rv-tick", "end");
    });
    el("line", { x1: x0, x2: x1, y1: y1, y2: y1, "class": "rv-axisline" }, svg);
    text(svg, x1, y1 + 20, "layers × decode steps →", "rv-axis", "end");
    // budgets
    var tol = 3e-3, flip = 0.1;
    el("line", { x1: x0, x2: x1, y1: ly(tol), y2: ly(tol), "class": "rv-tol" }, svg);
    el("line", { x1: x0, x2: x1, y1: ly(flip), y2: ly(flip), "class": "rv-flip" }, svg);
    text(svg, x1, ly(tol) - 6, "per-region tolerance", "rv-elabel-acc rv-halo", "end");
    text(svg, x0 + 4, ly(flip) - 6, "logit margin", "rv-elabel rv-halo", "start");
    // fused decode: error carried forward and compounding
    function curve(e0, g) {
      var d = "";
      for (var t = 0; t <= N; t += 0.5) d += (t ? "L" : "M") + x(t).toFixed(1) + " " + ly(Math.min(1, e0 * Math.exp(g * t))).toFixed(1);
      return d;
    }
    el("path", { d: curve(2e-4, 0.105), "class": "rv-curve-ghost" }, svg);
    el("path", { d: curve(3e-4, 0.135), "class": "rv-curve-ink" }, svg);
    var tf = Math.log(flip / 3e-4) / 0.135;
    el("circle", { cx: x(tf), cy: ly(flip), r: 4.5, "class": "rv-pt-ink" }, svg);
    badge(svg, Math.min(x(tf) - 10, x1 - 80), ly(flip) + 24, "greedy token flips", "is-fail");
    // replay: each region's own error with inputs reset to the recordings
    var r = rng(5);
    for (var t = 1; t < N; t += 3) {
      var own = (t === 13 ? 9e-4 : 1.5e-4 + 3e-4 * r());
      el("circle", { cx: x(t), cy: ly(own), r: t === 13 ? 4.5 : 3.25, "class": t === 13 ? "rv-pt-acc" : "rv-pt-replay" }, svg);
    }
    text(svg, x(13) + 8, ly(9e-4) - 8, nar ? "Attention′: in tolerance" : "Attention′ replayed: within tolerance", "rv-elabel-acc rv-halo", "start");
    markStep(root, 2);
  }

  function drawReplayStacked(root, step) {
    var host = root.querySelector(".rv-diagram-host"), W = Math.max(260, host.clientWidth);
    var svg = figSvg(host, W, step === 1 ? 536 : step === 3 ? 490 : 440, "Boundary replay, arranged vertically for a narrow screen.");
    var mk = markers(svg, "rpm"), bx = 12, bw = Math.min(126, (W - 60) / 2), bh = 42;
    var center = bx + bw / 2, sx = W - 102, sw = 90, sy = 34;
    var ry = function (i) { return 44 + i * 70; };
    text(svg, center, 16, step === 3 ? "full decode" : "regions", step === 3 ? "rv-dlabel-strong" : "rv-dlabel", "middle");
    text(svg, sx + sw / 2, 16, "cache", "rv-dlabel", "middle");
    el("rect", { x: sx, y: sy, width: sw, height: 378, "class": "rv-store" }, svg);
    text(svg, sx + sw / 2, 55, "boundary", "rv-elabel-faint", "middle");
    text(svg, sx + sw / 2, 69, "tensors", "rv-elabel-faint", "middle");
    RP.forEach(function (name, i) {
      var cls = "rv-region";
      if (step >= 1 && i === 2) cls += " is-edit";
      else if (step === 1) cls += " is-dim";
      else if (step === 3 && i === 3) cls += " is-broken";
      var group = el("g", { "class": cls }, svg);
      el("rect", { x: bx, y: ry(i), width: bw, height: bh }, group);
      text(group, center, ry(i) + 25, name + (step >= 1 && i === 2 ? "′" : ""), "rv-region-label", "middle");
      if (i < 4) {
        arrow(svg, "M" + center + " " + (ry(i) + bh + 2) + "V" + (ry(i + 1) - 3), step === 1 ? "rv-a-faint" : "rv-a-ink", mk, step === 1 ? "faint" : "ink");
        var edgeY = ry(i) + bh + 14;
        text(svg, center + 7, edgeY - 4, RP_EDGE[i], "rv-elabel");
        var on = step === 0 || step === 1 && (i === 1 || i === 2);
        tensor(svg, sx + sw / 2 - 13, edgeY - 8, on ? "rv-tensor is-on" : "rv-tensor", 11 + i);
        text(svg, sx + sw / 2, edgeY + 28, RP_EDGE[i], "rv-elabel", "middle");
        if (step === 0) arrow(svg, "M" + (center + 2) + " " + edgeY + "H" + (sx - 3), "rv-a-acc-thin", mk, "acc");
      }
    });
    arrow(svg, "M" + center + " 370V397", "rv-a-ink", mk, "ink");
    text(svg, center, 418, step === 3 ? "y′ ≠ y" : "y", step === 3 ? "rv-dlabel-strong" : "rv-dlabel", "middle");
    if (step === 1) {
      var channel = sx - 14, compareX = sx + sw / 2;
      arrow(svg, "M" + (sx - 2) + " 170H" + channel + "V204H" + (bx + bw + 3), "rv-a-acc", mk, "acc");
      arrow(svg, "M" + (bx + bw + 2) + " 220H" + channel + "V478H" + (compareX - 15), "rv-a-acc", mk, "acc");
      arrow(svg, "M" + compareX + " 414V463", "rv-a-acc", mk, "acc");
      el("circle", { cx: compareX, cy: 478, r: 12, "class": "rv-cmp" }, svg);
      text(svg, compareX, 483, "=", "rv-cmp-text", "middle");
      text(svg, 34, 473, "Compare", "rv-dlabel-acc");
      text(svg, 34, 490, "outputs", "rv-dlabel-acc");
      disc(svg, channel - 24, 190, 1);
      disc(svg, bx + 12, ry(2) - 11, 2);
      disc(svg, 20, 477, 3);
      badge(svg, compareX, 515, "pass", "is-pass");
    }
    if (step === 3) {
      var edge = bx + bw;
      el("path", { d: "M" + edge + " 216H" + (edge + 12) + "V280H" + edge, "class": "rv-couple" }, svg);
      text(svg, 12, 453, "Shared state can break", "rv-elabel");
      text(svg, 12, 470, "the full decode.", "rv-elabel");
    }
    markStep(root, step);
  }

  function drawReplay(root, step) {
    var host = root.querySelector(".rv-diagram-host");
    if (step === 2) { drawReplayDrift(root); return; }
    if (host.clientWidth < 600) { drawReplayStacked(root, step); return; }
    var W = 720, H = 350;
    var svg = figSvg(host, W, H, "Boundary graph replay: record boundary tensors once, replay only the edited region, and the blind spot replay leaves.");
    var mk = markers(svg, "rp");
    var bw = 92, bh = 46, gap = 36, x0 = 44, ry = step === 3 ? 112 : 64;
    var bx = function (i) { return x0 + i * (bw + gap); };
    var edited = step >= 1 ? 2 : -1;

    // optional e2e lane (step 4)
    if (step === 3) {
      el("rect", { x: 8, y: 22, width: W - 16, height: 196, "class": "rv-lane" }, svg);
      text(svg, 20, 42, "periodic end-to-end check: the fused kernel runs all regions together", "rv-lane-label");
    }

    // layer input and output
    arrow(svg, "M" + (x0 - 30) + " " + (ry + bh / 2) + "H" + (x0 - 3), "rv-a-ink", mk, "ink");
    text(svg, x0 - 34, ry + bh / 2 - 8, "x", "rv-dlabel", "start");
    var outX = bx(RP.length - 1) + bw;
    arrow(svg, "M" + (outX + 3) + " " + (ry + bh / 2) + "H" + (outX + 30), "rv-a-ink", mk, "ink");
    text(svg, outX + 34, ry + bh / 2 + 4, step === 3 ? "y′" : "y", step === 3 ? "rv-dlabel-strong" : "rv-dlabel", "start");

    // edges between regions
    RP_EDGE.forEach(function (name, i) {
      var xa = bx(i) + bw, xb = bx(i + 1);
      var dim = step === 1 && i !== 1 && i !== 2;
      arrow(svg, "M" + (xa + 3) + " " + (ry + bh / 2) + "H" + (xb - 3), dim ? "rv-a-faint" : "rv-a-ink", mk, dim ? "faint" : "ink");
      text(svg, (xa + xb) / 2, ry + bh / 2 - 8, name, dim ? "rv-dlabel-faint" : "rv-dlabel", "middle");
    });

    // regions
    RP.forEach(function (name, i) {
      var cls = "rv-region";
      if (i === edited) cls += " is-edit";
      else if (step === 1) cls += " is-dim";
      else if (step === 3 && i === 3) cls += " is-broken";
      var g = el("g", { "class": cls }, svg);
      el("rect", { x: bx(i), y: ry, width: bw, height: bh }, g);
      text(g, bx(i) + bw / 2, ry + bh / 2 + 4, i === edited ? name + "′" : name, "rv-region-label", "middle");
    });

    // boundary store: what is recorded, drawn as a quiet given
    var sy = 248, sh = 84;
    el("rect", { x: 16, y: sy, width: W - 32, height: sh, "class": "rv-store" }, svg);
    text(svg, 28, sy + sh - 12, "boundary store · key = (parent hash, edge)", "rv-store-label");
    RP_EDGE.forEach(function (name, i) {
      var cx = (bx(i) + bw + bx(i + 1)) / 2;
      var used = step === 1 && (i === 1 || i === 2);
      var on = step === 0 || used;
      tensor(svg, cx - 13, sy + 10, on ? "rv-tensor is-on" : "rv-tensor", 11 + i);
      text(svg, cx, sy + 44, name, on ? "rv-dlabel" : "rv-dlabel-faint", "middle");
      if (step === 0) {
        arrow(svg, "M" + cx + " " + (ry + bh / 2 + 6) + "V" + (sy - 4), "rv-a-acc-thin", mk, "acc");
      }
    });
    if (step === 0) {
      var mx = (bx(1) + bw + bx(2)) / 2;
      text(svg, mx + 8, (ry + bh + sy) / 2 + 4, "record", "rv-dlabel-acc", "start");
    }

    if (step === 1) {
      // (1) read the recorded qkv, (2) run Attention′ alone, (3) compare with the recorded attn
      var inX = (bx(1) + bw + bx(2)) / 2, outE = (bx(2) + bw + bx(3)) / 2, ex = bx(2) + bw / 2;
      arrow(svg, "M" + inX + " " + (sy - 4) + "V" + (ry + bh + 34) + "Q" + inX + " " + (ry + bh + 14) + " " + (ex - 18) + " " + (ry + bh + 3), "rv-a-acc", mk, "acc");
      text(svg, inX - 30, sy - 30, "replay input", "rv-dlabel-acc", "end");
      var cy = (ry + bh + sy) / 2 + 14;
      arrow(svg, "M" + (ex + 18) + " " + (ry + bh + 3) + "Q" + outE + " " + (ry + bh + 14) + " " + (outE) + " " + (cy - 15), "rv-a-acc", mk, "acc");
      el("circle", { cx: outE, cy: cy, r: 14, "class": "rv-cmp" }, svg);
      text(svg, outE, cy + 5, "=", "rv-cmp-text", "middle");
      arrow(svg, "M" + outE + " " + (sy - 4) + "V" + (cy + 17), "rv-a-acc", mk, "acc");
      disc(svg, inX - 16, sy - 34, 1);
      disc(svg, bx(2) + 12, ry - 14, 2);
      disc(svg, outE - 26, cy - 14, 3);
      badge(svg, outE + 90, cy, "match: pass", "is-pass");
      text(svg, W - 28, ry - 16, "runs 1 region, not a decode", "rv-dlabel-faint", "end");
    }

    if (step === 3) {
      // coupling between Attention′ and O-proj inside the fused kernel
      var a = bx(2) + bw / 2, b = bx(3) + bw / 2;
      el("path", { d: "M" + a + " " + (ry + bh) + "C" + a + " " + (ry + bh + 40) + " " + b + " " + (ry + bh + 40) + " " + b + " " + (ry + bh), "class": "rv-couple" }, svg);
      text(svg, (a + b) / 2, ry + bh + 46, "shared smem / barrier", "rv-dlabel-strong", "middle");
      badge(svg, a, ry - 20, "replay: pass", "is-pass");
      badge(svg, outX - 10, ry - 20, "e2e: y′ ≠ y", "is-fail");
    }
    markStep(root, step);
  }

  function initReplay(root) {
    var step = 0;
    root.querySelectorAll(".rv-steps button").forEach(function (b, i) {
      b.addEventListener("click", function () { step = i; drawReplay(root, step); });
    });
    root._redraw = function () { drawReplay(root, step); };
    drawReplay(root, step);
  }


  // ---------- diagram: what a child inherits ----------
  var MODS = ["stem", "block 1", "block 2", "head"];
  var INH = {
    hp: {
      label: "change the learning rate",
      mods: ["copy", "copy", "copy", "copy"],
      caption: "Only hyperparameters changed. Every module is copied with its optimizer state, and the child trains k steps from where the parent stopped."
    },
    add: {
      label: "add a module",
      mods: ["copy", "copy", "copy", "copy"], extra: true,
      caption: "The new block is attached as a residual branch whose output layer starts at zero, so at step 0 the child computes exactly the parent's function. Everything else is copied."
    },
    head: {
      label: "new head, frozen backbone",
      mods: ["frozen", "frozen", "frozen", "new"], cache: true,
      caption: "The backbone does not change, so its features come from the activation cache, keyed by (backbone hash, preprocessing hash, data hash). Only the new head trains."
    },
    widen: {
      label: "widen block 1",
      mods: ["copy", "reinit", "reinit", "copy"],
      caption: "Block 1 changes shape, and so does block 2's input. Those two re-initialize, or grow function-preservingly as in Net2Net; the stem and head are still copied."
    },
    split: {
      label: "change the data split",
      mods: ["blocked", "blocked", "blocked", "blocked"], blocked: true,
      caption: "Inheritance is refused. The parent may have trained on rows that are now in the child's validation set, so inherited weights would leak labels. The child trains from scratch."
    }
  };

  function drawInherit(root, key) {
    var e = INH[key];
    var panels = splitPanels(root.querySelector(".rv-diagram-host"), "What the child reuses", "Where training starts");
    var grid = htmlNode(panels[0].canvas, "div", "rv-inheritance");
    var headings = htmlNode(grid, "div", "rv-inheritance-row rv-inheritance-head");
    htmlNode(headings, "span", "", "Parent checkpoint");
    htmlNode(headings, "span", "");
    htmlNode(headings, "span", "", "Child initialization");
    var state = { copy: "Inherited", frozen: "Frozen, cached", reinit: "Reinitialized", "new": "New weights", blocked: "Start fresh" };
    MODS.forEach(function (name, i) {
      var kind = e.mods[i];
      var row = htmlNode(grid, "div", "rv-inheritance-row");
      htmlNode(row, "div", "rv-module", name);
      var link = htmlNode(row, "span", "rv-module-link is-" + kind, kind === "copy" || kind === "frozen" ? "→" : "·");
      link.setAttribute("aria-hidden", "true");
      var child = htmlNode(row, "div", "rv-module rv-module-child is-" + kind);
      htmlNode(child, "span", "rv-module-name", name);
      htmlNode(child, "span", "rv-module-state", state[kind]);
    });
    var notes = {
      hp: ["All four modules carry over", "Weights and optimizer state stay together."],
      add: ["+ block 2b · zero-init residual", "The new branch initially leaves the output unchanged."],
      head: ["Backbone features → activation cache", "Reuse cached features; train only the new head."],
      widen: ["Shape changes invalidate two modules", "Block 1 and block 2 reinitialize in this example."],
      split: ["Data split changed · inheritance blocked", "A fresh start prevents validation leakage."]
    }[key];
    var note = htmlNode(panels[0].panel, "div", "rv-inheritance-note" + (e.blocked ? " is-warning" : ""));
    htmlNode(note, "strong", "", notes[0]);
    htmlNode(note, "span", "", notes[1]);

    legend(panels[1], e.blocked ? [["line-ref", "From scratch"]] : [["line-ref", "From scratch"], ["line-acc", "Inherited"]]);
    var W = Math.max(240, panels[1].canvas.clientWidth), H = 250;
    var plot = figSvg(panels[1].canvas, W, H, "Schematic validation loss: a full run from scratch versus a short evaluation from inherited weights.");
    var left = 36, right = W - 12, top = 26, bottom = 206;
    var x = linScale(0, 100, left, right), y = linScale(0.3, 1.55, bottom, top);
    var scratch = function (s) { return 0.38 + 1.1 / Math.pow(1 + s / 8, 0.9); };
    [0.5, 1.0, 1.5].forEach(function (v) {
      el("line", { x1: left, x2: right, y1: y(v), y2: y(v), "class": "rv-grid" }, plot);
      text(plot, left - 8, y(v) + 4, v.toFixed(1), "rv-tick", "end");
    });
    text(plot, left - 30, 12, "validation loss", "rv-axis");
    var start = key === "widen" ? 0.82 : key === "head" ? 0.7 : 0.62;
    var budget = key === "head" ? 10 : 22;
    if (!e.blocked) {
      el("rect", { x: left, y: top, width: x(budget) - left, height: bottom - top, "class": "rv-budget-area" }, plot);
      el("line", { x1: x(budget), x2: x(budget), y1: top, y2: bottom, "class": "rv-budget-edge" }, plot);
    }
    el("path", { d: curvePath(scratch, 0, 100, x, y), "class": "rv-curve-ref" }, plot);
    if (!e.blocked) {
      var inherited = function (s) { return start - 0.12 * (1 - Math.exp(-s / 8)); };
      el("path", { d: curvePath(inherited, 0, budget, x, y), "class": "rv-curve-acc" }, plot);
      [0, budget].forEach(function (s) {
        el("circle", { cx: x(s), cy: y(inherited(s)), r: 3.5, "class": "rv-pt-acc" }, plot);
      });
    }
    el("line", { x1: left, x2: right, y1: bottom, y2: bottom, "class": "rv-axisline" }, plot);
    text(plot, left, bottom + 18, "0", "rv-tick", "middle");
    text(plot, right, bottom + 18, "full run", "rv-axis", "end");
    text(plot, (left + right) / 2, H - 4, "additional training →", "rv-axis", "middle");
    htmlNode(panels[1].panel, "p", "rv-chart-note", e.blocked ? "A new split requires a full evaluation." : "Shaded window: a short continuation from the checkpoint.");
    root.querySelector(".rv-step-caption").textContent = e.caption;
  }

  function initInherit(root) {
    var key = "hp";
    var names = { hp: "Learning rate", add: "Add a block", head: "New head", widen: "Widen a layer", split: "Data split" };
    root.querySelectorAll("[data-inh]").forEach(function (button) {
      var edit = button.getAttribute("data-inh");
      button.textContent = names[edit];
      button.setAttribute("title", INH[edit].label);
    });
    pills(root, "[data-inh]", "data-inh", function (v) { key = v; drawInherit(root, key); });
    root._redraw = function () { drawInherit(root, key); };
    drawInherit(root, key);
  }

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ---------- diagram: null-edit control ----------
  // Illustrative validation-loss curve; lower is better.
  function lossAt(s) { return 0.35 + 1.1 / Math.pow(1 + s / 12, 0.8); }

  function drawControl(root, st) {
    var panels = splitPanels(root.querySelector(".rv-diagram-host"), "Match the training budget", "Isolate the edit's contribution");
    legend(panels[0], [["line-ref", "Parent"], ["line-dash", "Null-edit sibling"], ["line-acc", "Child"]]);
    var W = Math.max(240, panels[0].canvas.clientWidth), H = 250;
    var svg = figSvg(panels[0].canvas, W, H, "The parent stops at t. The child and null-edit sibling continue to the same step t + k.");
    var left = 36, right = W - 12, top = 26, bottom = 206;
    var t = 30, k = st.k, tk = t + k;
    var x = linScale(12, tk, left, right), y = linScale(0.4, 1.04, bottom, top);
    var effect = { real: 0.05, noop: 0, harm: -0.035 }[st.edit];
    var child = function (s) { return lossAt(s) - effect * (1 - Math.exp(-(s - t) / 8)); };
    [0.4, 0.6, 0.8, 1.0].forEach(function (v) {
      el("line", { x1: left, x2: right, y1: y(v), y2: y(v), "class": "rv-grid" }, svg);
      text(svg, left - 8, y(v) + 4, v.toFixed(1), "rv-tick", "end");
    });
    text(svg, left - 30, 12, "validation loss", "rv-axis");
    el("line", { x1: x(t), x2: x(t), y1: top, y2: bottom, "class": "rv-budget-edge" }, svg);
    el("path", { d: curvePath(lossAt, 12, t, x, y), "class": "rv-curve-ref" }, svg);
    el("path", { d: curvePath(lossAt, t, tk, x, y), "class": "rv-curve-control" }, svg);
    el("path", { d: curvePath(child, t, tk, x, y), "class": "rv-curve-acc" }, svg);
    el("circle", { cx: x(t), cy: y(lossAt(t)), r: 3.5, "class": "rv-pt-ref" }, svg);
    el("circle", { cx: x(tk), cy: y(lossAt(tk)), r: st.edit === "noop" ? 5.5 : 3.5, "class": "rv-pt-control" }, svg);
    el("circle", { cx: x(tk), cy: y(child(tk)), r: st.edit === "noop" ? 2.25 : 3.5, "class": "rv-pt-acc" }, svg);
    el("line", { x1: left, x2: right, y1: bottom, y2: bottom, "class": "rv-axisline" }, svg);
    text(svg, x(t), bottom + 18, "t", "rv-tick", "middle");
    text(svg, right, bottom + 18, "t + k", "rv-tick", "end");
    text(svg, (left + right) / 2, H - 4, "training steps →", "rv-axis", "middle");
    htmlNode(panels[0].panel, "p", "rv-chart-note", st.edit === "noop" ? "No edit: the child and sibling follow the same curve." : "Same checkpoint, optimizer state, and number of steps.");

    var gain = lossAt(t) - lossAt(tk), eff = lossAt(tk) - child(tk);
    var rewards = htmlNode(panels[1].canvas, "div", "rv-rewards");
    function signed(value) { return (value < -0.0005 ? "−" : value > 0.0005 ? "+" : "") + Math.abs(value).toFixed(3); }
    function reward(title, value, tone, description) {
      var row = htmlNode(rewards, "div", "rv-score-row");
      var heading = htmlNode(row, "div", "rv-score-heading");
      htmlNode(heading, "span", "", title);
      htmlNode(heading, "span", "rv-score-value is-" + tone, signed(value));
      htmlNode(row, "p", "rv-score-description", description);
      var canvas = htmlNode(row, "div", "rv-score-canvas");
      var w = Math.max(240, canvas.clientWidth), chart = figSvg(canvas, w, 46, title + ": " + signed(value) + ". Both reward rows use the same zero and scale.");
      var scale = linScale(-0.06, 0.32, 8, w - 8), zero = scale(0), end = scale(value);
      el("line", { x1: 8, x2: w - 8, y1: 18, y2: 18, "class": "rv-reward-track" }, chart);
      if (Math.abs(value) > 0.0005) {
        el("rect", { x: Math.min(zero, end), y: 12, width: Math.abs(end - zero), height: 12, "class": "rv-reward-bar is-" + tone }, chart);
      } else {
        el("circle", { cx: zero, cy: 18, r: 3.5, "class": "rv-reward-dot is-" + tone }, chart);
      }
      el("line", { x1: zero, x2: zero, y1: 6, y2: 30, "class": "rv-reward-zero" }, chart);
      text(chart, zero, 43, "0", "rv-tick", "middle");
    }
    reward("Naive reward", gain + eff, "naive", "vs. parent at t · extra training + edit");
    reward("Paired reward", eff, "paired", "vs. sibling at t + k · edit only");
    htmlNode(panels[1].panel, "p", "rv-chart-note", "Shared scale · schematic loss units. Positive is better.");
    var output = root.querySelector(".c-k-out");
    if (output) output.textContent = String(k);
    var msg = {
      real: "A real improvement. The naive reward overstates it by the gain from training k more steps.",
      noop: "A no-op edit. The naive reward is still positive, all of it from training longer, so a proposer learns that doing nothing pays. The paired reward is zero.",
      harm: "A harmful edit. With enough extra steps the naive reward is still positive and the edit gets reinforced. The paired reward is negative."
    }[st.edit];
    root.querySelector(".rv-step-caption").textContent = msg;
  }

  function initControl(root) {
    var st = { edit: "noop", k: 30 };
    var slider = root.querySelector(".c-k");
    htmlNode(slider.parentNode, "output", "c-k-out", String(st.k));
    root.querySelectorAll(".rv-steps button").forEach(function (b) {
      b.addEventListener("click", function () {
        st.edit = b.getAttribute("data-edit");
        root.querySelectorAll(".rv-steps button").forEach(function (o) {
          o.classList.toggle("is-active", o === b);
          o.setAttribute("aria-pressed", o === b ? "true" : "false");
        });
        drawControl(root, st);
      });
    });
    slider.addEventListener("input", function () { st.k = +slider.value; drawControl(root, st); });
    root._redraw = function () { drawControl(root, st); };
    drawControl(root, st);
  }


  // ---------- diagram: noise and the cost of a reliable verdict ----------
  // One run measures the child-minus-parent difference: mean delta, sd sqrt(2(1 - rho)) * sigma.
  var Z_SUM = 1.645 + 0.842;          // one-sided 5% false positive, 80% power
  var RHO_PAIRED = 0.9;               // correlation removed by a paired control (illustrative)
  function erf(x) {
    var t = 1 / (1 + 0.3275911 * Math.abs(x));
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return x >= 0 ? y : -y;
  }
  function Phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
  function runsNeeded(d, paired) {
    var v = 2 * (1 - (paired ? RHO_PAIRED : 0));
    return Math.max(1, Math.ceil(Z_SUM * Z_SUM * v / (d * d)));
  }
  function fmtRuns(n) { return n >= 10000 ? Math.round(n / 1000) + "k" : String(n); }

  function drawNoise(root, st) {
    var panels = splitPanels(root.querySelector(".rv-diagram-host"), "One run: measured improvement", "Runs for a reliable verdict");
    var d = st.d, sd = Math.sqrt(2 * (1 - (st.paired ? RHO_PAIRED : 0)));
    var pw = Phi(-d / sd);
    legend(panels[0], [[st.paired ? "line-acc" : "line-ink", st.paired ? "Paired run" : "Unpaired run"], ["wrong", "Wrong sign: " + Math.round(pw * 100) + "%"]]);
    var W = Math.max(260, panels[0].canvas.clientWidth), H = 236;
    var svg = figSvg(panels[0].canvas, W, H, "Distribution of measured improvement; the hatched area has the wrong sign.");
    var left = 24, right = W - 20, top = 26, bottom = 204, span = 4.2;
    var x = linScale(-span, span, left, right);
    var peak = 1 / (sd * Math.sqrt(2 * Math.PI));
    var y = linScale(0, Math.max(peak, 0.45) * 1.08, bottom, top);
    var pdf = function (v) { return Math.exp(-0.5 * Math.pow((v - d) / sd, 2)) / (sd * Math.sqrt(2 * Math.PI)); };
    var wrong = "M" + x(-span) + " " + bottom, all = "";
    for (var v = -span, i = 0; v <= span + 1e-9; v += 0.02, i++) {
      all += (i ? "L" : "M") + x(v).toFixed(1) + " " + y(pdf(v)).toFixed(1);
      if (v <= 0) wrong += "L" + x(v).toFixed(1) + " " + y(pdf(v)).toFixed(1);
    }
    wrong += "L" + x(0) + " " + bottom + "Z";
    el("path", { d: wrong, fill: hatch(svg, "rv-hatch-noise"), stroke: "none" }, svg);
    el("path", { d: all, "class": st.paired ? "rv-curve-acc" : "rv-curve-ink" }, svg);
    el("line", { x1: left, x2: right, y1: bottom, y2: bottom, "class": "rv-axisline" }, svg);
    el("line", { x1: x(0), x2: x(0), y1: top, y2: bottom, "class": "rv-guide" }, svg);
    text(svg, x(0), bottom + 18, "0", "rv-tick", "middle");
    el("line", { x1: x(d), x2: x(d), y1: y(pdf(d)), y2: bottom, "class": "rv-guide" }, svg);
    text(svg, x(d), y(pdf(d)) - 10, "δ: true gain", "rv-elabel rv-halo", "middle");

    legend(panels[1], [["line-ink", "Unpaired"], ["line-acc", "Paired"]]);
    var rw = Math.max(260, panels[1].canvas.clientWidth), plot = figSvg(panels[1].canvas, rw, H, "Required runs as effect size shrinks; paired and unpaired comparisons.");
    var rx0 = 42, rx1 = rw - 16, ry0 = 22, ry1 = 184;
    var rx = function (dd) { return rx0 + (Math.log10(dd) - Math.log10(0.05)) / (Math.log10(2) - Math.log10(0.05)) * (rx1 - rx0); };
    var ry = function (n) { return ry1 - (Math.log10(n) / 4) * (ry1 - ry0); };
    [1, 10, 100, 1000, 10000].forEach(function (n) {
      el("line", { x1: rx0, x2: rx1, y1: ry(n), y2: ry(n), "class": "rv-grid" }, plot);
      text(plot, rx0 - 8, ry(n) + 4, fmtRuns(n), "rv-tick", "end");
    });
    el("line", { x1: rx0, x2: rx1, y1: ry1, y2: ry1, "class": "rv-axisline" }, plot);
    [0.05, 0.1, 0.2, 0.5, 1, 2].forEach(function (dd) { text(plot, rx(dd), ry1 + 18, String(dd), "rv-tick", "middle"); });
    text(plot, rx1, ry1 + 40, "effect size δ / σ →", "rv-axis", "end");
    function curve(paired) {
      var path = "";
      for (var i = 0; i <= 80; i++) {
        var dd = Math.pow(10, Math.log10(0.05) + i / 80 * (Math.log10(2) - Math.log10(0.05)));
        var n = Math.min(10000, 2 * Z_SUM * Z_SUM * (1 - (paired ? RHO_PAIRED : 0)) / (dd * dd));
        path += (i ? "L" : "M") + rx(dd).toFixed(1) + " " + ry(Math.max(1, n)).toFixed(1);
      }
      return path;
    }
    el("path", { d: curve(false), "class": st.paired ? "rv-curve-ghost" : "rv-curve-ink" }, plot);
    el("path", { d: curve(true), "class": st.paired ? "rv-curve-acc" : "rv-curve-ghost" }, plot);
    var n = runsNeeded(d, st.paired);
    el("circle", { cx: rx(d), cy: ry(Math.min(n, 10000)), r: 4.5, "class": st.paired ? "rv-pt-acc" : "rv-pt-ink" }, plot);
    root.querySelector(".n-d-out").textContent = d.toFixed(2);
    root.querySelector(".rv-step-caption").textContent =
      "At δ/σ = " + d.toFixed(2) + ", a single " + (st.paired ? "paired " : "") + "run reports the wrong sign " + Math.round(pw * 100) +
      "% of the time, and a reliable verdict takes about " + fmtRuns(n) + " runs. Halving the effect multiplies the runs by four" +
      (st.paired ? "; the paired control lowers the whole curve but keeps that slope." : ".");
  }

  function initNoise(root) {
    var st = { d: 0.2, paired: false };
    var slider = root.querySelector(".n-d");
    slider.addEventListener("input", function () { st.d = Math.pow(10, +slider.value); drawNoise(root, st); });
    var tg = root.querySelector("[data-toggle=paired]");
    tg.addEventListener("click", function () {
      st.paired = !st.paired;
      tg.classList.toggle("is-active", st.paired);
      tg.setAttribute("aria-pressed", st.paired ? "true" : "false");
      drawNoise(root, st);
    });
    root._redraw = function () { drawNoise(root, st); };
    drawNoise(root, st);
  }

  // ---------- boot ----------
  function boot() {
    document.querySelectorAll(".rsi-page .table-responsive table").forEach(function (table) {
      var labels = Array.from(table.querySelectorAll("thead th")).map(function (th) { return th.textContent; });
      table.querySelectorAll("tbody tr").forEach(function (row) {
        Array.from(row.cells).forEach(function (cell, i) { cell.setAttribute("data-label", labels[i] || ""); });
      });
      table.classList.add("rsi-table-labelled");
    });
    [["rv-demo-loop", initLoop], ["rv-demo-noise", initNoise], ["rv-demo-replay", initReplay],
     ["rv-demo-automl", initInherit], ["rv-demo-control", initControl]].forEach(function (d) {
      var n = document.getElementById(d[0]);
      if (n) d[1](n);
    });
    var redraw = function () {
      document.querySelectorAll(".rsiv").forEach(function (root) { if (root._redraw) root._redraw(); });
    };
    var resizeFrame;
    window.addEventListener("resize", function () {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(redraw);
    });
    if (document.fonts) document.fonts.ready.then(redraw);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
