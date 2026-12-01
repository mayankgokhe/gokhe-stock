const account = document.querySelector('#account')
  , risk = document.querySelector('#risk');
const themeToggle = document.querySelector('.theme-toggle');
function setTheme(theme) {
    const isLight = theme === 'light';
    document.documentElement.dataset.theme = isLight ? 'light' : 'dark';
    themeToggle.innerHTML = `<span aria-hidden="true">${isLight ? '☾' : '☼'}</span>`;
    themeToggle.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} mode`);
    themeToggle.title = `Switch to ${isLight ? 'dark' : 'light'} mode`;
    document.querySelector('meta[name="theme-color"]').content = isLight ? '#f5f8fc' : '#0b1220';
    try { localStorage.setItem('gokhe-stock-theme', isLight ? 'light' : 'dark'); } catch {}
}
setTheme(document.documentElement.dataset.theme || 'dark');
themeToggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const rupees = n => '₹' + Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});
function updateRisk() {
    const a = +account.value
      , r = +risk.value;
    document.querySelector('#account-value').textContent = money(a);
    document.querySelector('#risk-value').textContent = r + '%';
    document.querySelector('#risk-result').textContent = rupees(a * r / 100);
    document.querySelector('#breakdown-account').textContent = money(a);
    document.querySelector('#breakdown-risk').textContent = r + '%';
    document.querySelector('#risk-meter-fill').style.width = Math.min(100, r / 3 * 100) + '%'
}
account.addEventListener('input', updateRisk);
risk.addEventListener('input', updateRisk);
const lessons = {
    trading: {
        title: 'Trading, in plain English.',
        intro: 'Trading means buying and selling financial assets with the aim of managing price changes over time. A market is where those transactions meet.',
        points: [['01', 'Buyers and sellers', 'Every trade has two sides. Prices move as people place orders at different levels.'], ['02', 'Different time horizons', 'Some people trade within a day; others hold for weeks. The timeframe changes the risks and decisions.'], ['03', 'Learn before acting', 'Markets are uncertain. Education can help you ask better questions, but it cannot remove risk.']]
    },
    orders: {
        title: 'How orders meet the market.',
        intro: 'A quote shows what buyers are willing to pay and what sellers are willing to accept. The gap between those prices is one cost of trading.',
        points: [['01', 'Bid meets ask', 'The bid is a buyer’s offer. The ask is a seller’s offer. The spread is the difference between them.'], ['02', 'Order types matter', 'A market order prioritizes execution; a limit order sets a price boundary but may not execute.'], ['03', 'Liquidity can change', 'A liquid market usually has more participants and tighter spreads. Conditions can shift quickly.']]
    },
    risk: {
        title: 'Start with what you can lose.',
        intro: 'Risk management is the practice of deciding how much uncertainty you can tolerate before entering a hypothetical trade.',
        points: [['01', 'Set a limit', 'A risk budget defines a maximum hypothetical loss. It cannot guarantee that losses stay within that amount.'], ['02', 'Size follows risk', 'Position size can be linked to the distance between an entry and an exit level.'], ['03', 'Stay consistent', 'A written plan helps separate decisions made in advance from reactions made under pressure.']]
    }
};
document.querySelectorAll('[data-lesson]').forEach(link => link.addEventListener('click', () => {
    const d = lessons[link.dataset.lesson];
    document.querySelector('#detail-title').textContent = d.title;
    document.querySelector('#detail-intro').textContent = d.intro;
    document.querySelector('#detail-points').innerHTML = d.points.map(p => `<div><span>${p[0]}</span><p><strong>${p[1]}</strong><br>${p[2]}</p></div>`).join('')
}
));
const quiz = [{
    q: 'What does a bid price represent?',
    a: ['The price a buyer is willing to pay', 'The price a seller is asking', 'The average price over a year'],
    c: 0,
    n: 'A bid is the highest price a buyer currently offers.'
}, {
    q: 'What is the spread?',
    a: ['The difference between bid and ask', 'A fee charged once per year', 'The change in price over a month'],
    c: 0,
    n: 'The spread is the gap between the current bid and ask.'
}, {
    q: 'What does a stop order do?',
    a: ['Guarantees a specific exit price', 'Becomes a market order when its trigger is reached', 'Removes risk from a trade'],
    c: 1,
    n: 'A stop order triggers a market order; its execution price is not guaranteed.'
}];
let qi = 0;
function renderQuiz() {
    const q = quiz[qi];
    document.querySelector('#question').textContent = q.q;
    document.querySelector('#quiz-count').textContent = '0' + (qi + 1) + ' / 03';
    document.querySelector('#feedback').textContent = '';
    document.querySelector('#next-question').hidden = true;
    document.querySelector('#answers').innerHTML = q.a.map( (x, i) => `<button data-answer="${i}">${x}</button>`).join('');
    document.querySelectorAll('#answers button').forEach(b => b.addEventListener('click', () => {
        document.querySelectorAll('#answers button').forEach(x => x.disabled = true);
        const ok = +b.dataset.answer === q.c;
        b.classList.add(ok ? 'correct' : 'incorrect');
        if (!ok)
            document.querySelector(`#answers button[data-answer="${q.c}"]`).classList.add('correct');
        document.querySelector('#feedback').textContent = q.n;
        document.querySelector('#next-question').hidden = false;
        document.querySelector('#next-question').textContent = qi === quiz.length - 1 ? 'Try again ↺' : 'Next question →'
    }
    ))
}
document.querySelector('#next-question').addEventListener('click', () => {
    qi = (qi + 1) % quiz.length;
    renderQuiz()
}
);
renderQuiz();
document.querySelector('.menu-toggle').addEventListener('click', () => document.querySelector('.topbar').classList.toggle('nav-open'));

// Live NSE quote paper-trading practice. Quotes come from the local Groww proxy;
// all order fills and balances remain virtual and are stored only in this browser.
const marketAssets = [{
    id: 'NSE_RELIANCE',
    name: 'Reliance Industries',
    symbol: 'RELIANCE'
}, {
    id: 'NSE_TCS',
    name: 'Tata Consultancy Services',
    symbol: 'TCS'
}, {
    id: 'NSE_HDFCBANK',
    name: 'HDFC Bank',
    symbol: 'HDFCBANK'
}, {
    id: 'NSE_INFOSYS',
    name: 'Infosys',
    symbol: 'INFY'
}, {
    id: 'NSE_SBIN',
    name: 'State Bank of India',
    symbol: 'SBIN'
}];
const market = {
    cash: 100000,
    selected: marketAssets[0].id,
    holdings: {},
    history: [],
    quotes: {},
    lastUpdate: null,
    connected: false,
    loading: false
};
try {
    const saved = JSON.parse(localStorage.getItem('marketwise-groww-paper-account') || 'null');
    if (saved) {
        market.cash = saved.cash ?? market.cash;
        market.selected = saved.selected ?? market.selected;
        market.holdings = saved.holdings ?? market.holdings;
        market.history = saved.history ?? market.history
    }
} catch {}
function persistMarket() {
    try {
        localStorage.setItem('marketwise-groww-paper-account', JSON.stringify({
            cash: market.cash,
            selected: market.selected,
            holdings: market.holdings,
            history: market.history
        }))
    } catch {}
}
const inr = (n, decimals=2) => '₹' + Number(n).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
});
function assetById(id) {
    return marketAssets.find(a => a.id === id)
}
function quotePrice(id) {
    const q = market.quotes[id];
    const price = typeof q === "object" && q !== null ? Number(q.ltp) : Number(q);
    return Number.isFinite(price) && price > 0 ? price : null
}
function renderMarket() {
    const list = document.querySelector('#asset-list');
    list.innerHTML = marketAssets.map(a => {
        const price = quotePrice(a.id);
        return `<button class="asset-row ${a.id === market.selected ? 'active' : ''}" data-asset="${a.id}"><span class="asset-name"><strong>${a.symbol}</strong><small>NSE · ${a.name}</small></span><span class="asset-price">${price === null ? '—' : inr(price)}<small>LIVE LTP</small></span></button>`
    }
    ).join('');
    list.querySelectorAll('[data-asset]').forEach(b => b.addEventListener('click', () => {
        market.selected = b.dataset.asset;
        const a = assetById(market.selected);
        document.querySelector('#selected-name').textContent = a.symbol;
        document.querySelector('#selected-price').textContent = quotePrice(a.id) === null ? 'Waiting…' : inr(quotePrice(a.id));
        document.querySelector('#trade-message').textContent = 'Paper trades use virtual cash only.';
        document.querySelector('#trade-message').classList.remove('error');
        renderMarket()
    }
    ));
    const selected = assetById(market.selected)
      , price = quotePrice(selected.id);
    document.querySelector('#selected-name').textContent = selected.symbol;
    document.querySelector('#selected-price').textContent = price === null ? 'Waiting…' : inr(price);
    const holdings = Object.entries(market.holdings).filter( ([,h]) => h.quantity > 0);
    let marketValue = 0
      , openPnl = 0;
    document.querySelector('#holdings-list').innerHTML = holdings.length ? holdings.map( ([id,h]) => {
        const a = assetById(id)
          , last = quotePrice(id)
          , value = last === null ? h.cost : last * h.quantity
          , pnl = last === null ? 0 : value - h.cost;
        marketValue += value;
        openPnl += pnl;
        return `<div class="holding-row"><span>${a.symbol}<small>${h.quantity} shares · avg ${inr(h.cost / h.quantity)}</small></span><strong>${inr(value)}<small class="${pnl >= 0 ? 'pnl-positive' : 'pnl-negative'}">${last === null ? 'Quote unavailable' : `${pnl >= 0 ? '+' : ''}${inr(pnl)}`}</small></strong></div>`
    }
    ).join('') : '<div class="holdings-empty">No holdings yet. Buy a share with virtual cash to start.</div>';
    document.querySelector('#holding-count').textContent = `${holdings.length} ${holdings.length === 1 ? 'stock' : 'stocks'}`;
    document.querySelector('#cash-value').textContent = inr(market.cash);
    document.querySelector('#pnl-value').textContent = (openPnl >= 0 ? '+' : '') + inr(openPnl);
    document.querySelector('#pnl-value').className = openPnl >= 0 ? 'pnl-positive' : 'pnl-negative';
    document.querySelector('#portfolio-value').textContent = inr(market.cash + marketValue);
    const hist = document.querySelector('#trade-history-list');
    hist.innerHTML = market.history.length ? `<table class="history-table"><thead><tr><th>TYPE</th><th>STOCK</th><th>QTY</th><th>VIRTUAL FILL</th><th>TOTAL</th><th>TIME</th></tr></thead><tbody>${market.history.map(t => `<tr><td class="${t.type === 'BUY' ? 'buy-text' : 'sell-text'}">${t.type}</td><td>${t.symbol}</td><td>${t.quantity}</td><td>${inr(t.price)}</td><td>${inr(t.total)}</td><td>${t.time}</td></tr>`).join('')}</tbody></table>` : '<div class="history-empty">Your paper trades will appear here.</div>';
    const status = document.querySelector('#feed-status')
      , feedTime = document.querySelector('#feed-time');
    if (market.lastUpdate) {
        status.innerHTML = market.connected ? '<i></i> GROWW FEED CONNECTED' : '<i></i> QUOTES MAY BE STALE';
        status.classList.toggle('feed-live', market.connected);
        feedTime.textContent = `Last quote received ${new Date(market.lastUpdate).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })} IST${market.connected ? ' · Refreshing every 3 seconds.' : ' · ' + (market.error || 'Retrying…')}`
    } else if (!market.loading) {
        status.innerHTML = '<i></i> WAITING FOR FEED';
        status.classList.remove('feed-live');
        feedTime.textContent = market.error || 'Waiting for Groww quotes…'
    }
}
async function refreshGrowwQuotes() {
    if (market.loading)
        return;
    market.loading = true;
    try {
        const response = await fetch('/api/quotes', {
            cache: 'no-store'
        });
        const data = await response.json();
        if (!response.ok || data.status !== 'SUCCESS')
            throw new Error(data.message || 'Unable to get Groww quotes.');
        for (const [symbol,ltp] of Object.entries(data.quotes || {})) {
            if (Number.isFinite(Number(ltp)))
                market.quotes[symbol] = Number(ltp)
        }
        market.lastUpdate = data.asOf;
        market.connected = true;
        market.error = null;
        persistMarket()
    } catch (e) {
        market.connected = false;
        market.error = e.message === 'Failed to fetch' ? 'Start the local server and set your Groww API access token.' : e.message
    } finally {
        market.loading = false;
        renderMarket()
    }
}                                               
function executePaperTrade(type) {
    const a = assetById(market.selected)
      , price = quotePrice(a.id)
      , qty = Number(document.querySelector('#trade-quantity').value)
      , msg = document.querySelector('#trade-message');
    msg.classList.remove('error');
    if (!Number.isInteger(qty) || qty < 1) {
        msg.textContent = 'Enter a whole number of at least 1.';
        msg.classList.add('error');
        return
    }
    if (price === null) {
        msg.textContent = 'Waiting for a live Groww quote before accepting paper trades.';
        msg.classList.add('error');
        return
    }
    const total = price * qty;
    market.holdings[a.id] ??= {
        quantity: 0,
        cost: 0
    };
    const h = market.holdings[a.id];
    if (type === 'BUY') {
        if (total > market.cash) {
            msg.textContent = 'Not enough virtual cash for this paper order.';
            msg.classList.add('error');
            return
        }
        market.cash -= total;
        h.quantity += qty;
        h.cost += total
    } else {
        if (qty > h.quantity) {
            msg.textContent = 'You do not have that many shares to sell.';
            msg.classList.add('error');
            return
        }
        const avg = h.cost / h.quantity;
        h.quantity -= qty;
        h.cost -= avg * qty;
        market.cash += total;
        if (h.quantity === 0)
            delete market.holdings[a.id]
    }
    market.history.unshift({
        type,
        symbol: a.symbol,
        quantity: qty,
        price,
        total,
        time: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        })
    });
    msg.textContent = `${type === 'BUY' ? 'Bought' : 'Sold'} ${qty} ${qty === 1 ? 'share' : 'shares'} of ${a.symbol} using virtual cash.`;
    persistMarket();
    renderMarket()
}
document.querySelector('#buy-button').addEventListener('click', () => executePaperTrade('BUY'));
document.querySelector('#sell-button').addEventListener('click', () => executePaperTrade('SELL'));
document.querySelector('#reset-paper').addEventListener('click', () => {
    market.cash = 100000;
    market.selected = marketAssets[0].id;
    market.holdings = {};
    market.history = [];
    document.querySelector('#trade-quantity').value = 1;
    document.querySelector('#trade-message').textContent = 'Practice account reset to ₹1,00,000.';
    persistMarket();
    renderMarket()
}
);
renderMarket();
refreshGrowwQuotes();
setInterval(refreshGrowwQuotes, 3000);


// Reveal content as it enters and leaves the viewport so it animates on both
// downward and upward scrolls. Reduced-motion preferences keep everything still.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(
    ".section-heading, .lesson-card, .detail-layout > div, .chart-guide-copy, .candle-card, .tool-card, .quiz-wrap > div, .quiz-card, .terms details, .about-card, .closing-inner, .trade-history, .market-panel, .portfolio-panel"
);
if ("IntersectionObserver" in window && !reduceMotion) {
    document.documentElement.classList.add("has-scroll-reveal");
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
    }, { threshold: 0.14, rootMargin: "0px 0px -30px 0px" });
    revealTargets.forEach((element, index) => {
        element.classList.add("scroll-reveal");
        if (element.matches(".lesson-card, .terms details, .detail-layout > div, .chart-guide-copy, .quiz-wrap > div")) {
            element.style.setProperty("--reveal-delay", `${(index % 3) * 75}ms`);
        }
        revealObserver.observe(element);
    });
} else {
    revealTargets.forEach(element => element.classList.add("is-visible"));
}

// Pointer-driven perspective adds a restrained 3D feel to the chart and cards.
const tiltTargets = document.querySelectorAll(
    ".hero-art, .lesson-card, .tool-result, .candle-card, .about-card, .market-panel, .portfolio-panel, .quiz-card, .trade-history"
);
const clampTilt = (value, max) => Math.min(max, Math.max(-max, value));
if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    tiltTargets.forEach(target => {
        target.addEventListener("pointermove", event => {
            const bounds = target.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            target.style.setProperty("--pointer-x", `${clampTilt(y * -12, 7)}deg`);
            target.style.setProperty("--pointer-y", `${clampTilt(x * 14, 8)}deg`);
        });
        target.addEventListener("pointerleave", () => {
            target.style.setProperty("--pointer-x", "0deg");
            target.style.setProperty("--pointer-y", "0deg");
        });
    });
}

// Give cards a small scroll depth shift without adding a heavy 3D library.
let depthFrame = 0;
function updateScrollDepth() {
    depthFrame = 0;
    const viewport = window.innerHeight || 1;
    document.querySelectorAll(".lesson-card, .tool-card, .quiz-card, .market-panel, .portfolio-panel, .trade-history").forEach(card => {
        const rect = card.getBoundingClientRect();
        const distance = Math.min(1, Math.abs((rect.top + rect.height / 2 - viewport / 2) / (viewport / 2)));
        card.style.setProperty("--scroll-angle", `${(0.5 - distance) * 3}deg`);
        card.style.setProperty("--scroll-depth", `${(1 - distance) * 10}px`);
    });
}
if (!reduceMotion) {
    window.addEventListener("scroll", () => {
        if (!depthFrame) depthFrame = window.requestAnimationFrame(updateScrollDepth);
    }, { passive: true });
    window.addEventListener("resize", () => {
        if (!depthFrame) depthFrame = window.requestAnimationFrame(updateScrollDepth);
    }, { passive: true });
    updateScrollDepth();
}
