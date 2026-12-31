(function () {
    const LOCAL = {
        hello:'int. 你好；喂', world:'n. 世界；领域', tool:'n. 工具；器具', toolbox:'n. 工具箱',
        apple:'n. 苹果', book:'n. 书；v. 预订', water:'n. 水', fire:'n. 火；v. 解雇',
        time:'n. 时间；次数', year:'n. 年；年度', day:'n. 一天；白天', night:'n. 夜晚',
        love:'n./v. 爱；喜爱', life:'n. 生活；生命', work:'n./v. 工作；起作用', study:'n./v. 学习；研究',
        code:'n. 代码；密码', data:'n. 数据；资料', web:'n. 网；万维网', online:'adj. 在线的；联网的',
        free:'adj. 免费的；自由的', fast:'adj. 快速的', easy:'adj. 容易的', good:'adj. 好的',
        great:'adj. 极好的；伟大的', small:'adj. 小的', big:'adj. 大的', new:'adj. 新的',
        open:'v. 打开；adj. 开放的', use:'v./n. 使用；用途', make:'v. 制作；使得', help:'v./n. 帮助',
        learn:'v. 学习；得知', create:'v. 创造；创建', design:'n./v. 设计', future:'n. 未来；adj. 将来的'
    };
    TB.mount(`
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-book"></i> 查单词</div>
            <div class="inline-form">
                <div class="form-row" style="flex:3"><label>英文单词</label><input class="inp" id="dword" value="hello" placeholder="输入英文单词后回车"></div>
            </div>
            <div class="btn-row"><button class="btn primary" id="dgo"><i class="fa-solid fa-magnifying-glass"></i> 查询</button>
                <button class="btn" id="dspeak"><i class="fa-solid fa-volume-high"></i> 朗读</button></div>
            <div class="panel-hint">优先查询在线词典（dictionaryapi.dev）；离线时自动使用内置常用词库，并提供权威外链。</div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-spell-check"></i> 查询结果</div>
            <div id="dout"><div class="panel-hint">输入单词后点击查询</div></div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-clock-rotate-left"></i> 最近查询</div>
            <div id="dhist"></div>
        </div>`);
    let audioUrl = '', hist = TB.load('toolbox-dict-hist', []);
    const extLinks = w => `<div class="btn-row"><a class="btn sm" target="_blank" rel="noopener" href="https://www.youdao.com/result?word=${encodeURIComponent(w)}&lang=en">有道词典 ↗</a>
        <a class="btn sm" target="_blank" rel="noopener" href="https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${encodeURIComponent(w)}">剑桥词典 ↗</a>
        <a class="btn sm" target="_blank" rel="noopener" href="https://www.bing.com/search?q=${encodeURIComponent(w)}+意思">必应搜索 ↗</a></div>`;
    function drawHist() {
        TB.html('dhist', hist.length ? hist.map(w => `<span class="chip"><button data-w="${TB.esc(w)}" style="color:var(--text-primary)">${TB.esc(w)}</button></span>`).join('') : '<div class="panel-hint">暂无记录</div>');
        TB.$$('[data-w]').forEach(b => b.addEventListener('click', () => { TB.setVal('dword', b.dataset.w); query(); }));
    }
    async function query() {
        const w = TB.val('dword').trim().toLowerCase().replace(/[^a-z\- ]/g, '');
        if (!w) { TB.toast('请输入英文单词'); return; }
        hist = [w].concat(hist.filter(x => x !== w)).slice(0, 12); TB.save('toolbox-dict-hist', hist); drawHist();
        audioUrl = '';
        let html = `<div style="font-size:24px;font-weight:700;margin-bottom:6px">${TB.esc(w)}</div>`;
        let found = false;
        try {
            const res = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w));
            if (res.ok) {
                const d = (await res.json())[0];
                if (d) {
                    found = true;
                    const ph = d.phonetic || (d.phonetics || []).find(p => p.text);
                    audioUrl = (d.phonetics || []).find(p => p.audio)?.audio || '';
                    html += `<div style="color:var(--text-tertiary);font-size:13px;margin-bottom:10px">${TB.esc(ph?.text || (ph || ''))} ${audioUrl ? '· 点击「朗读」可发音' : ''}</div>`;
                    (d.meanings || []).forEach(m => {
                        html += `<div class="tag">${TB.esc(m.partOfSpeech)}</div>`;
                        html += m.definitions.slice(0, 4).map((x, i) => `<div class="kv"><span>${i + 1}. ${TB.esc(x.definition)}</span></div>` + (x.example ? `<div class="panel-hint">例：${TB.esc(x.example)}</div>` : '')).join('');
                    });
                    html += `<div class="notice">在线词典结果（英文释义） · FCC 词典 API</div>`;
                }
            }
        } catch (e) {}
        if (!found) {
            if (LOCAL[w]) { html += `<div class="result-box">${TB.esc(LOCAL[w])}</div><div class="notice">来自内置常用词库（离线可用）</div>`; }
            else html += `<div class="notice">内置词库暂未收录该词，可通过下方外链查询完整释义。</div>`;
        }
        TB.html('dout', html + extLinks(w));
    }
    document.getElementById('dword').addEventListener('keydown', e => { if (e.key === 'Enter') query(); });
    document.getElementById('dgo').addEventListener('click', query);
    document.getElementById('dspeak').addEventListener('click', () => {
        if (audioUrl) { new Audio(audioUrl).play().catch(() => TB.toast('音频播放失败')); return; }
        if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(TB.val('dword')); u.lang = 'en-US'; speechSynthesis.speak(u); }
        else TB.toast('当前浏览器不支持朗读');
    });
    drawHist(); query();
})();
