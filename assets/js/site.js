(function () {
  var root = document.documentElement;
  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var current = root.dataset.theme ||
        (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var next = current === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      localStorage.setItem("theme", next);
    });
  }

  // Accent-insensitive search over poem titles and verses.
  var input = document.getElementById("poem-search");
  if (!input) return;
  var fold = function (s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  };
  var cards = Array.prototype.slice.call(document.querySelectorAll(".poem-card"));
  cards.forEach(function (c) { c._text = fold(c.dataset.search || ""); });
  var empty = document.getElementById("no-result");
  input.addEventListener("input", function () {
    var q = fold(input.value.trim());
    var shown = 0;
    cards.forEach(function (c) {
      var hit = !q || c._text.indexOf(q) !== -1;
      c.hidden = !hit;
      if (hit) shown++;
    });
    empty.hidden = shown !== 0;
  });
})();
