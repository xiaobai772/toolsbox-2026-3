/* ========== 工具盒子 · 公共模块 ========== */
window.TB = (function () {
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const pad = (n, w = 2) => String(n).padStart(w, '0');
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    /* ---------- 本地存储 ---------- */
    function load(key, def) {
        try { const v = localStorage.getItem(key); return v === null ? def : JSON.parse(v); }
        catch (e) { return def; }
    }
    function save(key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    }

    /* ---------- 主题 ---------- */
    const html = document.documentElement;
    function setTheme(theme, animate) {
        if (animate) html.classList.add('theme-transition');
        html.setAttribute('data-theme', theme);
        save('toolbox-theme', theme);
        $$('[data-theme-toggle] i').forEach(i => { i.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'; });
        $$('#mobileThemeToggle span').forEach(s => { s.textContent = theme === 'dark' ? '切换浅色模式' : '切换深色模式'; });
        if (animate) setTimeout(() => html.classList.remove('theme-transition'), 420);
    }
    function toggleTheme() { setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true); }
    const savedTheme = load('toolbox-theme', null);
    setTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), false);

    /* ---------- Toast ---------- */
    let toastTimer;
    function toast(msg) {
        let el = $('#tb-toast');
        if (!el) { el = document.createElement('div'); el.id = 'tb-toast'; document.body.appendChild(el); }
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
    }

    /* ---------- 复制 / 下载 ---------- */
    function copy(text) {
        const str = String(text);
        const fallback = () => {
            const ta = document.createElement('textarea');
            ta.value = str; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); toast('已复制到剪贴板'); }
            catch (e) { toast('复制失败，请手动选择'); }
            ta.remove();
        };
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(str).then(() => toast('已复制到剪贴板')).catch(fallback);
        } else fallback();
    }
    function download(content, filename) {
        const url = content instanceof Blob ? URL.createObjectURL(content) : content;
        const a = document.createElement('a');
        a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
        if (content instanceof Blob) setTimeout(() => URL.revokeObjectURL(url), 3000);
        toast('已开始下载：' + filename);
    }
    function canvasDownload(canvas, filename) {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png'); a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        toast('已导出图片：' + filename);
    }

    /* ---------- UI 辅助 ---------- */
    function mount(html) { const root = $('#tool-root'); if (root) root.innerHTML = html; return root; }
    function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
    function setVal(id, v) { const el = document.getElementById(id); if (el) el.value = v; }
    function num(id, def = 0) { const n = parseFloat(val(id)); return isFinite(n) ? n : def; }
    function html_(id, h) { const el = document.getElementById(id); if (el) el.innerHTML = h; }
    function text_(id, t) { const el = document.getElementById(id); if (el) el.textContent = t; }
    function on(sel, evt, fn) { $$(sel).forEach(el => el.addEventListener(evt, fn)); }
    function bindCopyButtons(root = document) {
        $$('[data-copy-target]', root).forEach(btn => btn.addEventListener('click', () => {
            const el = document.getElementById(btn.dataset.copyTarget);
            copy(el ? (el.value !== undefined ? el.value : el.textContent) : '');
        }));
    }
    function fmt(n, digits = 2) {
        if (!isFinite(n)) return '-';
        return Number(n.toFixed(digits)).toLocaleString('zh-CN', { maximumFractionDigits: digits });
    }
    function dateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function datetimeStr(d) { return dateStr(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
    function randomInt(min, max) { // 无偏随机整数（crypto）
        const range = max - min + 1;
        const arr = new Uint32Array(1);
        const limit = Math.floor(0x100000000 / range) * range;
        do { crypto.getRandomValues(arr); } while (arr[0] >= limit);
        return min + (arr[0] % range);
    }

    /* ---------- 文本 Diff（LCS，逐行） ---------- */
    function diffLines(a, b, maxLines = 500) {
        const A = a.split('\n').slice(0, maxLines), B = b.split('\n').slice(0, maxLines);
        const n = A.length, m = B.length;
        const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
        for (let i = n - 1; i >= 0; i--)
            for (let j = m - 1; j >= 0; j--)
                dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
        const out = [];
        let i = 0, j = 0;
        while (i < n && j < m) {
            if (A[i] === B[j]) { out.push({ type: 'same', text: A[i] }); i++; j++; }
            else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: 'del', text: A[i] }); i++; }
            else { out.push({ type: 'add', text: B[j] }); j++; }
        }
        while (i < n) out.push({ type: 'del', text: A[i++] });
        while (j < m) out.push({ type: 'add', text: B[j++] });
        return out;
    }
    function diffHtml(a, b) {
        return diffLines(a, b).map(l =>
            `<div class="diff-line diff-${l.type}">${l.type === 'add' ? '+ ' : l.type === 'del' ? '- ' : '  '}${esc(l.text) || '&nbsp;'}</div>`
        ).join('');
    }

    /* ---------- 弹窗 ---------- */
    function modal(title, bodyHtml) {
        closeModal();
        const mask = document.createElement('div');
        mask.className = 'tb-modal-mask';
        mask.innerHTML = `<div class="tb-modal"><h3>${esc(title)}<button data-modal-close><i class="fa-solid fa-xmark"></i></button></h3>${bodyHtml}</div>`;
        document.body.appendChild(mask);
        mask.addEventListener('click', e => { if (e.target === mask) closeModal(); });
        $$('[data-modal-close]', mask).forEach(b => b.addEventListener('click', closeModal));
        return mask;
    }
    function closeModal() { $$('.tb-modal-mask').forEach(m => m.remove()); }

    /* ---------- 收藏 / 历史 / 昵称 ---------- */
    function favs() { return load('toolbox-favs', []); }
    function isFav(slug) { return favs().includes(slug); }
    function toggleFav(slug) {
        let list = favs();
        const had = list.includes(slug);
        list = had ? list.filter(s => s !== slug) : [slug, ...list];
        save('toolbox-favs', list);
        syncFavIcons();
        toast(had ? '已取消收藏' : '已加入收藏');
    }
    function syncFavIcons() {
        $$('[data-fav-toggle]').forEach(btn => {
            const on = isFav(btn.dataset.favToggle);
            const i = btn.querySelector('i');
            if (i) i.className = on ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark';
            btn.style.color = on ? 'var(--accent)' : '';
        });
    }
    function history() { return load('toolbox-history', []); }
    function recordVisit(slug) {
        if (!TOOL_BY_SLUG[slug]) return;
        let h = history().filter(x => x.slug !== slug);
        h.unshift({ slug, time: Date.now() });
        save('toolbox-history', h.slice(0, 30));
    }
    function toolLink(slug) { return document.body.classList.contains('tool-page') ? slug + '.html' : 'tools/' + slug + '.html'; }
    function nick() { const p = load('toolbox-profile', null); return (p && p.nick) || load('toolbox-nick', ''); }

    function openFavs() {
        const list = favs().filter(s => TOOL_BY_SLUG[s]);
        const body = list.length ? list.map(s => {
            const t = TOOL_BY_SLUG[s];
            return `<div class="modal-item"><i class="${t.icon}" style="color:var(--accent)"></i><a href="${toolLink(s)}">${esc(t.name)}</a><button class="del" data-unfav="${s}">移除</button></div>`;
        }).join('') : '<div class="empty">还没有收藏，去工具页点右上角书签收藏吧</div>';
        const m = modal('我的收藏', body);
        $$('[data-unfav]', m).forEach(b => b.addEventListener('click', () => { toggleFav(b.dataset.unfav); openFavs(); }));
    }
    function openHistory() {
        const list = history();
        const body = list.length ? list.map(x => {
            const t = TOOL_BY_SLUG[x.slug]; if (!t) return '';
            return `<div class="modal-item"><i class="${t.icon}" style="color:var(--accent)"></i><a href="${toolLink(x.slug)}">${esc(t.name)}</a><span style="font-size:11px;color:var(--text-tertiary)">${datetimeStr(new Date(x.time))}</span></div>`;
        }).join('') : '<div class="empty">暂无使用记录</div>';
        modal('使用记录', body);
    }
    function openProfile() {
        if (window.TBProfile && window.TBProfile.open) { window.TBProfile.open(); return; }
        const m = modal('我的昵称', `
            <div class="form-row"><label>设置一个本地昵称（仅保存在本机浏览器）</label>
            <input class="inp" id="nickInput" value="${esc(nick())}" placeholder="例如：小明"></div>
            <div class="btn-row"><button class="btn primary" id="nickSave">保存</button></div>
            <div class="panel-hint">本站为纯前端离线工具箱，不需要账号与登录，昵称只用于本地个性化显示。</div>`);
        $('#nickSave', m).addEventListener('click', () => {
            save('toolbox-nick', $('#nickInput', m).value.trim());
            closeModal(); toast('昵称已保存'); updateGreeting();
        });
    }
    function updateGreeting() {
        $$('[data-greeting]').forEach(el => { el.textContent = nick() ? ' Hi, ' + nick() : ''; });
    }

    /* ---------- 自动绑定（DOM 末尾脚本执行时 DOM 已就绪） ---------- */
    $$('[data-theme-toggle]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toggleTheme(); }));
    $$('[data-fav-toggle]').forEach(b => b.addEventListener('click', () => toggleFav(b.dataset.favToggle)));
    $$('[data-action="favs"]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openFavs(); }));
    $$('[data-action="history"]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openHistory(); }));
    $$('[data-action="profile"]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openProfile(); }));
    const slugAttr = document.body.dataset.toolSlug;
    if (slugAttr) recordVisit(slugAttr);
    syncFavIcons();
    updateGreeting();
    bindCopyButtons();

    return {
        $, $$, esc, pad, clamp, load, save, setTheme, toggleTheme, toast, copy, download, canvasDownload,
        mount, val, setVal, num, html: html_, text: text_, on, bindCopyButtons, fmt, dateStr, datetimeStr,
        randomInt, diffLines, diffHtml, modal, closeModal, favs, isFav, toggleFav, history, recordVisit,
        toolLink, nick, openFavs, openHistory, openProfile, updateGreeting
    };
})();
