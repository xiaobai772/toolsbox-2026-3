(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-dharmachakra"></i> 转盘选项（每行一个）</div>
            <textarea class="ta" id="dwopts" style="min-height:130px">吃火锅
吃烧烤
点外卖
自己做饭
不吃了</textarea>
            <div class="btn-row"><button class="btn primary" id="dwspin"><i class="fa-solid fa-play"></i> 开始旋转</button>
                <button class="btn" id="dwreset"><i class="fa-solid fa-rotate-left"></i> 恢复默认选项</button></div>
        </div>
        <div class="panel" style="text-align:center">
            <div style="position:relative;display:inline-block">
                <div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);z-index:2;color:var(--accent);font-size:26px"><i class="fa-solid fa-caret-down"></i></div>
                <canvas id="dwcanvas" width="360" height="360" style="max-width:100%;border-radius:50%"></canvas>
            </div>
            <div class="result-box big" id="dwres" style="margin-top:16px;font-size:22px">等待旋转</div>
            <div id="dwhist" style="text-align:left;margin-top:12px"></div>
        </div>`);
    const COLORS = ['#e07a5f','#4a9ead','#81b29a','#6c5ce7','#f2a154','#e85d75','#00b894','#7f8fa6','#d6a2c8','#b56576'];
    const c = document.getElementById('dwcanvas'), ctx = c.getContext('2d'), R = c.width / 2 - 8;
    let opts = [], angle = 0, spinning = false, hist = [];
    function parse() {
        opts = TB.val('dwopts').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 12);
        if (!opts.length) opts = ['选项 A', '选项 B'];
    }
    function draw() {
        ctx.clearRect(0, 0, c.width, c.height); ctx.save(); ctx.translate(c.width / 2, c.height / 2);
        const step = 2 * Math.PI / opts.length;
        opts.forEach((o, i) => {
            ctx.beginPath(); ctx.moveTo(0, 0);
            ctx.arc(0, 0, R, angle + i * step, angle + (i + 1) * step); ctx.closePath();
            ctx.fillStyle = COLORS[i % COLORS.length]; ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke();
            ctx.save(); ctx.rotate(angle + (i + .5) * step); ctx.textAlign = 'right';
            ctx.fillStyle = '#fff'; ctx.font = '600 15px "Noto Sans SC", sans-serif';
            ctx.fillText(o.length > 8 ? o.slice(0, 8) + '…' : o, R - 16, 5); ctx.restore();
        });
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, 2 * Math.PI); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.fillStyle = '#e07a5f'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GO', 0, 5);
        ctx.restore();
    }
    function spin() {
        if (spinning) return;
        parse(); draw(); spinning = true;
        const target = TB.randomInt(0, opts.length - 1);
        const step = 2 * Math.PI / opts.length;
        // 顶部指针位于 -π/2，转盘转到让 target 扇形中心对准指针
        const finalAngle = -Math.PI / 2 - (target + .5) * step;
        const total = finalAngle + 2 * Math.PI * TB.randomInt(4, 7) - (angle % (2 * Math.PI));
        const t0 = performance.now(), dur = 4200, a0 = angle;
        function frame(t) {
            const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
            angle = a0 + total * e; draw();
            if (p < 1) requestAnimationFrame(frame);
            else {
                spinning = false;
                const name = opts[target];
                TB.html('dwres', '🎉 结果：' + TB.esc(name)); TB.toast('转到了：' + name);
                hist.unshift(name); hist = hist.slice(0, 8);
                TB.html('dwhist', hist.map((h, i) => `<div class="list-item"><span class="tag">${i === 0 ? '最新' : '第 ' + (hist.length - i) + ' 次'}</span><span class="grow">${TB.esc(h)}</span></div>`).join(''));
            }
        }
        requestAnimationFrame(frame);
    }
    document.getElementById('dwspin').addEventListener('click', spin);
    document.getElementById('dwreset').addEventListener('click', () => {
        TB.setVal('dwopts', '吃火锅\n吃烧烤\n点外卖\n自己做饭\n不吃了'); parse(); draw(); TB.html('dwres', '等待旋转');
    });
    document.getElementById('dwopts').addEventListener('input', () => { if (!spinning) { parse(); draw(); } });
    parse(); draw();
})();
