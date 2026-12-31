/* ========== 社区首页逻辑 ========== */
(function () {
    const T = window.TBI18N ? window.TBI18N.t.bind(window.TBI18N) : (x => x);
    const container = document.getElementById('toolsContainer');
    const noResults = document.getElementById('noResults');
    const tabsBox = document.getElementById('categoryTabs');
    const searchInput = document.getElementById('searchInput');
    let activeCat = 'all';

    document.getElementById('count-all').textContent = TOOLS.length;
    CAT_ORDER.forEach(key => {
        const c = CATEGORIES[key], count = TOOLS.filter(t => t.cat === key).length;
        const btn = document.createElement('button');
        btn.className = 'cat-tab'; btn.dataset.cat = key;
        btn.innerHTML = T(c.name) + ' <span class="count">' + count + '</span>';
        tabsBox.appendChild(btn);
    });
    const tabs = () => Array.from(document.querySelectorAll('.cat-tab'));

    function highlight(text, query) {
        if (!query) return TB.esc(text);
        const re = new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
        return TB.esc(text).replace(re, '<mark style="background:var(--accent-bg);color:var(--accent);border-radius:2px;padding:0 2px;">$1</mark>');
    }
    function renderTools(filterCat = 'all', searchText = '') {
        container.innerHTML = '';
        const q = searchText.toLowerCase().trim();
        let visibleCount = 0;
        (filterCat === 'all' ? CAT_ORDER : [filterCat]).forEach(catKey => {
            const catInfo = CATEGORIES[catKey]; if (!catInfo) return;
            const catTools = TOOLS.filter(t => t.cat === catKey && (!q || [t.name, t.desc, T(t.name), T(t.desc)].some(x => x.toLowerCase().includes(q))));
            if (!catTools.length) return;
            visibleCount += catTools.length;
            const group = document.createElement('div');
            group.className = 'category-group'; group.id = 'cat-' + catKey;
            group.innerHTML = '<div class="category-header"><div class="cat-icon" style="background:' + catInfo.color + '"><i class="' + catInfo.icon + '"></i></div><h2>' + catInfo.name + '</h2><span class="cat-count">' + catTools.length + ' 个工具</span></div>' +
                '<div class="tools-grid">' + catTools.map(t =>
                '<a class="tool-card" href="' + toolPage(t.slug) + '" title="' + TB.esc(t.name) + ' - ' + TB.esc(t.desc) + '">' +
                '<div class="tool-icon" style="background:' + catInfo.color + '15; color:' + catInfo.color + '"><i class="' + t.icon + '"></i></div>' +
                '<div class="tool-info"><div class="tool-name">' + highlight(T(t.name), q) + '</div><div class="tool-desc">' + TB.esc(T(t.desc)) + '</div></div></a>').join('') + '</div>';
            container.appendChild(group);
        });
        noResults.classList.toggle('show', visibleCount === 0);
    }
    function setCat(cat, scroll) {
        activeCat = cat;
        tabs().forEach(t => t.classList.toggle('active', t.dataset.cat === cat));
        renderTools(cat, searchInput.value);
        if (scroll) document.getElementById('tools').scrollIntoView({ behavior:'smooth' });
    }
    tabsBox.addEventListener('click', e => { const tab = e.target.closest('.cat-tab'); if (tab) setCat(tab.dataset.cat, false); });
    let searchTimeout;
    searchInput.addEventListener('input', e => { clearTimeout(searchTimeout); const v = e.target.value; searchTimeout = setTimeout(() => renderTools(activeCat, v), 120); });

    /* ---------- 社区组件 ---------- */
    function banner() {
        const p = window.TBProfile ? TBProfile.get() : { nick:'工具达人' };
        const d = new Date(), W = ['日','一','二','三','四','五','六'];
        if (window.TBI18N && window.TBI18N.lang === 'en') {
            const EN_W = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
            TB.html('welcome', 'Hello, ' + TB.esc(p.nick || 'Tool Master') + ' 👋');
            TB.html('bannerSub', TB.dateStr(d) + ' · ' + EN_W[d.getDay()] + ' · ' + TOOLS.length + ' tools, ' + ALL_SITES.length + ' popular sites and your AI assistant are ready');
            document.getElementById('toolStat').textContent = TOOLS.length + ' tools · ' + CAT_ORDER.length + ' categories';
        } else {
            TB.html('welcome', '你好，' + TB.esc(p.nick || '工具达人') + ' 👋');
            TB.html('bannerSub', TB.dateStr(d) + ' 星期' + W[d.getDay()] + ' · ' + TOOLS.length + ' 个工具、' + ALL_SITES.length + ' 个常用站点与 AI 助手随时待命');
            document.getElementById('toolStat').textContent = TOOLS.length + ' 个工具 · ' + CAT_ORDER.length + ' 个分类';
        }
    }
    function quickCards() {
        const s = TB.load('toolbox-pomo-' + TB.dateStr(new Date()), { rounds:0, minutes:0 });
        const items = [
            ['fa-solid fa-bell','#e07a5f','今日专注', (s.minutes || 0) + ' 分钟 / ' + (s.rounds || 0) + ' 轮','tools/pomodoro.html'],
            ['fa-solid fa-calendar-day','#6c5ce7','日历查询','查看日期、周数与节日','calendar.html'],
            ['fa-solid fa-earth-asia','#4a9ead','世界钟','两国时间对比与时差','world-clock.html'],
            ['fa-solid fa-microphone','#e85d75','录音相册','录音机与临时相册','recorder.html']
        ];
        TB.html('quickCards', items.map(([i,c,t,d,f]) =>
            '<a class="comm-card" href="' + f + '"><div class="top"><span style="width:34px;height:34px;border-radius:10px;background:' + c + ';display:flex;align-items:center;justify-content:center;color:#fff"><i class="' + i + '"></i></span><h3>' + t + '</h3></div><p>' + d + '</p></a>').join(''));
    }
    function homeSites() {
        const list = PIN_SITES.map(n => ALL_SITES.find(x => x.name === n)).filter(Boolean);
        TB.html('homeSites', list.map(x =>
            '<a class="site-card" href="' + TB.esc(x.url) + '" target="_blank" rel="noopener"><div class="ico" style="background:' + x.color + '">' + TB.esc(x.ico) + '</div><div class="nm">' + TB.esc(x.name) + '</div><div class="gp">' + TB.esc(x.group) + '</div></a>').join(''));
    }
    window.onProfileChange = () => { banner(); };

    /* ---------- 杂项 ---------- */
    const backBtn = document.getElementById('backToTop');
    window.addEventListener('scroll', () => backBtn.classList.toggle('show', window.scrollY > 400));
    backBtn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
    document.querySelector('[data-action="reset"]').addEventListener('click', e => {
        e.preventDefault(); searchInput.value = ''; setCat('all', false); window.scrollTo({ top:0, behavior:'smooth' });
    });
    const hash = location.hash;
    if (hash.startsWith('#cat-') && CATEGORIES[hash.slice(5)]) setCat(hash.slice(5), false);

    /* ---------- 跨年倒计时 · 首页置顶卡 ---------- */
    (function () {
        const el = document.getElementById('nyeHome'), N = window.TBNYE;
        if (!el || !N) return;
        N.tick(function (now) {
            const q = N.parts(now), target = N.target(now), happy = N.justCrossed(now);
            el.innerHTML = '<span class="pin"><i class="fa-solid fa-thumbtack"></i> ' + N.L('置顶','PINNED') + '</span>' +
                '<span class="tt">' + (happy ? N.L('🎉 ' + now.getFullYear() + ' 新年快乐！','🎉 Happy New Year ' + now.getFullYear() + '!') : N.L('跨年倒计时 · 距离 ' + target.getFullYear(),'New Year Countdown · to ' + target.getFullYear())) + '</span>' +
                '<span class="sub">' + N.L('目标 ' + N.dateStr(target) + ' · 本机 ' + N.dateStr(now),'Target ' + N.dateStr(target) + ' · Local ' + N.dateStr(now)) + '</span>' +
                '<span class="num"><b>' + N.pad(q.days) + '</b><i>' + N.L('天','d') + '</i>' +
                '<b>' + N.pad(q.hours) + '</b><i>' + N.L('时','h') + '</i>' +
                '<b>' + N.pad(q.mins) + '</b><i>' + N.L('分','m') + '</i>' +
                '<b>' + N.pad(q.secs) + '</b><i>' + N.L('秒','s') + '</i></span>' +
                '<span class="go">' + N.L('查看完整倒计时','Full view') + ' ›</span>';
        });
    })();

    banner(); quickCards(); homeSites();
    renderTools(activeCat, '');
})();
