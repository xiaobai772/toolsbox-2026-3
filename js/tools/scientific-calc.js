/* ========== 科学计算器：网格键盘 / 删除键 / 清除键 / 函数面板 ========== */
(function () {
    const $ = id => document.getElementById(id);
    TB.mount(`
        <div class="calc-shell">
            <div class="calc-screen">
                <div class="calc-screen-top">
                    <span class="lbl">表达式</span><span class="sp"></span>
                    <button class="calc-mini" id="c_ac2" title="全部清除 (Esc)"><i class="fa-solid fa-eraser"></i> 清除</button>
                    <button class="calc-mini" id="c_bk2" title="退格删除 (Backspace)"><i class="fa-solid fa-delete-left"></i> 删除</button>
                </div>
                <input class="inp code" id="cexpr" value="sqrt(2) * 10 + sin(π / 2)" placeholder="输入表达式，如 (1+2)*3、sin(π/2)、2^10">
                <div class="calc-result-line"><span class="eq">=</span><span id="cres">--</span></div>
                <div class="err" id="cerr"></div>
            </div>

            <div class="panel" style="padding:14px">
                <div class="calc-pad" id="ckeys"></div>
            </div>

            <div class="panel" style="margin-top:14px">
                <div class="calc-fn-head">
                    <h3><i class="fa-solid fa-flask" style="color:var(--accent)"></i> 科学函数</h3>
                    <span class="sp"></span>
                    <div class="calc-angle"><div class="seg" id="cangle"><button data-deg="0" class="active">弧度 RAD</button><button data-deg="1">角度 DEG</button></div></div>
                </div>
                <div class="calc-fn-grid" id="c_funcs"></div>
                <div class="panel-hint" style="margin-top:10px">点击函数会插入到光标处并自动补右括号。角度模式下 sin/cos/tan 按「度」计算，反三角函数返回「度」。</div>
            </div>

            <div class="panel" style="margin-top:14px">
                <div class="panel-title"><i class="fa-solid fa-clock-rotate-left"></i> 计算记录
                    <button class="btn sm" id="c_copy" style="margin-left:auto"><i class="fa-regular fa-copy"></i> 复制结果</button>
                    <button class="btn sm" id="c_chist"><i class="fa-solid fa-trash"></i> 清空</button></div>
                <div id="chist"></div>
                <div class="panel-hint">支持 + − × ÷ % ^ 括号、π、e、三角函数、sqrt/abs/ln/log10/log2/exp/floor/ceil/round 等。<br>
                    键盘：数字与运算符直接输入 · Enter 计算 · Backspace 删除 · Esc / Delete 清除 · 按钮可点。</div>
            </div>
        </div>`);

    /* 5 列主键盘：显眼的清除 / 删除 / 等号 */
    const PAD = [
        ['AC', 'AC', 'k-act', '清除全部'], ['CE', 'CE', 'k-act', '清除当前项'], ['⌫', '⌫', 'k-act', '删除一个字符'], ['(', '(', 'k-fn', '左括号'], [')', ')', 'k-fn', '右括号'],
        ['7','7','',''], ['8','8','',''], ['9','9','',''], ['÷','/','k-op','除'], ['^','^','k-op','幂'],
        ['4','4','',''], ['5','5','',''], ['6','6','',''], ['×','*','k-op','乘'], ['%','%','k-op','取余'],
        ['1','1','',''], ['2','2','',''], ['3','3','',''], ['−','-','k-op','减'], ['π','π','k-fn','圆周率'],
        ['0','0','',''], ['.','.','',''], ['00','00','',''], ['+','+','k-op','加'], ['e','e','k-fn','自然常数']
    ];
    TB.html('ckeys', PAD.map(([label, val, cls, tip]) =>
        `<button class="calc-key ${cls}" data-k="${TB.esc(val)}" title="${TB.esc(tip || label)}">${TB.esc(label)}</button>`).join('') +
        `<button class="calc-key k-eq" id="ceq"><i class="fa-solid fa-equals"></i> &nbsp;= 计算</button>`);

    const FUNCS = ['sin(', 'cos(', 'tan(', 'asin(', 'acos(', 'atan(', 'sqrt(', 'abs(', 'ln(', 'log10(', 'log2(', 'exp(', 'floor(', 'ceil(', 'round('];
    TB.html('c_funcs', FUNCS.map(f => `<button class="calc-key k-fn" data-k="${f}" title="插入 ${f.slice(0,-1)}">${f.slice(0,-1)}</button>`).join(''));

    let hist = TB.load('toolbox-calc-hist', []);
    let deg = !!TB.load('toolbox-calc-deg', false);
    TB.$$('#cangle button').forEach(b => b.classList.toggle('active', (b.dataset.deg === '1') === deg));

    /* ---------- 计算 ---------- */
    function calc(save) {
        const s = TB.val('cexpr');
        TB.html('cerr', '');
        try {
            const u = deg ? Math.PI / 180 : 1;
            const trig = {
                sin:x => Math.sin(x * u), cos:x => Math.cos(x * u), tan:x => Math.tan(x * u),
                asin:x => Math.asin(x) / u, acos:x => Math.acos(x) / u, atan:x => Math.atan(x) / u
            };
            let e = s.replace(/π/g, 'Math.PI').replace(/\be\b/g, 'Math.E').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\^/g, '**')
                     .replace(/\b(sqrt|abs|log10|log2|ln|exp|floor|ceil|round)\(/g, (m, f) => 'Math.' + (f === 'ln' ? 'log' : f) + '(');
            const names = Object.keys(trig);
            const leftover = e.replace(/Math\.(sqrt|abs|log10|log2|log|exp|floor|ceil|round|PI|E)/g, '')
                              .replace(new RegExp('\\b(' + names.join('|') + ')\\(', 'g'), '')
                              .replace(/[0-9+\-*/%().,\s]/g, '');
            if (leftover) throw new Error('表达式含非法内容：' + leftover);
            if (!e.trim()) throw new Error('请输入表达式');
            const r = Function(...names, '"use strict"; return (' + e + ')')(...Object.values(trig));
            if (typeof r !== 'number' || !isFinite(r)) throw new Error('结果不是有效数字');
            const out = Number(r.toPrecision(12)).toString();
            TB.html('cres', out);
            if (save) { hist.unshift(s + ' = ' + out); hist = hist.slice(0, 10); TB.save('toolbox-calc-hist', hist); drawHist(); }
        } catch (err) { TB.html('cerr', '计算错误：' + TB.esc(err.message)); TB.html('cres', '--'); }
    }

    /* ---------- 编辑操作 ---------- */
    function insert(k) {
        const inp = $('cexpr'), s = inp.value;
        const a = inp.selectionStart == null ? s.length : inp.selectionStart;
        const b = inp.selectionEnd == null ? a : inp.selectionEnd;
        let add = k, cur;
        if (k.endsWith('(') && k.length > 1) { add = k + ')'; cur = a + k.length; }
        else cur = a + add.length;
        inp.value = s.slice(0, a) + add + s.slice(b);
        inp.focus(); inp.setSelectionRange(cur, cur);
        calc(false);
    }
    function backspace() {
        const inp = $('cexpr'), s = inp.value;
        let a = inp.selectionStart == null ? s.length : inp.selectionStart;
        let b = inp.selectionEnd == null ? a : inp.selectionEnd;
        if (a !== b) inp.value = s.slice(0, a) + s.slice(b);
        else if (a > 0) inp.value = s.slice(0, a - 1) + s.slice(a), a--;
        inp.focus(); inp.setSelectionRange(a, a);
        calc(false);
    }
    function clearEntry() {
        const inp = $('cexpr');
        let s = inp.value;
        const m = s.match(/[0-9.]+$/);
        if (m) s = s.slice(0, -m[0].length);
        else if (s.endsWith(')')) {                       // 删掉整段函数 xxx(...)
            const open = s.lastIndexOf('('), p = open > 0 ? open - 1 : open;
            let st = p; while (st > 0 && /[a-zA-Z0-9]/.test(s[st - 1])) st--;
            s = s.slice(0, Math.max(0, st));
        } else s = s.slice(0, -1);
        inp.value = s;
        inp.focus(); inp.setSelectionRange(s.length, s.length);
        calc(false);
    }
    function clearAll() {
        $('cexpr').value = ''; TB.html('cres', '--'); TB.html('cerr', '');
        $('cexpr').focus();
    }
    function handleKey(k) {
        if (k === 'AC') clearAll();
        else if (k === 'CE') clearEntry();
        else if (k === '⌫') backspace();
        else insert(k);
    }

    /* ---------- 事件 ---------- */
    $('ckeys').addEventListener('click', e => {
        const b = e.target.closest('[data-k]');
        if (b) handleKey(b.dataset.k);
        else if (e.target.closest('#ceq')) calc(true);
    });
    $('c_funcs').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) insert(b.dataset.k); });
    $('c_ac2').addEventListener('click', clearAll);
    $('c_bk2').addEventListener('click', backspace);
    $('cexpr').addEventListener('input', () => calc(false));
    $('cangle').addEventListener('click', e => {
        const b = e.target.closest('[data-deg]'); if (!b) return;
        deg = b.dataset.deg === '1'; TB.save('toolbox-calc-deg', deg);
        TB.$$('#cangle button').forEach(x => x.classList.toggle('active', x === b));
        calc(false); TB.toast(deg ? '已切换为角度制 DEG' : '已切换为弧度制 RAD');
    });
    $('c_copy').addEventListener('click', () => {
        const v = $('cres').textContent;
        if (v === '--') { TB.toast('还没有计算结果'); return; }
        TB.copy(v);
    });
    $('c_chist').addEventListener('click', () => { hist = []; TB.save('toolbox-calc-hist', hist); drawHist(); TB.toast('记录已清空'); });

    /* 全局键盘：焦点不在输入框时也能按键 */
    document.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); calc(true); return; }
        if (e.key === 'Escape' || e.key === 'Delete') { e.preventDefault(); clearAll(); return; }
        if (e.key === 'Backspace' && document.activeElement !== $('cexpr')) { e.preventDefault(); backspace(); return; }
        if (document.activeElement === $('cexpr')) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (/^[0-9+\-*/().%^]$/.test(e.key)) { e.preventDefault(); insert(e.key); }
    });

    function drawHist() {
        TB.html('chist', hist.length ? hist.map(h => {
            const i = h.lastIndexOf(' = ');
            return `<div class="calc-hist-item"><code>${TB.esc(h.slice(0, i))} <b>= ${TB.esc(h.slice(i + 3))}</b></code>` +
                   `<button class="btn sm" data-use="${TB.esc(h.slice(0, i))}">复用</button></div>`;
        }).join('') : '<div class="panel-hint">暂无记录</div>');
        TB.$$('[data-use]').forEach(b => b.addEventListener('click', () => { TB.setVal('cexpr', b.dataset.use); calc(false); $('cexpr').focus(); }));
    }
    drawHist(); calc(false);
})();
