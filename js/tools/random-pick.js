(function () {
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-wand-magic"></i> 候选名单（每行一项）</div>
            <textarea class="ta" id="rplist" style="min-height:180px">张三
李四
王五
赵六
钱七
孙八</textarea>
            <div class="inline-form" style="margin-top:12px">
                <div class="form-row"><label>抽取人数</label><input class="inp" id="rpn" type="number" min="1" max="100" value="1"></div>
                <div class="form-row"><label>抽取方式</label><select class="sel" id="rpmode"><option value="no">不放回（不重复）</option><option value="yes">放回（可重复）</option></select></div>
            </div>
            <div class="btn-row"><button class="btn primary" id="rpgo"><i class="fa-solid fa-wand-magic-sparkles"></i> 开始抽签</button>
                <button class="btn" id="rpclear"><i class="fa-solid fa-eraser"></i> 清空结果</button></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-trophy"></i> 抽中结果</div>
            <div class="result-box" id="rpout" style="min-height:70px;font-size:16px">等待抽签…</div>
            <div class="panel-title" style="margin-top:18px"><i class="fa-solid fa-clock-rotate-left"></i> 抽签历史</div>
            <div id="rphist"></div>
        </div>`);
    let hist = TB.load('toolbox-pick-hist', []);
    function drawHist() {
        TB.html('rphist', hist.length ? hist.map((h, i) => `<div class="list-item"><span class="tag">${TB.dateStr(new Date(h.t))}</span><span class="grow">${TB.esc(h.r.join('、'))}</span></div>`).join('') : '<div class="panel-hint">暂无抽签记录</div>');
    }
    function pick() {
        const list = TB.val('rplist').split('\n').map(s => s.trim()).filter(Boolean);
        if (!list.length) { TB.toast('请先填写候选名单'); return; }
        const n = TB.clamp(Math.floor(TB.num('rpn', 1)), 1, 100), repeat = TB.val('rpmode') === 'yes';
        if (!repeat && n > list.length) { TB.html('rpout', '<span class="err">不放回抽取人数不能超过候选数</span>'); return; }
        const out = [], pool = list.slice();
        for (let i = 0; i < n; i++) {
            if (repeat) out.push(list[TB.randomInt(0, list.length - 1)]);
            else { const j = TB.randomInt(0, pool.length - 1); out.push(pool.splice(j, 1)[0]); }
        }
        TB.html('rpout', out.map((x, i) => `<span class="tag" style="font-size:15px;padding:7px 14px">${i + 1}. ${TB.esc(x)}</span>`).join(''));
        hist.unshift({ t: Date.now(), r: out }); hist = hist.slice(0, 15);
        TB.save('toolbox-pick-hist', hist); drawHist();
        TB.toast('抽签完成，共 ' + out.length + ' 项');
    }
    document.getElementById('rpgo').addEventListener('click', pick);
    document.getElementById('rpclear').addEventListener('click', () => { hist = []; TB.save('toolbox-pick-hist', hist); TB.html('rpout', '等待抽签…'); drawHist(); });
    drawHist();
})();
