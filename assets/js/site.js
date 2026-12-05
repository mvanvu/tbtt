(function () {
  var root = document.documentElement;
  var body = document.body;

  // Light / dark theme toggle.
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

  // Mobile drawer for the poem list.
  var listBtn = document.querySelector(".list-toggle");
  var scrim = document.querySelector(".scrim");
  function setOpen(open) {
    body.classList.toggle("list-open", open);
    scrim.hidden = !open;
    listBtn.setAttribute("aria-expanded", String(open));
  }
  if (listBtn && scrim) {
    listBtn.addEventListener("click", function () { setOpen(!body.classList.contains("list-open")); });
    scrim.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  }

  // Keep the current poem visible in the sidebar list.
  var current = document.querySelector('.poem-list a[aria-current="page"]');
  if (current) current.scrollIntoView({ block: "center" });

  // Accent-insensitive search over poem titles and verses.
  var input = document.getElementById("poem-search");
  if (!input) return;
  var fold = function (s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  };
  var items = Array.prototype.slice.call(document.querySelectorAll(".poem-list li"));
  items.forEach(function (li) { li._text = fold(li.dataset.search || ""); });
  var years = Array.prototype.slice.call(document.querySelectorAll(".list-year"));
  var empty = document.getElementById("no-result");
  input.addEventListener("input", function () {
    var q = fold(input.value.trim());
    var shown = 0;
    items.forEach(function (li) {
      var hit = !q || li._text.indexOf(q) !== -1;
      li.hidden = !hit;
      if (hit) shown++;
    });
    years.forEach(function (y) { y.hidden = !y.querySelector("li:not([hidden])"); });
    empty.hidden = shown !== 0;
  });
})();
