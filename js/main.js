/* Ragavan K — portfolio interactions (no dependencies) */
(function () {
  "use strict";

  var cfg = window.PORTFOLIO_CONFIG || { repos: {}, roles: [], sphereSkills: [], galleries: {} };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Loader ---------- */
  function hideLoader() {
    var l = document.getElementById("loader");
    if (l && !l.classList.contains("is-done")) {
      l.classList.add("is-done");
      setTimeout(function () { l.style.display = "none"; }, 700);
    }
  }
  window.addEventListener("scene:ready", hideLoader);
  window.addEventListener("load", function () { setTimeout(hideLoader, 800); });
  setTimeout(hideLoader, 2500); // never block the page

  /* ---------- Year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Repo links from config ---------- */
  document.querySelectorAll("[data-repo]").forEach(function (a) {
    var url = cfg.repos && cfg.repos[a.getAttribute("data-repo")];
    if (url) { a.href = url; a.hidden = false; }
  });

  /* ---------- Nav: scrolled state, active link, mobile menu ---------- */
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("navMenu");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 30); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
  }
  toggle.addEventListener("click", function () {
    var open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("is-open")) closeMenu(); });

  var links = Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "projects", "skills", "journey", "contact", "home"].forEach(function (id) {
      var s = document.getElementById(id); if (s) secObs.observe(s);
    });
  }

  /* ---------- Typed roles ---------- */
  var typed = document.getElementById("typed");
  var roles = cfg.roles && cfg.roles.length ? cfg.roles : ["MIS Reporting"];
  if (typed && !reduceMotion && roles.length > 1) {
    var ri = 0, ci = roles[0].length, deleting = true;
    typed.textContent = roles[0];
    var tick = function () {
      if (deleting) {
        ci--;
        typed.textContent = roles[ri].slice(0, ci);
        if (ci <= 0) { deleting = false; ri = (ri + 1) % roles.length; return setTimeout(tick, 300); }
        return setTimeout(tick, 45);
      }
      ci++;
      typed.textContent = roles[ri].slice(0, ci);
      if (ci >= roles[ri].length) { deleting = true; return setTimeout(tick, 2000); }
      setTimeout(tick, 85);
    };
    setTimeout(tick, 2200);
  }

  /* ---------- Reveal + counters ---------- */
  function formatNum(n, el) {
    var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var s = n.toFixed(dec);
    if (el.getAttribute("data-format") === "grouped") s = Number(s).toLocaleString("en-US");
    return s;
  }
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (reduceMotion) { el.textContent = formatNum(target, el); return; }
    var start = performance.now(), dur = 1600;
    (function step(t) {
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNum(target * e, el);
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-visible");
        en.target.querySelectorAll("[data-count]").forEach(runCounter);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (r) { obs.observe(r); });
  } else {
    reveals.forEach(function (r) { r.classList.add("is-visible"); });
    document.querySelectorAll("[data-count]").forEach(runCounter);
  }

  /* ---------- 3D tilt (desktop only) ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach(function (el) {
      var max = el.classList.contains("card") ? 6 : 8;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateX(" + (-py * max).toFixed(2) + "deg) rotateY(" + (px * max).toFixed(2) + "deg) translateZ(0)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform .5s ease";
        el.style.transform = "";
        setTimeout(function () { el.style.transition = ""; }, 500);
      });
    });
  }

  /* ---------- Cursor glow ---------- */
  var glow = document.querySelector(".cursor-glow");
  if (finePointer && glow && !reduceMotion) {
    document.body.classList.add("has-pointer");
    window.addEventListener("pointermove", function (e) {
      glow.style.transform = "translate(" + (e.clientX - 260) + "px," + (e.clientY - 260) + "px)";
    }, { passive: true });
  }

  /* ---------- 3D skills sphere (CSS 3D projection) ---------- */
  var sphere = document.getElementById("sphere");
  if (sphere && cfg.sphereSkills && cfg.sphereSkills.length) {
    var hot = ["SQL", "Power BI", "DAX", "Excel", "Python", "MIS", "Pivot Tables", "XLOOKUP"];
    var words = cfg.sphereSkills, n = words.length, pts = [];
    words.forEach(function (w, i) {
      var span = document.createElement("span");
      span.textContent = w;
      if (hot.indexOf(w) > -1) span.classList.add("is-hot");
      sphere.appendChild(span);
      var phi = Math.acos(-1 + (2 * i + 1) / n);
      var theta = Math.sqrt(n * Math.PI) * phi;
      pts.push({ el: span, x: Math.cos(theta) * Math.sin(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(phi) });
    });
    var ax = 0.0022, ay = 0.003, dragging = false, lx = 0, ly = 0, visible = true;
    function rotate(a, b) {
      var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      pts.forEach(function (p) {
        var y1 = p.y * ca - p.z * sa, z1 = p.y * sa + p.z * ca;
        var x2 = p.x * cb + z1 * sb, z2 = -p.x * sb + z1 * cb;
        p.y = y1; p.x = x2; p.z = z2;
      });
    }
    function render() {
      var R = sphere.clientWidth * 0.4;
      pts.forEach(function (p) {
        var s = (p.z + 2) / 3; // 0.33..1
        p.el.style.transform = "translate(-50%,-50%) translate3d(" + (p.x * R).toFixed(1) + "px," + (p.y * R).toFixed(1) + "px,0) scale(" + (0.6 + s * 0.6).toFixed(3) + ")";
        p.el.style.opacity = (0.25 + s * 0.75).toFixed(2);
        p.el.style.zIndex = String(Math.round(s * 100));
      });
    }
    function loop() {
      if (visible) {
        if (!dragging && !reduceMotion) rotate(ax, ay);
        render();
      }
      requestAnimationFrame(loop);
    }
    sphere.addEventListener("pointerdown", function (e) { dragging = true; lx = e.clientX; ly = e.clientY; sphere.setPointerCapture(e.pointerId); });
    sphere.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      rotate(dy * 0.006, -dx * 0.006);
      ax = Math.max(-0.01, Math.min(0.01, dy * 0.0008)) || 0.0022;
      ay = Math.max(-0.01, Math.min(0.01, -dx * 0.0008)) || 0.003;
    });
    ["pointerup", "pointercancel"].forEach(function (ev) { sphere.addEventListener(ev, function () { dragging = false; }); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(sphere);
    }
    render();
    loop();
  }

  /* ---------- Lightbox gallery ---------- */
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector(".lightbox__img");
  var lbCap = lb.querySelector(".lightbox__caption");
  var gallery = [], gi = 0, lastFocus = null;
  function show(i) {
    gi = (i + gallery.length) % gallery.length;
    lbImg.src = gallery[gi][0];
    lbImg.alt = gallery[gi][1];
    lbCap.textContent = (gi + 1) + " / " + gallery.length + " — " + gallery[gi][1];
  }
  function openGallery(name) {
    gallery = (cfg.galleries && cfg.galleries[name]) || [];
    if (!gallery.length) return;
    lastFocus = document.activeElement;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(0);
    lb.querySelector(".lightbox__close").focus();
  }
  function closeGallery() {
    lb.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll("[data-open-gallery]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); openGallery(b.getAttribute("data-open-gallery")); });
  });
  document.querySelectorAll(".feature__media[data-gallery]").forEach(function (m) {
    m.addEventListener("click", function () { openGallery(m.getAttribute("data-gallery")); });
  });
  lb.querySelector(".lightbox__close").addEventListener("click", closeGallery);
  lb.querySelector(".lightbox__nav--prev").addEventListener("click", function () { show(gi - 1); });
  lb.querySelector(".lightbox__nav--next").addEventListener("click", function () { show(gi + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeGallery(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeGallery();
    if (e.key === "ArrowLeft") show(gi - 1);
    if (e.key === "ArrowRight") show(gi + 1);
  });
  var tx = 0;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(gi + (dx < 0 ? 1 : -1));
  });

  /* ---------- Copy email ---------- */
  var toast = document.getElementById("toast");
  function say(msg) {
    toast.textContent = msg; toast.classList.add("is-on");
    clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove("is-on"); }, 2200);
  }
  var copyBtn = document.getElementById("copyEmail");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var email = copyBtn.getAttribute("data-email");
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(function () { say("Email copied"); }, function () { say(email); });
    } else { say(email); }
  });
})();
