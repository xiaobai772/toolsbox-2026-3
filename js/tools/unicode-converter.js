(function () {
    TB.mount(`
        <div class="panel">
            <div class="seg" id="umode">
                <button class="active" data-m="toU">中文 → \\uXXXX</button>
                <button data-m="fromU">\\uXXXX → 中文</button>
                <button data-m="toEnt">中文 → HTML 实体</button>
                <button data-m="fromEnt">HTML 实体 → 中文</button>
            </div>
            <div class="form-row" style="margin-top:16px"><label>输入</label><textarea class="ta code" id="uin" style="min-height:140px">工具盒子 Tool Box 😀</textarea></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-language"></i> 转换结果</div>
            <textarea class="ta code" id="uout" style="min-height:140px" readonly></textarea>
            <div class="btn-row"><button class="btn" data-copy-target="uout"><i class="fa-solid fa-copy"></i> 复制结果</button>
                <button class="btn" id="uswap"><i class="fa-solid fa-right-left"></i> 回填输入并反向转换</button></div>
        </div>`);
    let mode = 'toU';
    const toU = s => Array.from(s).map(c => {
        const n = c.codePointAt(0);
        return n > 0xffff ? '\\u' + [0xd800 + ((n - 0x10000) >> 10), 0xdc00 + (n & 0x3ff)].map(x => x.toString(16).padStart(4, '0')).join('\\u')
                          : (n > 127 ? '\\u' + n.toString(16).padStart(4, '0') : c);
    }).join('');
    const fromU = s => s.replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/&#x([0-9a-fA-F]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)));
    const toEnt = s => Array.from(s).map(c => c.codePointAt(0) > 127 ? '&#x' + c.codePointAt(0).toString(16) + ';' : c).join('');
    function run() {
        const v = TB.val('uin');
        TB.setVal('uout', mode === 'toU' ? toU(v) : mode === 'fromU' ? fromU(v) : mode === 'toEnt' ? toEnt(v) : fromU(v));
    }
    document.getElementById('umode').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        mode = b.dataset.m; TB.$$('#umode button').forEach(x => x.classList.toggle('active', x === b)); run();
    });
    document.getElementById('uin').addEventListener('input', run);
    document.getElementById('uswap').addEventListener('click', () => {
        TB.setVal('uin', TB.val('uout'));
        const pairs = { toU: 'fromU', fromU: 'toU', toEnt: 'fromEnt', fromEnt: 'toEnt' };
        mode = pairs[mode];
        TB.$$('#umode button').forEach(x => x.classList.toggle('active', x.dataset.m === mode));
        run();
    });
    TB.bindCopyButtons();
    run();
})();
