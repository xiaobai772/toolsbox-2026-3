/* ========== 日历时间查询 ========== */
(function () {
    const W = ['日','一','二','三','四','五','六'];
    const FEST = { '1-1':'元旦','2-14':'情人节','3-8':'妇女节','3-12':'植树节','4-1':'愚人节','5-1':'劳动节','5-4':'青年节','6-1':'儿童节','7-1':'建党节','8-1':'建军节','9-10':'教师节','10-1':'国庆节','12-25':'圣诞节','11-11':'双十一' };
    const LUNAR_FEST = { '2026-02-17':'春节','2026-03-03':'元宵节','2026-06-19':'端午节','2026-09-25':'中秋节','2027-02-06':'春节','2025-01-29':'春节','2025-10-06':'中秋节' };
    let cur = new Date(), sel = TB.dateStr(new Date());
    const root = document.getElementById('page-root');
    root.innerHTML = `
        <div class="two-col">
            <div class="panel" style="margin:0">
                <div class="panel-title" style="justify-content:space-between">
                    <span id="cal_title"><i class="fa-solid fa-calendar"></i> --</span>
                    <span><button class="btn sm" id="cal_prev"><i class="fa-solid fa-chevron-left"></i></button>
                    <button class="btn sm" id="cal_today">今天</button>
                    <button class="btn sm" id="cal_next"><i class="fa-solid fa-chevron-right"></i></button></span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:12px;color:var(--text-tertiary);margin-bottom:6px">
                    ${W.map(w => '<div>周' + w + '</div>').join('')}</div>
                <div id="cal_grid" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px"></div>
                <div class="panel-hint" style="margin-top:10px">点击任意日期查看详情；<span style="color:var(--accent)">橙色</span>为今天，圆点为节日。</div>
            </div>
            <div>
                <div class="panel"><div class="panel-title"><i class="fa-solid fa-circle-info"></i> 日期详情</div><div id="cal_detail"></div></div>
                <div class="panel"><div class="panel-title"><i class="fa-solid fa-magnifying-glass"></i> 快速查询</div>
                    <div class="inline-form"><div class="form-row"><label>跳转到日期</label><input class="inp" id="cal_jump" type="date" value="${sel}"></div></div>
                    <div class="form-row" style="margin-top:12px"><label>两日期相差天数</label>
                        <div class="inline-form"><input class="inp" id="cal_a" type="date" value="${sel}"><input class="inp" id="cal_b" type="date" value="${sel}"></div></div>
                    <div class="result-box" id="cal_diff" style="margin-top:10px">--</div>
                </div>
            </div>
        </div>`;
    function festival(d) {
        const key = TB.dateStr(d), md = (d.getMonth() + 1) + '-' + d.getDate();
        return LUNAR_FEST[key] || FEST[md] || '';
    }
    function detail(d) {
        const key = TB.dateStr(d), start = new Date(d.getFullYear(), 0, 1);
        const dayOfYear = Math.floor((d - start) / 86400000) + 1;
        const week = Math.ceil((dayOfYear + start.getDay()) / 7);
        const weekOfMonth = Math.ceil((d.getDate() + new Date(d.getFullYear(), d.getMonth(), 1).getDay()) / 7);
        const today = new Date(TB.dateStr(new Date()) + 'T00:00:00');
        const diff = Math.round((d - today) / 86400000);
        const f = festival(d);
        TB.html('cal_detail', [
            ['日期', key], ['星期', '星期' + W[d.getDay()]], ['年内第几天', '第 ' + dayOfYear + ' 天 / ' + (new Date(d.getFullYear(), 11, 31).getMonth() === 11 ? (d.getFullYear() % 4 === 0 ? 366 : 365) : 365) + ' 天'],
            ['年内周数', '第 ' + week + ' 周'], ['本月第几周', '第 ' + weekOfMonth + ' 周'],
            ['农历/公历节日', f || '无'], ['距离今天', diff === 0 ? '就是今天' : (diff > 0 ? diff + ' 天后' : Math.abs(diff) + ' 天前')],
            ['ISO 周', d.getFullYear() + '-W' + TB.pad(week)]
        ].map(([k, v]) => '<div class="kv"><span>' + k + '</span><span>' + TB.esc(String(v)) + '</span></div>').join('') +
            (f ? '<div class="notice">🎉 ' + TB.esc(f) + '</div>' : ''));
    }
    function draw() {
        const y = cur.getFullYear(), m = cur.getMonth();
        TB.html('cal_title', '<i class="fa-solid fa-calendar"></i> ' + y + ' 年 ' + (m + 1) + ' 月');
        const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = first.getDay();
        const today = TB.dateStr(new Date());
        let h = '';
        for (let i = 0; i < lead; i++) h += '<div></div>';
        for (let d = 1; d <= days; d++) {
            const dd = new Date(y, m, d), key = TB.dateStr(dd), f = festival(dd);
            const isT = key === today, isS = key === sel, wk = dd.getDay();
            h += '<button class="cal-cell' + (isT ? ' today' : '') + (isS ? ' sel' : '') + '" data-d="' + key + '" style="aspect-ratio:1;border-radius:9px;border:1px solid ' + (isS ? 'var(--accent)' : 'var(--border)') + ';background:' + (isS ? 'var(--accent)' : isT ? 'var(--accent-bg)' : (wk === 0 || wk === 6 ? 'var(--bg-secondary)' : 'var(--bg)')) + ';color:' + (isS ? '#fff' : wk === 0 || wk === 6 ? 'var(--accent)' : 'var(--text-primary)') + ';font-size:13px;font-weight:600;position:relative;cursor:pointer">' + d + (f ? '<span style="position:absolute;bottom:4px;left:50%;transform:translateX(-50%);width:4px;height:4px;border-radius:50%;background:' + (isS ? '#fff' : 'var(--accent)') + '"></span>' : '') + '</button>';
        }
        TB.html('cal_grid', h);
        TB.$$('[data-d]').forEach(b => b.addEventListener('click', () => { sel = b.dataset.d; TB.setVal('cal_jump', sel); TB.setVal('cal_a', sel); draw(); detail(new Date(sel + 'T00:00:00')); calcDiff(); }));
    }
    function calcDiff() {
        const a = TB.val('cal_a'), b = TB.val('cal_b');
        if (!a || !b) return;
        const n = Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
        TB.html('cal_diff', '相差 <b>' + Math.abs(n) + '</b> 天（含首尾 ' + (Math.abs(n) + 1) + ' 天）· 约 ' + TB.fmt(Math.abs(n) / 7, 1) + ' 周 / ' + TB.fmt(Math.abs(n) / 30.4375, 1) + ' 个月');
    }
    document.getElementById('cal_prev').addEventListener('click', () => { cur.setMonth(cur.getMonth() - 1); draw(); });
    document.getElementById('cal_next').addEventListener('click', () => { cur.setMonth(cur.getMonth() + 1); draw(); });
    document.getElementById('cal_today').addEventListener('click', () => { cur = new Date(); sel = TB.dateStr(cur); TB.setVal('cal_jump', sel); draw(); detail(cur); });
    document.getElementById('cal_jump').addEventListener('change', e => {
        if (!e.target.value) return;
        sel = e.target.value; cur = new Date(sel + 'T00:00:00'); TB.setVal('cal_a', sel); draw(); detail(cur); calcDiff();
    });
    ['cal_a', 'cal_b'].forEach(id => document.getElementById(id).addEventListener('input', calcDiff));
    draw(); detail(new Date(sel + 'T00:00:00')); calcDiff();
})();
