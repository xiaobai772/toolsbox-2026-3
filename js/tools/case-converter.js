(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-text-height"></i> 输入文本</div>
            <textarea class="ta" id="cin" style="min-height:160px" placeholder="输入要转换的文本...">hello world, 工具盒子 ABC１２３</textarea>
            <div class="btn-row" id="cbtns">
                <button class="btn sm" data-op="upper">全部大写</button>
                <button class="btn sm" data-op="lower">全部小写</button>
                <button class="btn sm" data-op="title">单词首字母大写</button>
                <button class="btn sm" data-op="sentence">句首字母大写</button>
                <button class="btn sm" data-op="toHalf">全角 → 半角</button>
                <button class="btn sm" data-op="toFull">半角 → 全角</button>
                <button class="btn sm" data-op="camel">转小驼峰</button>
                <button class="btn sm" data-op="snake">转下划线</button>
                <button class="btn sm" data-op="reverse">反转字符</button>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-clipboard"></i> 转换结果</div>
            <textarea class="ta" id="cout" style="min-height:160px" placeholder="点击上方按钮生成结果"></textarea>
            <div class="btn-row"><button class="btn" data-copy-target="cout"><i class="fa-solid fa-copy"></i> 复制结果</button>
                <button class="btn" id="cback"><i class="fa-solid fa-arrow-down"></i> 结果回填输入</button>
                <button class="btn" id="cclear"><i class="fa-solid fa-eraser"></i> 清空</button></div>
        </div>`);
    const toHalf = s => s.replace(/[\uff01-\uff5e]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\u3000/g, ' ');
    const toFull = s => s.replace(/[!-~]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xfee0)).replace(/ /g, '\u3000');
    function apply(op) {
        let s = TB.val('cin'), r = s;
        switch (op) {
            case 'upper': r = s.toUpperCase(); break;
            case 'lower': r = s.toLowerCase(); break;
            case 'title': r = s.replace(/\b[a-z]/g, c => c.toUpperCase()); break;
            case 'sentence': r = s.toLowerCase().replace(/(^|[.!?。！？]\s*)([a-z\u4e00-\u9fff])/g, (m, a, b) => a + b.toUpperCase()); break;
            case 'toHalf': r = toHalf(s); break;
            case 'toFull': r = toFull(s); break;
            case 'camel': r = s.toLowerCase().replace(/[^a-zA-Z0-9\u4e00-\u9fff]+([a-zA-Z0-9])/g, (m, c) => c.toUpperCase()).replace(/^[A-Z]/, c => c.toLowerCase()); break;
            case 'snake': r = s.trim().replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[\s\-]+/g, '_').toLowerCase(); break;
            case 'reverse': r = Array.from(s).reverse().join(''); break;
        }
        TB.setVal('cout', r);
    }
    document.getElementById('cbtns').addEventListener('click', e => {
        const b = e.target.closest('[data-op]'); if (b) apply(b.dataset.op);
    });
    document.getElementById('cback').addEventListener('click', () => TB.setVal('cin', TB.val('cout')));
    document.getElementById('cclear').addEventListener('click', () => { TB.setVal('cin', ''); TB.setVal('cout', ''); });
    TB.bindCopyButtons();
    apply('upper');
})();
