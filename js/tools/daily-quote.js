(function () {
    const Q = [
        ['生活不是等待暴风雨过去，而是学会在雨中跳舞。','佚名'],['千里之行，始于足下。','老子'],
        ['Stay hungry, stay foolish.','Steve Jobs'],['我们都在阴沟里，但仍有人仰望星空。','奥斯卡·王尔德'],
        ['机会总是留给有准备的人。','巴斯德'],['不积跬步，无以至千里。','荀子'],
        ['The only way to do great work is to love what you do.','Steve Jobs'],['知者不惑，仁者不忧，勇者不惧。','孔子'],
        ['凡是过往，皆为序章。','莎士比亚'],['简单是可靠的先决条件。','Edsger Dijkstra'],
        ['今天的努力，是明天的底气。','佚名'],['Talk is cheap. Show me the code.','Linus Torvalds'],
        ['天行健，君子以自强不息。','周易'],['种一棵树最好的时间是十年前，其次是现在。','佚名'],
        ['Success is not final, failure is not fatal.','丘吉尔'],['学而不思则罔，思而不学则殆。','孔子'],
        ['把复杂留给自己，把简单留给用户。','产品格言'],['星光不问赶路人，时光不负有心人。','佚名'],
        ['Simplicity is the soul of efficiency.','Austin Freeman'],['路漫漫其修远兮，吾将上下而求索。','屈原'],
        ['做正确的事，比把事做正确更重要。','彼得·德鲁克'],['细节里藏着魔鬼，也藏着天使。','佚名'],
        ['Code is like humor. When you have to explain it, it is bad.','Cory House'],['己所不欲，勿施于人。','孔子'],
        ['每一个不曾起舞的日子，都是对生命的辜负。','尼采'],['慢慢来，比较快。','佚名'],
        ['想象力比知识更重要。','爱因斯坦'],['怕什么真理无穷，进一寸有一寸的欢喜。','胡适'],
        ['Done is better than perfect.','Sheryl Sandberg'],['山不让尘，川不辞盈。','张华']
    ];
    TB.mount(`
        <div class="panel" style="text-align:center;padding:32px 20px">
            <div style="font-size:40px;color:var(--accent);opacity:.5"><i class="fa-solid fa-quote-left"></i></div>
            <div id="qtext" style="font-size:22px;font-weight:600;line-height:1.8;margin:14px auto;max-width:640px">--</div>
            <div id="qauthor" style="color:var(--text-tertiary);font-size:14px">--</div>
            <div class="btn-row" style="justify-content:center;margin-top:22px">
                <button class="btn primary" id="qnext"><i class="fa-solid fa-shuffle"></i> 换一句</button>
                <button class="btn" id="qcopy"><i class="fa-solid fa-copy"></i> 复制</button>
                <button class="btn" id="qfav"><i class="fa-regular fa-bookmark"></i> 收藏这句</button>
            </div>
        </div>
        <div class="panel">
            <div class="panel-title"><i class="fa-solid fa-bookmark"></i> 我收藏的句子</div>
            <div id="qlist"></div>
        </div>`);
    let cur = null, favs = TB.load('toolbox-quote-favs', []);
    function show() {
        cur = Q[TB.randomInt(0, Q.length - 1)];
        TB.html('qtext', '「' + TB.esc(cur[0]) + '」');
        TB.html('qauthor', '— ' + TB.esc(cur[1]));
        document.getElementById('qfav').innerHTML = favs.some(x => x[0] === cur[0]) ? '<i class="fa-solid fa-bookmark"></i> 取消收藏' : '<i class="fa-regular fa-bookmark"></i> 收藏这句';
    }
    function drawFavs() {
        TB.html('qlist', favs.length ? favs.map((x, i) => `<div class="list-item"><span class="grow">${TB.esc(x[0])} <span style="color:var(--text-tertiary);font-size:12px">— ${TB.esc(x[1])}</span></span><button class="btn sm" data-del="${i}">移除</button></div>`).join('') : '<div class="panel-hint">还没有收藏的句子</div>');
        TB.$$('[data-del]').forEach(b => b.addEventListener('click', () => { favs.splice(Number(b.dataset.del), 1); TB.save('toolbox-quote-favs', favs); drawFavs(); show(); }));
    }
    document.getElementById('qnext').addEventListener('click', show);
    document.getElementById('qcopy').addEventListener('click', () => TB.copy(cur[0] + ' —— ' + cur[1]));
    document.getElementById('qfav').addEventListener('click', () => {
        const i = favs.findIndex(x => x[0] === cur[0]);
        if (i >= 0) { favs.splice(i, 1); TB.toast('已取消收藏'); }
        else { favs.unshift(cur); TB.toast('已收藏'); }
        TB.save('toolbox-quote-favs', favs); drawFavs(); show();
    });
    drawFavs(); show();
})();
