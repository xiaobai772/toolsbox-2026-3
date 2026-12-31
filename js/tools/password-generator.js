(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-key"></i> 密码设置</div>
            <div class="form-row"><label>长度：<b id="plenV">16</b> 位</label><input type="range" id="plen" min="4" max="64" value="16" style="width:100%;accent-color:var(--accent)"></div>
            <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:var(--text-secondary);margin-top:10px">
                <label><input type="checkbox" id="pu" checked> 大写 A-Z</label>
                <label><input type="checkbox" id="pl" checked> 小写 a-z</label>
                <label><input type="checkbox" id="pd" checked> 数字 0-9</label>
                <label><input type="checkbox" id="ps" checked> 符号 !@#…</label>
                <label><input type="checkbox" id="px"> 排除易混淆字符</label>
            </div>
            <div class="inline-form" style="margin-top:14px">
                <div class="form-row"><label>一次生成条数</label><input class="inp" id="pcount" type="number" min="1" max="20" value="5"></div>
            </div>
            <div class="btn-row"><button class="btn primary" id="pgen"><i class="fa-solid fa-rotate"></i> 重新生成</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-shield-halved"></i> 生成结果（点击单条复制）</div>
            <div id="pout"></div>
            <div class="panel-hint" id="pstrength"></div>
        </div>`);
    function gen() {
        const sets = [];
        if (document.getElementById('pu').checked) sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
        if (document.getElementById('pl').checked) sets.push('abcdefghijklmnopqrstuvwxyz');
        if (document.getElementById('pd').checked) sets.push('0123456789');
        if (document.getElementById('ps').checked) sets.push('!@#$%^&*()-_=+[]{};:,.?/');
        if (!sets.length) { TB.html('pout', '<span class="err">请至少选择一种字符类型</span>'); return; }
        let all = sets.join('');
        if (document.getElementById('px').checked) all = all.replace(/[0O1lI|`]/g, '');
        const len = TB.clamp(Math.floor(TB.num('plen', 16)), 4, 64);
        const n = TB.clamp(Math.floor(TB.num('pcount', 5)), 1, 20);
        const list = [];
        for (let k = 0; k < n; k++) {
            const chars = [];
            sets.forEach(s => { const t = s.replace(/[0O1lI|`]/g, '') || s; chars.push(t[TB.randomInt(0, t.length - 1)]); });
            while (chars.length < len) chars.push(all[TB.randomInt(0, all.length - 1)]);
            // Fisher-Yates 洗牌，避免前几位固定为各类字符
            for (let i = chars.length - 1; i > 0; i--) { const j = TB.randomInt(0, i); [chars[i], chars[j]] = [chars[j], chars[i]]; }
            list.push(chars.slice(0, len).join(''));
        }
        TB.html('pout', list.map(p => `<div class="list-item"><i class="fa-solid fa-key" style="color:var(--accent)"></i><code class="grow" style="word-break:break-all;font-size:14px">${TB.esc(p)}</code><button class="btn sm" data-p="${TB.esc(p)}">复制</button></div>`).join(''));
        const pool = all.length;
        const bits = len * Math.log2(pool);
        const lv = bits < 45 ? '较弱' : bits < 65 ? '中等' : bits < 90 ? '强' : '非常强';
        TB.html('pstrength', `字符集 ${pool} 种，理论强度约 ${Math.round(bits)} bit（${lv}）。使用浏览器加密随机数生成，不会上传。`);
        TB.$$('[data-p]').forEach(b => b.addEventListener('click', () => TB.copy(b.dataset.p)));
    }
    document.getElementById('plen').addEventListener('input', e => TB.text('plenV', e.target.value));
    document.getElementById('pgen').addEventListener('click', gen);
    TB.$$('input[type=checkbox]').forEach(x => x.addEventListener('change', gen));
    gen();
})();
