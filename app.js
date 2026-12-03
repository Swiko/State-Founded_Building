// ============================================================
// SYSTEMIC CAPEX SIMULATOR — Academic / policy dashboard tone
// ============================================================

const COLS = 8, ROWS = 6, MAX_YEARS = 6;

const COMMITTEES = {
    human:    { name: 'Dr. Elena Voss', role: 'Human Development', avatar: '🧠' },
    industry: { name: 'Marcus Chen',    role: 'Industry',          avatar: '🏭' },
    logistics:{ name: 'Sofia Reyes',    role: 'Infrastructure',    avatar: '⚡' },
    treasury: { name: 'Director Hale',  role: 'Treasury',          avatar: '💰' },
    chief:    { name: 'Amira Okonkwo',  role: 'Chief of Staff',    avatar: '📋' },
    you:      { name: 'Decision unit',  role: 'National Development', avatar: '▣' }
};

const PRESETS = {
    balanced: {
        label: 'Balanced programme',
        desc: 'Neutral baseline. Examine sequencing without inherited structural imbalance.',
        stats: { hc: 36, ic: 36, lu: 36 }, budget: 150, pop: 1.0
    },
    industrial: {
        label: 'Industrial priority',
        desc: 'Inherited productive bias: elevated industrial capacity, weaker human capital and networks — typical path to bottleneck and retention failure.',
        stats: { hc: 28, ic: 48, lu: 30 }, budget: 145, pop: 0.95
    },
    networks: {
        label: 'Networks first',
        desc: 'Corridor and utility priority: stronger logistics, moderate human capital, lagging industry. Higher shock resilience, slower early revenue.',
        stats: { hc: 34, ic: 28, lu: 46 }, budget: 150, pop: 1.0
    }
};

let selectedPreset = 'balanced';

const BUILDINGS = [
    { id:'hospital', name:'Hospital', icon:'🏥', cost:26, category:'civic',
      classification: 'Social Infrastructure — Demographic & Shock Resilience',
      effects:{hc:18,ic:0,lu:-2}, short:'+HC 18', tags:['health','civic'], committee:'human',
      desc:'Human Development: Regional medical capacity raises labour productivity, formal participation, and shock resilience of the demographic base.',
      notes:'Human capital multiplies effective tax take. Spatial complementarity with housing and water works.',
      risks:'Marginal utility load. Adjacent heavy industry offsets health and retention gains.' },
    { id:'university', name:'University', icon:'🎓', cost:24, category:'civic',
      classification: 'R&D and Skill Formation — Productivity Multiplier',
      effects:{hc:14,ic:5,lu:0}, short:'+HC 14, +IC 5', tags:['education','civic'], committee:'human',
      desc:'Human Development: Tertiary capacity and applied research expand the skill pool that constrains industrial productivity.',
      notes:'Complements tech-oriented productive assets. Without local demand, skills exit the region.',
      risks:'High capital intensity; delayed payoff if industrial absorption is weak.' },
    { id:'school', name:'School Cluster', icon:'🏫', cost:12, category:'civic',
      classification: 'Basic Human Capital — Long-term Fiscal Base',
      effects:{hc:9,ic:1,lu:0}, short:'+HC 9', tags:['education','civic'], committee:'human',
      desc:'Human Development: Foundational education expands the long-run labour and fiscal base at relatively low unit cost.',
      notes:'Efficient early human-capital allocation. Align spatially with housing.',
      risks:'Limited near-term industrial return in isolation.' },
    { id:'housing', name:'Housing Block', icon:'🏠', cost:14, category:'civic',
      classification: 'Urbanisation Asset — Increases Network Load',
      effects:{hc:7,ic:0,lu:-1,pop:0.3}, short:'+HC 7, +Pop', tags:['housing','civic'], committee:'human',
      desc:'Human Development: Housing expands the population base for taxation, but raises load on power, water, and transport networks.',
      notes:'Requires co-located social infrastructure and utilities. Productive capacity nearby generates negative externalities.',
      risks:'Network stress. Pollution from adjacent industry reduces human capital and retention.' },
    { id:'park', name:'City Park', icon:'🌳', cost:9, category:'civic',
      classification: 'Environmental & Social Externality',
      effects:{hc:5,ic:0,lu:0}, short:'+HC 5', tags:['park','civic'], committee:'human',
      desc:'Human Development: Liveability amenities buffer industrial externalities and support demographic retention.',
      notes:'Low-cost human-capital support; useful spatial buffer between housing and industry.',
      risks:'No direct output contribution.' },
    { id:'factory', name:'Heavy Factory', icon:'🏭', cost:28, category:'industry',
      classification: 'Productive Capacity — Primary Output',
      effects:{hc:-5,ic:22,lu:3}, short:'+IC 22, −HC 5', tags:['factory','industry'], committee:'industry',
      desc:'Industry: Core production asset. Market conversion of output depends on network throughput; skills constrain realised productivity.',
      notes:'Requires power, corridors, ports, and distribution. Classic failure mode: capacity without hinterland networks.',
      risks:'Negative externalities on nearby housing. Weak logistics leave capacity stranded.' },
    { id:'techpark', name:'Tech Park', icon:'🔬', cost:30, category:'industry',
      classification: 'Productive Capacity — Higher-Value Output',
      effects:{hc:5,ic:16,lu:2}, short:'+IC 16, +HC 5', tags:['tech','industry'], committee:'industry',
      desc:'Industry: Higher-value productive capacity that both demands and reinforces skill formation.',
      notes:'Complements university assets and power. Lower environmental externality than heavy industry.',
      risks:'Capital-intensive; ineffective without skilled labour supply.' },
    { id:'warehouse', name:'Warehouse', icon:'📦', cost:14, category:'industry',
      classification: 'Distribution Capacity — Market Access',
      effects:{hc:0,ic:7,lu:7}, short:'+IC 7, +LU 7', tags:['logistics','industry'], committee:'industry',
      desc:'Industry: Distribution capacity in the conversion chain from production to realised sales.',
      notes:'Strong complementarity with factories and ports.',
      risks:'Moderate returns in isolation.' },
    { id:'refinery', name:'Refinery', icon:'🛢️', cost:32, category:'industry',
      classification: 'Productive Capacity — Energy & Feedstock',
      effects:{hc:-7,ic:12,lu:10}, short:'+IC 12, +LU 10, −HC 7', tags:['factory','industry'], committee:'industry',
      desc:'Industry: Energy and feedstock processing. Simultaneous lift to output and utilities at a human-capital cost.',
      notes:'Relevant when both industrial capacity and networks lag. Separate from housing.',
      risks:'Material human-capital penalty and retention risk.' },
    { id:'power', name:'Power Plant', icon:'⚡', cost:24, category:'infra',
      classification: 'Core Network — Energy Backbone',
      effects:{hc:-2,ic:4,lu:20}, short:'+LU 20', tags:['power','infra'], committee:'logistics',
      desc:'Infrastructure: Generation capacity is the backbone of value conversion. Under-sized grids are the standard constraint when industry expands faster than networks.',
      notes:'Highest pure logistics contribution. Adjacent productive assets gain efficiency. Critical path to stress-test threshold ≥ 50%.',
      risks:'Endogenous depreciation accelerates if load continues to outpace further network investment.' },
    { id:'port', name:'Cargo Port', icon:'🚢', cost:26, category:'infra',
      classification: 'Core Network — Trade & Corridor Node',
      effects:{hc:0,ic:9,lu:14}, short:'+LU 14, +IC 9', tags:['port','infra'], committee:'logistics',
      desc:'Infrastructure: Export and inter-regional node. Without roads, power, and labour hinterland, the asset risks white-elephant status.',
      notes:'Synergy with factories and distribution capacity.',
      risks:'High capital cost; sequence with supporting networks.' },
    { id:'road', name:'Highway Hub', icon:'🛣️', cost:11, category:'infra',
      classification: 'Core Network — Internal Connectivity',
      effects:{hc:0,ic:2,lu:10}, short:'+LU 10', tags:['road','infra'], committee:'logistics',
      desc:'Infrastructure: Corridor connectivity. Cost-efficient logistics lift; productive assets gain from co-location.',
      notes:'Early-cycle resilience and industrial adjacency bonus.',
      risks:'Limited ceiling as a standalone intervention.' },
    { id:'water', name:'Water Works', icon:'💧', cost:16, category:'infra',
      classification: 'Core Network — Water & Sanitation',
      effects:{hc:5,ic:0,lu:11}, short:'+LU 11, +HC 5', tags:['water','infra'], committee:'logistics',
      desc:'Infrastructure: Water and sanitation support both human-capital outcomes and network reliability — frequently under-weighted relative to visible productive assets.',
      notes:'Spatial complementarity with housing and hospitals.',
      risks:'Low downside risk.' },
    { id:'metro', name:'Metro Line', icon:'🚇', cost:20, category:'infra',
      classification: 'Core Network — Labour Mobility',
      effects:{hc:4,ic:2,lu:12}, short:'+LU 12, +HC 4', tags:['transit','infra'], committee:'logistics',
      desc:'Infrastructure: Labour mobility links housing to productive sites and reduces congestion pressure on road logistics.',
      notes:'Highest return near housing and industrial clusters.',
      risks:'Requires sufficient population density.' },
    { id:'airport', name:'Airport', icon:'✈️', cost:34, category:'infra',
      classification: 'Core Network — High-Cost Mobility Node',
      effects:{hc:2,ic:7,lu:12}, short:'+LU 12, +IC 7', tags:['port','infra'], committee:'logistics',
      desc:'Infrastructure: Air connectivity. High-cost node; without regional demand and ground networks it is a canonical white-elephant risk.',
      notes:'Late-cycle allocation only, with strong fiscal capacity and industrial base.',
      risks:'Very high capital cost; symbolic presence does not create traffic.' }
];

const ADJACENCY = [
    { self:'housing', near:'health',    bonus:{hc:4},  label:'Housing–Hospital complementarity' },
    { self:'housing', near:'education', bonus:{hc:3},  label:'Housing–Education complementarity' },
    { self:'housing', near:'park',      bonus:{hc:3},  label:'Housing–Amenity complementarity' },
    { self:'housing', near:'water',     bonus:{hc:3},  label:'Housing–Water complementarity' },
    { self:'housing', near:'transit',   bonus:{hc:2},  label:'Housing–Transit complementarity' },
    { self:'housing', near:'factory',   bonus:{hc:-5}, label:'Housing–Industry conflict' },
    { self:'health',  near:'water',     bonus:{hc:3},  label:'Hospital–Water complementarity' },
    { self:'health',  near:'housing',   bonus:{hc:2},  label:'Hospital–Housing complementarity' },
    { self:'factory', near:'power',     bonus:{ic:5},  label:'Factory–Power complementarity' },
    { self:'factory', near:'port',      bonus:{ic:4},  label:'Factory–Port complementarity' },
    { self:'factory', near:'road',      bonus:{ic:3},  label:'Factory–Corridor complementarity' },
    { self:'factory', near:'logistics', bonus:{ic:3},  label:'Factory–Distribution complementarity' },
    { self:'tech',    near:'education', bonus:{ic:4,hc:2}, label:'Tech–University complementarity' },
    { self:'tech',    near:'power',     bonus:{ic:3},  label:'Tech–Power complementarity' },
    { self:'port',    near:'logistics', bonus:{lu:3,ic:2}, label:'Port–Distribution complementarity' },
    { self:'port',    near:'factory',   bonus:{ic:3},  label:'Port–Factory complementarity' },
    { self:'power',   near:'factory',   bonus:{lu:2,ic:2}, label:'Power–Factory complementarity' },
    { self:'park',    near:'factory',   bonus:{hc:2},  label:'Amenity buffer vs industry' },
    { self:'park',    near:'housing',   bonus:{hc:2},  label:'Amenity–Housing complementarity' }
];

let state = {
    year: 1, budget: 150,
    stats: { hc: 36, ic: 36, lu: 36 },
    pop: 1.0, grid: [], selectedBuild: null,
    gameOver: false, builtCount: 0
};

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

function selectPreset(key) {
    selectedPreset = key;
    document.querySelectorAll('.preset-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.preset === key);
    });
    document.getElementById('preset-desc').textContent = PRESETS[key].desc;
}

function startGame() {
    document.getElementById('intro-screen').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
    init();
}

function init() {
    const p = PRESETS[selectedPreset] || PRESETS.balanced;
    state.grid = Array(COLS * ROWS).fill(null);
    state.year = 1;
    state.budget = p.budget;
    state.stats = { ...p.stats };
    state.pop = p.pop;
    state.selectedBuild = null;
    state.gameOver = false;
    state.builtCount = 0;
    renderGrid(); renderBuildMenu(); renderStats(); clearLog();
    log(`CYCLE ${state.year} [BASELINE]: ${p.label}. Industrial ROI constrained by network throughput and skill supply. Maintain indices within the viable band to avoid structural bottlenecks.`, 'info');
    document.getElementById('btn-end-year').disabled = false;
    document.getElementById('map-hint').textContent = 'Select a capital asset to evaluate systemic impact';
    updateBalanceHint();
}

function idxToRC(i) { return { r: Math.floor(i / COLS), c: i % COLS }; }
function rcToIdx(r, c) { return r * COLS + c; }
function getNeighbours(index) {
    const { r, c } = idxToRC(index);
    const result = [];
    [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc]) => {
        const nr = r+dr, nc = c+dc;
        if (nr>=0 && nr<ROWS && nc>=0 && nc<COLS) {
            const ni = rcToIdx(nr,nc);
            if (state.grid[ni]) result.push({ cell: state.grid[ni] });
        }
    });
    return result;
}
function computeAdjacency(placedDef, index) {
    const neighbours = getNeighbours(index);
    const bonuses = [];
    let total = { hc:0, ic:0, lu:0 };
    const selfTags = placedDef.tags || [];
    neighbours.forEach(({ cell }) => {
        const nearTags = cell.tags || [];
        ADJACENCY.forEach(rule => {
            const match = (selfTags.includes(rule.self) && nearTags.includes(rule.near)) ||
                          (selfTags.includes(rule.near) && nearTags.includes(rule.self));
            if (match && !bonuses.find(b => b.label === rule.label)) {
                bonuses.push({ label: rule.label, bonus: rule.bonus });
                total.hc += rule.bonus.hc || 0;
                total.ic += rule.bonus.ic || 0;
                total.lu += rule.bonus.lu || 0;
            }
        });
    });
    return { bonuses, total };
}

function renderGrid() {
    const el = document.getElementById('city-grid');
    el.innerHTML = '';
    for (let i = 0; i < COLS*ROWS; i++) {
        const tile = document.createElement('div');
        tile.className = 'tile'; tile.dataset.index = i;
        const cell = state.grid[i];
        if (cell) {
            tile.classList.add('filled', cell.category);
            if (cell.damaged) tile.classList.add('damaged');
            tile.innerHTML = `<div class="icon">${cell.icon}</div><div class="name">${cell.name}</div>`;
        } else tile.addEventListener('click', () => onTileClick(i));
        el.appendChild(tile);
    }
}

function renderBuildMenu() {
    const list = document.getElementById('build-list');
    list.innerHTML = '';
    BUILDINGS.forEach(b => {
        const canAfford = state.budget >= b.cost && !state.gameOver;
        const btn = document.createElement('button');
        btn.className = 'build-item' + (state.selectedBuild === b.id ? ' active' : '') + (!canAfford ? ' disabled' : '');
        btn.innerHTML = `
            <div class="b-icon">${b.icon}</div>
            <div class="b-info">
                <div class="b-name">${b.name}</div>
                <div class="b-short">${b.classification}</div>
            </div>
            <div class="b-cost">$${b.cost}M</div>`;
        btn.onclick = () => openDetail(b.id);
        list.appendChild(btn);
    });
}

function renderStats(prev) {
    const s = state.stats;
    ['hc','ic','lu'].forEach(k => {
        const v = Math.max(0, Math.min(140, Math.round(s[k])));
        document.getElementById(`${k}-val`).textContent = v + '%';
        const bar = document.getElementById(`${k}-bar`);
        bar.style.width = Math.min(100, v) + '%';
        if (v < 28) bar.style.background = 'linear-gradient(90deg,#f07178,#e11d48)';
        else if (v > 75) bar.style.background = 'linear-gradient(90deg,#3dd68c,#16a34a)';
        else bar.style.background = 'linear-gradient(90deg,var(--accent),#7dd3fc)';
    });
    const score = (s.hc + s.ic + s.lu) / 3;
    document.getElementById('score-display').textContent = score.toFixed(1);
    document.getElementById('budget-display').textContent = '$' + Math.round(state.budget) + 'M';
    document.getElementById('year-display').textContent = state.year + ' / ' + MAX_YEARS;
    document.getElementById('pop-display').textContent = state.pop.toFixed(1) + 'M';
    document.getElementById('built-count').textContent = state.builtCount;
    if (prev) {
        const oldScore = (prev.hc + prev.ic + prev.lu) / 3;
        const scoreEl = document.getElementById('score-display').closest('.stat-pill');
        if (score > oldScore + 0.5) pulsePill(scoreEl, true);
        else if (score < oldScore - 0.5) pulsePill(scoreEl, false);
    }
    updateBalanceHint();
}

function updateBalanceHint() {
    const vals = [state.stats.hc, state.stats.ic, state.stats.lu];
    const gap = Math.max(...vals) - Math.min(...vals);
    const el = document.getElementById('balance-hint');
    if (gap > 30) {
        el.textContent = `System Status: Structural imbalance (gap ${Math.round(gap)} pts). Cycle close will apply −12 bottleneck penalty across all indicators.`;
        el.style.color = 'var(--red)';
    } else if (gap > 20) {
        el.textContent = `System Status: Elevated imbalance (gap ${Math.round(gap)} pts). Penalty threshold at 30. Industrial bias without networks is the typical path into this band.`;
        el.style.color = 'var(--yellow)';
    } else {
        el.textContent = 'System Status: Optimal Interdependency Band. Output monetisation and fiscal returns are active.';
        el.style.color = 'var(--muted)';
    }
}

function pulsePill(el, positive) {
    if (!el) return;
    el.classList.remove('pulse-up','pulse-down');
    void el.offsetWidth;
    el.classList.add(positive ? 'pulse-up' : 'pulse-down');
}

function log(msg, type='info') {
    const el = document.getElementById('log');
    const entry = document.createElement('div');
    entry.className = 'log-entry' + (type==='good'?' good':type==='bad'?' bad':type==='warn'?' warn':'');
    entry.innerHTML = msg;
    el.prepend(entry);
}
function clearLog() { document.getElementById('log').innerHTML = ''; }

function floatNumber(tileEl, text, cls) {
    const num = document.createElement('div');
    num.className = 'float-num ' + cls;
    num.textContent = text;
    tileEl.appendChild(num);
    setTimeout(() => num.remove(), 1100);
}
function screenFlash(type) {
    const flash = document.createElement('div');
    flash.className = 'screen-flash ' + type;
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 550);
}

function speakerHTML(key) {
    const c = COMMITTEES[key];
    return `<div class="speaker"><div class="av">${c.avatar}</div><div><div class="nm">${c.name}</div><div class="rl">${c.role}</div></div></div>`;
}

function openDetail(id) {
    const b = BUILDINGS.find(x => x.id === id);
    if (!b) return;
    document.getElementById('dialogue-speakers').innerHTML = speakerHTML(b.committee || 'chief') + speakerHTML('you');
    document.getElementById('detail-name').textContent = b.name;
    document.getElementById('detail-class').textContent = b.classification;
    document.getElementById('detail-cost').textContent = '$' + b.cost + 'M capital allocation';
    document.getElementById('detail-desc').textContent = b.desc;
    document.getElementById('detail-notes').textContent = b.notes;
    document.getElementById('detail-risks').textContent = b.risks;
    const effectsEl = document.getElementById('detail-effects');
    effectsEl.innerHTML = '';
    const add = (label, val) => {
        if (!val) return;
        const s = document.createElement('span');
        s.className = 'chip ' + (val > 0 ? 'up' : 'down');
        s.textContent = label + ' ' + (val > 0 ? '+' : '') + val;
        effectsEl.appendChild(s);
    };
    add('HC', b.effects.hc); add('IC', b.effects.ic); add('LU', b.effects.lu);
    if (b.effects.pop) {
        const s = document.createElement('span');
        s.className = 'chip up'; s.textContent = 'Pop +' + b.effects.pop + 'M';
        effectsEl.appendChild(s);
    }
    const selectBtn = document.getElementById('detail-select-btn');
    if (state.budget < b.cost || state.gameOver) {
        selectBtn.disabled = true;
        selectBtn.textContent = state.gameOver ? 'Horizon closed' : 'Insufficient CapEx pool';
    } else {
        selectBtn.disabled = false;
        selectBtn.textContent = 'Commit to allocation portfolio';
        selectBtn.onclick = () => {
            state.selectedBuild = id;
            closeDetail();
            renderBuildMenu();
            document.getElementById('map-hint').textContent = `Committed: ${b.name} — select a cell in the spatial matrix`;
        };
    }
    document.getElementById('detail-overlay').style.display = 'flex';
}
function closeDetail() { document.getElementById('detail-overlay').style.display = 'none'; }

function onTileClick(index) {
    if (state.gameOver || state.grid[index] || !state.selectedBuild) return;
    const def = BUILDINGS.find(b => b.id === state.selectedBuild);
    if (!def || state.budget < def.cost) return;
    const prev = { ...state.stats };
    state.budget -= def.cost;
    state.grid[index] = {
        id: def.id, name: def.name, icon: def.icon, category: def.category,
        effects: { ...def.effects }, tags: def.tags || [], damaged: false
    };
    state.builtCount++;
    state.stats.hc += def.effects.hc || 0;
    state.stats.ic += def.effects.ic || 0;
    state.stats.lu += def.effects.lu || 0;
    if (def.effects.pop) state.pop += def.effects.pop;
    const adj = computeAdjacency(def, index);
    state.stats.hc += adj.total.hc;
    state.stats.ic += adj.total.ic;
    state.stats.lu += adj.total.lu;

    const baseChanges = [];
    if (def.effects.hc) baseChanges.push(`HC ${def.effects.hc>0?'+':''}${def.effects.hc}`);
    if (def.effects.ic) baseChanges.push(`IC ${def.effects.ic>0?'+':''}${def.effects.ic}`);
    if (def.effects.lu) baseChanges.push(`LU ${def.effects.lu>0?'+':''}${def.effects.lu}`);
    let msg = `CYCLE ${state.year} [ALLOCATION]: ${def.name} (−$${def.cost}M). Structural impact: ${baseChanges.join(' · ')}.`;
    if (adj.bonuses.length) {
        const adjLines = adj.bonuses.map(b => {
            const parts = [];
            if (b.bonus.hc) parts.push(`HC ${b.bonus.hc>0?'+':''}${b.bonus.hc}`);
            if (b.bonus.ic) parts.push(`IC ${b.bonus.ic>0?'+':''}${b.bonus.ic}`);
            if (b.bonus.lu) parts.push(`LU ${b.bonus.lu>0?'+':''}${b.bonus.lu}`);
            return `${b.label} (${parts.join(', ')})`;
        });
        const positive = (adj.total.hc + adj.total.ic + adj.total.lu) >= 0;
        msg += ` Spatial interaction: ${adjLines.join('; ')}.`;
        log(msg, positive ? 'good' : 'bad');
    } else log(msg, 'good');

    state.selectedBuild = null;
    renderGrid(); renderBuildMenu(); renderStats(prev);
    const tileEl = document.querySelector(`.tile[data-index="${index}"]`);
    if (tileEl) {
        tileEl.classList.add('just-built');
        setTimeout(() => {
            if (def.effects.hc) floatNumber(tileEl, (def.effects.hc>0?'+':'')+def.effects.hc+' HC', def.effects.hc>0?'up':'down');
            if (def.effects.ic) setTimeout(() => floatNumber(tileEl, (def.effects.ic>0?'+':'')+def.effects.ic+' IC', def.effects.ic>0?'up':'down'), 90);
            if (def.effects.lu) setTimeout(() => floatNumber(tileEl, (def.effects.lu>0?'+':'')+def.effects.lu+' LU', def.effects.lu>0?'up':'down'), 180);
            if (adj.total.hc || adj.total.ic || adj.total.lu) {
                setTimeout(() => {
                    const parts = [];
                    if (adj.total.hc) parts.push((adj.total.hc>0?'+':'')+adj.total.hc+' HC');
                    if (adj.total.ic) parts.push((adj.total.ic>0?'+':'')+adj.total.ic+' IC');
                    if (adj.total.lu) parts.push((adj.total.lu>0?'+':'')+adj.total.lu+' LU');
                    floatNumber(tileEl, 'Δ '+parts.join(' '), 'adj');
                }, 300);
            }
        }, 150);
    }
    document.getElementById('map-hint').textContent = 'Select a capital asset to evaluate systemic impact';
}

function applyNetworkWear() {
    const load = state.stats.ic * 0.04 + state.pop * 1.2;
    const capacity = state.stats.lu * 0.05;
    const wear = Math.max(0, Math.floor(load - capacity));
    if (wear >= 2) {
        const loss = Math.min(6, wear);
        state.stats.lu = Math.max(0, state.stats.lu - loss);
        return loss;
    }
    return 0;
}

function computeYearAccounts() {
    const { hc, ic, lu } = state.stats;
    const logisticsFactor = 0.42 + 0.58 * clamp(lu / 80, 0, 1);
    const skillsFactor = 0.75 + 0.25 * clamp(hc / 90, 0, 1.15);
    const industryIncome = Math.floor(ic * 0.30 * logisticsFactor * skillsFactor);
    const taxFactor = 0.62 + 0.38 * clamp(hc / 100, 0, 1.2);
    const taxIncome = Math.floor(state.pop * 11 * taxFactor);
    let factoryCount = 0, portCount = 0;
    state.grid.forEach(c => {
        if (!c) return;
        if (c.tags && c.tags.includes('factory')) factoryCount++;
        if (c.tags && c.tags.includes('port')) portCount++;
    });
    const assetBonus = factoryCount * 4 + portCount * 5;
    const gross = industryIncome + taxIncome + assetBonus;
    const maintMult = 1.28 - 0.28 * clamp(lu / 100, 0, 1);
    const maint = Math.floor(state.builtCount * 2.5 * maintMult);
    return { industryIncome, taxIncome, assetBonus, gross, maint, logisticsFactor, skillsFactor, taxFactor };
}

function endYear() {
    if (state.gameOver) return;
    const prev = { ...state.stats };
    const wear = applyNetworkWear();
    const acc = computeYearAccounts();
    state.budget += acc.gross;
    state.budget = Math.max(0, state.budget - acc.maint);

    let wearLine = '';
    if (wear > 0) {
        wearLine = `<p><strong>Endogenous network depreciation:</strong> −${wear} LU (productive and demographic load exceeded network capacity).</p>`;
        log(`CYCLE ${state.year} [DEPRECIATION]: Network wear −${wear} LU. Load from output and urbanisation exceeded corridor/utility capacity.`, 'warn');
    }

    const fiscalBody = `
        <p><strong>Cycle ${state.year} fiscal close</strong></p>
        <p><strong>Industrial revenue:</strong> $${acc.industryIncome}M
        <br><span style="font-size:0.85em">IC × network throughput ${(acc.logisticsFactor*100).toFixed(0)}% × skill factor ${(acc.skillsFactor*100).toFixed(0)}%</span></p>
        <p><strong>Tax revenue:</strong> $${acc.taxIncome}M
        <span style="font-size:0.85em"> (fiscal factor ${(acc.taxFactor*100).toFixed(0)}% via HC)</span></p>
        <p><strong>Asset bonus:</strong> $${acc.assetBonus}M · <strong>Gross inflow:</strong> +$${acc.gross}M<br>
        <strong>Maintenance:</strong> −$${acc.maint}M · <strong>CapEx pool:</strong> $${Math.round(state.budget)}M</p>
        ${wearLine}`;

    log(`CYCLE ${state.year} [FISCAL]: Industry $${acc.industryIncome}M · Tax $${acc.taxIncome}M · Maintenance −$${acc.maint}M → CapEx pool $${Math.round(state.budget)}M.`, 'good');
    pulsePill(document.getElementById('budget-display').closest('.stat-pill'), true);

    const vals = [state.stats.hc, state.stats.ic, state.stats.lu];
    const gap = Math.max(...vals) - Math.min(...vals);
    if (gap > 30) {
        state.stats.hc = Math.max(0, state.stats.hc - 12);
        state.stats.ic = Math.max(0, state.stats.ic - 12);
        state.stats.lu = Math.max(0, state.stats.lu - 12);
        log(`CYCLE ${state.year} [BOTTLENECK]: Gap ${Math.round(gap)} pts exceeded threshold. Structural penalty −12 applied to HC, IC, LU.`, 'warn');
        screenFlash('bad');
        showModal('⚠', 'Structural bottleneck',
            fiscalBody + `<p><strong>Diagnostic:</strong> Index gap of <strong>${Math.round(gap)}</strong> exceeds the 30-point interdependency band. Unbalanced sequencing (e.g. industrial priority without network and social support) produces system friction. Penalty: <strong>−12</strong> across all structural indicators.</p>`,
            () => afterBottleneck(prev), ['human','industry','logistics','treasury']);
        return;
    }
    showModal('▣', 'Fiscal cycle close', fiscalBody + `<p><strong>Status:</strong> Within interdependency band. Horizon may advance.</p>`,
        () => afterBottleneck(prev), ['treasury','chief']);
}

function afterBottleneck(prev) {
    if (Math.random() < 0.42 && state.year < MAX_YEARS) {
        const events = [
            { title:'Grid capacity failure', text:'Infrastructure diagnostic: Substation cascade reduced effective network throughput.', effect:'−8 LU', fn:()=>{state.stats.lu=Math.max(0,state.stats.lu-8);}, type:'bad', speakers:['logistics'] },
            { title:'Corridor disruption', text:'Infrastructure / Industry: Corridor closure stranded shipments; output monetisation impaired.', effect:'−5 LU, −4 IC', fn:()=>{state.stats.lu=Math.max(0,state.stats.lu-5);state.stats.ic=Math.max(0,state.stats.ic-4);}, type:'bad', speakers:['logistics','industry'] },
            { title:'Skilled labour outflow', text:'Human Development: Net out-migration of specialists reduced the skill and demographic base.', effect:'−7 HC', fn:()=>{state.stats.hc=Math.max(0,state.stats.hc-7);state.pop=Math.max(0.5,state.pop-0.05);}, type:'bad', speakers:['human'] },
            { title:'Financing cost spike', text:'Treasury: Elevated capital costs reduced effective CapEx pool.', effect:'−$12M pool', fn:()=>{state.budget=Math.max(0,state.budget-12);}, type:'bad', speakers:['treasury'] },
            { title:'Localisation demand surge', text:'Industry: Domestic-supply orders raised utilisation of productive capacity.', effect:'+8 IC', fn:()=>{state.stats.ic+=8;}, type:'good', speakers:['industry'] },
            { title:'Labour re-attraction', text:'Human Development: Service improvements reversed part of skilled outflow.', effect:'+6 HC', fn:()=>{state.stats.hc+=6;}, type:'good', speakers:['human'] },
            { title:'Targeted network transfer', text:'Infrastructure: Earmarked corridor funding raised logistics capacity.', effect:'+6 LU', fn:()=>{state.stats.lu+=6;}, type:'good', speakers:['logistics'] }
        ];
        const e = events[Math.floor(Math.random()*events.length)];
        e.fn();
        log(`CYCLE ${state.year} [SHOCK]: ${e.title}. ${e.text} Impact: ${e.effect}.`, e.type);
        screenFlash(e.type==='good'?'good':'bad');
        document.querySelectorAll('.tile.filled').forEach(t => {
            if (Math.random()<0.25) {
                t.classList.add(e.type==='good'?'flash-good':'flash-bad');
                setTimeout(()=>t.classList.remove('flash-good','flash-bad'),700);
            }
        });
        showModal(e.type==='good'?'▣':'⚠', e.title,
            `<p>${e.text}</p><p><strong>Impact:</strong> ${e.effect}</p>`,
            () => finishYear(prev), e.speakers);
        return;
    }
    finishYear(prev);
}

function finishYear(prev) {
    let housingCount = 0;
    state.grid.forEach(c => { if (c && c.tags && c.tags.includes('housing')) housingCount++; });
    const demo = 0.04 + (state.stats.hc / 420) + housingCount * 0.035 - Math.max(0, (50 - state.stats.hc) / 500);
    state.pop = Math.max(0.5, state.pop + demo);
    renderStats(prev);
    if (state.year >= MAX_YEARS) { triggerFinalCrisis(); return; }
    state.year++;
    renderStats(); renderBuildMenu();
    log(`CYCLE ${state.year} [OPEN]: CapEx pool $${Math.round(state.budget)}M. Structural indicators carried forward.`, 'info');
}

function triggerFinalCrisis() {
    document.getElementById('btn-end-year').disabled = true;
    state.gameOver = true;
    showModal('⚠', 'Terminal stress test',
        `<p><strong>Horizon close.</strong> An external shock (climate load combined with network strain) is applied to the system.</p>
         <p><strong>Criterion:</strong> Logistics & Utilities must remain ≥ <strong>50%</strong>. Below threshold, failure cascades into industrial output and human capital. Human capital still moderates social-system damage.</p>`,
        () => resolveCrisis(), ['chief','logistics']);
}

function resolveCrisis() {
    const lu = state.stats.lu;
    const hc = state.stats.hc;
    let msg = '';
    if (lu < 50) {
        const hcFactor = 1.15 - 0.15 * clamp(hc / 80, 0, 1);
        const icLoss = Math.round(24 * hcFactor);
        const hcLoss = Math.round(18 * hcFactor);
        state.stats.ic = Math.max(0, state.stats.ic - icLoss);
        state.stats.hc = Math.max(0, state.stats.hc - hcLoss);
        state.grid.forEach(c => { if (c && Math.random() < 0.4) c.damaged = true; });
        msg = `<p><strong>Result:</strong> LU at <strong>${Math.round(lu)}%</strong> — below threshold. Network collapse impaired production and services.</p>
               <p>Industrial Capacity −${icLoss}. Human Capital −${hcLoss}. Subset of assets marked impaired.</p>`;
        log(`TERMINAL [FAILURE]: LU ${Math.round(lu)}% &lt; 50%. Cascading loss IC −${icLoss}, HC −${hcLoss}.`, 'bad');
        screenFlash('bad');
    } else {
        state.stats.ic = Math.max(0, state.stats.ic - 5);
        state.stats.hc = Math.max(0, state.stats.hc - 4);
        msg = `<p><strong>Result:</strong> LU at <strong>${Math.round(lu)}%</strong> absorbed the shock. Limited secondary damage to output and human capital.</p>`;
        log(`TERMINAL [RESILIENT]: LU ${Math.round(lu)}% ≥ 50%. Shock absorbed with limited structural damage.`, 'good');
        screenFlash('good');
    }
    renderGrid(); renderStats();
    showModal(lu < 50 ? '⚠' : '▣', 'Stress-test outcome', msg, () => showFinalScore(),
        lu < 50 ? ['logistics','industry','human'] : ['logistics','chief']);
}

function showFinalScore() {
    const score = (state.stats.hc + state.stats.ic + state.stats.lu) / 3;
    let title, verdict;
    if (score >= 72) {
        title = 'Sustainable equilibrium';
        verdict = 'Sequencing respected interdependency. Productive capacity, skills, and networks reinforced monetisation and resilience rather than cancelling each other.';
    } else if (score >= 50) {
        title = 'Uneven development';
        verdict = 'The system remains functional, but structural gaps persist — consistent with partial programmes and network lag.';
    } else {
        title = 'White-elephant outcome';
        verdict = 'Capital was absorbed by mis-sequenced assets. Maintenance burden and fragility dominate realised socio-economic return.';
    }
    document.getElementById('modal-speakers').innerHTML =
        speakerHTML('chief') + speakerHTML('treasury') + speakerHTML('you');
    document.getElementById('modal-icon').style.display = 'none';
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = `
        <p style="font-size:1.45rem;margin:8px 0;font-weight:800;text-align:center">${score.toFixed(1)} Sustainability Index</p>
        <p>${verdict}</p>
        <p style="margin-top:12px;font-size:0.88rem">
            Assets placed: <strong>${state.builtCount}</strong> · Population base: <strong>${state.pop.toFixed(1)}M</strong><br>
            HC ${Math.round(state.stats.hc)} · IC ${Math.round(state.stats.ic)} · LU ${Math.round(state.stats.lu)}
        </p>
        <button class="btn-primary" style="margin-top:16px;width:100%" onclick="location.reload()">Reset model</button>`;
    document.getElementById('modal-btn').style.display = 'none';
    document.getElementById('modal').style.display = 'flex';
    log(`TERMINAL [INDEX]: Sustainability ${score.toFixed(1)} — ${title}.`, score>=72?'good':score>=50?'warn':'bad');
}

let modalCallback = null;
function showModal(icon, title, bodyHtml, cb, speakerKeys) {
    modalCallback = cb || null;
    const speakersEl = document.getElementById('modal-speakers');
    if (speakerKeys && speakerKeys.length) {
        speakersEl.innerHTML = speakerKeys.map(k => speakerHTML(k)).join('');
        speakersEl.style.display = 'flex';
        document.getElementById('modal-icon').style.display = 'none';
    } else {
        speakersEl.innerHTML = '';
        speakersEl.style.display = 'none';
        document.getElementById('modal-icon').style.display = 'block';
        document.getElementById('modal-icon').textContent = icon;
    }
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    document.getElementById('modal-btn').style.display = 'inline-block';
    document.getElementById('modal').style.display = 'flex';
}
function closeModal() {
    document.getElementById('modal').style.display = 'none';
    document.getElementById('modal-btn').style.display = 'inline-block';
    if (modalCallback) { const fn = modalCallback; modalCallback = null; fn(); }
}

document.addEventListener('click', e => {
    if (e.target.id === 'detail-overlay') closeDetail();
});
