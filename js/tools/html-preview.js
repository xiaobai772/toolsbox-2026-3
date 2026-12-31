(function () {
    TB.mount(`
        <div class="two-col">
            <div class="panel" style="margin:0"><div class="panel-title"><i class="fa-brands fa-html5"></i> HTML / CSS / JS 代码</div>
                <textarea class="ta code" id="hin" style="min-height:380px" spellcheck="false">&lt;!DOCTYPE html&gt;
&lt;html lang="zh-CN"&gt;
&lt;head&gt;&lt;style&gt;
  body{font-family:sans-serif;background:#f5f3ef;display:grid;place-items:center;height:90vh;margin:0}
  .box{background:#fff;border-radius:16px;padding:28px;box-shadow:0 8px 24px rgba(0,0,0,.08);text-align:center}
  h1{color:#e07a5f}
&lt;/style&gt;&lt;/head&gt;
&lt;body&gt;
  &lt;div class="box"&gt;
    &lt;h1&gt;Hello, 工具盒子!&lt;/h1&gt;
    &lt;p id="time"&gt;&lt;/p&gt;
    &lt;button onclick="go()"&gt;点我试试&lt;/button&gt;
  &lt;/div&gt;
  &lt;script&gt;
    function go(){document.getElementById('time').textContent='现在时间：'+new Date().toLocaleString('zh-CN')}
    go();
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</textarea>
                <div class="btn-row"><button class="btn primary" id="hrun"><i class="fa-solid fa-play"></i> 运行</button>
                    <button class="btn" id="hdown"><i class="fa-solid fa-download"></i> 下载 .html</button>
                    <label style="font-size:13px;color:var(--text-secondary);display:flex;align-items:center;gap:6px"><input type="checkbox" id="hauto"> 输入时自动刷新</label></div>
            </div>
            <div class="panel" style="margin:0"><div class="panel-title"><i class="fa-solid fa-eye"></i> 实时预览（独立沙箱）</div>
                <div class="preview-box"><iframe id="hframe" sandbox="allow-scripts" title="预览"></iframe></div>
                <div class="panel-hint">预览运行在沙箱 iframe 中，与主页面隔离；支持完整的 HTML、内联 CSS 与 JavaScript。</div>
            </div>
        </div>`);
    function run() { document.getElementById('hframe').srcdoc = TB.val('hin'); }
    document.getElementById('hrun').addEventListener('click', run);
    document.getElementById('hauto').addEventListener('change', e => { TB.on('#hin', 'input', () => { if (document.getElementById('hauto').checked) run(); }); });
    document.getElementById('hdown').addEventListener('click', () => TB.download(new Blob([TB.val('hin')], { type: 'text/html;charset=utf-8' }), 'preview.html'));
    TB.on('#hin', 'keydown', e => { if (e.ctrlKey && e.key === 'Enter') run(); });
    run();
})();
