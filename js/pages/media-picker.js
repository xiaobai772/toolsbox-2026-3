/* ========== 独立媒体库 / 相册选择页（不调用系统相册） ========== */
(function () {
    const $ = id => document.getElementById(id);
    const qs = new URLSearchParams(location.search);
    const PICK = qs.get('pick') === '1';
    const RETURN = qs.get('return') || '';
    const SLOT = qs.get('slot') || 'main';
    const ONLY = qs.get('type') || '';
    const MULTI = qs.get('multi') === '1';
    const CATS = [
        { k:'all',   n:'全部',  i:'fa-solid fa-border-all', types:null },
        { k:'photo', n:'图片',  i:'fa-solid fa-image',      types:['photo'] },
        { k:'video', n:'视频',  i:'fa-solid fa-film',       types:['video'] },
        { k:'audio', n:'音频',  i:'fa-solid fa-music',      types:['audio'] }
    ];
    const KINDS = { photo:['图片','fa-solid fa-image','#81b29a'], video:['视频','fa-solid fa-film','#6c5ce7'], audio:['音频','fa-solid fa-music','#e07a5f'] };
    const kb = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(2) + ' MB';
    const mmss = s => { s = Math.max(0, s || 0); return (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2,'0') : Math.floor(s / 60) + '') + ':' + String(Math.floor(s % 60)).padStart(2,'0'); };

    $('page-root').innerHTML = `
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-photo-film"></i> ${PICK ? '从媒体库选择文件' : '我的媒体库'}
                <span style="font-weight:400;font-size:12px;color:var(--text-tertiary);margin-left:auto" id="mp_total"></span></div>
            <div class="mp-bar">
                <div class="mp-cats" id="mp_cats"></div>
                <div class="mp-actions">
                    <button class="btn sm primary" id="mp_add"><i class="fa-solid fa-plus"></i> 导入新文件</button>
                    <button class="btn sm" id="mp_clear"><i class="fa-solid fa-trash"></i> 清空当前分类</button>
                </div>
            </div>
            <div class="mp-bar"><input class="inp mp-search" id="mp_q" placeholder="搜索文件名…">
                <span style="font-size:11px;color:var(--text-tertiary)" id="mp_hint"></span></div>
            <input type="file" id="mp_file" accept="image/*,video/*,audio/*" multiple style="display:none">
        </div>
        <div class="panel" style="margin-top:14px">
            <div class="mp-grid" id="mp_grid"></div>
        </div>
        <div class="mp-selectbar" id="mp_bar" hidden>
            <div class="t" id="mp_seltext">已选 <b>0</b> 个文件</div>
            <button class="btn sm" id="mp_cancel">取消选择</button>
            <button class="btn sm primary" id="mp_ok"><i class="fa-solid fa-check"></i> 确定选择</button>
        </div>
        <div class="panel-hint" style="margin-top:14px">
            这是工具盒子自己设计的媒体库页面：图片、视频、音频都按分类栏管理，剪辑工具点「从媒体库选择」会跳到这里，<b>不会调用系统相册</b>。
            录音机录的音、临时相册存的图、这里导入的音视频都会汇总在此。只有点「导入新文件」才会使用文件选择器。
            媒体属于临时存储，清除浏览器数据会丢失，重要文件记得下载备份。
        </div>`;

    let items = [], cat = 'all', picked = new Set(), q = '';

    function typeOf(f) {
        const t = (f.type || '').toLowerCase(), n = f.name.toLowerCase();
        if (t.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(n)) return 'photo';
        if (t.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv|mkv|avi)$/.test(n)) return 'video';
        if (t.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus|webm)$/.test(n)) return 'audio';
        return '';
    }
    function filter() {
        const c = CATS.find(x => x.k === cat);
        return items.filter(x => (!c.types || c.types.includes(x.type)) && (!ONLY || ONLY === 'all' || x.type === ONLY) &&
            (!q || (x.name || '').toLowerCase().includes(q)));
    }

    async function refresh() {
        items = await TBDB.list();
        const counts = { all:items.length, photo:0, video:0, audio:0 };
        items.forEach(x => { if (counts[x.type] !== undefined) counts[x.type]++; });
        $('mp_cats').innerHTML = CATS.filter(c => !ONLY || ONLY === 'all' || c.k === 'all' || c.k === ONLY).map(c =>
            `<button class="mp-cat${c.k === cat ? ' active' : ''}" data-c="${c.k}"><i class="${c.i}"></i>${c.n}<span class="n">${counts[c.k]}</span></button>`).join('');
        $('mp_total').textContent = '共 ' + items.length + ' 个文件 · ' + kb(items.reduce((a, b) => a + (b.size || 0), 0));
        $('mp_hint').textContent = (CATS.find(x => x.k === cat) || {}).n + ' · ' + filter().length + ' 个';
        const list = filter();
        $('mp_grid').innerHTML = list.length ? list.map(x => {
            const k = KINDS[x.type] || KINDS.photo;
            const thumb = x.thumb ? `<img src="${x.thumb}" alt="">` : `<div class="ph"><i class="${k[1]}" style="color:${k[2]}"></i></div>`;
            return `<div class="mp-card${picked.has(x.id) ? ' picked' : ''}" data-id="${x.id}">
                <div class="mp-thumb">${thumb}<span class="kind" style="background:${k[2]}">${k[0]}</span>
                    ${x.duration ? `<span class="dur">${mmss(x.duration)}</span>` : ''}
                    <span class="mp-check"><i class="fa-solid fa-check"></i></span></div>
                <div class="mp-meta"><div class="nm" title="${TB.esc(x.name)}">${TB.esc(x.name)}</div>
                    <div class="sub">${kb(x.size || 0)}${x.w ? ' · ' + x.w + '×' + x.h : ''} · ${TB.datetimeStr(new Date(x.time)).slice(5, 16)}</div></div>
                <div class="mp-ops"><button data-view="${x.id}">预览</button><button data-dl="${x.id}">下载</button><button data-rm="${x.id}">删除</button></div>
            </div>`;
        }).join('') : `<div class="mp-empty"><i class="fa-regular fa-folder-open"></i>这个分类还没有文件<br>点「导入新文件」添加，或先在录音机 / 临时相册里存一些</div>`;
        updateBar();
    }
    function updateBar() {
        $('mp_bar').hidden = !PICK;
        $('mp_seltext').innerHTML = '已选 <b>' + picked.size + '</b> 个文件' + (MULTI ? '（可多选）' : '（单选）') +
            (picked.size ? ' · ' + TB.esc(items.find(x => x.id === [...picked][0]).name) : '');
        $('mp_ok').disabled = picked.size === 0;
    }

    /* ---------- 导入新文件 ---------- */
    function makeThumb(type, f, blobUrl) {
        return new Promise(res => {
            if (type === 'photo') {
                const im = new Image();
                im.onload = () => {
                    const c = document.createElement('canvas'), s = Math.min(1, 240 / Math.max(im.width, im.height));
                    c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
                    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
                    res({ thumb:c.toDataURL('image/jpeg', .75), w:im.width, h:im.height, duration:0 });
                };
                im.onerror = () => res({ thumb:'', w:0, h:0, duration:0 });
                im.src = blobUrl;
            } else if (type === 'video') {
                const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; v.src = blobUrl;
                const fail = () => res({ thumb:'', w:0, h:0, duration:0 });
                const t = setTimeout(fail, 8000);
                v.onloadeddata = () => {
                    const c = document.createElement('canvas'), s = Math.min(1, 240 / Math.max(v.videoWidth, v.videoHeight));
                    c.width = Math.max(1, Math.round(v.videoWidth * s)); c.height = Math.max(1, Math.round(v.videoHeight * s));
                    try { c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); } catch (e) {}
                    clearTimeout(t); res({ thumb:c.toDataURL('image/jpeg', .75), w:v.videoWidth, h:v.videoHeight, duration:v.duration || 0 });
                };
                v.onerror = () => { clearTimeout(t); fail(); };
            } else {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return res({ thumb:'', w:0, h:0, duration:0 });
                f.arrayBuffer().then(buf => {
                    const ac = new AC();
                    ac.decodeAudioData(buf, a => { const d = a.duration; ac.close(); res({ thumb:'', w:0, h:0, duration:d }); }, () => { ac.close(); res({ thumb:'', w:0, h:0, duration:0 }); });
                }).catch(() => res({ thumb:'', w:0, h:0, duration:0 }));
            }
        });
    }
    async function addFiles(files) {
        const arr = Array.from(files);
        if (!arr.length) return;
        let ok = 0;
        for (const f of arr) {
            const type = typeOf(f);
            if (!type) continue;
            const u = URL.createObjectURL(f);
            const meta = await makeThumb(type, f, u);
            await TBDB.put({ id:TBDB.uid(), type, blob:f, name:f.name, time:Date.now(), size:f.size, ...meta });
            URL.revokeObjectURL(u); ok++;
        }
        TB.toast('已导入 ' + ok + ' 个文件' + (ok < arr.length ? '（' + (arr.length - ok) + ' 个类型不支持）' : ''));
        refresh();
    }
    $('mp_add').addEventListener('click', () => $('mp_file').click());
    $('mp_file').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
    $('mp_grid').addEventListener('dragover', e => e.preventDefault());
    $('mp_grid').addEventListener('drop', e => { e.preventDefault(); addFiles(e.dataTransfer.files); });

    /* ---------- 交互 ---------- */
    $('mp_cats').addEventListener('click', e => {
        const b = e.target.closest('[data-c]'); if (!b) return;
        cat = b.dataset.c; refresh();
    });
    $('mp_q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); refresh(); });
    $('mp_grid').addEventListener('click', async e => {
        const v = e.target.closest('[data-view]'), d = e.target.closest('[data-dl]'), r = e.target.closest('[data-rm]');
        const opId = (v && v.dataset.view) || (d && d.dataset.dl) || (r && r.dataset.rm) || '';
        const x = opId ? items.find(y => y.id === opId) : null;
        if (v && x) { preview(x); return; }
        if (d && x) { TB.download(x.blob, x.name); return; }
        if (r && x) { await TBDB.del(x.id); picked.delete(x.id); refresh(); return; }
        const card = e.target.closest('.mp-card'); if (!card) return;
        const id = card.dataset.id;
        if (PICK) {
            if (!MULTI) picked.clear();
            picked.has(id) ? picked.delete(id) : picked.add(id);
            refresh();
        } else preview(items.find(y => y.id === id));
    });
    function preview(x) {
        if (!x) return;
        const u = URL.createObjectURL(x.blob);
        const media = x.type === 'photo' ? `<img src="${u}" style="max-width:100%;max-height:60vh;border-radius:8px">` :
                      x.type === 'video' ? `<video src="${u}" controls style="max-width:100%;max-height:60vh;border-radius:8px"></video>` :
                      `<audio src="${u}" controls style="width:100%"></audio><div style="text-align:center;font-size:44px;margin:14px 0"><i class="fa-solid fa-music" style="color:#e07a5f"></i></div>`;
        TB.modal(TB.esc(x.name), '<div style="text-align:center">' + media + '</div>' +
            '<div class="panel-hint" style="margin-top:10px">' + KINDS[x.type][0] + ' · ' + kb(x.size || 0) +
            (x.w ? ' · ' + x.w + '×' + x.h : '') + (x.duration ? ' · ' + mmss(x.duration) : '') + ' · ' + TB.datetimeStr(new Date(x.time)) + '</div>');
    }
    $('mp_clear').addEventListener('click', async () => {
        const list = filter();
        if (!list.length) { TB.toast('当前分类没有文件'); return; }
        await Promise.all(list.map(x => TBDB.del(x.id)));
        picked.clear(); refresh(); TB.toast('已清空 ' + list.length + ' 个文件');
    });
    $('mp_cancel').addEventListener('click', () => { picked.clear(); refresh(); });
    $('mp_ok').addEventListener('click', () => {
        if (!picked.size) return;
        const sel = [...picked].map(id => { const x = items.find(y => y.id === id); return { id:x.id, type:x.type, name:x.name, size:x.size, duration:x.duration || 0, w:x.w || 0, h:x.h || 0 }; });
        localStorage.setItem('toolbox-picker-result', JSON.stringify({ slot:SLOT, multi:MULTI, items:sel, time:Date.now() }));
        const back = RETURN ? (RETURN.startsWith('tools/') ? RETURN : RETURN) : 'index.html';
        location.href = back;
    });

    // 选择模式下，若 URL 指定类型则默认切到对应分类
    if (ONLY && CATS.some(c => c.k === ONLY)) cat = ONLY;
    refresh();
    if (TBDB.isDegraded()) TB.toast('当前为内存临时模式，刷新页面后媒体会丢失');
})();
