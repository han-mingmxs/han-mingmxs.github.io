
(function () {
  "use strict";

  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2200);
  }

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById("navToggle");
  var primaryNav = document.getElementById("primaryNav");
  var navToggleText = document.getElementById("navToggleText");
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var open = primaryNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (navToggleText) navToggleText.textContent = open ? "关闭" : "菜单";
    });
    primaryNav.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A") {
        primaryNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        if (navToggleText) navToggleText.textContent = "菜单";
      }
    });
  }

  /* 2. 案例搜索 + 标签筛选 */
  var searchInput = document.getElementById("caseSearch");
  var tagBtns = Array.prototype.slice.call(document.querySelectorAll(".tag-btn"));
  var cases = Array.prototype.slice.call(document.querySelectorAll("#caseGrid .case"));
  var filterHint = document.getElementById("filterHint");
  var emptyHint = document.getElementById("emptyHint");
  var activeTag = "all";

  function applyFilter() {
    var kw = (searchInput && searchInput.value ? searchInput.value : "").trim().toLowerCase();
    var visible = 0;
    cases.forEach(function (item) {
      var tags = item.getAttribute("data-tags") || "";
      var title = (item.getAttribute("data-title") || "").toLowerCase();
      var text = (item.textContent || "").toLowerCase();
      var tagMatch = activeTag === "all" || tags.indexOf(activeTag) !== -1;
      var kwMatch = !kw || title.indexOf(kw) !== -1 || text.indexOf(kw) !== -1;
      var show = tagMatch && kwMatch;
      item.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (filterHint) {
      filterHint.textContent = "当前展示 " + visible + " 个案例" + (activeTag === "all" ? "" : "（标签：" + activeTag + "）") + (kw ? "，关键词“" + searchInput.value.trim() + "”" : "") + "。";
    }
    if (emptyHint) emptyHint.hidden = visible !== 0;
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }
  tagBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeTag = btn.getAttribute("data-tag") || "all";
      tagBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      applyFilter();
    });
  });
  applyFilter();

  /* 3. 点赞数字变化 */
  document.querySelectorAll(".like-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var liked = btn.getAttribute("aria-pressed") === "true";
      var base = parseInt(btn.getAttribute("data-count") || "0", 10);
      var numEl = btn.querySelector(".num");
      var next = liked ? base : base + 1;
      btn.setAttribute("aria-pressed", liked ? "false" : "true");
      if (numEl) numEl.textContent = String(next);
    });
  });

  /* 4. 收藏状态切换 */
  document.querySelectorAll(".fav-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", on ? "false" : "true");
      btn.textContent = on ? "☆ 收藏" : "★ 已收藏";
      showToast(on ? "已取消收藏该案例" : "已收藏该案例，可稍后回顾");
    });
  });

  /* 5. FAQ 展开折叠 */
  document.querySelectorAll(".faq-q").forEach(function (q) {
    q.addEventListener("click", function () {
      var expanded = q.getAttribute("aria-expanded") === "true";
      var panel = q.nextElementSibling;
      q.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.hidden = expanded;
    });
  });

  /* 6. 复制链接 */
  var copyBtn = document.getElementById("copyLinkBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var url = window.location.href;
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          showToast("页面链接已复制");
        }, function () {
          fallback();
          showToast("页面链接已复制");
        });
      } else {
        fallback();
        showToast("页面链接已复制");
      }
    });
  }

  /* 7. 联系表单前端反馈 */
  var form = document.getElementById("contactForm");
  var formMsg = document.getElementById("formMsg");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameInput = document.getElementById("cName");
      var name = nameInput ? nameInput.value.trim() : "";
      if (!name) {
        formMsg.textContent = "请先填写您的称呼，方便顾问与您沟通。";
        formMsg.classList.add("err");
        if (nameInput) nameInput.focus();
        return;
      }
      formMsg.classList.remove("err");
      formMsg.textContent = "需求已记录，水多多传媒顾问将在两个工作日内与您联系。";
      showToast("需求提交成功");
      form.reset();
    });
  }

  /* 8. 回到顶部 */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 420) {
        toTop.classList.add("show");
      } else {
        toTop.classList.remove("show");
      }
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
