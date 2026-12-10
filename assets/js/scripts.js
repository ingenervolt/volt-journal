(function () {
    'use strict';
    var d = document, root = d.documentElement;

    /* Тема: светлая / тёмная */
    function currentTheme() {
        var t = root.getAttribute('data-theme');
        if (t === 'dark' || t === 'light') { return t; }
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    var themeBtn = d.querySelector('.js-theme');
    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            var next = currentTheme() === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            try { localStorage.setItem('faza-theme', next); } catch (e) {}
        });
    }

    /* Мобильное меню */
    var top = d.querySelector('.top');
    var toggle = d.querySelector('.js-nav-toggle');
    if (top && toggle) {
        toggle.addEventListener('click', function () {
            var open = top.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        d.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && top.classList.contains('is-open')) {
                top.classList.remove('is-open');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.focus();
            }
        });
    }

    /* Текущий пункт меню */
    var path = location.pathname.replace(/index\.html$/, '');
    d.querySelectorAll('.nav .menu a').forEach(function (a) {
        try {
            var p = new URL(a.href, location.href).pathname.replace(/index\.html$/, '');
            if (p === path && p !== '/' ) { a.setAttribute('aria-current', 'page'); }
        } catch (e) {}
    });

    /* Время чтения */
    var entry = d.querySelector('.js-entry');
    var reading = d.querySelector('.js-reading');
    function plural(n, forms) {
        var m10 = n % 10, m100 = n % 100;
        if (m10 === 1 && m100 !== 11) { return forms[0]; }
        if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) { return forms[1]; }
        return forms[2];
    }
    if (entry && reading) {
        var words = (entry.textContent || '').trim().split(/\s+/).length;
        var minutes = Math.max(1, Math.round(words / 180));
        reading.textContent = minutes + ' ' + plural(minutes, ['минута', 'минуты', 'минут']) + ' чтения';
        reading.hidden = false;
    }

    /* Оглавление по заголовкам H2 и H3 */
    var toc = d.querySelector('.js-toc');
    if (entry && toc) {
        var heads = entry.querySelectorAll('h2, h3');
        if (heads.length >= 3) {
            var list = toc.querySelector('.toc__list');
            var used = {};
            var links = [];
            heads.forEach(function (h, i) {
                var base = h.id || ('razdel-' + (i + 1));
                var id = base, n = 2;
                while (used[id]) { id = base + '-' + n++; }
                used[id] = true;
                h.id = id;
                var li = d.createElement('li');
                if (h.tagName === 'H3') { li.className = 'toc__sub'; }
                var a = d.createElement('a');
                a.href = '#' + id;
                a.textContent = h.textContent;
                li.appendChild(a);
                list.appendChild(li);
                links.push({ el: h, a: a });
            });
            toc.hidden = false;

            if ('IntersectionObserver' in window) {
                var active = null;
                var io = new IntersectionObserver(function (entries) {
                    entries.forEach(function (en) {
                        if (en.isIntersecting) {
                            var hit = links.filter(function (l) { return l.el === en.target; })[0];
                            if (hit) {
                                if (active) { active.classList.remove('is-active'); }
                                hit.a.classList.add('is-active');
                                active = hit.a;
                            }
                        }
                    });
                }, { rootMargin: '-80px 0px -70% 0px' });
                links.forEach(function (l) { io.observe(l.el); });
            }
        }
    }
})();
