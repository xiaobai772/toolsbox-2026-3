(function () {
    TB.mount(`
        <div class="panel">
            <div class="two-col">
                <div><div class="field-label">原文 A</div><textarea class="ta code" id="da" style="min-height:200px" placeholder="粘贴第一段文本">第一行文本
相同的第二行
将被删除的第三行</textarea></div>
                <div><div class="field-label">对比 B</div><textarea class="ta code" id="db" style="min-height:200px" placeholder="粘贴第二段文本">第一行文本
相同的第二行
新增的一行</textarea></div>
            </div>
            <div class="btn-row">
                <button class="btn primary" id="drun"><i class="fa-solid fa-code-compare"></i> 开始对比</button>
                <button class="btn" id="dswap"><i class="fa-solid fa-right-left"></i> 交换 A/B</button>
                <button class="btn" id="dclear"><i class="fa-solid fa-eraser"></i> 清空</button>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list-check"></i> 逐行差异 <span id="dstat" style="font-weight:400;color:var(--text-tertiary);font-size:12px"></span></div>
            <div class="scroll-y" id="dout" style="padding:8px 0;background:var(--surface)"><div class="panel-hint" style="padding:0 12px">点击「开始对比」查看差异</div></div>
            <div class="panel-hint">绿色为 B 中新增，红色为 A 中删除，灰色为相同行。</div>
        </div>`);
    function run() {
        const a = TB.val('da'), b = TB.val('db');
        const d = TB.diffLines(a, b);
        const add = d.filter(x => x.type === 'add').length, del = d.filter(x => x.type === 'del').length;
        TB.html('dout', TB.diffHtml(a, b));
        TB.html('dstat', `新增 ${add} 行 · 删除 ${del} 行 · 相同 ${d.length - add - del} 行`);
    }
    document.getElementById('drun').addEventListener('click', run);
    document.getElementById('dswap').addEventListener('click', () => {
        const a = TB.val('da'); TB.setVal('da', TB.val('db')); TB.setVal('db', a); run();
    });
    document.getElementById('dclear').addEventListener('click', () => { TB.setVal('da', ''); TB.setVal('db', ''); run(); });
    run();
})();
