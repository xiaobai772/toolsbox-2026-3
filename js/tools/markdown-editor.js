(function () {
    TB.mount(`
        <div class="two-col">
            <div class="panel" style="margin:0"><div class="panel-title"><i class="fa-brands fa-markdown"></i> Markdown 输入</div>
                <textarea class="ta code" id="mdin" style="min-height:380px"># 工具盒子

开箱即用的 **在线工具箱**，支持 *实时预览*。

## 功能列表
- 文本处理
- 图片工具
- 开发工具

> 无需安装，打开即用。

\`\`\`js
console.log('Hello!');
\`\`\`

[返回首页](https://example.com)
</textarea>
                <div class="btn-row"><button class="btn" data-copy-target="mdin"><i class="fa-solid fa-copy"></i> 复制 MD</button>
                    <button class="btn" id="mddown"><i class="fa-solid fa-download"></i> 下载 .md</button></div>
            </div>
            <div class="panel" style="margin:0"><div class="panel-title"><i class="fa-solid fa-eye"></i> 实时预览</div>
                <div id="mdout" class="result-box" style="min-height:380px;background:var(--surface);border-style:solid;overflow:auto"></div>
                <div class="btn-row"><button class="btn" id="mdhtml"><i class="fa-solid fa-copy"></i> 复制 HTML</button>
                    <button class="btn" id="mdhdown"><i class="fa-solid fa-download"></i> 导出网页</button></div>
            </div>
        </div>
        <style>
            #mdout h1,#mdout h2,#mdout h3{margin:.6em 0 .4em;font-weight:700}#mdout h1{font-size:24px}#mdout h2{font-size:20px}#mdout h3{font-size:17px}
            #mdout p,#mdout ul,#mdout ol,#mdout blockquote,#mdout pre{margin:.6em 0}#mdout ul,#mdout ol{padding-left:24px}
            #mdout blockquote{border-left:3px solid var(--accent);padding-left:12px;color:var(--text-secondary)}
            #mdout pre{background:var(--bg);padding:12px;border-radius:8px;overflow:auto}#mdout code{font-family:Consolas,monospace;font-size:13px}
            #mdout a{color:var(--accent);text-decoration:underline}#mdout hr{border:none;border-top:1px solid var(--border);margin:1em 0}
            #mdout table{border-collapse:collapse}#mdout th,#mdout td{border:1px solid var(--border);padding:6px 10px}
        </style>`);
    let htmlCache = '';
    function render() {
        const src = TB.val('mdin');
        htmlCache = typeof marked !== 'undefined' ? marked.parse(src) : '<p>预览组件未加载</p>';
        TB.html('mdout', htmlCache);
    }
    document.getElementById('mdin').addEventListener('input', render);
    document.getElementById('mddown').addEventListener('click', () => TB.download(new Blob([TB.val('mdin')], { type: 'text/markdown;charset=utf-8' }), 'document.md'));
    document.getElementById('mdhtml').addEventListener('click', () => TB.copy(htmlCache));
    document.getElementById('mdhdown').addEventListener('click', () => TB.download(new Blob(['<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><body>' + htmlCache + '</body></html>'], { type: 'text/html;charset=utf-8' }), 'document.html'));
    TB.bindCopyButtons();
    render();
})();
