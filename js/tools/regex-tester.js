(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-asterisk"></i> 正则表达式</div>
            <div class="inline-form">
                <div class="form-row" style="flex:3"><label>表达式（不含 / /）</label><input class="inp code" id="rpat" value="(\\d{4})-(\\d{2})-(\\d{2})"></div>
            </div>
            <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:var(--text-secondary);margin-top:12px" id="rflags">
                <label><input type="checkbox" value="g" checked> g 全局</label>
                <label><input type="checkbox" value="i"> i 忽略大小写</label>
                <label><input type="checkbox" value="m"> m 多行</label>
                <label><input type="checkbox" value="s"> s 点匹配换行</label>
                <label><input type="checkbox" value="u"> u Unicode</label>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-file-lines"></i> 测试文本</div>
            <textarea class="ta code" id="rtext" style="min-height:150px">订单日期 2025-01-08，交付日期 2025-03-21。
联系电话：13800138000，邮箱 test@example.com。</textarea>
            <div class="inline-form" style="margin-top:12px">
                <div class="form-row"><label>替换为（支持 $1 分组）</label><input class="inp code" id="rrep" value="$2/$3/$1"></div>
            </div>
            <div class="result-box" id="rreplaced" style="margin-top:12px"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list-check"></i> 匹配结果 <span id="rstat" style="font-weight:400;font-size:12px;color:var(--text-tertiary)"></span></div>
            <div id="rmatches" class="scroll-y" style="max-height:300px"></div>
            <div class="result-box" id="rhl" style="margin-top:12px"></div>
        </div>`);
    function run() {
        const pat = TB.val('rpat');
        const flags = TB.$$('#rflags input:checked').map(x => x.value).join('') || 'g';
        const text = TB.val('rtext');
        const out = document.getElementById('rmatches'), hl = document.getElementById('rhl');
        try {
            const re = new RegExp(pat, flags.includes('g') ? flags : flags + 'g');
            const ms = Array.from(text.matchAll(re)).slice(0, 200);
            TB.html('rstat', `共 ${ms.length} 处匹配`);
            TB.html('rmatches', ms.length ? ms.map((m, i) =>
                `<div class="list-item"><span class="tag">#${i + 1}</span><code class="grow">${TB.esc(m[0]) || '(空匹配)'}</code><span style="color:var(--text-tertiary);font-size:12px">index ${m.index}</span></div>` +
                (m.length > 1 ? `<div class="panel-hint" style="padding:0 12px 6px">分组：${m.slice(1).map((g, j) => `$${j + 1}=<code>${TB.esc(g === undefined ? 'undefined' : g)}</code>`).join(' · ')}</div>` : '')
            ).join('') : '<div class="panel-hint" style="padding:12px">没有匹配项</div>');
            try { TB.html('rreplaced', TB.esc(text.replace(re, TB.val('rrep')))); }
            catch (e) { TB.html('rreplaced', '<span class="err">替换表达式有误</span>'); }
            // 高亮：按索引切段，避免二次正则
            let last = 0, h = '';
            ms.forEach(m => {
                h += TB.esc(text.slice(last, m.index)) + `<mark style="background:var(--accent-bg);color:var(--accent);border-radius:2px">${TB.esc(m[0])}</mark>`;
                last = m.index + m[0].length;
            });
            TB.html('rhl', (h + TB.esc(text.slice(last))).replace(/\n/g, '<br>'));
        } catch (e) {
            out.innerHTML = '<div class="panel-hint" style="padding:12px;color:#d64545">表达式错误：' + TB.esc(e.message) + '</div>';
            TB.html('rstat', ''); TB.html('rhl', ''); TB.html('rreplaced', '');
        }
    }
    ['rpat', 'rtext', 'rrep'].forEach(id => document.getElementById(id).addEventListener('input', run));
    document.getElementById('rflags').addEventListener('change', run);
    run();
})();
