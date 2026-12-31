(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-check-double"></i> 添加习惯</div>
            <div class="inline-form"><div class="form-row" style="flex:3"><label>习惯名称</label><input class="inp" id="hname" placeholder="例如：每天阅读 30 分钟"></div></div>
            <div class="btn-row"><button class="btn primary" id="hadd"><i class="fa-solid fa-plus"></i> 添加</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-calendar-check"></i> 我的习惯 <span id="hcount" style="font-weight:400;font-size:12px;color:var(--text-tertiary)"></span></div>
            <div id="hlist"></div>
            <div class="panel-hint">打卡数据保存在本机浏览器，按日期自动计算连续天数；小方格为最近 7 天记录。</div>
        </div>`);
    let data = TB.load('toolbox-habits', []);
    const today = () => TB.dateStr(new Date());
    const save = () => TB.save('toolbox-habits', data);
    function streak(dates) {
        const set = new Set(dates);
        let n = 0, d = new Date();
        if (!set.has(TB.dateStr(d))) d.setDate(d.getDate() - 1);
        while (set.has(TB.dateStr(d))) { n++; d.setDate(d.getDate() - 1); }
        return n;
    }
    function draw() {
        const t = today();
        TB.html('hcount', `共 ${data.length} 个 · 今日已打卡 ${data.filter(h => h.dates.includes(t)).length} 个`);
        TB.html('hlist', data.length ? data.map(h => {
            const done = h.dates.includes(t);
            const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return TB.dateStr(d); });
            return `<div class="panel" style="margin-bottom:12px;box-shadow:none">
                <div class="list-item" style="border:none;padding:0 0 10px">
                    <span class="grow" style="font-size:15px;font-weight:600">${TB.esc(h.name)}</span>
                    <button class="btn sm ${done ? '' : 'primary'}" data-toggle="${h.id}">${done ? '✓ 已打卡' : '今日打卡'}</button>
                    <button class="btn sm" data-del="${h.id}" style="color:#d64545">删除</button>
                </div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                    <span class="tag">连续 ${streak(h.dates)} 天</span><span class="tag">累计 ${h.dates.length} 天</span>
                    <span style="display:flex;gap:4px;margin-left:auto">${days.map(d => `<span title="${d}" style="width:16px;height:16px;border-radius:4px;background:${h.dates.includes(d) ? 'var(--accent)' : 'var(--bg-secondary)'};border:1px solid var(--border)"></span>`).join('')}</span>
                </div></div>`;
        }).join('') : '<div class="panel-hint">还没有习惯，先添加一个吧</div>');
        TB.$$('[data-toggle]').forEach(b => b.addEventListener('click', () => {
            const h = data.find(x => x.id === Number(b.dataset.toggle)); if (!h) return;
            const i = h.dates.indexOf(t);
            if (i >= 0) { h.dates.splice(i, 1); TB.toast('已取消今日打卡'); } else { h.dates.push(t); TB.toast('打卡成功！'); }
            save(); draw();
        }));
        TB.$$('[data-del]').forEach(b => b.addEventListener('click', () => {
            data = data.filter(x => x.id !== Number(b.dataset.del)); save(); draw();
        }));
    }
    function add() {
        const name = TB.val('hname').trim();
        if (!name) { TB.toast('请输入习惯名称'); return; }
        data.push({ id: Date.now(), name, dates: [] }); save(); draw(); TB.setVal('hname', '');
    }
    document.getElementById('hadd').addEventListener('click', add);
    document.getElementById('hname').addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
    draw();
})();
