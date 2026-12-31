(function () {
    const COLORS = { '非金属':'#81b29a','碱金属':'#e07a5f','碱土金属':'#f2a154','过渡金属':'#6c5ce7','贫金属':'#4a9ead',
        '类金属':'#00b894','卤素':'#e85d75','稀有气体':'#7f8fa6','镧系':'#d6a2c8','锕系':'#b56576','未知':'#999' };
    const list = (typeof ELEMENTS !== 'undefined' ? ELEMENTS : []).filter(e => e.n <= 118);
    TB.mount(`
        <div class="panel">
            <div class="inline-form">
                <div class="form-row" style="flex:2"><label>搜索元素（中文名 / 符号 / 英文名 / 序号）</label><input class="inp" id="ptq" placeholder="例如 铁、Fe、26"></div>
                <div class="form-row"><label>按类别筛选</label><select class="sel" id="ptcat"><option value="">全部类别</option></select></div>
            </div>
            <div class="panel-hint" id="ptinfo"></div>
            <div style="overflow-x:auto;margin-top:12px"><div class="pt-grid" id="ptgrid" style="min-width:720px"></div></div>
            <div class="panel-hint" style="margin-top:10px">颜色代表元素类别；点击任意元素查看详细信息。数据含 118 种已命名元素。</div>
        </div>
        <style>
            .pt-grid{display:grid;grid-template-columns:repeat(18,1fr);grid-auto-rows:minmax(0,auto);gap:3px}
            .pt-cell{aspect-ratio:1/1;min-height:38px;border-radius:6px;border:1px solid var(--border);color:#fff;cursor:pointer;
                display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;transition:transform .2s,box-shadow .2s}
            .pt-cell:hover{transform:scale(1.12);z-index:2;box-shadow:var(--shadow-md)}
            .pt-cell.dim{opacity:.15}.pt-cell b{font-size:13px}.pt-cell small{font-size:9px;opacity:.9}
        </style>`);
    const cats = Array.from(new Set(list.map(e => e.cat)));
    TB.html('ptcat', '<option value="">全部类别</option>' + cats.map(c => `<option value="${TB.esc(c)}">${TB.esc(c)}</option>`).join(''));
    function draw() {
        const q = TB.val('ptq').trim().toLowerCase(), c = TB.val('ptcat');
        TB.html('ptgrid', list.map(e => {
            let g = e.group, r = e.period;
            if (!g) { r = e.n < 89 ? 9 : 10; g = 3 + (e.n < 89 ? e.n - 57 : e.n - 89); }
            const match = (!q || String(e.n) === q || e.s.toLowerCase() === q || e.cn.includes(q) || e.en.toLowerCase().includes(q)) && (!c || e.cat === c);
            const color = COLORS[e.cat] || (String(e.cat).includes('unknown') ? '#999' : '#7f8fa6');
            return `<div class="pt-cell${match ? '' : ' dim'}" style="grid-column:${g};grid-row:${r};background:${color}" data-n="${e.n}" title="${e.n} ${TB.esc(e.cn)} ${e.s} ${TB.esc(String(e.cat))}">
                <small>${e.n}</small><b>${e.s}</b><small>${TB.esc(e.cn)}</small></div>`;
        }).join(''));
        TB.html('ptinfo', `共 ${list.length} 种元素，当前显示 ${list.filter(e => (!q || String(e.n) === q || e.s.toLowerCase() === q || e.cn.includes(q) || e.en.toLowerCase().includes(q)) && (!c || e.cat === c)).length} 种`);
        TB.$$('.pt-cell').forEach(el => el.addEventListener('click', () => {
            const e = list.find(x => x.n === Number(el.dataset.n)); if (!e) return;
            TB.modal(`${e.n} 号元素 · ${e.cn}`, `<div style="text-align:center;margin-bottom:12px">
                <div style="font-size:44px;font-weight:700;color:${COLORS[e.cat] || '#999'}">${e.s}</div>
                <div style="font-size:20px;font-weight:600">${TB.esc(e.cn)} <span style="color:var(--text-tertiary);font-size:14px">${TB.esc(e.en)}</span></div></div>
                <div class="kv"><span>原子序数</span><span>${e.n}</span></div>
                <div class="kv"><span>相对原子质量</span><span>${TB.esc(String(e.mass))}</span></div>
                <div class="kv"><span>类别</span><span>${TB.esc(String(e.cat))}</span></div>
                <div class="kv"><span>周期 / 族</span><span>${e.period || '-'} / ${e.group || '镧系或锕系'}</span></div>`);
        }));
    }
    document.getElementById('ptq').addEventListener('input', draw);
    document.getElementById('ptcat').addEventListener('change', draw);
    draw();
})();
