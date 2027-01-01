
(function () {
  'use strict';

  /* ---------- 1. 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var primaryNav = document.getElementById('primaryNav');
  var navToggleText = document.getElementById('navToggleText');

  function closeNav() {
    primaryNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    if (navToggleText) navToggleText.textContent = '菜单';
  }
  function openNav() {
    primaryNav.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    if (navToggleText) navToggleText.textContent = '收起';
  }
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      if (primaryNav.classList.contains('open')) { closeNav(); } else { openNav(); }
    });
  }
  primaryNav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      primaryNav.querySelectorAll('a').forEach(function (x) { x.classList.remove('active'); });
      a.classList.add('active');
      if (window.matchMedia('(max-width: 1023px)').matches) closeNav();
    });
  });
  window.addEventListener('resize', function () {
    if (window.matchMedia('(min-width: 1024px)').matches) closeNav();
  });

  /* ---------- 2. 搜索 + 标签筛选 ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var searchInput = document.getElementById('searchInput');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var resultCount = document.getElementById('resultCount');
  var emptyState = document.getElementById('emptyState');
  var activeFilter = 'all';

  function applyFilters() {
    var kw = (searchInput.value || '').trim().toLowerCase();
    var visible = 0;

    cards.forEach(function (card) {
      var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
      var keywords = (card.getAttribute('data-keywords') || '').toLowerCase();
      var text = (card.textContent || '').toLowerCase();

      var matchFilter = (activeFilter === 'all') || tags.indexOf(activeFilter) !== -1;
      var matchKeyword = kw === '' || keywords.indexOf(kw) !== -1 || text.indexOf(kw) !== -1;

      if (matchFilter && matchKeyword) {
        card.classList.remove('is-hidden');
        visible++;
      } else {
        card.classList.add('is-hidden');
      }
    });

    resultCount.innerHTML = '当前展示 <strong>' + visible + '</strong> 部作品';
    if (visible === 0) { emptyState.classList.add('show'); } else { emptyState.classList.remove('show'); }
  }

  if (searchInput) {
    var debounceTimer = null;
    searchInput.addEventListener('input', function () {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(applyFilters, 160);
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      activeFilter = chip.getAttribute('data-filter') || 'all';
      applyFilters();
    });
  });

  /* ---------- 3. 点赞 / 收藏 ---------- */
  document.querySelectorAll('.card').forEach(function (card) {
    var likeBtn = card.querySelector('.like-btn');
    var saveBtn = card.querySelector('.save-btn');
    var likeCount = card.querySelector('.like-count');

    if (likeBtn) {
      likeBtn.addEventListener('click', function () {
        var liked = likeBtn.classList.toggle('liked');
        likeBtn.textContent = liked ? '♥' : '♡';
        if (likeCount) {
          var current = parseInt(likeCount.getAttribute('data-base') || '0', 10);
          likeCount.setAttribute('data-base', String(liked ? current + 1 : Math.max(0, current)));
          var n = liked ? current + 1 : Math.max(0, current);
          likeCount.textContent = n + ' 人赞';
        }
        showToast(liked ? '已点赞这部成长人漫画' : '已取消点赞');
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        var saved = saveBtn.classList.toggle('saved');
        saveBtn.textContent = saved ? '★' : '☆';
        showToast(saved ? '已加入收藏' : '已取消收藏');
      });
    }
  });

  /* ---------- 4. FAQ 展开折叠 ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    var panel = item.querySelector('.faq-a');
    if (!btn || !panel) return;

    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (other) {
        other.classList.remove('open');
        var oBtn = other.querySelector('.faq-q');
        var oPanel = other.querySelector('.faq-a');
        if (oBtn) oBtn.setAttribute('aria-expanded', 'false');
        if (oPanel) oPanel.style.maxHeight = '0px';
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 40 + 'px';
      }
    });
  });

  /* ---------- 5. 复制链接 Toast ---------- */
  var copyLinkBtn = document.getElementById('copyLinkBtn');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', function () {
      var url = window.location.href;
      function done() { showToast('链接已复制，可分享给朋友'); }
      function fail() { showToast('复制失败，请手动复制地址栏链接'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(fail);
      } else {
        try {
          var tmp = document.createElement('textarea');
          tmp.value = url;
          tmp.setAttribute('readonly', '');
          tmp.style.position = 'fixed';
          tmp.style.top = '-1000px';
          document.body.appendChild(tmp);
          tmp.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(tmp);
          ok ? done() : fail();
        } catch (e) { fail(); }
      }
    });
  }

  /* ---------- 6. 站点说明弹窗 ---------- */
  var openInfoBtn = document.getElementById('openInfoBtn');
  var infoModal = document.getElementById('infoModal');
  var modalClose = document.getElementById('modalClose');

  function openModal() {
    infoModal.classList.add('show');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }
  function closeModal() {
    infoModal.classList.remove('show');
    document.body.style.overflow = '';
    if (openInfoBtn) openInfoBtn.focus();
  }
  if (openInfoBtn) openInfoBtn.addEventListener('click', openModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (infoModal) {
    infoModal.addEventListener('click', function (e) {
      if (e.target === infoModal) closeModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (infoModal && infoModal.classList.contains('show')) closeModal();
      if (primaryNav && primaryNav.classList.contains('open')) closeNav();
    }
  });

  /* ---------- 7. Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2200);
  }

  /* ---------- 8. 回到顶部 ---------- */
  var backTop = document.getElementById('backTop');
  function onScroll() {
    if (!backTop) return;
    if (window.scrollY > 420) { backTop.classList.add('show'); } else { backTop.classList.remove('show'); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  onScroll();

})();
