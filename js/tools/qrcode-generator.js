(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-qrcode"></i> 二维码内容</div>
            <textarea class="ta" id="qtext" placeholder="输入文本、网址、名片信息等，例如 https://example.com">https://example.com</textarea>
            <div class="inline-form" style="margin-top:14px">
                <div class="form-row"><label>容错等级</label>
                    <select class="sel" id="qlevel"><option value="L">L · 低 (7%)</option><option value="M" selected>M · 中 (15%)</option><option value="Q">Q · 较高 (25%)</option><option value="H">H · 高 (30%)</option></select></div>
                <div class="form-row"><label>格子大小 (px)</label><input class="inp" id="qsize" type="number" min="2" max="20" value="6"></div>
            </div>
            <div class="btn-row"><button class="btn primary" id="qgen"><i class="fa-solid fa-wand-magic-sparkles"></i> 生成二维码</button>
                <button class="btn" id="qcopy"><i class="fa-solid fa-copy"></i> 复制内容</button>
                <button class="btn" id="qdown"><i class="fa-solid fa-download"></i> 下载 SVG</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-image"></i> 二维码预览</div>
            <div class="canvas-wrap" id="qout" style="display:flex;align-items:center;justify-content:center;min-height:220px"><span style="color:var(--text-tertiary)">点击「生成二维码」</span></div>
            <div class="panel-hint">纯本地生成，内容不会上传；支持中文（UTF-8）。可用手机相机或微信扫一扫识别。</div>
        </div>`);
    let svg = '';
    function gen() {
        const text = TB.val('qtext').trim();
        if (!text) { TB.toast('请先输入内容'); return; }
        try {
            const qr = qrcode(0, TB.val('qlevel'));
            qr.addData(text); qr.make();
            svg = qr.createSvgTag(TB.clamp(TB.num('qsize', 6), 2, 20), 2);
            TB.html('qout', svg);
            const s = document.querySelector('#qout svg');
            if (s) { s.style.width = 'min(320px, 80%)'; s.style.height = 'auto'; s.style.background = '#fff'; }
        } catch (e) { TB.html('qout', '<span class="err">内容过长，请缩短后重试</span>'); }
    }
    document.getElementById('qgen').addEventListener('click', gen);
    document.getElementById('qcopy').addEventListener('click', () => TB.copy(TB.val('qtext')));
    document.getElementById('qdown').addEventListener('click', () => {
        if (!svg) { TB.toast('请先生成二维码'); return; }
        TB.download(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'qrcode.svg');
    });
    TB.on('#qtext', 'keydown', e => { if (e.ctrlKey && e.key === 'Enter') gen(); });
    gen();
})();
