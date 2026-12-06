(function () {
  "use strict";
  var body = document.body;
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Starry sky with shooting stars ---------- */
  var canvas = $(".sky");
  var flash = $(".flash");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var stars = [], meteors = [], comets = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tints = ["255,255,255", "255,214,246", "214,251,255", "232,220,255"];
    var resize = function () {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round((w * h) / 1100);
      stars = [];
      for (var i = 0; i < count; i++) {
        var big = Math.random() < .035;
        var x = Math.random() * w, y = Math.random() * h;
        if (Math.random() < .4) {
          // milky way: a soft diagonal band across the sky
          var u = Math.random(), off = (Math.random() + Math.random() + Math.random() - 1.5) * h * .12;
          x = u * w; y = h * .85 - u * h * .75 + off;
        }
        stars.push({
          x: x, y: y,
          r: big ? Math.random() * 1.3 + 1.2 : Math.random() * 1 + .3,
          a: Math.random() * .45 + .55, s: Math.random() * .003 + .0008, p: Math.random() * 6.3,
          c: tints[Math.floor(Math.random() * tints.length)], big: big
        });
      }
    };
    var spawnMeteor = function () {
      var fromLeft = Math.random() < .5;
      var speed = Math.random() * 6 + 9;
      var ang = (Math.random() * 18 + 18) * Math.PI / 180;
      meteors.push({
        x: fromLeft ? Math.random() * w * .5 : w * .5 + Math.random() * w * .5,
        y: Math.random() * h * .35,
        vx: (fromLeft ? 1 : -1) * Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        life: 0, max: Math.random() * 30 + 45, len: Math.random() * 120 + 160,
        c: Math.random() < .5 ? "255,120,230" : "120,245,255"
      });
      if (flash) {
        flash.classList.remove("on");
        void flash.offsetWidth;
        flash.classList.add("on");
      }
      setTimeout(spawnMeteor, 2000 + Math.random() * 4000);
    };
    var draw = function (t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var alpha = reduceMotion ? st.a : st.a * (.55 + .45 * Math.sin(t * st.s + st.p));
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + st.c + "," + alpha.toFixed(3) + ")";
        ctx.shadowBlur = st.big ? 8 : 0;
        ctx.shadowColor = "rgba(" + st.c + ",.9)";
        ctx.fill();
        if (st.big) {
          var fl = st.r * (5 + 4 * Math.sin(t * st.s * 1.7 + st.p));
          ctx.strokeStyle = "rgba(" + st.c + "," + (alpha * .7).toFixed(3) + ")";
          ctx.lineWidth = .8;
          ctx.beginPath();
          ctx.moveTo(st.x - fl, st.y); ctx.lineTo(st.x + fl, st.y);
          ctx.moveTo(st.x, st.y - fl); ctx.lineTo(st.x, st.y + fl);
          ctx.stroke();
        }
      }
      for (var c = comets.length - 1; c >= 0; c--) {
        var cm = comets[c];
        cm.life++; cm.x += cm.vx; cm.y += cm.vy;
        var ck = cm.life / cm.max, cf = ck < .1 ? ck / .1 : ck > .8 ? (1 - ck) / .2 : 1;
        var csp = Math.hypot(cm.vx, cm.vy), ux = cm.vx / csp, uy = cm.vy / csp;
        var ex = cm.x - ux * cm.len, ey = cm.y - uy * cm.len;
        var tail = ctx.createLinearGradient(cm.x, cm.y, ex, ey);
        tail.addColorStop(0, "rgba(255,255,255," + cf + ")");
        tail.addColorStop(.15, "rgba(" + cm.c + "," + cf * .85 + ")");
        tail.addColorStop(1, "rgba(" + cm.c + ",0)");
        ctx.save();
        ctx.shadowBlur = 30; ctx.shadowColor = "rgba(" + cm.c + ",1)";
        ctx.fillStyle = tail;
        ctx.beginPath();
        ctx.moveTo(cm.x - uy * 5, cm.y + ux * 5);
        ctx.lineTo(ex - uy * 26, ey + ux * 26);
        ctx.lineTo(ex + uy * 26, ey - ux * 26);
        ctx.lineTo(cm.x + uy * 5, cm.y - ux * 5);
        ctx.closePath(); ctx.fill();
        var head = ctx.createRadialGradient(cm.x, cm.y, 0, cm.x, cm.y, 22);
        head.addColorStop(0, "rgba(255,255,255," + cf + ")");
        head.addColorStop(.3, "rgba(" + cm.c + "," + cf * .8 + ")");
        head.addColorStop(1, "rgba(" + cm.c + ",0)");
        ctx.fillStyle = head;
        ctx.beginPath(); ctx.arc(cm.x, cm.y, 22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (Math.random() < .6) cm.dust.push({ x: cm.x, y: cm.y, vx: -ux * .6 + (Math.random() - .5) * .6, vy: -uy * .6 + (Math.random() - .5) * .6, a: cf });
        for (var d = cm.dust.length - 1; d >= 0; d--) {
          var du = cm.dust[d];
          du.x += du.vx; du.y += du.vy; du.a -= .015;
          if (du.a <= 0) { cm.dust.splice(d, 1); continue; }
          ctx.fillStyle = "rgba(255,240,255," + du.a.toFixed(3) + ")";
          ctx.fillRect(du.x, du.y, 1.6, 1.6);
        }
        if (cm.life >= cm.max) comets.splice(c, 1);
      }
      for (var j = meteors.length - 1; j >= 0; j--) {
        var m = meteors[j];
        m.life++; m.x += m.vx; m.y += m.vy;
        var k = m.life / m.max, fade = k < .15 ? k / .15 : 1 - (k - .15) / .85;
        var sp = Math.hypot(m.vx, m.vy), tx = m.x - m.vx / sp * m.len, ty = m.y - m.vy / sp * m.len;
        var g = ctx.createLinearGradient(m.x, m.y, tx, ty);
        g.addColorStop(0, "rgba(255,255,255," + fade + ")");
        g.addColorStop(.25, "rgba(" + m.c + "," + fade * .8 + ")");
        g.addColorStop(1, "rgba(" + m.c + ",0)");
        ctx.shadowBlur = 16; ctx.shadowColor = "rgba(" + m.c + ",1)";
        ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.beginPath(); ctx.arc(m.x, m.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + fade + ")"; ctx.fill();
        if (m.life >= m.max) meteors.splice(j, 1);
      }
      ctx.shadowBlur = 0;
      if (!reduceMotion) requestAnimationFrame(draw);
    };
    var spawnComet = function () {
      var fromLeft = Math.random() < .5, speed = Math.random() * 1.2 + 2.2;
      var ang = (Math.random() * 14 + 10) * Math.PI / 180;
      comets.push({
        x: fromLeft ? -60 : w + 60, y: Math.random() * h * .3 + 20,
        vx: (fromLeft ? 1 : -1) * Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        life: 0, max: Math.round((w + 120) / (Math.cos(ang) * speed)), len: Math.random() * 120 + 260,
        c: ["255,120,230", "120,245,255", "190,160,255"][Math.floor(Math.random() * 3)], dust: []
      });
      setTimeout(spawnComet, 9000 + Math.random() * 7000);
    };
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
    if (!reduceMotion) { setTimeout(spawnMeteor, 1200); setTimeout(spawnComet, 2500); }
  }

  /* ---------- Fireflies over the night garden ---------- */
  var ff = $(".fireflies");
  if (ff && ff.getContext && !reduceMotion) {
    var fctx = ff.getContext("2d"), flies = [], fw = 0, fh = 0, fdpr = Math.min(window.devicePixelRatio || 1, 2);
    var fresize = function () {
      fw = ff.clientWidth; fh = ff.clientHeight;
      ff.width = fw * fdpr; ff.height = fh * fdpr;
      fctx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
      flies = [];
      for (var i = 0; i < Math.round(fw / 40); i++) {
        flies.push({ x: Math.random() * fw, y: fh * .35 + Math.random() * fh * .65, a: Math.random() * 6.3, s: Math.random() * .4 + .2, p: Math.random() * 6.3,
          c: Math.random() < .6 ? "220,255,150" : "150,245,255" });
      }
    };
    var fdraw = function (t) {
      fctx.clearRect(0, 0, fw, fh);
      for (var i = 0; i < flies.length; i++) {
        var f = flies[i];
        f.a += (Math.random() - .5) * .3;
        f.x += Math.cos(f.a) * f.s; f.y += Math.sin(f.a) * f.s * .6;
        if (f.x < 0) f.x = fw; if (f.x > fw) f.x = 0;
        if (f.y < fh * .3) f.y = fh * .3; if (f.y > fh) f.y = fh * .3;
        var glow = .35 + .65 * Math.max(0, Math.sin(t / 600 + f.p));
        var g = fctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 9);
        g.addColorStop(0, "rgba(" + f.c + "," + glow + ")");
        g.addColorStop(1, "rgba(" + f.c + ",0)");
        fctx.fillStyle = g;
        fctx.beginPath(); fctx.arc(f.x, f.y, 9, 0, Math.PI * 2); fctx.fill();
      }
      requestAnimationFrame(fdraw);
    };
    fresize();
    window.addEventListener("resize", fresize);
    requestAnimationFrame(fdraw);
  }

  /* ---------- Accent-insensitive search ---------- */
  var fold = function (s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  };
  $$(".js-search").forEach(function (input) {
    var scope = input.closest(".collection") || document;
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

})();
