(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-font"></i> 输入文本（实时统计）</div>
            <textarea class="ta" id="wtext" style="min-height:220px" placeholder="在此粘贴或输入文本...">工具盒子是一个开箱即用的在线工具箱。
打开浏览器即可使用，无需安装任何软件。
Tool Box, open and use it right away!</textarea>
            <div class="btn-row"><button class="btn" id="wclear"><i class="fa-solid fa-eraser"></i> 清空</button>
                <button class="btn" id="wpaste"><i class="fa-solid fa-paste"></i> 从剪贴板读取</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-chart-simple"></i> 统计结果</div>
            <div class="stat-grid" id="wstats"></div>
        </div>`);
    function count() {
        const t = TB.val('wtext');
        const chars = Array.from(t).length;
        const noSpace = Array.from(t.replace(/\s/g, '')).length;
        const cjk = (t.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length;
        const words = (t.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g) || []).length;
        const lines = t ? t.split('\n').length : 0;
        const paras = t.trim() ? t.trim().split(/\n\s*\n/).length : 0;
        const bytes = new TextEncoder().encode(t).length;
        const minutes = (cjk + words) / 300;
        const items = [
            ['字符数（含空格）', chars], ['字符数（不含空格）', noSpace], ['中文字数', cjk],
            ['英文单词数', words], ['总字数（中+英）', cjk + words], ['行数', lines],
            ['段落数', paras], ['UTF-8 字节', bytes],
            ['预计阅读', (minutes < 1 ? '< 1' : TB.fmt(minutes, 1)) + ' 分钟']
        ];
        TB.html('wstats', items.map(([k, v]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join(''));
    }
    document.getElementById('wtext').addEventListener('input', count);
    document.getElementById('wclear').addEventListener('click', () => { TB.setVal('wtext', ''); count(); });
    document.getElementById('wpaste').addEventListener('click', async () => {
        try { TB.setVal('wtext', await navigator.clipboard.readText()); count(); }
        catch (e) { TB.toast('无法读取剪贴板，请直接粘贴'); }
    });
    count();
})();
