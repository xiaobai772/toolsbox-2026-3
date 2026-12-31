(function () {
    TB.mount(`
        <div class="panel">
            <div class="seg" id="umode">
                <button class="active" data-m="comp">encodeURIComponent</button>
                <button data-m="full">encodeURI（保留 /?=&amp;）</button>
                <button data-m="dec">解码 decodeURIComponent</button>
            </div>
            <div class="form-row" style="margin-top:16px"><label>输入</label><textarea class="ta code" id="uin" style="min-height:140px">https://example.com/search?q=工具盒子&from=首页</textarea></div>
            <div class="btn-row"><button class="btn" id="uswap"><i class="fa-solid fa-right-left"></i> 结果回填输入</button>
                <button class="btn" id="uclear"><i class="fa-solid fa-eraser"></i> 清空</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-link"></i> 输出（实时）</div>
            <textarea class="ta code" id="uout" style="min-height:140px" readonly></textarea>
            <div class="btn-row"><button class="btn" data-copy-target="uout"><i class="fa-solid fa-copy"></i> 复制结果</button></div>
            <div class="panel-hint">encodeURIComponent 适合编码参数值；encodeURI 适合编码完整网址。</div>
        </div>`);
    let mode = 'comp';
    function run() {
        const v = TB.val('uin');
        let r;
        try { r = mode === 'comp' ? encodeURIComponent(v) : mode === 'full' ? encodeURI(v) : decodeURIComponent(v); }
        catch (e) { r = '解码失败：' + e.message; }
        TB.setVal('uout', r);
    }
    document.getElementById('umode').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        mode = b.dataset.m; TB.$$('#umode button').forEach(x => x.classList.toggle('active', x === b)); run();
    });
    document.getElementById('uin').addEventListener('input', run);
    document.getElementById('uswap').addEventListener('click', () => { TB.setVal('uin', TB.val('uout')); run(); });
    document.getElementById('uclear').addEventListener('click', () => { TB.setVal('uin', ''); run(); });
    TB.bindCopyButtons();
    run();
})();
