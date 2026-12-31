(function () {
    TB.mount(`
        <div class="panel">
            <div class="drop-zone" id="wzone"><i class="fa-solid fa-cloud-arrow-up"></i>点击选择图片，或把图片拖到这里</div>
            <input type="file" id="wfile" accept="image/*" style="display:none">
            <div class="inline-form" style="margin-top:14px">
                <div class="form-row"><label>水印文字</label><input class="inp" id="wtext" value="© 工具盒子"></div>
                <div class="form-row"><label>字号 (px)</label><input class="inp" id="wsize" type="number" min="8" max="200" value="32"></div>
                <div class="form-row"><label>颜色</label><input class="inp" id="wcolor" type="color" value="#ffffff" style="height:42px;padding:4px"></div>
                <div class="form-row"><label>不透明度：<b id="wav">60</b>%</label><input type="range" id="wa" min="5" max="100" value="60" style="width:100%;accent-color:var(--accent);margin-top:12px"></div>
            </div>
            <div class="form-row" style="margin-top:12px"><label>位置</label><div class="seg" id="wpos">
                <button data-p="tl">左上</button><button data-p="tc">上中</button><button data-p="tr">右上</button>
                <button data-p="ml">左中</button><button data-p="mc" class="active">居中</button><button data-p="mr">右中</button>
                <button data-p="bl">左下</button><button data-p="bc">下中</button><button data-p="br" class="">右下</button>
            </div></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-stamp"></i> 水印预览</div>
            <div class="canvas-wrap" id="wpreview"><span style="color:var(--text-tertiary)">尚未选择图片</span></div>
            <div class="btn-row"><button class="btn primary" id="wdown"><i class="fa-solid fa-download"></i> 下载加水印图片</button></div>
        </div>`);
    let img = null, canvas = null, name = 'image', pos = 'mc';
    function loadFile(f) {
        if (!f || !f.type.startsWith('image/')) { TB.toast('请选择图片文件'); return; }
        name = f.name.replace(/\.[^.]+$/, '') || 'image';
        const im = new Image(), u = URL.createObjectURL(f);
        im.onload = () => { img = im; URL.revokeObjectURL(u); draw(); }; im.src = u;
    }
    function draw() {
        if (!img) return;
        canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height;
        const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0);
        const size = TB.clamp(TB.num('wsize', 32), 8, 200);
        ctx.font = `600 ${size}px "Noto Sans SC", sans-serif`;
        ctx.fillStyle = TB.val('wcolor'); ctx.globalAlpha = TB.num('wa', 60) / 100;
        ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 4;
        const m = size, tw = ctx.measureText(TB.val('wtext')).width;
        const row = pos[0], col = pos[1];
        const y = row === 't' ? m : row === 'm' ? canvas.height / 2 : canvas.height - m;
        ctx.textAlign = col === 'l' ? 'left' : col === 'c' ? 'center' : 'right';
        const x = col === 'l' ? m : col === 'c' ? canvas.width / 2 : canvas.width - m;
        ctx.fillText(TB.val('wtext'), x, y);
        TB.html('wpreview', `<canvas id="wcanvas" style="max-height:420px"></canvas>`);
        const out = document.getElementById('wcanvas'); out.width = canvas.width; out.height = canvas.height;
        out.getContext('2d').drawImage(canvas, 0, 0);
    }
    const zone = document.getElementById('wzone'), fi = document.getElementById('wfile');
    zone.addEventListener('click', () => fi.click());
    fi.addEventListener('change', e => loadFile(e.target.files[0]));
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag'); loadFile(e.dataTransfer.files[0]); });
    ['wtext', 'wsize', 'wcolor', 'wa'].forEach(id => document.getElementById(id).addEventListener('input', () => { TB.text('wav', TB.val('wa')); draw(); }));
    document.getElementById('wpos').addEventListener('click', e => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        pos = b.dataset.p; TB.$$('#wpos button').forEach(x => x.classList.toggle('active', x === b)); draw();
    });
    document.getElementById('wdown').addEventListener('click', () => canvas ? TB.canvasDownload(canvas, name + '-watermark.png') : TB.toast('请先选择图片'));
})();
