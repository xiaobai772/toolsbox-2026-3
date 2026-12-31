(function () {
    TB.mount(`
        <div class="panel">
            <div class="drop-zone" id="rzone"><i class="fa-solid fa-cloud-arrow-up"></i>点击选择图片，或把图片拖到这里</div>
            <input type="file" id="rfile" accept="image/*" style="display:none">
            <div class="inline-form" style="margin-top:14px">
                <div class="form-row"><label>X 起点</label><input class="inp" id="rx" type="number" min="0" value="0"></div>
                <div class="form-row"><label>Y 起点</label><input class="inp" id="ry" type="number" min="0" value="0"></div>
                <div class="form-row"><label>宽度</label><input class="inp" id="rw" type="number" min="1" value="200"></div>
                <div class="form-row"><label>高度</label><input class="inp" id="rh" type="number" min="1" value="200"></div>
            </div>
            <div class="btn-row" id="rratios">
                <button class="btn sm" data-r="0">原图全选</button><button class="btn sm" data-r="1">1:1</button>
                <button class="btn sm" data-r="1.3333">4:3</button><button class="btn sm" data-r="1.7778">16:9</button>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-crop-simple"></i> 裁剪预览</div>
            <div class="canvas-wrap" id="rpreview"><span style="color:var(--text-tertiary)">尚未选择图片</span></div>
            <div class="btn-row"><button class="btn primary" id="rdown"><i class="fa-solid fa-download"></i> 下载裁剪结果</button></div>
            <div class="panel-hint" id="rinfo"></div>
        </div>`);
    let img = null, name = 'image', canvas = null;
    function loadFile(f) {
        if (!f || !f.type.startsWith('image/')) { TB.toast('请选择图片文件'); return; }
        name = f.name.replace(/\.[^.]+$/, '') || 'image';
        const im = new Image(), u = URL.createObjectURL(f);
        im.onload = () => { img = im; URL.revokeObjectURL(u);
            ['rx', 'ry'].forEach(id => TB.setVal(id, 0)); TB.setVal('rw', im.width); TB.setVal('rh', im.height); draw(); };
        im.src = u;
    }
    function draw() {
        if (!img) return;
        let x = TB.clamp(Math.round(TB.num('rx')), 0, img.width - 1), y = TB.clamp(Math.round(TB.num('ry')), 0, img.height - 1);
        let w = TB.clamp(Math.round(TB.num('rw', 200)), 1, img.width - x), h = TB.clamp(Math.round(TB.num('rh', 200)), 1, img.height - y);
        canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h);
        TB.html('rpreview', `<canvas id="rcanvas" style="max-height:400px"></canvas>`);
        const out = document.getElementById('rcanvas'); out.width = w; out.height = h;
        out.getContext('2d').drawImage(canvas, 0, 0);
        TB.html('rinfo', `原图 ${img.width}×${img.height} · 裁剪区域 (${x}, ${y}) ${w}×${h}`);
    }
    const zone = document.getElementById('rzone'), fi = document.getElementById('rfile');
    zone.addEventListener('click', () => fi.click());
    fi.addEventListener('change', e => loadFile(e.target.files[0]));
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag'); loadFile(e.dataTransfer.files[0]); });
    ['rx', 'ry', 'rw', 'rh'].forEach(id => document.getElementById(id).addEventListener('input', draw));
    document.getElementById('rratios').addEventListener('click', e => {
        const b = e.target.closest('[data-r]'); if (!b || !img) return;
        const r = parseFloat(b.dataset.r);
        if (!r) { TB.setVal('rx', 0); TB.setVal('ry', 0); TB.setVal('rw', img.width); TB.setVal('rh', img.height); }
        else { let w = img.width, h = Math.round(w / r); if (h > img.height) { h = img.height; w = Math.round(h * r); }
               TB.setVal('rx', Math.floor((img.width - w) / 2)); TB.setVal('ry', Math.floor((img.height - h) / 2)); TB.setVal('rw', w); TB.setVal('rh', h); }
        draw();
    });
    document.getElementById('rdown').addEventListener('click', () => canvas ? TB.canvasDownload(canvas, name + '-crop.png') : TB.toast('请先选择图片'));
})();
