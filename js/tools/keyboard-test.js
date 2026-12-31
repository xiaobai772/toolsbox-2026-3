(function () {
    TB.mount(`
        <div class="panel" style="text-align:center">
            <div class="panel-title" style="justify-content:center"><i class="fa-solid fa-keyboard"></i> 按下任意键开始测试</div>
            <div id="kbig" style="font-size:64px;font-weight:700;color:var(--accent);min-height:90px;line-height:1.3">—</div>
            <div id="kinfo" style="color:var(--text-secondary);font-size:13px">等待按键…</div>
            <div class="btn-row" style="justify-content:center"><button class="btn" id="kreset"><i class="fa-solid fa-rotate-left"></i> 重置记录</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list-check"></i> 已按过的键 <span id="kcount" style="font-weight:400;font-size:12px;color:var(--text-tertiary)"></span></div>
            <div id="klist" style="min-height:60px"></div>
            <div class="panel-hint">重复按键不会重复记录；可用于检测键盘按键是否失灵、键位映射是否正确。</div>
        </div>`);
    let keys = new Set();
    function draw() {
        TB.html('klist', keys.size ? Array.from(keys).map(k => `<span class="chip">${TB.esc(k)}</span>`).join('') : '<div class="panel-hint">还没有按键记录</div>');
        TB.html('kcount', `已记录 ${keys.size} 个按键 · 累计 ${window.__kcount || 0} 次按下`);
    }
    window.addEventListener('keydown', e => {
        window.__kcount = (window.__kcount || 0) + 1;
        const label = e.key === ' ' ? 'Space 空格' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
        TB.html('kbig', TB.esc(label));
        TB.html('kinfo', `code: ${TB.esc(e.code)} ｜ key: ${TB.esc(e.key)} ｜ 修饰键: ${[e.ctrlKey && 'Ctrl', e.shiftKey && 'Shift', e.altKey && 'Alt', e.metaKey && 'Meta'].filter(Boolean).join(' + ') || '无'}`);
        keys.add(e.code); draw();
    });
    document.getElementById('kreset').addEventListener('click', () => { keys = new Set(); window.__kcount = 0; TB.html('kbig', '—'); TB.html('kinfo', '等待按键…'); draw(); });
    draw();
})();
