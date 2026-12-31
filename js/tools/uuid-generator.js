(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-fingerprint"></i> 生成设置</div>
            <div class="inline-form">
                <div class="form-row"><label>生成数量</label><input class="inp" id="un" type="number" min="1" max="100" value="5"></div>
                <div class="form-row"><label>格式</label><select class="sel" id="ufmt">
                    <option value="v4">UUID v4（标准带连字符）</option>
                    <option value="hex">32 位无连字符</option>
                    <option value="upper">大写 UUID</option>
                    <option value="braced">带花括号 {…}</option>
                </select></div>
            </div>
            <div class="btn-row"><button class="btn primary" id="ugen"><i class="fa-solid fa-rotate"></i> 生成</button>
                <button class="btn" id="ucopy"><i class="fa-solid fa-copy"></i> 复制全部</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-list"></i> 生成结果（点击复制单条）</div>
            <div id="uout"></div>
            <div class="panel-hint">使用浏览器 crypto.randomUUID / 加密随机数生成，符合 RFC 4122 v4 规范。</div>
        </div>`);
    let list = [];
    function one() {
        let s;
        if (crypto.randomUUID) s = crypto.randomUUID();
        else { const b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
            const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
            s = [h.slice(0,8), h.slice(8,12), h.slice(12,16), h.slice(16,20), h.slice(20)].join('-'); }
        const f = TB.val('ufmt');
        return f === 'hex' ? s.replace(/-/g, '') : f === 'upper' ? s.toUpperCase() : f === 'braced' ? '{' + s + '}' : s;
    }
    function gen() {
        list = Array.from({ length: TB.clamp(Math.floor(TB.num('un', 5)), 1, 100) }, one);
        TB.html('uout', list.map((u, i) =>
            `<div class="list-item"><span class="tag">${i + 1}</span><code class="grow" style="word-break:break-all">${TB.esc(u)}</code><button class="btn sm" data-u="${u}">复制</button></div>`).join(''));
        TB.$$('[data-u]').forEach(b => b.addEventListener('click', () => TB.copy(b.dataset.u)));
    }
    document.getElementById('ugen').addEventListener('click', gen);
    document.getElementById('ucopy').addEventListener('click', () => list.length ? TB.copy(list.join('\n')) : TB.toast('请先生成'));
    gen();
})();
