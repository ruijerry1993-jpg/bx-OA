(function () {
  var greeting = document.getElementById("greeting");
  if (greeting) {
    var h = new Date().getHours();
    var text =
      h < 5 ? "夜深了，注意休息" : h < 9 ? "早上好" : h < 12 ? "上午好" : h < 14 ? "中午好" : h < 18 ? "下午好" : "晚上好";
    greeting.textContent = text + "，欢迎使用";
  }

  var tabs = document.querySelectorAll(".tab");
  var panels = document.querySelectorAll(".panel");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var id = tab.getAttribute("data-tab");
      tabs.forEach(function (t) {
        t.classList.toggle("tab--active", t === tab);
        t.setAttribute("aria-current", t === tab ? "page" : "false");
      });
      panels.forEach(function (p) {
        var active = p.getAttribute("data-panel") === id;
        p.classList.toggle("panel--active", active);
      });
    });
  });

  var subtabs = document.querySelectorAll(".subtab");
  var msgPanes = document.querySelectorAll(".msg-list");

  subtabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-msg-tab");
      subtabs.forEach(function (b) {
        b.classList.toggle("subtab--active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      msgPanes.forEach(function (pane) {
        var match = pane.getAttribute("data-msg-pane") === key;
        pane.hidden = !match;
        pane.classList.toggle("msg-list--active", match);
      });
    });
  });
})();
