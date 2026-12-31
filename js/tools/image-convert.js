(function () {
    TB.mount(`
        <div class="panel">
            <div class="drop-zone" id="czone"><i class="fa-solid fa-cloud-arrow-up"></i>点击选择图片，或把图片拖到这里</div>
            <input type="file" id="cfile" accept="image/*" style="display:none">
            <div class="inline-form" style="margin-top:14px">
                <div class="form-row"><label>目标格式</label><select class="sel" id="cfmt">
                    <option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></div>
                <div class="form-row"><label>JPG/WebP 质量</label><input class="inp" id="cq" type="number" min="10" max="100" value="92"></div>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-rotate"></i> 转换预览</div>
            <div class="canvas-wrap" id="cpreview"><span style="color:var(--text-tertiary)">尚未选择图片</span></div>
            <div class="btn-row"><button class="btn primary" id="cdown"><i class="fa-solid fa-download"></i> 下载转换后图片</button></div>
            <div class="panel-hint" id="cinfo">浏览器本地转换，支持 JPG / PNG / WebP 互转；转 JPG 时透明区域会填白底。</div>
        </div>`);
    let img = null, name = 'image', url = '';
    function loadFile(f) {
        if (!f || !f.type.startsWith('image/')) { TB.toast('请选择图片文件'); return; }
        name = f.name.replace(/\.[^.]+$/, '') || 'image';
        const im = new Image(), u = URL.createObjectURL(f);
        im.onload = () => { img = im; URL.revokeObjectURL(u); draw(); TB.html('cinfo', `原图：${f.name} · ${im.width}×${im.height} · ${(f.size / 1024).toFixed(1)} KB`); };
        im.src = u;
    }
    function draw() {
        if (!img) return;
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const ctx = c.getContext('2d'), fmt = TB.val('cfmt');
        if (fmt === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(img, 0, 0);
        try { url = c.toDataURL(fmt, TB.clamp(TB.num('cq', 92), 10, 100) / 100); }
        catch (e) { url = c.toDataURL('image/png'); }
        TB.html('cpreview', `<img src="${url}" alt="转换预览" style="max-height:400px">`);
    }
    const zone = document.getElementById('czone'), fi = document.getElementById('cfile');
    zone.addEventListener('click', () => fi.click());
    fi.addEventListener('change', e => loadFile(e.target.files[0]));
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag'); loadFile(e.dataTransfer.files[0]); });
    ['cfmt', 'cq'].forEach(id => document.getElementById(id).addEventListener('input', draw));
    document.getElementById('cdown').addEventListener('click', () => {
        if (!url) { TB.toast('请先选择图片'); return; }
        TB.download(url, name + '.' + { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }[TB.val('cfmt')]);
    });
})();
