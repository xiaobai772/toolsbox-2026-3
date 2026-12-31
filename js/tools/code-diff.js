(function () {
    TB.mount(`
        <div class="panel">
            <div class="two-col">
                <div><div class="field-label">代码 A（旧）</div><textarea class="ta code" id="da" style="min-height:220px" spellcheck="false">function hello(name) {
  console.log('Hello ' + name);
  return true;
}</textarea></div>
                <div><div class="field-label">代码 B（新）</div><textarea class="ta code" id="db" style="min-height:220px" spellcheck="false">function hello(name) {
  console.log('Hi ' + name);
  return false;
}</textarea></div>
            </div>
            <div style="margin-top:12px;font-size:13px;color:var(--text-secondary)"><label><input type="checkbox" id="dws"> 忽略行首行尾空白</label></div>
            <div class="btn-row">
                <button class="btn primary" id="drun"><i class="fa-solid fa-code-compare"></i> 对比代码</button>
                <button class="btn" id="dswap"><i class="fa-solid fa-right-left"></i> 交换</button>
                <button class="btn" id="dclear"><i class="fa-solid fa-eraser"></i> 清空</button>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list-check"></i> 差异结果 <span id="dstat" style="font-weight:400;font-size:12px;color:var(--text-tertiary)"></span></div>
            <div class="scroll-y" id="dout" style="padding:8px 0;background:var(--surface)"></div>
            <div class="panel-hint">按行对比（LCS 算法）；绿色为新增，红色为删除。适合快速查看代码改动。</div>
        </div>`);
    function run() {
        let a = TB.val('da'), b = TB.val('db');
        if (document.getElementById('dws').checked) {
            a = a.split('\n').map(s => s.trim()).join('\n'); b = b.split('\n').map(s => s.trim()).join('\n');
        }
        const d = TB.diffLines(a, b), add = d.filter(x => x.type === 'add').length, del = d.filter(x => x.type === 'del').length;
        let la = 0, lb = 0;
        TB.html('dout', d.map(l => {
            let na, nb;
            if (l.type === 'same') { la++; lb++; na = la; nb = lb; }
            else if (l.type === 'del') { la++; na = la; nb = ''; }
            else { lb++; na = ''; nb = lb; }
            return `<div class="diff-line diff-${l.type}"><span style="display:inline-block;width:64px;color:var(--text-tertiary)">${String(na).padStart(4)} ${String(nb).padStart(4)}</span>${l.type === 'add' ? '+ ' : l.type === 'del' ? '- ' : '  '}${TB.esc(l.text) || '&nbsp;'}</div>`;
        }).join(''));
        TB.html('dstat', `+${add} 行 / -${del} 行`);
    }
    document.getElementById('drun').addEventListener('click', run);
    document.getElementById('dws').addEventListener('change', run);
    document.getElementById('dswap').addEventListener('click', () => { const a = TB.val('da'); TB.setVal('da', TB.val('db')); TB.setVal('db', a); run(); });
    document.getElementById('dclear').addEventListener('click', () => { TB.setVal('da', ''); TB.setVal('db', ''); run(); });
    run();
})();
