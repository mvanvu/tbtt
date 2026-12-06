(function () {
  "use strict";
  var body = document.body;
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Falling cherry-blossom petals ---------- */
  var canvas = $(".petals");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var petals = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var colors = ["#ff4fd8", "#ff7ab8", "#4ff3ff", "#b18cff"];
    var spawn = function (anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -20,
        r: Math.random() * 5 + 5,
        vy: Math.random() * .5 + .35,
        vx: Math.random() * .4 + .15,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - .5) * .03,
        flip: Math.random() * Math.PI * 2,
        sway: Math.random() * 1.5 + .5,
        c: colors[Math.floor(Math.random() * colors.length)]
      };
    };
    var resize = function () {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(30, Math.round(w / 48));
      petals = [];
      for (var i = 0; i < count; i++) petals.push(spawn(true));
    };
    var drawPetal = function (p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.abs(Math.cos(p.flip)) * .6 + .4);
      ctx.beginPath();
      ctx.moveTo(0, -p.r);
      ctx.bezierCurveTo(p.r * .9, -p.r * .6, p.r * .7, p.r * .7, 0, p.r);
      ctx.bezierCurveTo(-p.r * .7, p.r * .7, -p.r * .9, -p.r * .6, 0, -p.r);
      ctx.fillStyle = p.c;
      ctx.shadowColor = p.c;
      ctx.shadowBlur = 12;
      ctx.globalAlpha = .75;
      ctx.fill();
      ctx.restore();
    };
    var t = 0;
    var tick = function () {
      t += 1;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        if (!reduceMotion) {
          p.y += p.vy;
          p.x += p.vx + Math.sin((t + i * 40) / 90) * .35 * p.sway;
          p.rot += p.vr;
          p.flip += .02;
          if (p.y > h + 20 || p.x > w + 20) { petals[i] = spawn(false); petals[i].x = Math.random() * w * 1.1 - w * .2; }
        }
        drawPetal(p);
      }
      if (!reduceMotion) requestAnimationFrame(tick);
    };
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(tick);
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

    $$(".toc-item > a").forEach(function (card) {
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
