(function () {
    const GROUPS = [
        ['代数', [['完全平方', '(a ± b)² = a² ± 2ab + b²'], ['平方差', 'a² − b² = (a + b)(a − b)'],
            ['立方和差', 'a³ ± b³ = (a ± b)(a² ∓ ab + b²)'], ['一元二次求根', 'x = (−b ± √(b² − 4ac)) / (2a)'],
            ['等比数列求和', 'Sₙ = a₁(1 − qⁿ) / (1 − q)，q ≠ 1'], ['等差数列求和', 'Sₙ = n(a₁ + aₙ) / 2']]],
        ['几何', [['圆', '周长 C = 2πr，面积 S = πr²'], ['三角形', '面积 S = ½ × 底 × 高'],
            ['勾股定理', 'a² + b² = c²（直角三角形）'], ['长方体', 'V = abc，表面积 = 2(ab + bc + ca)'],
            ['球', 'V = (4/3)πr³，S = 4πr²'], ['正弦定理', 'a / sin A = b / sin B = c / sin C']]],
        ['三角函数', [['基本关系', 'sin²θ + cos²θ = 1'], ['和角公式', 'sin(α ± β) = sinα cosβ ± cosα sinβ'],
            ['余弦和角', 'cos(α ± β) = cosα cosβ ∓ sinα sinβ'], ['二倍角', 'sin2θ = 2sinθcosθ，cos2θ = cos²θ − sin²θ'],
            ['余弦定理', 'c² = a² + b² − 2ab cos C']]],
        ['微积分', [['幂函数导数', '(xⁿ)′ = n xⁿ⁻¹'], ['乘积求导', '(uv)′ = u′v + uv′'],
            ['链式法则', '(f(g(x)))′ = f′(g(x)) · g′(x)'], ['幂函数积分', '∫xⁿ dx = xⁿ⁺¹/(n+1) + C，n ≠ −1'],
            ['牛顿-莱布尼茨', '∫ₐᵇ f(x)dx = F(b) − F(a)']]],
        ['概率统计', [['期望', 'E(X) = Σ xᵢ pᵢ'], ['方差', 'Var(X) = E(X²) − [E(X)]²'],
            ['组合数', 'C(n,k) = n! / (k!(n−k)!)'], ['排列数', 'A(n,k) = n! / (n−k)!'],
            ['平均数', 'x̄ = (x₁ + … + xₙ) / n'], ['贝叶斯', 'P(A|B) = P(B|A)P(A) / P(B)']]],
        ['物理常用', [['速度', 'v = s / t'], ['牛顿第二定律', 'F = ma'], ['动能', 'Eₖ = ½mv²'],
            ['欧姆定律', 'U = IR'], ['功率', 'P = W / t = UI'], ['质能方程', 'E = mc²']]]
    ];
    TB.mount(`<div class="panel">
        <div class="inline-form"><div class="form-row" style="flex:2"><label>搜索公式</label><input class="inp" id="mfq" placeholder="输入关键词，如 勾股、导数、圆"></div></div>
        <div class="btn-row"><button class="btn" id="mfclear"><i class="fa-solid fa-eraser"></i> 清除搜索</button></div>
        <div class="panel-hint">点击任意公式即可复制，适合写笔记、做作业时快速查找。</div></div>
        <div id="mfout"></div>`);
    function draw() {
        const q = TB.val('mfq').trim().toLowerCase();
        let total = 0;
        TB.html('mfout', GROUPS.map(([name, items]) => {
            const list = items.filter(([k, v]) => !q || k.toLowerCase().includes(q) || v.toLowerCase().includes(q) || name.includes(q));
            if (!list.length) return '';
            total += list.length;
            return `<div class="panel"><div class="panel-title"><i class="fa-solid fa-square-root-variable"></i> ${name}</div>` +
                list.map(([k, v]) => `<div class="list-item" data-f="${TB.esc(k + '：' + v)}" style="cursor:pointer"><span class="tag">${TB.esc(k)}</span><code class="grow" style="font-size:13px">${TB.esc(v)}</code><i class="fa-solid fa-copy" style="color:var(--text-tertiary)"></i></div>`).join('') + '</div>';
        }).join('') || '<div class="panel"><div class="panel-hint">没有匹配的公式</div></div>');
        TB.$$('[data-f]').forEach(el => el.addEventListener('click', () => TB.copy(el.dataset.f)));
    }
    document.getElementById('mfq').addEventListener('input', draw);
    document.getElementById('mfclear').addEventListener('click', () => { TB.setVal('mfq', ''); draw(); });
    draw();
})();
