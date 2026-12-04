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
