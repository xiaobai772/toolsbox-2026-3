(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-brackets-curly"></i> JSON 输入</div>
            <textarea class="ta code" id="jin" style="min-height:240px" spellcheck="false">{"name":"工具盒子","version":1,"tools":["二维码","JSON 格式化","BMI 计算器"],"free":true,"stats":{"count":50,"categories":7}}</textarea>
            <div class="inline-form" style="margin-top:12px">
                <div class="form-row"><label>缩进</label><select class="sel" id="jindent"><option value="2">2 空格</option><option value="4">4 空格</option><option value="tab">Tab</option></select></div>
            </div>
            <div class="btn-row">
                <button class="btn primary" id="jfmt"><i class="fa-solid fa-indent"></i> 格式化</button>
                <button class="btn" id="jmin"><i class="fa-solid fa-compress"></i> 压缩</button>
                <button class="btn" id="jcheck"><i class="fa-solid fa-circle-check"></i> 校验</button>
                <button class="btn" id="jsort"><i class="fa-solid fa-arrow-down-a-z"></i> 键排序</button>
                <button class="btn" id="jesc"><i class="fa-solid fa-quote-left"></i> 转义</button>
                <button class="btn" id="jclear"><i class="fa-solid fa-eraser"></i> 清空</button>
            </div>
            <div id="jmsg" style="margin-top:10px"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-clipboard"></i> 处理结果</div>
            <textarea class="ta code" id="jout" style="min-height:200px" spellcheck="false"></textarea>
            <div class="btn-row"><button class="btn" data-copy-target="jout"><i class="fa-solid fa-copy"></i> 复制结果</button>
                <button class="btn" id="jdown"><i class="fa-solid fa-download"></i> 下载 .json</button>
                <button class="btn" id="jback"><i class="fa-solid fa-arrow-up"></i> 回填输入</button></div>
        </div>`);
    const msg = (t, ok) => TB.html('jmsg', `<div class="${ok ? 'ok' : 'err'}">${TB.esc(t)}</div>`);
    function indentArg() { const v = TB.val('jindent'); return v === 'tab' ? '\t' : parseInt(v); }
    function parse() { return JSON.parse(TB.val('jin')); }
    function output(fn) {
        try { const obj = parse(); TB.setVal('jout', fn(obj)); msg('JSON 合法 ✓', true); }
        catch (e) { msg('JSON 解析失败：' + e.message, false); }
    }
    function sortKeys(o) {
        if (Array.isArray(o)) return o.map(sortKeys);
        if (o && typeof o === 'object') return Object.fromEntries(Object.keys(o).sort().map(k => [k, sortKeys(o[k])]));
        return o;
    }
    document.getElementById('jfmt').addEventListener('click', () => output(o => JSON.stringify(o, null, indentArg())));
    document.getElementById('jmin').addEventListener('click', () => output(o => JSON.stringify(o)));
    document.getElementById('jsort').addEventListener('click', () => output(o => JSON.stringify(sortKeys(o), null, indentArg())));
    document.getElementById('jcheck').addEventListener('click', () => { try { parse(); msg('JSON 合法 ✓', true); } catch (e) { msg('JSON 解析失败：' + e.message, false); } });
    document.getElementById('jesc').addEventListener('click', () => TB.setVal('jout', JSON.stringify(TB.val('jin')).slice(1, -1)));
    document.getElementById('jclear').addEventListener('click', () => { TB.setVal('jin', ''); TB.setVal('jout', ''); TB.html('jmsg', ''); });
    document.getElementById('jback').addEventListener('click', () => TB.setVal('jin', TB.val('jout')));
    document.getElementById('jdown').addEventListener('click', () => {
        if (!TB.val('jout')) { TB.toast('请先处理 JSON'); return; }
        TB.download(new Blob([TB.val('jout')], { type: 'application/json;charset=utf-8' }), 'data.json');
    });
    TB.bindCopyButtons();
    output(o => JSON.stringify(o, null, indentArg()));
})();
