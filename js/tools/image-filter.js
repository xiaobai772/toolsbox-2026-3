(function () {
    TB.mount(`
        <div class="panel">
            <div class="drop-zone" id="fzone"><i class="fa-solid fa-cloud-arrow-up"></i>点击选择图片，或把图片拖到这里</div>
            <input type="file" id="ffile" accept="image/*" style="display:none">
            <div class="form-row" style="margin-top:14px"><label>滤镜效果</label><select class="sel" id="ffilter">
                <option value="none">原图</option><option value="grayscale(1)">黑白灰度</option>
                <option value="sepia(0.8)">复古怀旧</option><option value="invert(1)">反色底片</option>
                <option value="brightness">亮度调节</option><option value="blur">模糊柔化</option>
                <option value="contrast">对比度</option><option value="saturate">饱和度</option>
                <option value="hue-rotate">色相旋转</option>
            </select></div>
            <div class="form-row"><label>强度：<b id="fvv">50</b>%</label><input type="range" id="fv" min="0" max="100" value="50" style="width:100%;accent-color:var(--accent)"></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-wand-magic-sparkles"></i> 效果预览</div>
            <div class="canvas-wrap" id="fpreview"><span style="color:var(--text-tertiary)">尚未选择图片</span></div>
            <div class="btn-row"><button class="btn primary" id="fdown"><i class="fa-solid fa-download"></i> 下载效果图</button></div>
        </div>`);
    let img = null, canvas = null, name = 'image';
    function loadFile(f) {
        if (!f || !f.type.startsWith('image/')) { TB.toast('请选择图片文件'); return; }
        name = f.name.replace(/\.[^.]+$/, '') || 'image';
        const im = new Image(), u = URL.createObjectURL(f);
        im.onload = () => { img = im; URL.revokeObjectURL(u); draw(); }; im.src = u;
    }
    function filterStr() {
        const sel = TB.val('ffilter'), v = TB.num('fv', 50) / 100;
        const map = { brightness: `brightness(${0.4 + v * 1.8})`, blur: `blur(${(v * 8).toFixed(1)}px)`,
            contrast: `contrast(${0.4 + v * 2})`, saturate: `saturate(${v * 3})`, 'hue-rotate': `hue-rotate(${Math.round(v * 360)}deg)` };
        return map[sel] || sel;
    }
    function draw() {
        if (!img) return;
        const max = 2000, s = Math.min(1, max / Math.max(img.width, img.height));
        canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * s); canvas.height = Math.round(img.height * s);
        const ctx = canvas.getContext('2d'); ctx.filter = filterStr();
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        TB.html('fpreview', `<canvas id="fcanvas" style="max-height:420px"></canvas>`);
        const out = document.getElementById('fcanvas'); out.width = canvas.width; out.height = canvas.height;
        out.getContext('2d').drawImage(canvas, 0, 0);
    }
    const zone = document.getElementById('fzone'), fi = document.getElementById('ffile');
    zone.addEventListener('click', () => fi.click());
    fi.addEventListener('change', e => loadFile(e.target.files[0]));
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag'); loadFile(e.dataTransfer.files[0]); });
    ['ffilter', 'fv'].forEach(id => document.getElementById(id).addEventListener('input', () => { TB.text('fvv', TB.val('fv')); draw(); }));
    document.getElementById('fdown').addEventListener('click', () => canvas ? TB.canvasDownload(canvas, name + '-filter.png') : TB.toast('请先选择图片'));
})();
