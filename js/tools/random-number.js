(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-shuffle"></i> 生成设置</div>
            <div class="inline-form">
                <div class="form-row"><label>最小值</label><input class="inp" id="rmin" type="number" value="1"></div>
                <div class="form-row"><label>最大值</label><input class="inp" id="rmax" type="number" value="100"></div>
                <div class="form-row"><label>生成个数</label><input class="inp" id="rcount" type="number" min="1" max="1000" value="10"></div>
            </div>
            <div style="margin-top:14px;display:flex;gap:18px;flex-wrap:wrap;font-size:13px;color:var(--text-secondary)">
                <label><input type="checkbox" id="runiq"> 不重复</label>
                <label><input type="checkbox" id="rsort"> 从小到大排序</label>
                <label><input type="checkbox" id="rfloat"> 允许小数（2 位）</label>
            </div>
            <div class="btn-row"><button class="btn primary" id="rgen"><i class="fa-solid fa-dice"></i> 生成</button>
                <button class="btn" id="rcopy"><i class="fa-solid fa-copy"></i> 复制结果</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list-ol"></i> 生成结果</div>
            <div class="result-box" id="rout" style="min-height:80px">点击「生成」开始</div>
        </div>`);
    let last = [];
    function gen() {
        let a = TB.num('rmin'), b = TB.num('rmax');
        if (a > b) { const t = a; a = b; b = t; }
        const n = TB.clamp(Math.floor(TB.num('rcount', 10)), 1, 1000);
        const uniq = document.getElementById('runiq').checked;
        const dec = document.getElementById('rfloat').checked;
        const sort = document.getElementById('rsort').checked;
        const scale = dec ? 100 : 1, lo = Math.round(a * scale), hi = Math.round(b * scale);
        const maxPossible = hi - lo + 1;
        if (uniq && !dec && n > maxPossible) { TB.html('rout', '<span class="err">不重复个数超过可选范围，请减少个数或扩大范围</span>'); return; }
        const out = [], used = new Set();
        let guard = 0;
        while (out.length < n && guard++ < n * 60 + 1000) {
            const v = dec ? (TB.randomInt(lo, hi) / scale) : TB.randomInt(lo, hi);
            if (uniq && used.has(v)) { if (uniq && !dec && n > maxPossible * 0.9) break; continue; }
            used.add(v); out.push(dec ? v.toFixed(2) : v);
        }
        if (sort) out.sort((x, y) => x - y);
        last = out;
        TB.html('rout', out.length ? out.map(v => `<span class="tag" style="font-size:14px;padding:5px 12px">${v}</span>`).join('') : '<span class="err">无法生成，请调整设置</span>');
    }
    document.getElementById('rgen').addEventListener('click', gen);
    document.getElementById('rcopy').addEventListener('click', () => last.length ? TB.copy(last.join(', ')) : TB.toast('请先生成'));
    gen();
})();
