/* C.U.X.1 for Hugo —— 原主题 js/js.js 的等价实现（去掉 jQuery 依赖）
   1) 汉堡按钮展开全屏侧边栏（替代 .animate({width:'toggle'})）
   2) 「加载更多」无刷新追加下一页文章（替代 $.ajax）
   3) 屏蔽 a 标签原生 title 提示
   4) 站内搜索（/search/），数据来自 index.json
*/
(function () {
  'use strict';

  var doc = document;

  /* ---------- 1. 侧边栏 ---------- */
  var ham = doc.querySelector('.nav_ico .ham');
  var sidebar = doc.querySelector('.sidebar');
  if (ham && sidebar) {
    var isOpen = false;
    var toggle = function (force) {
      isOpen = typeof force === 'boolean' ? force : !isOpen;
      ham.classList.toggle('active', isOpen);
      doc.body.classList.toggle('boom_body', isOpen);
      if (isOpen) {
        sidebar.style.display = 'block';
        // 触发一次重排后再加类，width 过渡才会生效
        void sidebar.offsetWidth;
        sidebar.classList.add('open');
      } else {
        sidebar.classList.remove('open');
        window.setTimeout(function () {
          if (!isOpen) sidebar.style.display = 'none';
        }, 240);
      }
    };
    ham.addEventListener('click', function () { toggle(); });
    ham.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) toggle(false);
    });
  }

  /* ---------- 2. 加载更多 ---------- */
  var moreBox = doc.querySelector('.post-read-more');
  var moreLink = moreBox && moreBox.querySelector('a');
  var loop = doc.querySelector('.posts-loop');
  if (moreBox && moreLink && loop) {
    moreLink.addEventListener('click', function (e) {
      e.preventDefault();
      var href = moreLink.getAttribute('href');
      if (!href || moreLink.classList.contains('loading')) return;
      moreLink.classList.add('loading');

      window.fetch(href, { credentials: 'same-origin' })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var next = new DOMParser().parseFromString(html, 'text/html');
          var posts = next.querySelectorAll('.posts-loop .post');
          if (!posts.length) { moreBox.style.display = 'none'; return; }

          // 用 DocumentFragment 一次性插入，避免逐条重排
          var frag = doc.createDocumentFragment();
          Array.prototype.forEach.call(posts, function (node) {
            frag.appendChild(doc.importNode(node, true));
          });
          loop.appendChild(frag);

          var link = next.querySelector('.post-read-more a');
          if (link && link.getAttribute('href')) {
            moreLink.setAttribute('href', link.getAttribute('href'));
          } else {
            moreBox.style.display = 'none';
          }
        })
        .catch(function () { /* 静默失败，保留按钮可重试 */ })
        .finally(function () { moreLink.classList.remove('loading'); });
    });
  }

  /* ---------- 3. 去掉 a 的 title 提示 ---------- */
  Array.prototype.forEach.call(doc.links, function (a) { a.title = ''; });

  /* ---------- 4. 站内搜索 ---------- */
  var searchForm = doc.getElementById('search-form');
  if (!searchForm) return;

  var input = searchForm.querySelector('input[name="q"]');
  var results = doc.getElementById('search-results');
  var heading = doc.getElementById('search-title');
  var empty = doc.getElementById('search-empty');
  var meta = doc.querySelector('meta[name="cux:index"]');
  var indexURL = meta ? meta.getAttribute('content') : '/index.json';
  var dataset = null;
  var loading = null;

  function load() {
    if (!loading) {
      loading = window.fetch(indexURL, { credentials: 'same-origin' })
        .then(function (r) { return r.json(); })
        .then(function (data) { dataset = data; return data; });
    }
    return loading;
  }

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function buildCard(item) {
    var art = el('article', 'single_loop single_def post');

    if (item.thumb) {
      var pic = el('a', 'single_loop_pic');
      pic.href = item.permalink;
      pic.title = item.title;
      var img = el('img');
      img.src = item.thumb;
      img.alt = item.title;
      img.loading = 'lazy';
      pic.appendChild(img);
      art.appendChild(pic);
    }

    var info = el('div', 'single_loop_info');
    var h2 = el('h2');
    var a2 = el('a', '', item.title);
    a2.href = item.permalink;
    h2.appendChild(a2);
    info.appendChild(h2);

    var metaBox = el('div', 'single_info');
    var dateSpan = el('span', '', item.date || '');
    metaBox.appendChild(dateSpan);
    if (item.categories && item.categories.length) {
      var catSpan = el('span');
      item.categories.forEach(function (c, i) {
        if (i) catSpan.appendChild(doc.createTextNode(', '));
        var ca = el('a', '', c);
        ca.href = (window.CUX_CATEGORY_BASE || '/categories/') + encodeURIComponent(c.toLowerCase()) + '/';
        catSpan.appendChild(ca);
      });
      metaBox.appendChild(catSpan);
    }
    info.appendChild(metaBox);

    var p = el('p', 'single_loop_txt', item.summary || '');
    info.appendChild(p);
    art.appendChild(info);
    return art;
  }

  function render(q) {
    var kw = (q || '').trim().toLowerCase();
    if (heading) heading.textContent = kw ? '搜索词：' + q.trim() : '搜索';
    results.textContent = '';
    if (empty) empty.style.display = 'none';
    if (!kw) return;

    var hits = (dataset || []).filter(function (it) {
      return (it.title + ' ' + (it.summary || '') + ' ' + (it.content || '') + ' ' + (it.categories || []).join(' '))
        .toLowerCase().indexOf(kw) > -1;
    });

    if (!hits.length) {
      if (empty) empty.style.display = 'block';
      return;
    }
    var frag = doc.createDocumentFragment();
    hits.slice(0, 60).forEach(function (it) { frag.appendChild(buildCard(it)); });
    results.appendChild(frag);
  }

  var timer = null;
  input.addEventListener('input', function () {
    window.clearTimeout(timer);
    var v = input.value;
    timer = window.setTimeout(function () {
      load().then(function () { render(v); });
    }, 140);
  });

  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    load().then(function () { render(input.value); });
    var url = new URL(window.location.href);
    if (input.value.trim()) { url.searchParams.set('q', input.value.trim()); } else { url.searchParams.delete('q'); }
    window.history.replaceState(null, '', url);
  });

  var initial = new URL(window.location.href).searchParams.get('q');
  if (initial) {
    input.value = initial;
    load().then(function () { render(initial); });
  } else {
    load();
  }
})();
