(function () {
    TB.mount(`
        <div class="two-col">
            <div class="panel" style="margin:0"><div class="panel-title"><i class="fa-solid fa-pen-nib"></i> SVG 代码</div>
                <textarea class="ta code" id="svgin" style="min-height:340px">&lt;svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"&gt;
  &lt;rect x="10" y="10" width="180" height="180" rx="24" fill="#e07a5f"/&gt;
  &lt;circle cx="100" cy="90" r="42" fill="#fff" opacity="0.9"/&gt;
  &lt;text x="100" y="165" text-anchor="middle" fill="#fff" font-size="20" font-family="sans-serif"&gt;工具盒子&lt;/text&gt;
&lt;/svg&gt;</textarea>
                <div class="btn-row"><button class="btn" data-copy-target="svgin"><i class="fa-solid fa-copy"></i> 复制代码</button>
                    <button class="btn" id="svgdemo"><i class="fa-solid fa-lightbulb"></i> 换示例</button></div>
            </div>
            <div class="panel" style="margin:0"><div class="panel-title"><i class="fa-solid fa-eye"></i> 实时预览</div>
                <div class="canvas-wrap" id="svgout" style="min-height:340px;display:flex;align-items:center;justify-content:center"></div>
                <div class="btn-row"><button class="btn primary" id="svgdown"><i class="fa-solid fa-download"></i> 下载 .svg</button>
                    <button class="btn" id="svgpng"><i class="fa-solid fa-file-image"></i> 导出 PNG</button></div>
                <div class="err" id="svgerr"></div>
            </div>
        </div>`);
    const DEMOS = [
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e07a5f"/><stop offset="1" stop-color="#6c5ce7"/></linearGradient></defs><circle cx="100" cy="100" r="90" fill="url(#g)"/><path d="M60 100 L90 130 L145 70" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#f5f3ef"/><g fill="#81b29a"><circle cx="70" cy="70" r="30"/><rect x="105" y="40" width="60" height="60" rx="10"/></g><g fill="#e85d75"><polygon points="70,110 100,170 40,170"/><rect x="110" y="115" width="55" height="55" rx="28"/></g></svg>`
    ];
    let demoIdx = 0;
    function render() {
        const code = TB.val('svgin').trim();
        const doc = new DOMParser().parseFromString(code, 'image/svg+xml');
        if (doc.querySelector('parsererror') || !code.startsWith('<svg')) {
            TB.html('svgerr', 'SVG 语法有误，请检查标签是否闭合'); TB.html('svgout', ''); return;
        }
        TB.html('svgerr', '');
        TB.html('svgout', code);
        const el = document.querySelector('#svgout svg'); if (el) el.style.maxWidth = '100%';
    }
    document.getElementById('svgin').addEventListener('input', render);
    document.getElementById('svgdemo').addEventListener('click', () => { TB.setVal('svgin', DEMOS[demoIdx++ % DEMOS.length]); render(); });
    document.getElementById('svgdown').addEventListener('click', () => TB.download(new Blob([TB.val('svgin')], { type: 'image/svg+xml;charset=utf-8' }), 'drawing.svg'));
    document.getElementById('svgpng').addEventListener('click', () => {
        const code = TB.val('svgin').trim();
        if (!code.startsWith('<svg')) { TB.toast('SVG 代码有误'); return; }
        const im = new Image(), url = URL.createObjectURL(new Blob([code], { type: 'image/svg+xml;charset=utf-8' }));
        im.onload = () => {
            const c = document.createElement('canvas');
            c.width = im.width || 400; c.height = im.height || 400;
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            TB.canvasDownload(c, 'drawing.png'); URL.revokeObjectURL(url);
        };
        im.onerror = () => TB.toast('SVG 无法导出为 PNG');
        im.src = url;
    });
    TB.bindCopyButtons();
    render();
})();
