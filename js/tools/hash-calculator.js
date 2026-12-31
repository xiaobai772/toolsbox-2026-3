(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-hashtag"></i> 待计算内容</div>
            <textarea class="ta" id="htext" style="min-height:130px">工具盒子 Toolbox</textarea>
            <div class="btn-row"><button class="btn" id="hfile"><i class="fa-solid fa-file-arrow-up"></i> 计算文件哈希</button>
                <input type="file" id="hfileInput" style="display:none"></div>
            <div class="panel-hint" id="hfileinfo"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-shield-halved"></i> 摘要结果（点击复制）</div>
            <div id="hout"></div>
        </div>`);
    async function digest(algo, buf) {
        const d = await crypto.subtle.digest(algo, buf);
        return Array.from(new Uint8Array(d), x => x.toString(16).padStart(2, '0')).join('');
    }
    async function calc(buf, label) {
        const enc = new TextEncoder();
        const src = buf || enc.encode(TB.val('htext'));
        const results = [];
        if (buf && typeof SparkMD5 !== 'undefined') results.push(['MD5', SparkMD5.ArrayBuffer.hash(buf)]);
        else if (typeof md5 === 'function') results.push(['MD5', md5(String(TB.val('htext')))]);
        for (const a of ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512']) {
            try { results.push([a.replace('-', ''), await digest(a, src)]); }
            catch (e) { results.push([a.replace('-', ''), '当前环境不支持 Web Crypto']); }
        }
        TB.html('hout', results.map(([k, v]) =>
            `<div class="list-item" style="align-items:flex-start"><span class="tag">${k}</span><code class="grow" style="word-break:break-all;font-size:12px">${TB.esc(v)}</code><button class="btn sm" data-h="${TB.esc(v)}">复制</button></div>`).join(''));
        TB.$$('[data-h]').forEach(b => b.addEventListener('click', () => TB.copy(b.dataset.h)));
        if (label) TB.html('hfileinfo', '当前计算文件：' + TB.esc(label));
    }
    document.getElementById('htext').addEventListener('input', () => { TB.html('hfileinfo', ''); calc(); });
    document.getElementById('hfile').addEventListener('click', () => document.getElementById('hfileInput').click());
    document.getElementById('hfileInput').addEventListener('change', async e => {
        const f = e.target.files[0]; if (!f) return;
        if (f.size > 20 * 1024 * 1024) { TB.toast('文件过大，请选择 20MB 以内的文件'); return; }
        calc(await f.arrayBuffer(), f.name);
    });
    calc();
})();
