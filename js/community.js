/* ========== 社区站：侧边栏 + 个人资料 ========== */
(function () {
    const base = document.body.classList.contains('tool-page') ? '../' : '';
    const link = f => base + f;
    const cur = location.pathname.split('/').pop() || 'index.html';

    function profile() { return TB.load('toolbox-profile', { avatar:'', emoji:'🛠', nick:'工具达人', sign:'让效率成为习惯 · 点击头像可修改资料' }); }
    function saveProfile(p) { TB.save('toolbox-profile', p); renderSidebar(); }
    function avatarInner(p) { return p.avatar ? '<img src="' + p.avatar + '" alt="头像">' : TB.esc(p.emoji || '🛠'); }

    const NAV = [
        { f:'index.html',        i:'fa-solid fa-house',        t:'社区首页' },
        { f:'sites.html',        i:'fa-solid fa-compass',      t:'常用网站' },
        { f:'ai-chat.html',      i:'fa-solid fa-robot',        t:'AI 对话', pill:'NEW' },
        { f:'recorder.html',     i:'fa-solid fa-microphone',   t:'录音机' },
        { f:'gallery.html',      i:'fa-solid fa-images',       t:'临时相册' },
        { f:'media-picker.html', i:'fa-solid fa-photo-film',   t:'媒体库', pill:'NEW' },
        { f:'tools/clip-studio.html', i:'fa-solid fa-scissors', t:'剪辑工坊', pill:'NEW' },
        { f:'calendar.html',     i:'fa-solid fa-calendar-day', t:'日历查询' },
        { f:'world-clock.html',  i:'fa-solid fa-earth-asia',   t:'世界钟' },
        { f:'tools/pomodoro.html', i:'fa-solid fa-bell',       t:'番茄钟' }
    ];
    const EXTRA = [
        { act:'favs',    i:'fa-solid fa-bookmark',   t:'我的收藏' },
        { act:'history', i:'fa-solid fa-clock-rotate-left', t:'使用记录' },
        { act:'profile', i:'fa-solid fa-user-pen',   t:'编辑资料' }
    ];

    function stats() {
        return { uses: TB.history().length, favs: TB.favs().length, topics: TB.load('toolbox-ai-topics', []).length };
    }

    function sidebarHtml() {
        const p = profile(), s = stats();
        const navHtml = NAV.map(n => {
            const f = n.f.split('/').pop();
            const active = cur === f || (cur === 'index.html' && f === 'index.html');
            return '<a class="side-link' + (active ? ' active' : '') + '" href="' + link(n.f) + '"><i class="' + n.i + '"></i><span>' + n.t + '</span>' +
                   (n.pill ? '<span class="pill">' + n.pill + '</span>' : '') + '</a>';
        }).join('');
        const extraHtml = EXTRA.map(n => '<a class="side-link" href="#" data-side-act="' + n.act + '"><i class="' + n.i + '"></i><span>' + n.t + '</span>' +
            (n.act === 'favs' ? '<span class="pill">' + s.favs + '</span>' : '') + '</a>').join('');
        const catHtml = CAT_ORDER.map(k => {
            const c = CATEGORIES[k];
            return '<a class="side-link" href="' + link('index.html') + '#cat-' + k + '"><i class="' + c.icon + '" style="color:' + c.color + '"></i><span>' + c.name + '</span></a>';
        }).join('');
        const pins = (typeof PIN_SITES !== 'undefined' ? PIN_SITES : []).map(n => {
            const x = (typeof ALL_SITES !== 'undefined' ? ALL_SITES : []).find(a => a.name === n);
            if (!x) return '';
            return '<a class="side-site" href="' + TB.esc(x.url) + '" target="_blank" rel="noopener" title="' + TB.esc(x.name) + '">' +
                   '<span class="ico" style="background:' + x.color + '">' + TB.esc(x.ico) + '</span><span>' + TB.esc(x.name) + '</span></a>';
        }).join('');

        return '<div class="side-profile">' +
            '<div class="side-avatar" data-side-act="profile">' + avatarInner(p) + '<span class="cam"><i class="fa-solid fa-camera"></i></span></div>' +
            '<div class="side-nick">' + TB.esc(p.nick || '工具达人') + '<span class="lv">Lv.' + Math.min(9, 1 + Math.floor(s.uses / 5)) + '</span></div>' +
            '<div class="side-sign">' + TB.esc(p.sign || '') + '</div>' +
            '<div class="side-stats"><div><b>' + s.uses + '</b><span>使用</span></div><div><b>' + s.favs + '</b><span>收藏</span></div><div><b>' + s.topics + '</b><span>话题</span></div></div>' +
            '<button class="btn sm edit" data-side-act="profile"><i class="fa-solid fa-user-pen"></i> 编辑资料</button>' +
            '</div>' +
            '<div class="side-section"><div class="side-title">导航</div>' + navHtml + '</div>' +
            '<div class="side-section"><div class="side-title">我的</div>' + extraHtml + '</div>' +
            '<div class="side-section"><div class="side-title">常用站点 <a href="' + link('sites.html') + '" style="font-size:10px;color:var(--accent)">全部 ›</a></div><div class="side-sites">' + pins + '</div></div>' +
            '<div class="side-section side-group" id="sideCatGroup"><div class="side-title">工具分类 <button data-cat-toggle><i class="fa-solid fa-chevron-down chev"></i></button></div><div class="side-group-body">' + catHtml + '</div></div>' +
            '<div class="side-section">' +
            '<a class="side-link" href="#" data-side-act="theme"><i class="fa-solid fa-circle-half-stroke"></i><span>切换主题</span>' +
            '<span class="pill">' + (document.documentElement.getAttribute('data-theme') === 'dark' ? 'Dark' : 'Light') + '</span></a>' +
            '<a class="side-link" href="#" data-side-act="lang"><i class="fa-solid fa-language"></i><span>' +
            (window.TBI18N && TBI18N.lang === 'en' ? 'Language' : '语言 / Language') + '</span><span class="pill">' +
            (window.TBI18N && TBI18N.lang === 'en' ? 'EN' : '中文') + '</span></a>' +
            '<a class="side-link" href="#" data-side-act="settings"><i class="fa-solid fa-gear"></i><span>' +
            (window.TBI18N && TBI18N.lang === 'en' ? 'Settings' : '设置') + '</span></a>' +
            '</div>' +
            '<div class="side-foot">工具盒子 · 社区版<br>数据仅保存在本机</div>';
    }

    function renderSidebar() {
        let sb = document.getElementById('communitySidebar');
        if (!sb) { sb = document.createElement('aside'); sb.className = 'sidebar'; sb.id = 'communitySidebar'; document.body.appendChild(sb); }
        sb.innerHTML = '<div class="sidebar-scroll">' + sidebarHtml() + '</div>';
        let ov = document.getElementById('sideOverlay');
        if (!ov) { ov = document.createElement('div'); ov.className = 'side-overlay'; ov.id = 'sideOverlay'; document.body.appendChild(ov); }
        let tg = document.getElementById('sideToggle');
        if (!tg) {
            tg = document.createElement('button'); tg.className = 'icon-btn side-toggle'; tg.id = 'sideToggle'; tg.title = '侧边栏';
            tg.innerHTML = '<i class="fa-solid fa-bars"></i>';
            const inner = document.querySelector('.header-inner');
            if (inner) inner.insertBefore(tg, inner.firstChild); else document.body.appendChild(tg);
            tg.addEventListener('click', openSide);
            ov.addEventListener('click', closeSide);
        }
    }
    function openSide() { document.getElementById('communitySidebar').classList.add('open'); document.getElementById('sideOverlay').classList.add('open'); }
    function closeSide() { document.getElementById('communitySidebar').classList.remove('open'); document.getElementById('sideOverlay').classList.remove('open'); }

    /* ---------- 资料编辑弹窗 ---------- */
    function openProfile() {
        const p = profile();
        const emojis = ['🛠','😀','🐱','🐼','🌈','🚀','💡','🎨','🎧','☕','🌙','⚡'];
        const m = TB.modal('编辑个人资料',
            '<div style="text-align:center;margin-bottom:14px">' +
            '<div class="side-avatar" id="pfAvatar" style="width:80px;height:80px;font-size:34px">' + avatarInner(p) + '</div>' +
            '<div class="btn-row" style="justify-content:center"><button class="btn sm" id="pfUpload"><i class="fa-solid fa-image"></i> 上传头像</button>' +
            '<button class="btn sm" id="pfClear"><i class="fa-solid fa-eraser"></i> 用字符头像</button></div>' +
            '<input type="file" id="pfFile" accept="image/*" style="display:none"></div>' +
            '<div class="form-row"><label>昵称</label><input class="inp" id="pfNick" value="' + TB.esc(p.nick) + '" maxlength="20"></div>' +
            '<div class="form-row"><label>个性签名</label><input class="inp" id="pfSign" value="' + TB.esc(p.sign) + '" maxlength="60"></div>' +
            '<div class="form-row"><label>字符头像（未上传图片时显示）</label><div id="pfEmojis">' +
            emojis.map(e => '<button class="btn sm" data-emo="' + e + '" style="font-size:18px;padding:4px 9px">' + e + '</button>').join('') + '</div></div>' +
            '<div class="btn-row"><button class="btn primary" id="pfSave"><i class="fa-solid fa-check"></i> 保存资料</button></div>' +
            '<div class="panel-hint">头像会压缩后存在本机浏览器，不会上传；昵称与签名会显示在侧边栏和首页。</div>');
        let np = Object.assign({}, p);
        TB.$('#pfEmojis', m).addEventListener('click', e => {
            const b = e.target.closest('[data-emo]'); if (!b) return;
            np.emoji = b.dataset.emo; np.avatar = ''; TB.$('#pfAvatar', m).innerHTML = TB.esc(np.emoji);
        });
        TB.$('#pfUpload', m).addEventListener('click', () => TB.$('#pfFile', m).click());
        TB.$('#pfClear', m).addEventListener('click', () => { np.avatar = ''; TB.$('#pfAvatar', m).innerHTML = TB.esc(np.emoji || '🛠'); });
        TB.$('#pfFile', m).addEventListener('change', e => {
            const f = e.target.files[0]; if (!f) return;
            const im = new Image(), u = URL.createObjectURL(f);
            im.onload = () => {
                const c = document.createElement('canvas'), sz = 160;
                c.width = sz; c.height = sz;
                const ctx = c.getContext('2d'), s = Math.min(im.width, im.height);
                ctx.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, sz, sz);
                np.avatar = c.toDataURL('image/jpeg', .85);
                TB.$('#pfAvatar', m).innerHTML = '<img src="' + np.avatar + '">';
                URL.revokeObjectURL(u);
            };
            im.src = u;
        });
        TB.$('#pfSave', m).addEventListener('click', () => {
            np.nick = TB.$('#pfNick', m).value.trim() || '工具达人';
            np.sign = TB.$('#pfSign', m).value.trim();
            saveProfile(np); TB.closeModal(); TB.toast('资料已保存');
            if (typeof window.onProfileChange === 'function') window.onProfileChange(np);
            TB.updateGreeting();
        });
    }

    /* ---------- 事件委托 ---------- */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-side-act]');
        if (b) {
            e.preventDefault();
            const a = b.dataset.sideAct;
            if (a === 'profile') { closeSide(); openProfile(); }
            else if (a === 'favs') { closeSide(); TB.openFavs(); }
            else if (a === 'history') { closeSide(); TB.openHistory(); }
            else if (a === 'theme') { closeSide(); TB.toggleTheme(); if (window.TBProfile) TBProfile.render(); }
            else if (a === 'lang') {
                closeSide();
                if (window.TBI18N) TBI18N.set(TBI18N.lang === 'en' ? 'zh' : 'en');
            }
            else if (a === 'settings') { closeSide(); if (window.TBI18N && TBI18N.open) TBI18N.open(); }
            return;
        }
        const t = e.target.closest('[data-cat-toggle]');
        if (t) { document.getElementById('sideCatGroup').classList.toggle('collapsed'); return; }
        if (e.target.closest('.sidebar a[href]') && window.innerWidth <= 900) closeSide();
    });

    window.TBProfile = { get: profile, save: saveProfile, open: openProfile, avatarInner: avatarInner, render: renderSidebar };
    renderSidebar();
})();
