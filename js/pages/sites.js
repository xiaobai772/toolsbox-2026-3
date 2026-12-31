/* ========== 常用网站导航 ========== */
(function () {
    const T = window.TBI18N ? window.TBI18N.t.bind(window.TBI18N) : (x => x);
    const root = document.getElementById('page-root');
    root.innerHTML = `
        <div class="panel">
            <div class="inline-form">
                <div class="form-row" style="flex:2"><label>搜索站点（名称 / 网址 / 分类）</label><input class="inp" id="s_q" placeholder="例如 GitHub、抖音、AI"></div>
                <div class="form-row"><label>跳转方式</label><select class="sel" id="s_target"><option value="_blank">新窗口打开</option><option value="_self">当前窗口打开</option></select></div>
            </div>
            <div class="seg" id="s_tabs" style="margin-top:14px"><button class="active" data-g="all">全部 <span id="s_total"></span></button></div>
            <div class="panel-hint" id="s_info"></div>
        </div>
        <div id="s_out"></div>`;
    document.getElementById('s_total').textContent = ALL_SITES.length;
    TB.html('s_tabs', '<button class="active" data-g="all">全部 ' + ALL_SITES.length + '</button>' +
        SITE_GROUPS.map(g => '<button data-g="' + g.key + '"><i class="' + g.icon + '"></i> ' + T(g.name) + ' ' + g.sites.length + '</button>').join(''));
    TB.html('s_info', T('共收录 ' + ALL_SITES.length + ' 个常用站点，点击卡片即可跳转；外链在新窗口打开。'));
    function draw() {
        const q = TB.val('s_q').trim().toLowerCase(), g = TB.$('#s_tabs .active').dataset.g;
        const groups = SITE_GROUPS.filter(x => g === 'all' || x.key === g);
        let total = 0;
        TB.html('s_out', groups.map(gr => {
            const list = gr.sites.filter(s => !q || s[0].toLowerCase().includes(q) || T(s[0]).toLowerCase().includes(q) || s[1].toLowerCase().includes(q) || gr.name.toLowerCase().includes(q) || T(gr.name).toLowerCase().includes(q));
            if (!list.length) return '';
            total += list.length;
            return '<div class="comm-sec-head"><h2><i class="' + gr.icon + '" style="color:' + gr.color + '"></i> ' + gr.name + '</h2><span class="sub">' + list.length + ' 个站点</span></div>' +
                '<div class="site-grid">' + list.map(s =>
                '<a class="site-card" href="' + TB.esc(s[1]) + '" target="' + TB.val('s_target') + '" rel="noopener">' +
                '<div class="ico" style="background:' + s[2] + '">' + TB.esc(s[3]) + '</div><div class="nm">' + TB.esc(s[0]) + '</div>' +
                '<div class="gp">' + TB.esc(s[1].replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]) + '</div></a>').join('') + '</div>';
        }).join('') || '<div class="panel"><div class="panel-hint">' + T('没有匹配的站点') + '</div></div>');
        TB.html('s_info', T('当前显示 ' + total + ' / ' + ALL_SITES.length + ' 个站点 · 点击卡片即可跳转'));
    }
    document.getElementById('s_tabs').addEventListener('click', e => {
        const b = e.target.closest('[data-g]'); if (!b) return;
        TB.$$('#s_tabs button').forEach(x => x.classList.toggle('active', x === b)); draw();
    });
    document.getElementById('s_q').addEventListener('input', draw);
    document.getElementById('s_target').addEventListener('change', draw);
    draw();
})();
