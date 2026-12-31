/* ========== 临时相册（IndexedDB） ========== */
(function () {
    const root = document.getElementById('page-root');
    root.innerHTML = `
        <div class="panel">
            <div class="drop-zone" id="gl_zone"><i class="fa-solid fa-cloud-arrow-up"></i>点击选择图片，或把图片拖到这里（可多选）</div>
            <input type="file" id="gl_file" accept="image/*" multiple style="display:none">
            <div class="panel-hint" id="gl_info">图片会压缩生成缩略图，原图存在浏览器本地数据库，属于临时存储。</div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-images"></i> 我的相册 <span id="gl_count" style="font-weight:400;font-size:12px;color:var(--text-tertiary)"></span>
                <button class="btn sm" id="gl_clear" style="margin-left:auto"><i class="fa-solid fa-trash"></i> 清空相册</button></div>
            <div id="gl_grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;min-height:100px"></div>
        </div>`;
    async function addFiles(files) {
        const arr = Array.from(files).filter(f => f.type.startsWith('image/'));
        if (!arr.length) { TB.toast('请选择图片文件'); return; }
        for (const f of arr) {
            const im = new Image(), u = URL.createObjectURL(f);
            await new Promise(res => {
                im.onload = async () => {
                    const c = document.createElement('canvas'), mx = 360;
                    const s = Math.min(1, mx / Math.max(im.width, im.height));
                    c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
                    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
                    await TBDB.put({ id:TBDB.uid(), type:'photo', blob:f, thumb:c.toDataURL('image/jpeg', .8),
                        name:f.name, time:Date.now(), size:f.size, w:im.width, h:im.height });
                    URL.revokeObjectURL(u); res();
                };
                im.onerror = () => { URL.revokeObjectURL(u); res(); };
                im.src = u;
            });
        }
        TB.toast('已存入 ' + arr.length + ' 张图片'); draw();
    }
    async function draw() {
        const list = await TBDB.list('photo');
        const total = list.reduce((a, b) => a + (b.size || 0), 0);
        TB.html('gl_count', '共 ' + list.length + ' 张 · ' + (total / 1048576).toFixed(2) + ' MB');
        TB.html('gl_info', '已临时保存 ' + list.length + ' 张图片 / ' + (total / 1048576).toFixed(2) + ' MB。清除浏览器数据会丢失，重要图片请点「下载」保存。');
        TB.html('gl_grid', list.length ? list.map(x =>
            '<div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--border);background:var(--bg)">' +
            '<img src="' + x.thumb + '" data-view="' + x.id + '" style="width:100%;aspect-ratio:1;object-fit:cover;cursor:zoom-in;display:block">' +
            '<div style="padding:6px 8px;font-size:10px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + TB.esc(x.name) + '</div>' +
            '<div style="display:flex;gap:4px;padding:0 6px 6px"><button class="btn sm" data-dl="' + x.id + '" style="flex:1;padding:3px">下载</button>' +
            '<button class="btn sm" data-rm="' + x.id + '" style="flex:1;padding:3px;color:#d64545">删除</button></div></div>').join('')
            : '<div class="panel-hint" style="grid-column:1/-1">相册还是空的，上传几张图片试试～</div>');
        TB.$$('[data-view]').forEach(el => el.addEventListener('click', () => {
            const x = list.find(y => y.id === el.dataset.view); if (!x) return;
            const m = TB.modal(TB.esc(x.name), '<div style="text-align:center"><img src="' + URL.createObjectURL(x.blob) + '" style="max-width:100%;max-height:60vh;border-radius:8px"></div>' +
                '<div class="panel-hint" style="margin-top:10px">' + x.w + '×' + x.h + ' · ' + (x.size / 1024).toFixed(1) + ' KB · ' + TB.datetimeStr(new Date(x.time)) + '</div>');
        }));
        TB.$$('[data-dl]').forEach(b => b.addEventListener('click', () => { const x = list.find(y => y.id === b.dataset.dl); TB.download(x.blob, x.name); }));
        TB.$$('[data-rm]').forEach(b => b.addEventListener('click', async () => { await TBDB.del(b.dataset.rm); draw(); }));
    }
    const zone = document.getElementById('gl_zone'), fi = document.getElementById('gl_file');
    zone.addEventListener('click', () => fi.click());
    fi.addEventListener('change', e => addFiles(e.target.files));
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag'); addFiles(e.dataTransfer.files); });
    document.getElementById('gl_clear').addEventListener('click', async () => { await TBDB.clear('photo'); draw(); TB.toast('相册已清空'); });
    draw();
})();
