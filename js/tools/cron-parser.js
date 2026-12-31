(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-clock-rotate-left"></i> cron 表达式（5 段：分 时 日 月 周）</div>
            <input class="inp code" id="cexpr" value="*/15 9-18 * * 1-5">
            <div class="btn-row" id="ctpl">
                <button class="btn sm" data-e="* * * * *">每分钟</button>
                <button class="btn sm" data-e="0 * * * *">每小时</button>
                <button class="btn sm" data-e="0 9 * * *">每天 9:00</button>
                <button class="btn sm" data-e="0 9 * * 1-5">工作日 9:00</button>
                <button class="btn sm" data-e="*/15 9-18 * * 1-5">工作时间每 15 分钟</button>
                <button class="btn sm" data-e="0 0 1 * *">每月 1 日 0:00</button>
            </div>
            <div class="btn-row"><button class="btn primary" id="crun"><i class="fa-solid fa-play"></i> 解析并计算</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list-check"></i> 字段含义</div>
            <div id="cfields"></div>
            <div class="notice" id="csummary"></div>
            <div class="panel-title" style="margin-top:16px"><i class="fa-solid fa-calendar-check"></i> 接下来 5 次执行时间</div>
            <div id="cnext"></div>
        </div>`);
    const NAMES = ['分钟 (0-59)', '小时 (0-23)', '日 (1-31)', '月 (1-12)', '星期 (0-6, 0=周日)'];
    const RANGES = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];
    function parseField(s, min, max) {
        const set = new Set();
        s.split(',').forEach(part => {
            const [r, st] = part.split('/'); const step = st ? Math.max(1, parseInt(st)) : 1;
            let range = r === '*' ? min + '-' + max : r;
            if (range.includes('-')) {
                const [a, b] = range.split('-').map(Number);
                for (let i = a; i <= b && i <= max; i += step) if (i >= min) set.add(i);
            } else {
                const a = Number(range);
                if (!isNaN(a)) { if (st) { for (let i = a; i <= max; i += step) set.add(i); } else if (a >= min && a <= max) set.add(a === 7 && max === 7 ? 0 : a); }
            }
        });
        return set;
    }
    function nextTimes(sets, n) {
        const [mi, hh, dom, mo, dow] = sets;
        const d = new Date(); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + 1);
        const res = []; let guard = 0;
        const domStar = TB.val('cexpr').trim().split(/\s+/)[2] === '*';
        const dowStar = TB.val('cexpr').trim().split(/\s+/)[4] === '*';
        while (res.length < n && guard++ < 530000) {
            const dayOK = domStar || dowStar ? (dom.has(d.getDate()) || !domStar) && (dow.has(d.getDay()) || !dowStar)
                                             : dom.has(d.getDate()) || dow.has(d.getDay());
            if (mo.has(d.getMonth() + 1) && dayOK && hh.has(d.getHours()) && mi.has(d.getMinutes())) res.push(TB.datetimeStr(d));
            d.setMinutes(d.getMinutes() + 1);
        }
        return res;
    }
    function run() {
        const parts = TB.val('cexpr').trim().split(/\s+/);
        if (parts.length !== 5) { TB.html('csummary', '请输入 5 段标准 cron 表达式'); TB.html('cfields', ''); TB.html('cnext', ''); return; }
        try {
            const sets = parts.map((p, i) => parseField(p, RANGES[i][0], RANGES[i][1]));
            TB.html('cfields', parts.map((p, i) => {
                const v = Array.from(sets[i]).sort((a, b) => a - b);
                return `<div class="kv"><span>${NAMES[i]}</span><span>${TB.esc(p)} → ${v.length > 20 ? v.length + ' 个值' : (v.join(', ') || '无')}</span></div>`;
            }).join(''));
            if (sets.some(s => !s.size)) { TB.html('csummary', '表达式存在空字段，请检查'); TB.html('cnext', ''); return; }
            const times = nextTimes(sets, 5);
            TB.html('csummary', `<b>${TB.esc(TB.val('cexpr'))}</b> — 共解析到 ${sets[0].size} 个分钟值、${sets[1].size} 个小时值；下方为从当前时间起的下 5 次执行（本地时区）。`);
            TB.html('cnext', times.length ? times.map((t, i) => `<div class="list-item"><span class="tag">#${i + 1}</span><span class="grow">${t}</span></div>`).join('') : '<div class="panel-hint">未来一年内没有匹配的执行时间</div>');
        } catch (e) { TB.html('csummary', '解析失败：' + TB.esc(e.message)); }
    }
    document.getElementById('ctpl').addEventListener('click', e => {
        const b = e.target.closest('[data-e]'); if (b) { TB.setVal('cexpr', b.dataset.e); run(); }
    });
    document.getElementById('crun').addEventListener('click', run);
    document.getElementById('cexpr').addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
    run();
})();
