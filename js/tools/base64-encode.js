(function () {
    TB.mount(`
        <div class="panel">
            <div class="seg" id="bmode"><button class="active" data-m="enc">编码 → Base64</button><button data-m="dec">解码 → 原文</button></div>
            <div class="form-row" style="margin-top:16px"><label>输入</label><textarea class="ta code" id="bin" style="min-height:150px" placeholder="输入文本...">工具盒子 · Hello 工具箱</textarea></div>
            <div class="btn-row"><button class="btn" id="bswap"><i class="fa-solid fa-right-left"></i> 用结果替换输入</button>
                <button class="btn" id="bfile"><i class="fa-solid fa-file-arrow-up"></i> 文件转 Base64</button>
                <input type="file" id="bfileInput" style="display:none"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-file-code"></i> 输出</div>
            <textarea class="ta code" id="bout" style="min-height:150px" readonly></textarea>
            <div class="btn-row"><button class="btn" data-copy-target="bout"><i class="fa-solid fa-copy"></i> 复制结果</button></div>
            <div class="panel-hint">支持中文 UTF-8；文件转码会把整个文件读成 Base64 字符串（大文件可能较慢）。</div>
        </div>`);
    let mode = 'enc';
    const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
    const dec = s => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0))); } catch (e) { return '解码失败：不是合法的 Base64 字符串'; } };
    function run() { TB.setVal('bout', mode === 'enc' ? enc(TB.val('bin')) : dec(TB.val('bin'))); }
    document.getElementById('bmode').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        mode = b.dataset.m; TB.$$('#bmode button').forEach(x => x.classList.toggle('active', x === b));
        TB.setVal('bin', TB.val('bout')); run();
    });
    document.getElementById('bin').addEventListener('input', run);
    document.getElementById('bswap').addEventListener('click', () => { TB.setVal('bin', TB.val('bout')); run(); });
    document.getElementById('bfile').addEventListener('click', () => document.getElementById('bfileInput').click());
    document.getElementById('bfileInput').addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => { TB.setVal('bin', String(r.result).split(',')[1] || ''); mode = 'dec'; TB.$$('#bmode button').forEach(x => x.classList.toggle('active', x.dataset.m === 'dec')); run(); TB.toast('已读取文件：' + f.name); };
        r.readAsDataURL(f);
    });
    TB.bindCopyButtons();
    run();
})();
