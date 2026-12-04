/* =====================================================================
   ARCHITALIA DESIGN — site.js
   ===================================================================== */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.remove("no-js");
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var BASE = root.getAttribute("data-root") || "";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var RTL = root.dir === "rtl";

  /* ---------------- Header ---------------- */
  var header = $(".header");
  var hero = $(".hero");
  function onScroll() {
    var limit = hero ? Math.max(60, hero.offsetHeight * 0.6) : 30;
    var wrap = $("#heroWrap");
    if (wrap) limit = Math.max(limit, wrap.offsetHeight - window.innerHeight * 0.4);
    header.classList.toggle("solid", window.scrollY > limit);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------------- Mobil menü ---------------- */
  var burger = $(".burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = root.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$(".mmenu a").forEach(function (a) {
      a.addEventListener("click", function () {
        root.classList.remove("menu-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("menu-open")) burger.click();
    });
  }

  /* ---------------- Dil değiştirince aynı yerde kal ---------------- */
  $$("a[data-lang-link]").forEach(function (a) {
    a.addEventListener("click", function () {
      if (location.hash) a.href = a.href.split("#")[0] + location.hash;
    });
  });

  /* ---------------- Görünme animasyonları ---------------- */
  if ("IntersectionObserver" in window && !REDUCED) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rv, .step").forEach(function (el) { io.observe(el); });
  } else {
    $$(".rv, .step").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------------- Proje filtreleri ---------------- */
  var grid = $("[data-pgrid]");
  if (grid) {
    var fCat = "all", fStatus = "all";
    var cards = $$("[data-cat]", grid);
    var empty = $("[data-filter-empty]");
    function applyFilter() {
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (fCat === "all" || c.dataset.cat === fCat) && (fStatus === "all" || c.dataset.status === fStatus);
        c.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0 || cards.length === 0;
    }
    $$("[data-filter-cat] button").forEach(function (b) {
      b.addEventListener("click", function () {
        fCat = b.dataset.value;
        $$("[data-filter-cat] button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        applyFilter();
      });
    });
    $$("[data-filter-status] button").forEach(function (b) {
      b.addEventListener("click", function () {
        fStatus = b.dataset.value;
        $$("[data-filter-status] button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        applyFilter();
      });
    });
    var hashCat = (location.hash || "").replace("#", "");
    var hb = $('[data-filter-cat] button[data-value="' + hashCat + '"]');
    if (hb) hb.click();
  }

  /* ---------------- Tam ekran galeri ---------------- */
  var gl = $$("[data-lightbox]");
  if (gl.length) {
    var lb = document.createElement("div");
    lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<img alt=""><button class="lb__close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lb__prev" aria-label="Previous"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button class="lb__next" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5l7 7-7 7"/></svg></button><div class="lb__count" dir="ltr"></div>';
    document.body.appendChild(lb);
    var lbImg = $("img", lb), idx = 0, last = null;
    function show(i) {
      idx = (i + gl.length) % gl.length;
      lbImg.src = gl[idx].getAttribute("href");
      lbImg.alt = ($("img", gl[idx]) || {}).alt || "";
      $(".lb__count", lb).textContent = (idx + 1) + " / " + gl.length;
    }
    function open(i) { last = document.activeElement; show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; $(".lb__close", lb).focus(); }
    function close() { lb.classList.remove("open"); document.body.style.overflow = ""; if (last) last.focus(); }
    gl.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); open(i); }); });
    $(".lb__close", lb).addEventListener("click", close);
    $(".lb__prev", lb).addEventListener("click", function () { show(idx + (RTL ? 1 : -1)); });
    $(".lb__next", lb).addEventListener("click", function () { show(idx + (RTL ? -1 : 1)); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(idx + (RTL ? -1 : 1));
      if (e.key === "ArrowLeft") show(idx + (RTL ? 1 : -1));
    });
    var tx = null;
    lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 50) show(idx + ((dx < 0) !== RTL ? 1 : -1));
    });
  }

  /* ---------------- İletişim: sekmeler + form ---------------- */
  var tabs = $$("[role=tab]");
  if (tabs.length) {
    function selectTab(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls"));
        if (p) p.hidden = !on;
      });
    }
    tabs.forEach(function (t) { t.addEventListener("click", function () { selectTab(t); }); });
    var params = new URLSearchParams(location.search);
    if (params.get("form") === "quick") selectTab(tabs[1]);
    var pkg = params.get("package"), svc = params.get("service"), type = params.get("type");
    var sel = $("#pr-service");
    if (sel && (pkg || svc || type)) {
      var want = pkg || svc || type;
      $$("option", sel).forEach(function (o) { if (o.dataset.key === want) sel.value = o.value; });
    }
  }
  $$("form[data-validate]").forEach(function (form) {
    var msg = $(".form-msg", form);
    var MAX = 8 * 1024 * 1024;
    form.addEventListener("submit", function (e) {
      var bad = null;
      $$(".field", form).forEach(function (f) { f.classList.remove("err"); });
      $$("[required]", form).forEach(function (el) {
        var v = el.type === "checkbox" ? el.checked : String(el.value || "").trim();
        var ok = !!v && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
        if (!ok) { var f = el.closest(".field"); if (f) f.classList.add("err"); if (!bad) bad = el; }
      });
      var file = $("input[type=file]", form);
      if (file && file.files && file.files[0] && file.files[0].size > MAX) {
        bad = bad || file; file.closest(".field").classList.add("err");
        msg.textContent = form.dataset.msgSize; e.preventDefault(); file.focus(); return;
      }
      if (bad) { e.preventDefault(); msg.textContent = form.dataset.msgRequired; bad.focus(); return; }
      msg.textContent = "";
      var btn = $("button[type=submit]", form); if (btn) { btn.disabled = true; btn.style.opacity = ".6"; }
    });
  });

  /* ================= HERO: kaydırmalı kare dizisi ================= */
  var canvas = $("#seq");
  if (!canvas) return;

  var CFG = JSON.parse(canvas.getAttribute("data-seq"));
  var NUMS = CFG.nums, COUNT = NUMS.length, LAST = NUMS[NUMS.length - 1];
  var IS_MOBILE = window.matchMedia("(max-width: 768px)").matches;
  var HAS_GSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var MODE = REDUCED ? "static" : (HAS_GSAP ? "gsap" : "native");
  var SCROLL_VH = IS_MOBILE ? 2.6 : 3.4;
  var ctx = canvas.getContext("2d");
  var imgs = [], ok = [], current = -1;
  if (MODE === "static") root.classList.add("reduced");
  if (MODE === "native") root.classList.add("native");
  var pad3 = function (n) { return String(n).padStart(3, "0"); };

  /* Ölçeklendirme: oran korunur, en fazla MAX_CROP kırpılır, kalan alan bulanık dolgu */
  var MAX_CROP_DESKTOP = 0.08, MAX_CROP_MOBILE = 0.18, FOCUS_Y_PORTRAIT = 0.40;
  var blurCv = document.createElement("canvas"), blurCx = blurCv.getContext("2d");
  function nearest(i) {
    if (ok[i]) return i;
    for (var d = 1; d < COUNT; d++) {
      if (i - d >= 0 && ok[i - d]) return i - d;
      if (i + d < COUNT && ok[i + d]) return i + d;
    }
    return -1;
  }
  function render(i, force) {
    i = Math.max(0, Math.min(COUNT - 1, Math.round(i)));
    if (i === current && !force) return;
    var k = nearest(i); if (k < 0) return;
    current = i;
    var img = imgs[k], cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
    var portrait = canvas.clientHeight > canvas.clientWidth;
    var maxCrop = (IS_MOBILE || portrait) ? MAX_CROP_MOBILE : MAX_CROP_DESKTOP;
    var contain = Math.min(cw / iw, ch / ih), cover = Math.max(cw / iw, ch / ih);
    var s = Math.min(cover, contain / (1 - maxCrop));
    var dw = iw * s, dh = ih * s, dx = (cw - dw) / 2;
    var dy = (ch - dh) * (portrait && dh < ch ? FOCUS_Y_PORTRAIT : 0.5);
    if (dh < ch) dy = Math.max(0, Math.min(ch - dh, dy));
    if (dw < cw - 0.5 || dh < ch - 0.5) {
      var bw = 48, bh = Math.max(1, Math.round(48 * ch / cw));
      if (blurCv.width !== bw || blurCv.height !== bh) { blurCv.width = bw; blurCv.height = bh; }
      var bs = Math.max(bw / iw, bh / ih);
      blurCx.drawImage(img, (bw - iw * bs) / 2, (bh - ih * bs) / 2, iw * bs, ih * bs);
      ctx.drawImage(blurCv, 0, 0, cw, ch);
      ctx.fillStyle = "rgba(20,20,20,.55)"; ctx.fillRect(0, 0, cw, ch);
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    var g, f;
    if (dh < ch - 0.5) {
      f = dh * 0.08;
      g = ctx.createLinearGradient(0, dy, 0, dy + f); g.addColorStop(0, "rgba(20,20,20,.6)"); g.addColorStop(1, "rgba(20,20,20,0)");
      ctx.fillStyle = g; ctx.fillRect(dx, dy, dw, f);
      g = ctx.createLinearGradient(0, dy + dh, 0, dy + dh - f); g.addColorStop(0, "rgba(20,20,20,.6)"); g.addColorStop(1, "rgba(20,20,20,0)");
      ctx.fillStyle = g; ctx.fillRect(dx, dy + dh - f, dw, f);
    }
    if (dw < cw - 0.5) {
      f = dw * 0.06;
      g = ctx.createLinearGradient(dx, 0, dx + f, 0); g.addColorStop(0, "rgba(20,20,20,.6)"); g.addColorStop(1, "rgba(20,20,20,0)");
      ctx.fillStyle = g; ctx.fillRect(dx, dy, f, dh);
      g = ctx.createLinearGradient(dx + dw, 0, dx + dw - f, 0); g.addColorStop(0, "rgba(20,20,20,.6)"); g.addColorStop(1, "rgba(20,20,20,0)");
      ctx.fillStyle = g; ctx.fillRect(dx + dw - f, dy, f, dh);
    }
    var fn = $("#frameNow"); if (fn) fn.textContent = pad3(NUMS[i]);
  }
  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    render(current < 0 ? (MODE === "static" ? COUNT - 1 : 0) : current, true);
  }
  var qd = false;
  function queueSize() { if (qd) return; qd = true; requestAnimationFrame(function () { qd = false; sizeCanvas(); }); }
  if ("ResizeObserver" in window) new ResizeObserver(queueSize).observe(canvas);
  window.addEventListener("resize", queueSize);
  window.addEventListener("orientationchange", function () { setTimeout(queueSize, 300); });

  /* Önyükleme (hafif set) + yüzde göstergesi */
  var pctEl = $("#pct"), barEl = $("#bar"), done = 0, finished = false;
  var list = MODE === "static" ? [COUNT - 1] : NUMS.map(function (_, i) { return i; });
  function step() {
    done++;
    var p = Math.round(done / list.length * 100);
    if (pctEl) pctEl.textContent = p;
    if (barEl) barEl.style.transform = "scaleX(" + (p / 100) + ")";
    if (done >= list.length) finish();
  }
  list.forEach(function (i) {
    var im = new Image();
    im.decoding = "async";
    im.onload = function () {
      var fin = function () { ok[i] = true; if (current < 0 || i === 0) sizeCanvas(); step(); };
      if (im.decode) im.decode().then(fin, fin); else fin();
    };
    im.onerror = step;
    im.src = BASE + "assets/seq/m/" + pad3(NUMS[i]) + ".webp";
    imgs[i] = im;
  });
  setTimeout(finish, 15000);

  function finish() {
    if (finished) return; finished = true;
    sizeCanvas();
    var ld = $("#loader");
    if (ld) ld.classList.add("gone");
    document.body.classList.remove("is-loading");
    if (MODE === "gsap") initGsap(); else if (MODE === "native") initNative();
    setTimeout(upgradeHD, 500);
  }

  /* Büyük ekranlarda 1080p karelere yükselt */
  function upgradeHD() {
    var big = window.matchMedia("(min-width: 900px)").matches && !window.matchMedia("(pointer: coarse)").matches;
    if (!big || MODE === "static") return;
    var next = 0, active = 0, fails = 0;
    function pump() {
      while (active < 6 && next < COUNT && fails < 3) {
        (function (i) {
          active++;
          var im = new Image();
          im.onload = function () {
            var d = function () { imgs[i] = im; ok[i] = true; active--; if (i === current) render(i, true); pump(); };
            if (im.decode) im.decode().then(d, d); else d();
          };
          im.onerror = function () { fails++; active--; pump(); };
          im.src = BASE + "assets/seq/hd/" + pad3(NUMS[i]) + ".webp";
        })(next++);
      }
    }
    pump();
  }

  var caps = $$(".hero__cap");
  var SPANS = [[0.14, 0.34], [0.36, 0.56], [0.58, 0.78], [0.80, 1.01]];

  function initGsap() {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    var st = { f: 0 };
    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".hero", start: "top top",
        end: function () { return "+=" + Math.round(window.innerHeight * SCROLL_VH); },
        pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: function (self) { var r = $("#railFill"); if (r) r.style.transform = "scaleY(" + self.progress + ")"; }
      }
    });
    tl.to(st, { f: COUNT - 1, duration: 1, onUpdate: function () { render(st.f); } }, 0);
    tl.to(".hero__content", { autoAlpha: 0, y: -50, duration: .1 }, 0.03);
    tl.to(".hero__hint", { autoAlpha: 0, duration: .04 }, 0.01);
    caps.forEach(function (el, k) {
      var s = SPANS[k][0], e = Math.min(1, SPANS[k][1]);
      tl.fromTo(el, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .05 }, s);
      if (k < caps.length - 1) tl.to(el, { autoAlpha: 0, y: -24, duration: .04 }, e - .04);
    });
    ScrollTrigger.addEventListener("refresh", function () { queueSize(); onScroll(); });
    ScrollTrigger.refresh();
  }

  function initNative() {
    var wrap = $("#heroWrap");
    var setH = function () { wrap.style.height = (window.innerHeight * (SCROLL_VH + 1)) + "px"; };
    setH();
    var target = 0, smooth = 0, ticking = false;
    function prog() {
      var r = wrap.getBoundingClientRect(), total = wrap.offsetHeight - window.innerHeight;
      return total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 0;
    }
    function apply(p) {
      render(p * (COUNT - 1));
      var r = $("#railFill"); if (r) r.style.transform = "scaleY(" + p + ")";
      $(".hero__content").classList.toggle("off", p > 0.04);
      var h = $(".hero__hint"); if (h) h.classList.toggle("off", p > 0.01);
      caps.forEach(function (el, k) { el.classList.toggle("on", p >= SPANS[k][0] && p < SPANS[k][1]); });
    }
    function loop() {
      smooth += (target - smooth) * 0.14;
      if (Math.abs(target - smooth) < 0.0005) smooth = target;
      apply(smooth);
      if (smooth !== target) requestAnimationFrame(loop); else ticking = false;
    }
    window.addEventListener("scroll", function () { target = prog(); if (!ticking) { ticking = true; requestAnimationFrame(loop); } }, { passive: true });
    window.addEventListener("resize", function () { setH(); target = prog(); apply(target); });
    smooth = target = prog(); apply(smooth);
  }
})();
