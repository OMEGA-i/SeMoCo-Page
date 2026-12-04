(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Nav hairline once the page scrolls.
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Gallery clips play only while visible.
  var vids = Array.prototype.slice.call(document.querySelectorAll("#clips video"));
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (v.preload !== "auto") v.preload = "auto"; play(v); }
        else v.pause();
      });
    }, { rootMargin: "200px 0px", threshold: 0.15 });
    vids.forEach(function (v) { io.observe(v); });
  } else {
    vids.forEach(function (v) { v.controls = true; v.preload = "metadata"; });
  }

  // Copy BibTeX.
  var btn = document.getElementById("copy"), pre = document.getElementById("bib");
  if (btn && pre) btn.addEventListener("click", function () {
    function selectIt() {
      var r = document.createRange(); r.selectNodeContents(pre);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      btn.textContent = "Selected";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pre.textContent).then(function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 1600);
      }, selectIt);
    } else selectIt();
  });
})();

/* hero two-stream animation + film chapters */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }

  var c = document.getElementById("lanes");
  if (c) {
    var ctx = c.getContext("2d"), W = 0, H = 0, N = 24, seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var alpha = []; for (var i = 0; i < N; i++) alpha.push(0.35 + rnd() * 0.65);
    var curves = [0, 1, 2].map(function (j) {
      var raw = []; for (var k = 0; k <= 40; k++) raw.push(rnd() * 2 - 1);
      return { ph: rnd() * 6.28, f1: 0.9 + rnd() * 1.1, f2: 2.4 + rnd() * 2, a2: 0.25 + rnd() * 0.25, raw: raw, off: (j - 1) * 0.25 };
    });
    function noise(cv, u) { var x = u * 40, i0 = Math.floor(x), f = x - i0, i1 = Math.min(40, i0 + 1), s = f * f * (3 - 2 * f); return cv.raw[i0] * (1 - s) + cv.raw[i1] * s; }
    function size() { var d = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect(); W = r.width; H = r.height; c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    var laneB = document.getElementById("laneB"), CYCLE = 8000;
    function draw(now) {
      var ph = reduce ? 1 : (now % CYCLE) / CYCLE, vio = css("--violet"), blu = css("--blue"), rule = css("--rule");
      ctx.clearRect(0, 0, W, H);
      var gap = 4, cell = (W - (N - 1) * gap) / N, topH = Math.min(cell, H * 0.3), shown = reduce ? N : Math.floor(Math.min(1, ph / 0.4) * N);
      for (var i = 0; i < N; i++) {
        var x = i * (cell + gap);
        if (i < shown) { ctx.globalAlpha = alpha[i]; ctx.fillStyle = vio; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, 0, cell, topH, 3); else ctx.rect(x, 0, cell, topH); ctx.fill(); ctx.globalAlpha = 1; }
        else { ctx.strokeStyle = i === shown ? vio : rule; ctx.setLineDash(i === shown ? [3, 3] : []); ctx.strokeRect(x + .5, .5, cell - 1, topH - 1); ctx.setLineDash([]); }
      }
      var y0 = topH + H * 0.12, kh = H - y0, mid = y0 + kh / 2, fp = reduce ? 1 : Math.max(0, Math.min(1, (ph - 0.42) / 0.45)), e = fp * fp * (3 - 2 * fp);
      ctx.strokeStyle = rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, mid + .5); ctx.lineTo(W, mid + .5); ctx.stroke();
      curves.forEach(function (cv, ci) {
        ctx.beginPath();
        for (var k = 0; k <= 200; k++) {
          var u = k / 200, clean = Math.sin(u * 6.28 * cv.f1 + cv.ph) * 0.6 + Math.sin(u * 6.28 * cv.f2 + cv.ph * 2) * cv.a2 + cv.off;
          var v = clean * e + noise(cv, u) * (1 - e), y = mid - v * kh * 0.36;
          k ? ctx.lineTo(u * W, y) : ctx.moveTo(0, y);
        }
        ctx.strokeStyle = blu; ctx.globalAlpha = [1, .5, .25][ci]; ctx.lineWidth = ci ? 1.4 : 2.2; ctx.lineJoin = ctx.lineCap = "round"; ctx.stroke(); ctx.globalAlpha = 1;
      });
      if (laneB) laneB.textContent = "flow t = " + (1 - fp).toFixed(2) + " · step " + Math.round(fp * 32) + " / 32";
    }
    var run = false, raf = 0;
    function loop(t) { draw(t); if (run) raf = requestAnimationFrame(loop); }
    size(); draw(CYCLE * 0.95);
    window.addEventListener("resize", function () { size(); if (!run) draw(CYCLE * 0.95); });
    if (!reduce && "IntersectionObserver" in window) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !run) { run = true; raf = requestAnimationFrame(loop); } else if (!es[0].isIntersecting) { run = false; cancelAnimationFrame(raf); }
    }).observe(c);
  }

  var v = document.querySelector("#video video"), list = document.getElementById("chapters");
  if (v && list) {
    var ch = [[0, "Title"], [5, "Method overview"], [9.7, "Semantic–kinematic codec"], [19.4, "Token planning"], [23.7, "Body-structured flow"],
              [39.1, "Results"], [46, "Character worlds"], [79.1, "G1 · simulation"], [107.3, "G1 · real world"]];
    var btns = ch.map(function (c, i) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.innerHTML = '<span class="tc">' + Math.floor(c[0] / 60) + ":" + ("0" + Math.floor(c[0] % 60)).slice(-2) + "</span><span>" + c[1] + "</span>";
      b.addEventListener("click", function () { v.currentTime = c[0] + 0.05; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      li.appendChild(b); list.appendChild(li); return b;
    });
    v.addEventListener("timeupdate", function () {
      var t = v.currentTime;
      btns.forEach(function (b, i) { var end = i < ch.length - 1 ? ch[i + 1][0] : 1e9; b.classList.toggle("on", t > 0.1 && t >= ch[i][0] && t < end); });
    });
  }
})();

/* results: dot plots with benchmark tabs (Table 2) */
(function () {
  var T = {
    hml: [["MDM",.4044,.0077,45.55,.29],["T2M-GPT",.1197,.0043,49.03,.25],["MoMask",.0440,.0010,52.00,.20],["MoMask++",.0696,.0032,51.91,.33],["MotionHiFlow",.0370,.0018,55.19,.25],["MoScale",.0500,.0028,53.84,.32],["LG-Tok",.0985,.0037,54.88,.30],["SeMoCo",.0327,.0017,55.61,.38]],
    omega: [["MoMask",.0441,null,58.10,null],["Kimodo",.2854,null,38.06,null],["MotionHiFlow",.0987,null,54.59,null],["MoScale",.1756,null,38.76,null],["ARDY",.3001,null,36.24,null],["LG-Tok",.0409,null,66.61,null],["SeMoCo",.0124,null,73.25,null]]
  };
  var NS = "http://www.w3.org/2000/svg";
  function E(t, a, x) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; return e; }
  function plot(svg, rows, o) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = 520, rh = 28, top = 4, x0 = 108, x1 = W - 92, H = top + rows.length * rh + 24;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var f = o.log ? Math.log : function (v) { return v; };
    function X(v) { return x0 + (f(v) - f(o.min)) / (f(o.max) - f(o.min)) * (x1 - x0); }
    o.ticks.forEach(function (t) { var x = X(t); svg.appendChild(E("line", { x1: x, x2: x, y1: 0, y2: top + rows.length * rh, class: "grid" })); svg.appendChild(E("text", { x: x, y: H - 6, "text-anchor": "middle", class: "tick" }, o.fmt(t))); });
    rows.forEach(function (r, i) {
      var y = top + i * rh + rh / 2, me = r.n === "SeMoCo" ? " me" : "";
      if (me) svg.appendChild(E("line", { x1: X(r.v), x2: X(r.v), y1: 0, y2: top + rows.length * rh, class: "guide" }));
      svg.appendChild(E("text", { x: 0, y: y + 4, class: "lbl" + me }, r.n));
      svg.appendChild(E("line", { x1: x0, x2: x1, y1: y, y2: y, class: "track" }));
      if (r.ci != null) { var a = X(r.v - r.ci), b = X(r.v + r.ci); [[a, b, y, y], [a, a, y - 4, y + 4], [b, b, y - 4, y + 4]].forEach(function (l) { svg.appendChild(E("line", { x1: l[0], x2: l[1], y1: l[2], y2: l[3], class: "ci" + me })); }); }
      svg.appendChild(E("circle", { cx: X(r.v), cy: y, r: me ? 5.5 : 4.2, class: "dot" + me }));
      svg.appendChild(E("text", { x: W, y: y + 4, "text-anchor": "end", class: "val" + me }, r.v.toFixed(o.d) + (r.ci != null ? " ±" + r.ci.toFixed(o.d) : "")));
    });
  }
  function render(ds) {
    var rows = T[ds], ci = ds === "hml";
    var fid = rows.map(function (r) { return { n: r[0], v: r[1], ci: ci ? r[2] : null }; }).sort(function (a, b) { return a.v - b.v; });
    var r1 = rows.map(function (r) { return { n: r[0], v: r[3], ci: ci ? r[4] : null }; }).sort(function (a, b) { return b.v - a.v; });
    var ft = ci ? [.02, .05, .1, .2, .5] : [.01, .02, .05, .1, .2, .5];
    plot(document.getElementById("svg-fid"), fid, { log: true, min: ft[0], max: .5, ticks: ft, d: 4, fmt: String });
    var lo = ci ? 40 : 30, hi = ci ? 60 : 80, st = ci ? 5 : 10, rt = []; for (var u = lo; u <= hi; u += st) rt.push(u);
    plot(document.getElementById("svg-r1"), r1, { min: lo, max: hi, ticks: rt, d: 2, fmt: function (v) { return v + "%"; } });
    document.getElementById("res-note").textContent = ci ? "Means ± 95% CI over 20 runs" : "Single full test evaluation · common SOMA evaluator";
  }
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tabs button"));
  tabs.forEach(function (b) { b.addEventListener("click", function () { tabs.forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); }); render(b.getAttribute("data-ds")); }); });
  if (document.getElementById("svg-fid")) render("hml");
})();
