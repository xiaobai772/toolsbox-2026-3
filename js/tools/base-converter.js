(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-arrow-right-arrow-left"></i> 输入数值</div>
            <div class="inline-form">
                <div class="form-row" style="flex:2"><label>数值</label><input class="inp code" id="bv" value="101010"></div>
                <div class="form-row"><label>原进制</label><select class="sel" id="bfrom"><option value="2">2 二进制</option><option value="8">8 八进制</option><option value="10" selected>10 十进制</option><option value="16">16 十六进制</option><option value="32">32 进制</option><option value="36">36 进制</option></select></div>
            </div>
            <div class="err" id="berr"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-table-cells"></i> 各进制结果（点击复制）</div>
            <div id="bout"></div>
            <div class="inline-form" style="margin-top:14px">
                <div class="form-row"><label>自定义目标进制 (2-36)</label><input class="inp" id="bcustom" type="number" min="2" max="36" value="7"></div>
            </div>
            <div class="result-box" id="bcres" style="margin-top:12px">--</div>
        </div>`);
    function parseBig(s, base) {
        let neg = false; s = s.trim().replace(/^0[xX]/, '');
        if (s.startsWith('-')) { neg = true; s = s.slice(1); }
        if (!s) throw new Error('请输入数值');
        let v = 0n;
        for (const ch of s) {
            const d = parseInt(ch, 36);
            if (isNaN(d) || d >= base) throw new Error('字符 ' + ch + ' 不属于 ' + base + ' 进制');
            v = v * BigInt(base) + BigInt(d);
        }
        return neg ? -v : v;
    }
    function calc() {
        try {
            const base = TB.num('bfrom', 10), v = parseBig(TB.val('bv'), base);
            TB.html('berr', '');
            const bases = [2, 8, 10, 16, 32, 36];
            TB.html('bout', bases.map(b => `<div class="list-item"><span class="tag">${b} 进制</span><code class="grow" style="word-break:break-all">${v.toString(b).toUpperCase()}</code><button class="btn sm" data-b="${v.toString(b).toUpperCase()}">复制</button></div>`).join(''));
            TB.$$('[data-b]').forEach(x => x.addEventListener('click', () => TB.copy(x.dataset.b)));
            const c = TB.clamp(Math.floor(TB.num('bcustom', 7)), 2, 36);
            TB.html('bcres', `${TB.esc(TB.val('bv'))} (${base} 进制) = <b>${v.toString(c).toUpperCase()}</b> (${c} 进制)`);
        } catch (e) { TB.html('berr', '输入有误：' + TB.esc(e.message)); TB.html('bout', ''); TB.html('bcres', '--'); }
    }
    ['bv', 'bfrom', 'bcustom'].forEach(id => document.getElementById(id).addEventListener('input', calc));
    calc();
})();
