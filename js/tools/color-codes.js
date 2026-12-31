(function () {
    const C = [
        ['白色','#FFFFFF'],['象牙白','#FFFFF0'],['浅灰','#D3D3D3'],['银灰','#C0C0C0'],['深灰','#808080'],['黑色','#000000'],
        ['珊瑚红','#E07A5F'],['番茄红','#FF6347'],['正红','#FF0000'],['深红','#8B0000'],[' crimson 绯红','#DC143C'],[' brick 砖红','#B22222'],
        ['橙色','#FFA500'],['深橙','#FF8C00'],['金色','#FFD700'],['黄色','#FFFF00'],['米色','#F5F5DC'],['棕褐','#D2B48C'],
        ['薄荷绿','#81B29A'],['森林绿','#228B22'],['纯绿','#008000'],['青柠','#00FF00'],['橄榄','#808000'],['墨绿','#006400'],
        ['青色','#00FFFF'],['蓝绿','#008080'],['天蓝','#87CEEB'],['道奇蓝','#1E90FF'],['纯蓝','#0000FF'],['藏青','#000080'],
        ['紫色','#800080'],['紫罗兰','#8A2BE2'],['靛紫','#6C5CE7'],['洋红','#FF00FF'],['粉红','#FFC0CB'],['玫红','#E85D75'],
        ['咖啡','#8B4513'],['巧克力','#D2691E'],['卡其','#F0E68C'],['薰衣草','#E6E6FA'],['蜜桃','#FFDAB9'],['亚麻','#FAF0E6']
    ];
    TB.mount(`
        <div class="panel">
            <div class="inline-form"><div class="form-row" style="flex:2"><label>搜索颜色（名称 / HEX）</label><input class="inp" id="ccq" placeholder="例如 蓝、#FF0000"></div></div>
            <div class="panel-hint" id="ccinfo"></div>
            <div class="swatch-row" id="ccout" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr))"></div>
            <div class="panel-hint" style="margin-top:12px">点击色块复制 HEX；右侧小按钮复制 RGB 值。</div>
        </div>`);
    function rgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', '); }
    function draw() {
        const q = TB.val('ccq').trim().toLowerCase();
        const list = C.filter(([n, h]) => !q || n.toLowerCase().includes(q) || h.toLowerCase().includes(q));
        TB.html('ccout', list.map(([n, h]) =>
            `<div class="sw"><div style="background:${h}" data-h="${h}"></div><b style="font-size:11px;color:var(--text-primary)">${TB.esc(n)}</b><br>${h}<br><button class="btn sm" style="margin-top:4px;padding:3px 8px" data-r="${rgb(h)}">RGB</button></div>`).join(''));
        TB.html('ccinfo', `共 ${C.length} 种常用颜色，当前显示 ${list.length} 种`);
        TB.$$('[data-h]').forEach(el => el.addEventListener('click', () => TB.copy(el.dataset.h)));
        TB.$$('[data-r]').forEach(el => el.addEventListener('click', () => TB.copy(el.dataset.r)));
    }
    document.getElementById('ccq').addEventListener('input', draw);
    draw();
})();
