(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme');

  try { var saved = localStorage.getItem('theme'); if (saved) root.setAttribute('data-theme', saved); } catch (e) {}

  function cur() {
    return root.getAttribute('data-theme') ||
      (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  }

  var SUN = '<svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  var MOON = '<svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/></svg>';

  function paintTheme() {
    btn.innerHTML = cur() === 'dark' ? SUN : MOON;
    btn.setAttribute('aria-label', cur() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    btn.setAttribute('title', btn.getAttribute('aria-label'));
  }

  btn.onclick = function () {
    var next = cur() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    paintTheme();
  };

  try {
    matchMedia('(prefers-color-scheme:dark)').addEventListener('change', function () {
      if (!root.getAttribute('data-theme')) paintTheme();
    });
  } catch (e) {}

  paintTheme();

  /* ---- mobile contents panel ---- */

  var nav = document.getElementById('nav');
  var navScroll = nav.querySelector('.navlist') || nav;
  var navbtn = document.getElementById('navbtn');
  var small = matchMedia('(max-width: 820px)');

  function setNav(open) {
    document.body.classList.toggle('nav-closed', !open);
    navbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  setNav(!small.matches);
  navbtn.onclick = function () {
    setNav(document.body.classList.contains('nav-closed'));
  };
  nav.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (a && small.matches) setNav(false);
  });
  if (small.addEventListener) {
    small.addEventListener('change', function () { setNav(!small.matches); });
  }

  /* ---- sections, groups, on-this-page ---- */

  var secs = [].slice.call(document.querySelectorAll('main section'));
  var links = [].slice.call(nav.querySelectorAll('a'));
  var toc = document.getElementById('toc');
  var tocLabel = document.getElementById('toc-label');

  var GROUPS = {
    start: 'Get started',
    admin: 'Admin panel',
    billing: 'Plans & payments',
    tools: 'Tools',
    text: 'AI text tools',
    files: 'AI files and voice',
    images: 'AI image tools',
    nokey: 'More tools',
    email: 'Email',
    ref: 'Reference'
  };

  var shownGroup = null;
  var tocLinks = [];

  function titleOf(s) {
    var h = s.querySelector('h2, h1');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function buildToc(group) {
    toc.innerHTML = '';
    tocLabel.textContent = GROUPS[group] || 'On this page';
    secs.forEach(function (s) {
      if (s.dataset.group !== group) return;
      var name = titleOf(s);
      if (!name) return;
      var a = document.createElement('a');
      a.href = '#' + s.id;
      a.textContent = name;
      toc.appendChild(a);
    });
    tocLinks = [].slice.call(toc.querySelectorAll('a'));
  }

  function mark(current) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('on', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        var r = a.getBoundingClientRect(), n = navScroll.getBoundingClientRect();
        if (r.top < n.top + 24 || r.bottom > n.bottom - 24) {
          navScroll.scrollTop += r.top - n.top - 120;
        }
      } else {
        a.removeAttribute('aria-current');
      }
    });
    tocLinks.forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === '#' + current);
    });
  }

  function spy() {
    if (!secs.length) return;
    var current = secs[0].id;
    secs.forEach(function (s) {
      if (s.getBoundingClientRect().top <= 160) current = s.id;
    });
    var el = document.getElementById(current);
    var group = (el && el.dataset.group) || 'start';
    if (group !== shownGroup) {
      shownGroup = group;
      buildToc(group);
    }
    mark(current);
  }

  /* long jumps: skip the slow smooth scroll when the target is far away */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = document.getElementById(id);
    if (!el) return;
    var rect = el.getBoundingClientRect();
    if (Math.abs(rect.top) < innerHeight * 2.5) return;
    var offset = (document.querySelector('header').offsetHeight || 60) + 16;
    e.preventDefault();
    window.scrollTo({ top: rect.top + window.scrollY - offset, behavior: 'instant' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    else location.hash = id;
    spy();
    if (small.matches) setNav(false);
  }, true);

  links.concat(tocLinks).forEach(function (a) {
    a.addEventListener('click', function () {
      var href = a.getAttribute('href');
      if (href && href.charAt(0) === '#') mark(href.slice(1));
    });
  });

  addEventListener('scroll', spy, { passive: true });
  addEventListener('hashchange', spy);
  addEventListener('load', spy);
  spy();
  setTimeout(spy, 120);

  /* ---- sidebar filter ---- */

  var q = document.getElementById('q');
  var groups = [].slice.call(nav.querySelectorAll('.grp'));

  function filter() {
    var v = q.value.trim().toLowerCase();
    groups.forEach(function (g) {
      var hits = 0;
      [].slice.call(g.querySelectorAll('a')).forEach(function (a) {
        var match = !v || a.textContent.toLowerCase().indexOf(v) > -1;
        a.style.display = match ? '' : 'none';
        if (match) hits++;
      });
      g.classList.toggle('hide', hits === 0);
    });
  }

  q.addEventListener('input', filter);
  q.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      q.value = '';
      filter();
      q.blur();
    }
    if (e.key === 'Enter') {
      var first = nav.querySelector('.grp:not(.hide) a:not([style*="none"])');
      if (first) first.click();
    }
  });
})();
