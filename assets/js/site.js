(function () {
  "use strict";
  var body = document.body;
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Twinkling stars and the occasional shooting star ---------- */
  var canvas = $(".stars");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var stars = [], meteor = null, w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var resize = function () {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round((w * h) / 5200);
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.pow(Math.random(), 1.4) * h,
          r: Math.random() * 1.1 + .25,
          a: Math.random() * .6 + .3,
          s: Math.random() * .002 + .0006,
          p: Math.random() * Math.PI * 2
        });
      }
    };
    var draw = function (t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var alpha = reduceMotion ? st.a : st.a * (.55 + .45 * Math.sin(t * st.s + st.p));
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 248, 230," + alpha.toFixed(3) + ")";
        ctx.fill();
      }
      if (!reduceMotion) {
        if (!meteor && Math.random() < .0025) {
          meteor = { x: Math.random() * w * .7 + w * .1, y: Math.random() * h * .3, life: 0 };
        }
        if (meteor) {
          meteor.life += 1;
          var len = 90, mx = meteor.x + meteor.life * 7, my = meteor.y + meteor.life * 3;
          var g = ctx.createLinearGradient(mx, my, mx - len, my - len * .43);
          var fade = Math.max(0, 1 - meteor.life / 55);
          g.addColorStop(0, "rgba(255, 245, 220," + fade + ")");
          g.addColorStop(1, "rgba(255, 245, 220, 0)");
          ctx.strokeStyle = g; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx - len, my - len * .43); ctx.stroke();
          if (fade === 0) meteor = null;
        }
        requestAnimationFrame(draw);
      }
    };
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  /* ---------- Poem list drawer ---------- */
  var drawer = $("#drawer");
  var openBtn = $(".js-open-drawer");
  var scrim = $(".scrim");
  var setDrawer = function (open) {
    body.classList.toggle("drawer-open", open);
    scrim.hidden = !open;
    openBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      drawer.removeAttribute("inert");
      var cur = $('a[aria-current="page"]', drawer);
      if (cur) cur.scrollIntoView({ block: "center" });
      setTimeout(function () { $(".js-search", drawer).focus({ preventScroll: true }); }, 50);
    } else {
      drawer.setAttribute("inert", "");
    }
  };
  if (drawer && openBtn) {
    openBtn.addEventListener("click", function () { setDrawer(!body.classList.contains("drawer-open")); });
    $$(".js-close-drawer").forEach(function (el) { el.addEventListener("click", function () { setDrawer(false); }); });
  }

  /* ---------- Accent-insensitive search ---------- */
  var fold = function (s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  };
  $$(".js-search").forEach(function (input) {
    var scope = input.closest(".drawer, .collection") || document;
    var items = $$(input.dataset.items, scope);
    var groups = $$(input.dataset.groups, scope);
    var empty = $(".empty", scope);
    items.forEach(function (el) { el._text = fold(el.dataset.search || ""); });
    input.addEventListener("input", function () {
      var q = fold(input.value.trim()), shown = 0;
      items.forEach(function (el) {
        var hit = !q || el._text.indexOf(q) !== -1;
        el.hidden = !hit;
        if (hit) shown++;
      });
      groups.forEach(function (g) { g.hidden = !$(input.dataset.items + ":not([hidden])", g); });
      if (empty) empty.hidden = shown !== 0;
    });
  });

  /* ---------- Lightbox reader ---------- */
  var lb = $(".lightbox");
  if (lb) {
    var stage = $(".lb-stage", lb);
    var tpls = $$(".poem-tpl");
    var prevBtn = $(".lb-prev", lb), nextBtn = $(".lb-next", lb);
    var homeUrl = location.pathname, homeTitle = document.title;
    var current = -1, opener = null;

    var render = function (i, push) {
      var tpl = tpls[i];
      if (!tpl) return;
      current = i;
      stage.classList.add("swap");
      stage.innerHTML = "";
      stage.appendChild(tpl.content.cloneNode(true));
      void stage.offsetWidth;
      stage.classList.remove("swap");
      prevBtn.disabled = i === 0;
      nextBtn.disabled = i === tpls.length - 1;
      lb.scrollTop = 0;
      document.title = tpl.dataset.title;
      if (push) history.pushState({ poem: i }, "", tpl.dataset.url);
      else history.replaceState({ poem: i }, "", tpl.dataset.url);
    };
    var open = function (i, push) {
      lb.hidden = false;
      body.classList.add("no-scroll");
      render(i, push);
      $(".lb-close", lb).focus({ preventScroll: true });
    };
    var close = function (fromHistory) {
      if (lb.hidden) return;
      lb.hidden = true;
      body.classList.remove("no-scroll");
      document.title = homeTitle;
      if (!fromHistory) history.pushState({}, "", homeUrl + "#tho");
      if (opener) opener.focus({ preventScroll: true });
    };

    $$(".lantern").forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        opener = card;
        open(Number(card.dataset.index), true);
      });
    });
    prevBtn.addEventListener("click", function () { if (current > 0) render(current - 1, false); });
    nextBtn.addEventListener("click", function () { if (current < tpls.length - 1) render(current + 1, false); });
    $(".lb-close", lb).addEventListener("click", function () { close(false); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(false); });
    window.addEventListener("popstate", function (e) {
      if (e.state && typeof e.state.poem === "number") open(e.state.poem, false);
      else close(true);
    });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close(false);
      else if (e.key === "ArrowLeft") prevBtn.click();
      else if (e.key === "ArrowRight") nextBtn.click();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && body.classList.contains("drawer-open")) setDrawer(false);
  });
})();
