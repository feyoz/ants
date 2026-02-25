let antTypes; // DOMContentLoaded後に初期化
let width, height; // ウィンドウサイズ（DOMContentLoaded後に設定）

// グローバル配列（DOMContentLoaded後に初期化）
let rockGrid;
let ants, spiders, sugars, rocks, pheromones, alarms; 

// ========== 1D Value Noise (有機的蛇行用) ==========
const _noiseTable = new Float32Array(256);
for (let i = 0; i < 256; i++) _noiseTable[i] = Math.random() * 2 - 1;
function noise1D(t) {
    const i = Math.floor(t) & 255;
    const f = t - Math.floor(t);
    const smooth = f * f * (3 - 2 * f); // smoothstep
    return _noiseTable[i] * (1 - smooth) + _noiseTable[(i + 1) & 255] * smooth;
}

const CONFIG = {
    swatRadius: 50,
    drawThrottleMs: 8,
    pheroDrawMinDistance: 5,
    rockDrawMinDistance: 20,
    pheroSenseRadius: 58,
    pheroTurnStrength: 0.22,
    rockCollisionRadius: 18,
    biteSoundCooldownMs: 100,
    maxPheromones: 2600,
    dtClampMs: 33,
    cleanupEveryFrames: 180,

    // AI / combat tuning (balanced-realistic defaults)
    alarmRadius: 82,
    alarmDecayPerFrame60: 0.01,
    pheroDecayPerFrame60: 0.002,
    pheroDecayFoodFactor: 0.42,
    pheroDecayExploreFactor: 1.0,
    pheroDecayDeadendFactor: 1.15,
    pheroDistanceWeight: 0.30,
    pheroForwardWeight: 0.30,

    antSpawnClearance: 18,
    spiderSpawnClearance: 84,
    spawnRetryMax: 40,
    antNestRespawnJitter: 46,

    spiderLockRange: 320,
    spiderAcquireRange: 260,
    spiderRockCollisionRadius: 24,
    spiderAvoidTurnStrength: 0.28,
    spiderBoundaryPad: 40,
    spiderTurnStrength: 0.11,
    spiderWanderTurnJitter: 0.12,
    spiderContactRange: 30,
    spiderFightPause: 7,
    spiderEatPause: 18,
    spiderBaseSpeed: 2.2,
    spiderSprintSpeed: 2.8,
    spiderLeaveSpeed: 2.4,
    spiderAttackMin: 12,
    spiderAttackMax: 22,
    spiderCounterMin: 1,
    spiderCounterMax: 3,

    antEnragedSpeedMult: 1.35,
    antEnragedTurnStrength: 0.14,
    antFleeSpeedMult: 1.5,
    antCarrySpeedMult: 0.7,
    antCarryProbeDist: 18,
    antCarryBlockedFramesToExplore: 60,
    antCarryTurnStrength: 0.14,
    antCarryExploreTurnStrength: 0.28,
    antCarryExploreJitter: 0.24,
    antCarryNoProgressFrames: 90,
    antCarryFollowSuppressionFrames: 70,
    antCarryWallCommitMin: 60,
    antCarryWallCommitMax: 140,
    antCarryFlipCooldownMin: 90,
    antCarryFlipCooldownMax: 180,
    antCarryTurnScanStepDeg: 45,
    antCarryTurnScanMaxSteps: 8,
    antCarryPreferredAngleHoldFrames: 80,
    antCarryPreferredAngleTrust: 0.55,
    antCarryCorridorAngleDeg: 30,
    antCarryRockDensityRadius: 24,
    antCarryRockDensityWeight: 0.95,
    antTrailSampleDistance: 10,
    antTrailMaxPoints: 180,
    antCarryTrailWaypointRadius: 12,
    antCarryTrailWeight: 0.75,
    antTabuMemoryMax: 14,
    antTabuRadius: 16,
    antTabuPenalty: 0.35,
    asReinforceQ: 52,
    asReinforceMinLife: 0.9,
    asReinforceMaxLife: 2.6,
    antNestRespawnMin: 120,
    antNestRespawnMax: 220,
    antVsSpiderContactRange: 26,
    antVsSpiderDamage: 2.5,
    antVsSpiderSelfDeathChance: 0.035,
    antVsSpiderHitCooldown: 10,
    antFightPauseMin: 22,
    antFightPauseMax: 34,
    antFleeFrames: 42,
    antAttackersPerSpider: 8,
    antCrowdSlowRadius: 36,
    antCrowdSlowMaxNeighbors: 6,
    antCrowdSlowFactor: 0.45,
    alarmResponseChanceNear: 1.0,
    alarmResponseChanceFar: 0.45,
    alarmResponseRangeFarFactor: 1.8,
    carryPheroDropChancePerFrame60: 0.01,

    antDetectSugarRange: 38,
    antPickupSugarRange: 14,
    antDetectCorpseRange: 36,
    antInteractionRange: 12,
    antPickupCorpseRange: 15,
    antRockTurnBounce: 1.45,
    antCollisionRadius: 7,
    antRockStuckFrames: 16,
    antRockEscapeStepMult: 1.6,
    antRockEscapeTurnStrength: 0.95,

    useAcoWander: true,
    acoExploreChance: 0.22,
    acoPheroAlpha: 1.25,
    acoForwardBeta: 1.10,
    acoSampleDistance: 24,
    acoTurnStrength: 0.18,
    acoWanderPheroDropChancePerFrame60: 0.006,
    pheroEvalPerCell: 20,
    acoRockPenalty: 0.45,
    acoEdgePenalty: 0.30,
    acoHomeWeight: 0.9,
    acoHomeLifeStart: 900,
    acoHomeLifeSpan: 4200,
    acoNoProgressHomeBoost: 0.45,
    sugarScentRange: 320,
    sugarScentWeight: 1.7,
    antSugarScentTurnStrength: 0.09,
    wanderPheroDropMinDistance: 18,
    wanderPheroDropIntervalMin: 14,
    wanderPheroDropIntervalMax: 30,
    spawnTrailDropLife: 0.75,
    pheroSameTypeBoost: 1.22,
    pheroOwnTrailBoost: 1.35,
    pheroOwnTrailExploreFactor: 0.55,
    pheroOwnBacktrackUrgency: 0.45,
    pheroFoodTrailBoost: 1.65,
    pheroDeadendPenalty: 3.0,
    pheroBlockedPenalty: 0.28,
    pheroObstacleProbeDist: 14,

    wallFollowDetectRadius: 34,
    wallFollowStartChance: 0.55,
    wallFollowTurnStrength: 0.30,
    wallFollowMinFrames: 36,
    wallFollowMaxFrames: 120,

    antNoProgressFrames: 240,
    antDeadendDropLife: 1.8,
    antMillCheckFrames: 150,
    antMillMinTravel: 120,
    antMillMaxNetDisplacement: 28,
    antMillPheroFollowMin: 90,
    antRandomRoamChancePerFrame60: 0.0035,
    antRandomRoamMinFrames: 40,
    antRandomRoamMaxFrames: 95,
    antRandomRoamCooldownMin: 260,
    antRandomRoamCooldownMax: 560,

    antCommMin: 45,
    antCommMax: 150,
    antCommRefractoryMin: 180,
    antCommRefractoryMax: 420,
    antCarryLifeGraceTicks: 18000,
    antEmergencyReseedCount: 4,
    antEmergencyReseedCooldown: 1800,

    // Dust particle system
    maxDustParticles: 200,
    dustEmitChance: 0.02,
    dustLifeFrames: 30,
    pheroVisSize: 2
};

const swatRadius = CONFIG.swatRadius; 
let gravesFilled = 0; 
let showDebug = false;
let lastDrawAt = 0;
let frameCount = 0, fps = 0, fpsLastTs = performance.now();
let lastFrameTs = performance.now();
let cleanupFrameCounter = 0;
let currentTool = 'none';
let nextAntId = 1;
let emergencyReseedCooldown = 0;
const colonySugarTrips = new Map();

function colonyKey(typeId, nestX, nestY) {
    return typeId + ':' + Math.round(nestX) + ':' + Math.round(nestY);
}

const effectPools = { smack: [], alarm: [] };

function clamp(v, min, max) { return Math.max(min, Math.min(v, max)); }
function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
}
function turnTowards(current, target, strength) {
    return current + normalizeAngle(target - current) * strength;
}
function lerp(a, b, t) { return a + (b - a) * Math.min(1, t); }

const CELL_SIZE = 40;
function getGridKey(x, y) { return Math.floor(x / CELL_SIZE) + ',' + Math.floor(y / CELL_SIZE); }

function isNearRock(x, y, radius) {
    const cx = Math.floor(x / CELL_SIZE), cy = Math.floor(y / CELL_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
            const cellRocks = rockGrid.get((cx + dx) + ',' + (cy + dy));
            if (!cellRocks) continue;
            for (const r of cellRocks) {
                if (Math.hypot(r.x - x, r.y - y) < (r.r + radius)) return true;
            }
        }
    }
    return false;
}

function getNearestRock(x, y, radius) {
    let nearest = null;
    let bestDist = Infinity;
    const cx = Math.floor(x / CELL_SIZE), cy = Math.floor(y / CELL_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
            const cellRocks = rockGrid.get((cx + dx) + ',' + (cy + dy));
            if (!cellRocks) continue;
            for (const r of cellRocks) {
                const d = Math.hypot(r.x - x, r.y - y);
                if (d < bestDist && d < (r.r + radius)) {
                    bestDist = d;
                    nearest = r;
                }
            }
        }
    }
    return nearest;
}

function rockDensityAt(x, y, radius) {
    let density = 0;
    const cx = Math.floor(x / CELL_SIZE), cy = Math.floor(y / CELL_SIZE);
    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
            const cellRocks = rockGrid.get((cx + dx) + ',' + (cy + dy));
            if (!cellRocks) continue;
            for (const r of cellRocks) {
                const d = Math.hypot(r.x - x, r.y - y);
                const rr = r.r + radius;
                if (d < rr) density += (1 - d / Math.max(1, rr));
            }
        }
    }
    return density;
}
function isSpawnSpaceOccupied(x, y, radius, options = {}) {
    const { ignoreAnt = null, ignoreSpider = null, includeSugars = true } = options;
    if (x < radius || x > width - radius || y < radius || y > height - radius) return true;
    if (isNearRock(x, y, radius)) return true;
    for (const a of ants) {
        if (a === ignoreAnt || a.isDisposed) continue;
        if (a.state === 'NEST') continue;
        const rr = Math.max(radius, (a.baseScale || 0.3) * 18);
        if (Math.hypot(a.x - x, a.y - y) < rr) return true;
    }
    for (const sp of spiders) {
        if (sp === ignoreSpider || sp.isDead) continue;
        const rr = Math.max(radius, 28);
        if (Math.hypot(sp.x - x, sp.y - y) < rr) return true;
    }
    if (includeSugars) {
        for (const sg of sugars) {
            if (Math.hypot(sg.x - x, sg.y - y) < Math.max(radius, 20)) return true;
        }
    }
    return false;
}
function findFreePointNear(x, y, radius, jitter = 30, tries = CONFIG.spawnRetryMax, options = {}) {
    if (!isSpawnSpaceOccupied(x, y, radius, options)) return { x, y };
    for (let i = 0; i < tries; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = jitter * (0.4 + Math.random());
        const px = x + Math.cos(ang) * dist;
        const py = y + Math.sin(ang) * dist;
        if (!isSpawnSpaceOccupied(px, py, radius, options)) return { x: px, y: py };
    }
    return { x, y };
}
function findSpiderSpawnPoint() {
    const margin = 70;
    for (let i = 0; i < CONFIG.spawnRetryMax * 2; i++) {
        const edge = Math.floor(Math.random() * 4);
        const t = 0.12 + Math.random() * 0.76;
        let x = width / 2, y = height / 2;
        if (edge === 0) { x = t * width; y = margin; }
        else if (edge === 1) { x = width - margin; y = t * height; }
        else if (edge === 2) { x = t * width; y = height - margin; }
        else { x = margin; y = t * height; }
        if (!isSpawnSpaceOccupied(x, y, CONFIG.spiderSpawnClearance)) return { x, y };
    }
    return findFreePointNear(width * 0.5, height * 0.5, CONFIG.spiderSpawnClearance, Math.min(width, height) * 0.35);
}
function findNearestLiveSpider(x, y) {
    let best = null, bestD = Infinity;
    for (const s of spiders) {
        if (s.isDead) continue;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestD) { bestD = d; best = s; }
    }
    return best;
}
function spiderAvoidRocks(spider, nextX, nextY) {
    const cx = Math.floor(nextX / CELL_SIZE), cy = Math.floor(nextY / CELL_SIZE);
    let closest = null, closestD = Infinity;
    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
            const cellRocks = rockGrid.get((cx + dx) + ',' + (cy + dy));
            if (!cellRocks) continue;
            for (const r of cellRocks) {
                const d = Math.hypot(r.x - nextX, r.y - nextY);
                if (d < closestD) { closestD = d; closest = r; }
            }
        }
    }
    if (closest && closestD < CONFIG.spiderRockCollisionRadius + (closest.r || 15)) {
        const away = Math.atan2(nextY - closest.y, nextX - closest.x);
        spider.angle = turnTowards(spider.angle, away, CONFIG.spiderAvoidTurnStrength) + (Math.random() - 0.5) * 0.12;
        return true;
    }
    return false;
}
function updateMiniDebug(force = false) {
    // debug-miniを常に表示（デバッグモードに関係なく）
    const dbg = document.getElementById('debug-mini');
    if (!dbg) return;
    const toolNames = (typeof t === 'function') ? t('toolNames') : { none:'観察', swatter:'撃退', sugar:'給餌', phero:'誘導', rock:'岩石' };
    const fpsL = (typeof t === 'function') ? t('fpsLabel') : 'FPS';
    const pheroL = (typeof t === 'function') ? t('pheroLabel') : 'フェロモン';
    const toolL = (typeof t === 'function') ? t('toolLabel') : 'ツール';
    const antsL = (typeof t === 'function') ? t('antsLabel') : 'アリ';
    const spidersL = (typeof t === 'function') ? t('spidersLabel') : 'クモ';
    dbg.textContent = `${fpsL}: ${fps || '--'} | ${pheroL}: ${pheromones ? pheromones.length : 0} | ${toolL}: ${toolNames[currentTool] || currentTool} | ${antsL}: ${ants ? ants.length : 0} | ${spidersL}: ${spiders ? spiders.length : 0}`;
}

const tuningSchema = [
    { section:'tuneSectionCombat', isI18n: true },
    ['CONFIG.alarmRadius','tuneAlarmRadius',40,240,1],
    ['CONFIG.antAttackersPerSpider','tuneAttackersPerSpider',1,20,1],
    ['CONFIG.antVsSpiderContactRange','tuneAntSpiderRange',10,40,1],
    ['CONFIG.antVsSpiderDamage','tuneAntSpiderDmg',0.5,8,0.1],
    ['CONFIG.antVsSpiderHitCooldown','tuneAntBiteCooldown',2,30,1],
    ['CONFIG.antVsSpiderSelfDeathChance','tuneAntSelfDeathChance',0,0.3,0.005],
    ['CONFIG.spiderContactRange','tuneSpiderContactRange',16,50,1],
    ['CONFIG.spiderAttackMin','tuneSpiderAtkMin',4,30,1],
    ['CONFIG.spiderAttackMax','tuneSpiderAtkMax',5,45,1],
    ['CONFIG.spiderCounterMin','tuneSpiderCounterMin',0,10,1],
    ['CONFIG.spiderCounterMax','tuneSpiderCounterMax',0,15,1],
    ['CONFIG.spiderFightPause','tuneSpiderFightPause',2,20,1],
    ['CONFIG.spiderEatPause','tuneSpiderEatPause',4,40,1],

    { section:'tuneSectionMove', isI18n: true },
    ['CONFIG.antEnragedSpeedMult','tuneEnragedSpeed',1,3,0.05],
    ['CONFIG.antEnragedTurnStrength','tuneEnragedTurn',0.05,0.35,0.01],
    ['CONFIG.antFleeSpeedMult','tuneFleeSpeed',1,3,0.05],
    ['CONFIG.antCarrySpeedMult','tuneCarrySpeed',0.3,1,0.05],
    ['CONFIG.spiderBaseSpeed','tuneSpiderBaseSpeed',0.8,4,0.05],
    ['CONFIG.spiderSprintSpeed','tuneSpiderSprintSpeed',1,5,0.05],
    ['CONFIG.spiderLeaveSpeed','tuneSpiderLeaveSpeed',1,5,0.05],
    ['CONFIG.spiderTurnStrength','tuneSpiderTurnStr',0.03,0.3,0.01],
    ['CONFIG.spiderWanderTurnJitter','tuneSpiderWanderJitter',0.02,0.35,0.01],

    { section:'tuneSectionSense', isI18n: true },
    ['CONFIG.pheroSenseRadius','tunePheroSenseRadius',10,100,1],
    ['CONFIG.pheroTurnStrength','tunePheroTurnStr',0.05,0.5,0.01],
    ['CONFIG.pheroDistanceWeight','tunePheroDistWeight',0,1,0.01],
    ['CONFIG.pheroForwardWeight','tunePheroFwdWeight',0,1,0.01],
    ['CONFIG.carryPheroDropChancePerFrame60','tuneCarryPheroDrop',0.01,0.3,0.005],
    ['CONFIG.maxPheromones','tuneMaxPheromones',500,12000,100],
    ['CONFIG.pheroVisSize','tunePheroVisSize',2,30,1],

    { section:'tuneSectionSpecies', isI18n: true },
    ['antTypes[0].speed','tuneBlackSpeed',0.3,2.5,0.05],
    ['antTypes[1].speed','tuneRedSpeed',0.3,3.5,0.05],
    ['antTypes[2].speed','tuneBrownSpeed',0.3,2.5,0.05],
    ['antTypes[0].maxHp','tuneBlackHp',5,100,1],
    ['antTypes[1].maxHp','tuneRedHp',5,100,1],
    ['antTypes[2].maxHp','tuneBrownHp',5,150,1],

    { section:'tuneSectionSpace', isI18n: true },
    ['CONFIG.antSpawnClearance','tuneAntSpawnClear',8,40,1],
    ['CONFIG.spiderSpawnClearance','tuneSpiderSpawnClear',30,180,1],
    ['CONFIG.antNestRespawnJitter','tuneNestRespawnJitter',10,100,1],
    ['CONFIG.spiderAcquireRange','tuneSpiderAcquireRange',120,700,10],
    ['CONFIG.spiderLockRange','tuneSpiderLockRange',150,900,10]
];

function resolveTunePath(path) {
    return Function('CONFIG','antTypes', 'return ' + path)(CONFIG, antTypes);
}
function assignTunePath(path, value) {
    Function('CONFIG','antTypes','value', path + ' = value;')(CONFIG, antTypes, value);
}
function buildAdvancedTuningPanel() {
    const body = document.getElementById('advanced-tuning-body');
    if (!body) return;
    body.innerHTML = '';
    tuningSchema.forEach(item => {
        if (item.section) {
            const sec = document.createElement('div');
            sec.className = 'adv-section';
            sec.textContent = (typeof t === 'function' && item.isI18n) ? t(item.section) : item.section;
            body.appendChild(sec);
            return;
        }
        const [path,label,min,max,step] = item;
        const row = document.createElement('label');
        row.className = 'adv-row';
        const labelText = (typeof t === 'function') ? t(label) : label;
        row.innerHTML = `<span>${labelText}</span><input type="number" step="${step}" min="${min}" max="${max}" data-path="${path}"><span class="adv-val"></span>`;
        const input = row.querySelector('input');
        const valEl = row.querySelector('.adv-val');
        const refresh = () => {
            const v = resolveTunePath(path);
            input.value = (Math.round(v / step) * step).toFixed(step < 1 ? String(step).split('.')[1].length : 0).replace(/\.0+$/,'').replace(/(\.\d*?)0+$/,'$1');
            valEl.textContent = String(v.toFixed(step < 1 ? Math.min(3, String(step).split('.')[1].length) : 0)).replace(/\.0+$/,'').replace(/(\.\d*?)0+$/,'$1');
        };
        refresh();
        input.addEventListener('change', () => {
            let v = parseFloat(input.value);
            if (!Number.isFinite(v)) return refresh();
            v = Math.max(min, Math.min(max, v));
            if (step >= 1) v = Math.round(v);
            else v = Math.round(v / step) * step;
            assignTunePath(path, v);
            refresh();
            updateMiniDebug(true);
        });
        body.appendChild(row);
    });
}
function snapshotTunings() {
    const snap = {};
    tuningSchema.forEach(item => {
        if (item.section) return;
        snap[item[0]] = resolveTunePath(item[0]);
    });
    return snap;
}
function applyTuningSnapshot(snap) {
    for (const [k,v] of Object.entries(snap)) assignTunePath(k, v);
    buildAdvancedTuningPanel();
    updateMiniDebug(true);
}
const tuningPresets = {
    sim: {
        'CONFIG.alarmRadius': 70, 'CONFIG.antAttackersPerSpider': 6, 'CONFIG.antVsSpiderContactRange': 22, 'CONFIG.antVsSpiderDamage': 1.8,
        'CONFIG.antVsSpiderHitCooldown': 14, 'CONFIG.antVsSpiderSelfDeathChance': 0.02, 'CONFIG.spiderContactRange': 26,
        'CONFIG.spiderFightPause': 6, 'CONFIG.spiderEatPause': 16, 'CONFIG.antEnragedSpeedMult': 1.2, 'CONFIG.antEnragedTurnStrength': 0.11,
        'CONFIG.spiderBaseSpeed': 2.0, 'CONFIG.spiderSprintSpeed': 2.55, 'CONFIG.spiderTurnStrength': 0.1, 'CONFIG.carryPheroDropChancePerFrame60': 0.06
    },
    balanced: {
        'CONFIG.alarmRadius': 82, 'CONFIG.antAttackersPerSpider': 8, 'CONFIG.antVsSpiderContactRange': 26, 'CONFIG.antVsSpiderDamage': 2.5,
        'CONFIG.antVsSpiderHitCooldown': 10, 'CONFIG.antVsSpiderSelfDeathChance': 0.035, 'CONFIG.spiderContactRange': 30,
        'CONFIG.spiderFightPause': 7, 'CONFIG.spiderEatPause': 18, 'CONFIG.antEnragedSpeedMult': 1.35, 'CONFIG.antEnragedTurnStrength': 0.14,
        'CONFIG.spiderBaseSpeed': 2.2, 'CONFIG.spiderSprintSpeed': 2.8, 'CONFIG.spiderTurnStrength': 0.11, 'CONFIG.carryPheroDropChancePerFrame60': 0.08
    },
    fun: {
        'CONFIG.alarmRadius': 110, 'CONFIG.antAttackersPerSpider': 14, 'CONFIG.antVsSpiderContactRange': 30, 'CONFIG.antVsSpiderDamage': 4.0,
        'CONFIG.antVsSpiderHitCooldown': 6, 'CONFIG.antVsSpiderSelfDeathChance': 0.06, 'CONFIG.spiderContactRange': 34,
        'CONFIG.spiderFightPause': 10, 'CONFIG.spiderEatPause': 24, 'CONFIG.antEnragedSpeedMult': 1.8, 'CONFIG.antEnragedTurnStrength': 0.2,
        'CONFIG.spiderBaseSpeed': 2.6, 'CONFIG.spiderSprintSpeed': 3.4, 'CONFIG.spiderTurnStrength': 0.14, 'CONFIG.carryPheroDropChancePerFrame60': 0.12
    }
};
function showPooledEffect(type, x, y, sizePx, durationMs) {
    const pool = effectPools[type];
    let el = pool.length ? pool.pop() : document.createElement('div');
    el.className = type === 'smack' ? 'smack-effect' : 'alarm-effect';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    if (sizePx) el.style.width = el.style.height = sizePx + 'px';
    document.body.appendChild(el);
    clearTimeout(el._recycleTimer);
    el._recycleTimer = setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
        pool.push(el);
    }, durationMs);
    return el;
}

// DOM準備完了後に実行
document.addEventListener('DOMContentLoaded', function() {

// ========== Three.js セットアップ ==========
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
width = window.innerWidth; height = window.innerHeight;
const camera = new THREE.OrthographicCamera(0, width, 0, height, 1, 1000); camera.position.z = 100;
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); renderer.setSize(width, height);
container.appendChild(renderer.domElement);
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8); dirLight.position.set(50, 50, 100); scene.add(dirLight);

// マテリアル
const mats = {
    black: new THREE.MeshPhongMaterial({ color: 0x1a1a1a, shininess: 40 }),
    red: new THREE.MeshPhongMaterial({ color: 0x990000, shininess: 30 }),
    brown: new THREE.MeshPhongMaterial({ color: 0x4a2a18, shininess: 20 }),
    spiderMat: new THREE.MeshPhongMaterial({ color: 0x111111, shininess: 20 }), 
    sugar: new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 80 }),
    corpse: new THREE.MeshBasicMaterial({ color: 0xcccccc }),
    rock: new THREE.MeshPhongMaterial({ color: 0x555555, flatShading: true })
};
antTypes = [
    { id: 0, name:'Black', mat: mats.black, scale: 0.3, speed: 0.95, wiggle: 0.3, maxHp: 30, aggression: 0.55, courage: 0.55 },
    { id: 1, name:'Red',   mat: mats.red,   scale: 0.2, speed: 1.45, wiggle: 0.45, maxHp: 20, aggression: 0.80, courage: 0.35 },
    { id: 2, name:'Brown', mat: mats.brown, scale: 0.45, speed: 0.75, wiggle: 0.18, maxHp: 50, aggression: 0.40, courage: 0.85 }
];

// ジオメトリ
const geoHead = new THREE.SphereGeometry(4, 8, 8);
const geoThorax = new THREE.SphereGeometry(3.5, 8, 8);
const geoAbdomen = new THREE.SphereGeometry(5, 8, 8); geoAbdomen.scale(1.5, 1, 1);
const geoLegR = new THREE.CylinderGeometry(0.5, 0.2, 12, 5); geoLegR.translate(0, -6, 0);
const geoLegL = new THREE.CylinderGeometry(0.5, 0.2, 12, 5); geoLegL.translate(0, 6, 0);
const geoSpiderCeph = new THREE.SphereGeometry(3.5, 12, 12); geoSpiderCeph.scale(1.0, 0.9, 0.6); 
const geoSpiderAbd = new THREE.SphereGeometry(4.5, 12, 12); geoSpiderAbd.scale(1.2, 0.9, 0.6);
const geoPedipalp = new THREE.CylinderGeometry(0.4, 0.2, 5, 6); geoPedipalp.rotateZ(-Math.PI/2); geoPedipalp.translate(3, 0, 0);

// グローバル配列
ants = []; spiders = []; sugars = []; rocks = [];
rockGrid = new Map();
pheromones = [];
alarms = [];


// ========== Tier 3: フェロモン可視化システム ==========
const pheroVisGeo = new THREE.BufferGeometry();
const pheroVisPositions = new Float32Array(CONFIG.maxPheromones * 3);
const pheroVisColors = new Float32Array(CONFIG.maxPheromones * 3);
pheroVisGeo.setAttribute('position', new THREE.BufferAttribute(pheroVisPositions, 3));
pheroVisGeo.setAttribute('color', new THREE.BufferAttribute(pheroVisColors, 3));
const pheroVisMat = new THREE.PointsMaterial({
    size: CONFIG.pheroVisSize, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9,
    blending: THREE.NormalBlending, depthWrite: false
});
const pheroVisPoints = new THREE.Points(pheroVisGeo, pheroVisMat);
pheroVisPoints.frustumCulled = false;
scene.add(pheroVisPoints);

// ========== Tier 3: 砂埃パーティクルシステム ==========
const dustMax = CONFIG.maxDustParticles;
const dustPositions = new Float32Array(dustMax * 3);
const dustColors = new Float32Array(dustMax * 3);
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
dustGeo.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
const dustMat = new THREE.PointsMaterial({
    size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.4,
    blending: THREE.NormalBlending, depthWrite: false
});
const dustPoints = new THREE.Points(dustGeo, dustMat);
dustPoints.frustumCulled = false;
scene.add(dustPoints);
// Dust particle pool
const dustPool = [];
for (let i = 0; i < dustMax; i++) {
    dustPool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: CONFIG.dustLifeFrames });
}
let dustNextIdx = 0;

// ========== ユーティリティ関数 ==========

function updateUI() {
    document.getElementById('alive-count').innerText = ants.filter(a => !a.isDead).length;
    document.getElementById('dead-count').innerText = gravesFilled;
}

function createAnt(typeIndex, startX, startY, nestX, nestY) {
    const config = (typeIndex === -1 || typeIndex >= antTypes.length) ? antTypes[Math.floor(Math.random() * antTypes.length)] : antTypes[typeIndex];
    
    // Tier 2: 個体差 - マテリアルクローンとHSLシフト
    const antMat = config.mat.clone();
    antMat.color.offsetHSL(0, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.08);
    
    const group = new THREE.Group();
    const head = new THREE.Mesh(geoHead, antMat); head.position.set(8, 0, 0);
    const thorax = new THREE.Mesh(geoThorax, antMat);
    const abdomen = new THREE.Mesh(geoAbdomen, antMat); abdomen.position.set(-9, 0, 0);
    group.add(head, thorax, abdomen);
    const legs = [];
    for (let i = 0; i < 6; i++) {
        const isLeft = i % 2 === 0, row = Math.floor(i / 2);
        const leg = new THREE.Mesh(isLeft ? geoLegL : geoLegR, antMat);
        leg.position.set(row * 4 - 4, 0, 0); leg.userData = { isLeft: isLeft, offset: row * Math.PI / 1.5 };
        group.add(leg); legs.push(leg);
    }
    
    // Tier 2: 個体差 - サイズばらつき
    const scaleVariation = 0.85 + Math.random() * 0.3;
    const actualScale = config.scale * scaleVariation;
    group.scale.setScalar(actualScale);
    group.position.set(startX, startY, 0);
    scene.add(group);

    ants.push({
        id: nextAntId++,
        mesh: group, legs: legs, typeId: config.id, baseScale: actualScale, hp: config.maxHp,
        x: startX, y: startY, nestX: nestX, nestY: nestY, 
        angle: Math.atan2(height/2 - startY, width/2 - startX), 
        baseSpeed: (Math.random() * 0.8 + 0.6) * config.speed, speed: 0, wiggle: config.wiggle,
        currentSpeed: 0, // Tier 1: 加減速
        noiseOffset: Math.random() * 1000, // Tier 1: ノイズオフセット
        idleTimer: 0, // Tier 2: アイドル行動
        deathTimer: -1, // Tier 3: 死亡アニメーション (-1 = not dying)
        deathPhase: null,
        legOffset: Math.random() * 100, isDead: false, isDisposed: false, 
        state: 'WANDER', targetSugar: null, carryMesh: null, fightTimer: 0, nestTimer: 0, commTimer: 0, commCooldown: 0, spiderHitCd: 0,
        rockStuckFrames: 0,
        wallFollowSide: Math.random() < 0.5 ? -1 : 1,
        wallFollowTimer: 0,
        lastSugarDist: Infinity,
        noProgressFrames: 0,
        pheroDropCooldown: 0,
        lastPheroX: startX,
        lastPheroY: startY,
        hasDroppedStartTrail: false,
        pheroFollowFrames: 0,
        randomRoamTimer: 0,
        randomRoamCooldown: 0,
        carryBlockedFrames: 0,
        carryNoProgressFrames: 0,
        carryLastNestDist: Infinity,
        carryFollowSuppressTimer: 0,
        carryWallCommitTimer: 0,
        carryFlipCooldown: 0,
        carryTurnScanDir: Math.random() < 0.5 ? -1 : 1,
        carryTurnScanIndex: 0,
        carryPreferredAngle: 0,
        carryPreferredTimer: 0,
        trailPoints: [{ x: startX, y: startY }],
        recentPoints: [{ x: startX, y: startY }],
        forageTrail: null,
        carryTrail: null,
        carryTrailIndex: 0,
        millAnchorX: startX,
        millAnchorY: startY,
        millTravelDist: 0,
        millFrames: 0,
        lifeTicks: 0, // 寿命カウンター（巣に戻らないと死亡）
        spawnCooldown: 60 // スポーン直後のコミュニケーション抑制
    });
    updateUI();
}

function createPerfectSpiderLeg(angleZ, len1, len2, animOffset) {
    const legGroup = new THREE.Group();
    legGroup.userData = { baseAngle: angleZ, animOffset: animOffset };
    legGroup.rotation.z = angleZ;
    const femurGeo = new THREE.CylinderGeometry(0.8, 0.4, len1, 6); femurGeo.rotateZ(-Math.PI/2); femurGeo.translate(len1/2, 0, 0); 
    const femur = new THREE.Mesh(femurGeo, mats.spiderMat); femur.rotation.y = -0.5; 
    const tibiaGeo = new THREE.CylinderGeometry(0.4, 0.15, len2, 6); tibiaGeo.rotateZ(-Math.PI/2); tibiaGeo.translate(len2/2, 0, 0);
    const tibia = new THREE.Mesh(tibiaGeo, mats.spiderMat); tibia.position.x = len1; tibia.rotation.y = 1.3; 
    femur.add(tibia); legGroup.add(femur); return legGroup;
}

function createSpider() {
    const group = new THREE.Group();
    const ceph = new THREE.Mesh(geoSpiderCeph, mats.spiderMat); ceph.position.set(1.5, 0, 0);
    const abd = new THREE.Mesh(geoSpiderAbd, mats.spiderMat); abd.position.set(-3.5, 0, 0);
    const palpL = new THREE.Mesh(geoPedipalp, mats.spiderMat); palpL.position.set(4, 1.2, 0); palpL.rotation.z = -Math.PI/6;
    const palpR = new THREE.Mesh(geoPedipalp, mats.spiderMat); palpR.position.set(4, -1.2, 0); palpR.rotation.z = Math.PI/6;
    group.add(ceph, abd, palpL, palpR);
    const legs = [];
    legs.push(createPerfectSpiderLeg( 0.15 * Math.PI, 12, 16, 0)); legs.push(createPerfectSpiderLeg( 0.40 * Math.PI, 9,  11, Math.PI/4)); legs.push(createPerfectSpiderLeg( 0.65 * Math.PI, 8,  10, Math.PI/2)); legs.push(createPerfectSpiderLeg( 0.85 * Math.PI, 14, 18, Math.PI*0.75)); 
    legs.push(createPerfectSpiderLeg(-0.15 * Math.PI, 12, 16, Math.PI)); legs.push(createPerfectSpiderLeg(-0.40 * Math.PI, 9,  11, Math.PI + Math.PI/4)); legs.push(createPerfectSpiderLeg(-0.65 * Math.PI, 8,  10, Math.PI + Math.PI/2)); legs.push(createPerfectSpiderLeg(-0.85 * Math.PI, 14, 18, Math.PI + Math.PI*0.75)); 
    legs.forEach(leg => { leg.position.set(1.5, 0, 0); group.add(leg); });
    group.scale.setScalar(1.2); 
    const sp0 = findSpiderSpawnPoint();
    let startX = sp0.x, startY = sp0.y;
    group.position.set(startX, startY, 1); scene.add(group);
    spiders.push({
        mesh: group, legs: legs, baseScale: 1.2, hp: 400, x: startX, y: startY,
        angle: Math.random() * Math.PI * 2, speed: CONFIG.spiderBaseSpeed, isDead: false,
        state: 'HUNT', pauseTimer: 0, targetAnt: null,
        currentSpeed: 0, // Tier 1: 加減速
        stalkTimer: 0, burstTimer: 0, // Tier 2: ストーキング
        deathTimer: -1, deathPhase: null // Tier 3: 死亡アニメーション
    });
    updateUI();
}

function spawnSugar(x, y) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(15, 15, 15), mats.sugar);
    mesh.position.set(x, y, 0); mesh.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
    scene.add(mesh); sugars.push({ mesh: mesh, x: x, y: y, pieces: 100 }); updateUI();
}

function triggerAlarm(x, y) {
    alarms.push({ x: x, y: y, life: 1.0 });
    showPooledEffect('alarm', x, y, null, 600);
}

// ========== Tier 3: 死亡アニメーション ==========
function killAnt(ant) {
    ant.isDead = true;
    ant.deathTimer = 1.0;
    ant.deathPhase = 'convulse';
    if (ant.carryMesh) { ant.mesh.remove(ant.carryMesh); ant.carryMesh = null; }
    updateUI();
}

function finalizeAntDeath(ant) {
    ant.deathPhase = 'done';
    ant.mesh.scale.set(ant.baseScale * 0.85, ant.baseScale * 0.85, ant.baseScale * 0.85);
    ant.mesh.rotation.x = Math.PI; 
    ant.legs.forEach(leg => { leg.rotation.z = leg.userData.isLeft ? Math.PI / 2.5 : -Math.PI / 2.5; });
}

function killSpider(spider) {
    spider.isDead = true;
    spider.deathTimer = 1.5;
    spider.deathPhase = 'convulse';
}

function finalizeSpiderDeath(spider) {
    spider.deathPhase = 'done';
    spider.mesh.scale.set(spider.baseScale * 1.5, spider.baseScale * 1.5, spider.baseScale * 0.05);
    setTimeout(() => scene.remove(spider.mesh), 5000);
    updateUI();
}

// ========== 砂埃エミット関数 ==========
function emitDust(x, y) {
    const p = dustPool[dustNextIdx];
    p.active = true;
    p.x = x + (Math.random() - 0.5) * 4;
    p.y = y + (Math.random() - 0.5) * 4;
    p.vx = (Math.random() - 0.5) * 0.5;
    p.vy = (Math.random() - 0.5) * 0.5;
    p.life = p.maxLife;
    dustNextIdx = (dustNextIdx + 1) % dustMax;
}

// ========== UIイベントリスナー ==========
const controlPanelEl = document.getElementById('control-panel');
const panelHeaderEl = document.getElementById('panel-header');
const panelContentEl = document.getElementById('panel-content');
let panelDragging = false;
let panelDragged = false;
let panelDragDX = 0;
let panelDragDY = 0;

function clampPanelInViewport() {
    const margin = 8;
    const maxW = Math.max(240, window.innerWidth - margin * 2);
    const maxH = Math.max(120, window.innerHeight - margin * 2);
    controlPanelEl.style.maxWidth = maxW + 'px';
    controlPanelEl.style.maxHeight = maxH + 'px';

    const headerRect = panelHeaderEl.getBoundingClientRect();
    if (panelContentEl) {
        const contentMaxH = Math.max(80, maxH - headerRect.height - 6);
        panelContentEl.style.maxHeight = contentMaxH + 'px';
    }

    const usesAnchoredPos = !controlPanelEl.style.left || !controlPanelEl.style.top;
    if (usesAnchoredPos) return;

    const rect = controlPanelEl.getBoundingClientRect();
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
    const left = Math.max(margin, Math.min(maxLeft, rect.left));
    const top = Math.max(margin, Math.min(maxTop, rect.top));
    controlPanelEl.style.left = left + 'px';
    controlPanelEl.style.top = top + 'px';
    controlPanelEl.style.right = 'auto';
    controlPanelEl.style.bottom = 'auto';
}

panelHeaderEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('.lang-btn') || e.target.closest('#toggle-btn')) return;
    const rect = controlPanelEl.getBoundingClientRect();
    panelDragging = true;
    panelDragged = false;
    panelDragDX = e.clientX - rect.left;
    panelDragDY = e.clientY - rect.top;
    controlPanelEl.style.left = rect.left + 'px';
    controlPanelEl.style.top = rect.top + 'px';
    controlPanelEl.style.right = 'auto';
    controlPanelEl.style.bottom = 'auto';
    panelHeaderEl.style.cursor = 'grabbing';
    try { panelHeaderEl.setPointerCapture(e.pointerId); } catch (_) {}
});

window.addEventListener('pointermove', (e) => {
    if (!panelDragging) return;
    const rect = controlPanelEl.getBoundingClientRect();
    const margin = 8;
    const maxLeft = Math.max(margin, window.innerWidth - rect.width - margin);
    const maxTop = Math.max(margin, window.innerHeight - rect.height - margin);
    const left = Math.max(margin, Math.min(maxLeft, e.clientX - panelDragDX));
    const top = Math.max(margin, Math.min(maxTop, e.clientY - panelDragDY));
    controlPanelEl.style.left = left + 'px';
    controlPanelEl.style.top = top + 'px';
    panelDragged = true;
});

window.addEventListener('pointerup', () => {
    if (!panelDragging) return;
    panelDragging = false;
    panelHeaderEl.style.cursor = 'grab';
    clampPanelInViewport();
});

panelHeaderEl.addEventListener('click', (e) => {
    if (e.target.closest('.lang-btn')) return;
    if (panelDragged) { panelDragged = false; return; }
    controlPanelEl.classList.toggle('collapsed');
    clampPanelInViewport();
});
document.getElementById('btn-set-bg').addEventListener('click', () => { 
    let url = document.getElementById('bg-url-input').value.trim(); 
    if (url && !url.startsWith('http')) url = 'https://' + url; 
    document.getElementById('background-frame').src = url; 
});
document.querySelectorAll('[data-count-preset]').forEach(btn => {
    btn.addEventListener('click', (e) => { 
        document.getElementById('ant-count-input').value = e.currentTarget.getAttribute('data-count-preset'); 
    });
});
document.getElementById('btn-debug-toggle').addEventListener('click', () => {
    showDebug = !showDebug;
    document.getElementById('btn-debug-toggle').textContent = (typeof t === 'function') ? t(showDebug ? 'debugOn' : 'debugOff') : ('デバッグ: ' + (showDebug ? 'ON' : 'OFF'));
    document.getElementById('debug-mini').style.display = showDebug ? 'block' : 'none';
});

// ツールボタン
document.querySelectorAll('.btn-tool').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.btn-tool').forEach(b => b.className = 'btn btn-tool');
        currentTool = e.currentTarget.getAttribute('data-tool');
        e.currentTarget.classList.add('active');
        if(currentTool === 'swatter') e.currentTarget.classList.add('active-swat');
        if(currentTool === 'sugar') e.currentTarget.classList.add('active-sugar');
        if(currentTool === 'phero') e.currentTarget.classList.add('active-phero');
        if(currentTool === 'rock') e.currentTarget.classList.add('active-rock');
        document.body.classList.remove('tool-none','tool-swatter','tool-sugar','tool-phero','tool-rock');
        document.body.classList.add('tool-' + currentTool);
        updateMiniDebug(true);
    });
});

// 高度パラメータパネル
let _tuningDefaultsSnap = null;
let _tuningUIInitialized = false;
function initTuningUIOnce() {
    if (_tuningUIInitialized) return;
    _tuningUIInitialized = true;
    buildAdvancedTuningPanel();
    _tuningDefaultsSnap = snapshotTunings();
    document.getElementById('advanced-tuning-toggle').addEventListener('click', () => {
        const panel = document.getElementById('advanced-tuning-panel');
        panel.classList.toggle('collapsed');
        document.getElementById('advanced-tuning-toggle-icon').textContent = panel.classList.contains('collapsed') ? '▶' : '▼';
        clampPanelInViewport();
    });
    document.getElementById('btn-tuning-reset').addEventListener('click', () => applyTuningSnapshot(_tuningDefaultsSnap));
    document.getElementById('btn-tuning-preset-sim').addEventListener('click', () => { applyTuningSnapshot({ ..._tuningDefaultsSnap, ...tuningPresets.sim }); });
    document.getElementById('btn-tuning-preset-balanced').addEventListener('click', () => { applyTuningSnapshot({ ..._tuningDefaultsSnap, ...tuningPresets.balanced }); });
    document.getElementById('btn-tuning-preset-fun').addEventListener('click', () => { applyTuningSnapshot({ ..._tuningDefaultsSnap, ...tuningPresets.fun }); });
}
initTuningUIOnce();
clampPanelInViewport();

// サウンド
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let lastBiteTime = 0;
function playSound(type) {
    const now = Date.now();
    if(audioCtx.state === 'suspended') audioCtx.resume();
    if (type === 'bite' && now - lastBiteTime < CONFIG.biteSoundCooldownMs) return;
    if (type === 'bite') lastBiteTime = now;
    const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    if (type === 'swat') {
        osc.type = 'square'; osc.frequency.setValueAtTime(120, audioCtx.currentTime); gain.gain.setValueAtTime(0.5, audioCtx.currentTime); osc.start(); osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'bite') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(500, audioCtx.currentTime); gain.gain.setValueAtTime(0.05, audioCtx.currentTime); osc.start(); osc.stop(audioCtx.currentTime + 0.05);
    }
}

document.getElementById('btn-add').addEventListener('click', () => {
    let c = Math.min(parseInt(document.getElementById('ant-count-input').value) || 1, 1000);
    let t = parseInt(document.getElementById('ant-type-select').value);
    let spawnEdge = Math.floor(Math.random() * 4); let basePos = Math.random();
    let nestX, nestY;
    if (spawnEdge === 0) { nestX = basePos * width; nestY = -40; } else if (spawnEdge === 1) { nestX = width + 40; nestY = basePos * height; } else if (spawnEdge === 2) { nestX = basePos * width; nestY = height + 40; } else { nestX = -40; nestY = basePos * height; }

    const batchSpawned = [];
    for (let i = 0; i < c; i++) {
        let sx = nestX + (Math.random() - 0.5) * 30; let sy = nestY + (Math.random() - 0.5) * 30;
        for (let k = 0; k < CONFIG.spawnRetryMax; k++) {
            let ok = true;
            for (const p of batchSpawned) {
                if (Math.hypot(p.x - sx, p.y - sy) < CONFIG.antSpawnClearance) { ok = false; break; }
            }
            if (ok) break;
            const ang = Math.random() * Math.PI * 2;
            const rr = 18 + (i % 7) * 6 + Math.random() * 10;
            sx = nestX + Math.cos(ang) * rr;
            sy = nestY + Math.sin(ang) * rr;
        }
        batchSpawned.push({ x: sx, y: sy });
        createAnt(t, sx, sy, nestX, nestY);
    }
});

document.getElementById('btn-spider').addEventListener('click', createSpider);

let isDrawing = false;
let lastDrawX = -999, lastDrawY = -999;

window.addEventListener('contextmenu', (e) => {
    if (currentTool !== 'none' && !e.target.closest('#control-panel')) e.preventDefault();
});

window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#control-panel')) return;
    if (currentTool === 'none') return;
    const mx = e.clientX, my = e.clientY;
    try { if (e.target && e.target.setPointerCapture) e.target.setPointerCapture(e.pointerId); } catch (_) {}
    
    if (currentTool === 'sugar') { spawnSugar(mx, my); } 
    else if (currentTool === 'swatter') {
        playSound('swat');
        showPooledEffect('smack', mx, my, swatRadius * 2, 300);

        ants.forEach(a => { 
            if (!a.isDead && a.state !== 'NEST' && Math.hypot(a.x - mx, a.y - my) < swatRadius) {
                a.isDead = true; a.isDisposed = true; 
                a.mesh.scale.set(a.baseScale * 1.5, a.baseScale * 1.5, a.baseScale * 0.05); a.mesh.rotation.z += (Math.random() - 0.5);
                if (a.carryMesh) a.mesh.remove(a.carryMesh);
                setTimeout(() => { if(scene.children.includes(a.mesh)) scene.remove(a.mesh); }, 10000); updateUI();
            }
        });
        spiders.forEach(s => { 
            if (!s.isDead && Math.hypot(s.x - mx, s.y - my) < swatRadius) {
                s.isDead = true; s.mesh.scale.set(s.baseScale * 1.5, s.baseScale * 1.5, s.baseScale * 0.05); s.mesh.rotation.z += (Math.random() - 0.5);
                setTimeout(() => { if(scene.children.includes(s.mesh)) scene.remove(s.mesh); }, 5000); updateUI();
            } 
        });
    } else if (currentTool === 'phero' || currentTool === 'rock') {
        isDrawing = true;
        lastDrawX = mx; lastDrawY = my;
        handleDraw(mx, my, true);
    }
});

window.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    handleDraw(e.clientX, e.clientY, false);
});

function stopDrawing(){ isDrawing = false; }
window.addEventListener('pointerup', stopDrawing);
window.addEventListener('pointercancel', stopDrawing);

function handleDraw(mx, my, isFirst) {
    const now = performance.now();
    if (!isFirst && (now - lastDrawAt) < CONFIG.drawThrottleMs) return;
    lastDrawAt = now;
    if (currentTool === 'phero') {
        let dist = Math.hypot(mx - lastDrawX, my - lastDrawY);
        if (isFirst || dist > CONFIG.pheroDrawMinDistance) {
            let angle = Math.atan2(my - lastDrawY, mx - lastDrawX);
            pheromones.push({ x: mx, y: my, angle: angle, life: 5.0, ownerTypeId: -1, ownerAntId: -1, role: 'manual' });
            if (pheromones.length > CONFIG.maxPheromones) pheromones.splice(0, pheromones.length - CONFIG.maxPheromones);
            lastDrawX = mx; lastDrawY = my;
        }
    } else if (currentTool === 'rock') {
        let dist = Math.hypot(mx - lastDrawX, my - lastDrawY);
        if (isFirst || dist > CONFIG.rockDrawMinDistance) {
            const rockRadius = 12 + Math.random() * 5;
            const geoRock = new THREE.DodecahedronGeometry(rockRadius, 0);
            const rock = new THREE.Mesh(geoRock, mats.rock);
            rock.position.set(mx, my, 5);
            rock.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
            scene.add(rock);
            
            let rObj = {x: mx, y: my, r: rockRadius};
            rocks.push(rObj);
            let rk = getGridKey(mx, my);
            if(!rockGrid.has(rk)) rockGrid.set(rk, []);
            rockGrid.get(rk).push(rObj);
            lastDrawX = mx; lastDrawY = my;
        }
    }
}

function animate() {
    requestAnimationFrame(animate);
    const nowPerf = performance.now();
    const dtScale = clamp((nowPerf - lastFrameTs) / 16.6667, 0.25, CONFIG.dtClampMs / 16.6667);
    lastFrameTs = nowPerf;
    const time = Date.now() * 0.02;
    frameCount++;
    if (nowPerf - fpsLastTs >= 500) {
        fps = Math.round((frameCount * 1000) / (nowPerf - fpsLastTs));
        frameCount = 0; fpsLastTs = nowPerf;
        updateMiniDebug();
    }

    const grid = new Map();
    ants.forEach(ant => {
        if (ant.isDead || ant.state === 'NEST') return;
        const key = getGridKey(ant.x, ant.y);
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key).push(ant);
    });

    for (let i = alarms.length - 1; i >= 0; i--) {
        alarms[i].life -= CONFIG.alarmDecayPerFrame60 * dtScale; if(alarms[i].life <= 0) alarms.splice(i, 1);
    }

    const pheroGrid = new Map();
    for (let i = pheromones.length - 1; i >= 0; i--) {
        let p = pheromones[i];
        let decayFactor = CONFIG.pheroDecayExploreFactor;
        if (p.role === 'food') decayFactor = CONFIG.pheroDecayFoodFactor;
        else if (p.role === 'deadend') decayFactor = CONFIG.pheroDecayDeadendFactor;
        p.life -= CONFIG.pheroDecayPerFrame60 * decayFactor * dtScale;
        if (p.life <= 0) { pheromones.splice(i, 1); } 
        else {
            let pKey = getGridKey(p.x, p.y);
            if (!pheroGrid.has(pKey)) pheroGrid.set(pKey, []);
            pheroGrid.get(pKey).push(p);
        }
    }

    const samplePheroStrengthAt = (px, py, radius) => {
        let total = 0;
        const cx = Math.floor(px / CELL_SIZE), cy = Math.floor(py / CELL_SIZE);
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const cellPheros = pheroGrid.get((cx + dx) + ',' + (cy + dy));
                if (!cellPheros) continue;
                let evalCount = 0;
                for (const p of cellPheros) {
                    if (evalCount++ >= CONFIG.pheroEvalPerCell) break;
                    const d = Math.hypot(p.x - px, p.y - py);
                    if (d > radius) continue;
                    const base = p.life * (1 - d / Math.max(1, radius));
                    if (p.role === 'deadend') total -= base * CONFIG.pheroDeadendPenalty;
                    else if (p.role === 'food') total += base * 1.35;
                    else total += base;
                }
            }
        }
        return total;
    };

    const sampleSugarScentAt = (px, py, radius) => {
        let best = 0;
        for (const s of sugars) {
            const d = Math.hypot(s.x - px, s.y - py);
            if (d > radius) continue;
            const density = Math.max(0.15, (s.pieces || 1) / 100);
            const scent = density * (1 - d / Math.max(1, radius));
            if (scent > best) best = scent;
        }
        return best;
    };

    const reinforceFoodTrail = (trail, ownerTypeId, ownerAntId) => {
        if (!trail || trail.length < 2) return;
        let totalLen = 0;
        for (let i = 1; i < trail.length; i++) totalLen += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
        const life = clamp(CONFIG.asReinforceQ / Math.max(1, totalLen), CONFIG.asReinforceMinLife, CONFIG.asReinforceMaxLife);
        for (let i = 1; i < trail.length; i++) {
            const ax = trail[i - 1].x, ay = trail[i - 1].y;
            const bx = trail[i].x, by = trail[i].y;
            const segLen = Math.hypot(bx - ax, by - ay);
            if (segLen < 0.01) continue;
            const angle = Math.atan2(by - ay, bx - ax); // food direction
            pheromones.push({ x: ax, y: ay, angle: angle, life: life, ownerTypeId: ownerTypeId, ownerAntId: ownerAntId, role: 'food' });
            if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
        }
    };

    if (emergencyReseedCooldown > 0) emergencyReseedCooldown -= dtScale;

    const activeAntsCount = ants.filter(a => !a.isDead && a.state !== 'NEST').length;
    
    // ========== クモの更新 ==========
    spiders.forEach(spider => {
        if (spider.isDead) {
            // Tier 3: クモ死亡アニメーション
            if (spider.deathPhase && spider.deathPhase !== 'done') {
                spider.deathTimer -= 0.02 * dtScale;
                if (spider.deathTimer > 0.6) {
                    // 痙攣
                    spider.mesh.rotation.z += (Math.random() - 0.5) * 0.3;
                    spider.legs.forEach(leg => {
                        leg.rotation.z = leg.userData.baseAngle + (Math.random() - 0.5) * 0.8;
                    });
                } else if (spider.deathTimer > 0) {
                    // 崩壊 - 足を内側に丸める
                    const t = 1 - (spider.deathTimer / 0.6);
                    spider.mesh.rotation.x = t * Math.PI * 0.3;
                    const curledScale = spider.baseScale * (1 - t * 0.3);
                    spider.mesh.scale.setScalar(curledScale);
                    spider.legs.forEach(leg => {
                        leg.rotation.z = leg.userData.baseAngle * (1 + t * 1.5);
                    });
                } else {
                    finalizeSpiderDeath(spider);
                }
            }
            return;
        }
        
        // Tier 1: 加減速
        spider.currentSpeed = lerp(spider.currentSpeed, spider.speed, 0.05 * dtScale);
        
        spider.speed = (spider.state === 'LEAVE') ? CONFIG.spiderLeaveSpeed : CONFIG.spiderBaseSpeed;
        if (activeAntsCount === 0) spider.state = 'LEAVE';

        if (spider.state === 'LEAVE') {
            spider.speed = 4.5; 
            let distTop = spider.y, distBot = height - spider.y, distL = spider.x, distR = width - spider.x;
            let minEdge = Math.min(distTop, distBot, distL, distR);
            let targetAngle = spider.angle;
            if(minEdge === distTop) targetAngle = -Math.PI/2; else if(minEdge === distBot) targetAngle = Math.PI/2; else if(minEdge === distL) targetAngle = Math.PI; else if(minEdge === distR) targetAngle = 0;
            let angleDiff = targetAngle - spider.angle; while(angleDiff > Math.PI) angleDiff -= Math.PI*2; while(angleDiff < -Math.PI) angleDiff += Math.PI*2; spider.angle += angleDiff * 0.1;
            if (minEdge < -50) { spider.isDead = true; scene.remove(spider.mesh); updateUI(); return; }
        } 
        else if (spider.state === 'EATING' || spider.state === 'FIGHTING') {
            spider.speed = 0;
            spider.pauseTimer -= dtScale; if (spider.pauseTimer <= 0) spider.state = 'HUNT'; spider.mesh.rotation.z = spider.angle + Math.sin(time * 10) * 0.05; 
        }
        else {
            let target = null, minDist = Infinity;
            if (spider.targetAnt && (!spider.targetAnt.isDead) && spider.targetAnt.state !== 'NEST') {
                minDist = Math.hypot(spider.targetAnt.x - spider.x, spider.targetAnt.y - spider.y);
                if (minDist <= CONFIG.spiderLockRange) target = spider.targetAnt;
                else spider.targetAnt = null;
            } else {
                spider.targetAnt = null;
            }
            if (!target && activeAntsCount > 0) {
                ants.forEach(ant => {
                    if (ant.isDead || ant.state === 'NEST') return;
                    let d = Math.hypot(ant.x - spider.x, ant.y - spider.y);
                    if (d < minDist) { minDist = d; target = ant; }
                });
                spider.targetAnt = target || null;
            }
            if (target && minDist < CONFIG.spiderAcquireRange) {
                // Tier 2: ストーキング行動
                const stalkRange = CONFIG.spiderContactRange * 3;
                const burstRange = CONFIG.spiderAcquireRange * 0.5;
                
                if (spider.burstTimer > 0) {
                    // バースト中 - 高速突進
                    spider.speed = CONFIG.spiderSprintSpeed * 1.3;
                    spider.burstTimer -= dtScale;
                } else if (minDist < stalkRange && minDist > CONFIG.spiderContactRange) {
                    // ストーキング - 低速で接近
                    spider.stalkTimer += dtScale;
                    spider.speed = CONFIG.spiderBaseSpeed * 0.4;
                    if (spider.stalkTimer > 30 + Math.random() * 30) {
                        spider.burstTimer = 20;
                        spider.stalkTimer = 0;
                    }
                } else if (minDist < burstRange) {
                    spider.speed = CONFIG.spiderSprintSpeed;
                } else {
                    spider.speed = CONFIG.spiderSprintSpeed;
                    spider.stalkTimer = 0;
                }
                
                let angleDiff = Math.atan2(target.y - spider.y, target.x - spider.x) - spider.angle;
                while(angleDiff > Math.PI) angleDiff -= Math.PI*2; while(angleDiff < -Math.PI) angleDiff += Math.PI*2;
                const turnStr = spider.stalkTimer > 0 ? CONFIG.spiderTurnStrength * 1.5 : CONFIG.spiderTurnStrength;
                spider.angle += angleDiff * turnStr;
                if (minDist < CONFIG.spiderContactRange) { 
                    spider.state = 'FIGHTING'; spider.pauseTimer = CONFIG.spiderFightPause; 
                    spider.stalkTimer = 0; spider.burstTimer = 0;
                    triggerAlarm(target.x, target.y);
                    
                    let spiderDmg = CONFIG.spiderAttackMin + Math.random() * Math.max(0.01, (CONFIG.spiderAttackMax - CONFIG.spiderAttackMin)); let antDmg = CONFIG.spiderCounterMin + Math.random() * Math.max(0.01, (CONFIG.spiderCounterMax - CONFIG.spiderCounterMin));
                    target.hp -= spiderDmg; spider.hp -= antDmg; playSound('bite');
                    
                    if (target.hp <= 0) {
                        killAnt(target); spider.targetAnt = null; spider.state = 'EATING'; spider.pauseTimer = CONFIG.spiderEatPause; 
                        setTimeout(() => { if(scene.children.includes(target.mesh)) { scene.remove(target.mesh); target.isDisposed = true; } }, 60000); 
                    }
                    if (spider.hp <= 0) { killSpider(spider); }
                }
            } else { spider.targetAnt = null; spider.stalkTimer = 0; spider.angle += (Math.random() - 0.5) * CONFIG.spiderWanderTurnJitter; }
        }

        if (spider.state !== 'EATING' && spider.state !== 'FIGHTING') {
            let nextX = spider.x + Math.cos(spider.angle) * spider.currentSpeed * dtScale;
            let nextY = spider.y + Math.sin(spider.angle) * spider.currentSpeed * dtScale;
            
            if (spider.state !== 'LEAVE') { const bp=CONFIG.spiderBoundaryPad; if(nextX < bp || nextX > width-bp){ spider.angle = Math.PI - spider.angle; nextX = Math.max(bp, Math.min(nextX, width-bp));} if(nextY < bp || nextY > height-bp){ spider.angle = -spider.angle; nextY = Math.max(bp, Math.min(nextY, height-bp));} }
            spider.x = nextX; spider.y = nextY;
        }

        // Tier 1: ボビング + Tier 2: ストーキング高低
        let sSpeed = (spider.state === 'EATING' || spider.state === 'FIGHTING') ? 0 : spider.currentSpeed;
        let spiderZ = 1;
        if (sSpeed > 0) spiderZ += Math.abs(Math.sin(time * sSpeed * 1.5)) * 3;
        if (spider.stalkTimer > 0) spiderZ = Math.max(0.3, spiderZ * 0.4); // ストーキング時は低く
        if (spider.burstTimer > 0) spiderZ += 4; // バースト時は高く
        spider.mesh.position.set(spider.x, spider.y, spiderZ); 
        
        if (spider.state !== 'EATING' && spider.state !== 'FIGHTING') spider.mesh.rotation.z = spider.angle;
        
        // Tier 2: 腹部の脈動（呼吸）
        const spiderAbd = spider.mesh.children[1]; // abd is second child
        if (spiderAbd) {
            const breathAmp = sSpeed < 0.5 ? 0.1 : 0.06;
            spiderAbd.scale.x = 1.2 + Math.sin(time * 0.5 + spider.angle) * breathAmp;
        }
        
        spider.legs.forEach(leg => { let swing = Math.sin(time * sSpeed * 3.0 + leg.userData.animOffset) * 0.3; leg.rotation.z = leg.userData.baseAngle + swing; leg.position.z = Math.max(0, Math.sin(time * sSpeed * 3.0 + leg.userData.animOffset)) * 5; });
    });

    // ========== アリの更新 ==========
    ants.forEach(ant => {
        if (ant.isDead) {
            // Tier 3: 死亡アニメーション処理
            if (ant.deathPhase && ant.deathPhase !== 'done') {
                ant.deathTimer -= 0.025 * dtScale;
                if (ant.deathTimer > 0.4) {
                    // 痙攣フェーズ
                    ant.mesh.rotation.z += (Math.random() - 0.5) * 0.5;
                    ant.legs.forEach(leg => {
                        leg.rotation.z = (leg.userData.isLeft ? 1 : -1) * (Math.random() * 1.2);
                    });
                } else if (ant.deathTimer > 0) {
                    // 崩壊フェーズ
                    const t = 1 - (ant.deathTimer / 0.4);
                    ant.mesh.rotation.x = t * Math.PI;
                    const dyingScale = ant.baseScale * (1 - t * 0.15);
                    ant.mesh.scale.setScalar(dyingScale);
                    ant.legs.forEach(leg => {
                        leg.rotation.z = leg.userData.isLeft ? (Math.PI / 2.5) * t : -(Math.PI / 2.5) * t;
                    });
                } else {
                    finalizeAntDeath(ant);
                }
            }
            return;
        }
        if (ant.spiderHitCd > 0) ant.spiderHitCd -= dtScale;
        if (ant.commCooldown > 0) ant.commCooldown -= dtScale;
        if (ant.spawnCooldown > 0) ant.spawnCooldown -= dtScale;
        if (ant.wallFollowTimer > 0) ant.wallFollowTimer -= dtScale;
        if (ant.pheroDropCooldown > 0) ant.pheroDropCooldown -= dtScale;
        if (ant.randomRoamTimer > 0) ant.randomRoamTimer -= dtScale;
        if (ant.randomRoamCooldown > 0) ant.randomRoamCooldown -= dtScale;
        if (ant.carryFollowSuppressTimer > 0) ant.carryFollowSuppressTimer -= dtScale;
        if (ant.carryWallCommitTimer > 0) ant.carryWallCommitTimer -= dtScale;
        if (ant.carryFlipCooldown > 0) ant.carryFlipCooldown -= dtScale;
        if (ant.carryPreferredTimer > 0) ant.carryPreferredTimer -= dtScale;
        
        // 寿命システム: 36000 ticks ≈ 10分(60fps) 巣に戻らないと死亡
        ant.lifeTicks += dtScale;
        const lifeLimit = (ant.state === 'CARRY_SUGAR' || ant.state === 'CARRY_CORPSE') ? (36000 + CONFIG.antCarryLifeGraceTicks) : 36000;
        if (ant.lifeTicks > lifeLimit && ant.state !== 'NEST') {
            killAnt(ant);
            return;
        }
        // Tier 1: 加減速
        ant.currentSpeed = lerp(ant.currentSpeed, ant.speed, 0.08 * dtScale);
        
        if (ant.commTimer > 0) {
            ant.speed = 0; ant.commTimer -= dtScale; ant.angle += (Math.random() - 0.5) * 0.08; ant.mesh.rotation.z = ant.angle; return; 
        }

        if (ant.state === 'NEST') {
            ant.nestTimer -= dtScale; 
            if (ant.nestTimer <= 0) { 
                ant.state = 'WANDER'; ant.mesh.visible = true; ant.lifeTicks = 0; // 巣から出発時に寿命リセット
                const rp = findFreePointNear(
                    ant.nestX + (Math.random()-0.5) * CONFIG.antNestRespawnJitter,
                    ant.nestY + (Math.random()-0.5) * CONFIG.antNestRespawnJitter,
                    CONFIG.antSpawnClearance,
                    CONFIG.antNestRespawnJitter,
                    16,
                    { ignoreAnt: ant, includeSugars: false }
                );
                ant.x = rp.x; ant.y = rp.y;
                ant.angle = Math.atan2(height/2 - ant.nestY, width/2 - ant.nestX) + (Math.random()-0.5); 
                ant.hasDroppedStartTrail = false;
                ant.pheroDropCooldown = 0;
                ant.lastPheroX = ant.x;
                ant.lastPheroY = ant.y;
                ant.pheroFollowFrames = 0;
                ant.randomRoamTimer = 0;
                ant.randomRoamCooldown = 0;
                ant.carryBlockedFrames = 0;
                ant.carryNoProgressFrames = 0;
                ant.carryLastNestDist = Infinity;
                ant.carryFollowSuppressTimer = 0;
                ant.carryWallCommitTimer = 0;
                ant.carryFlipCooldown = 0;
                ant.carryTurnScanDir = Math.random() < 0.5 ? -1 : 1;
                ant.carryTurnScanIndex = 0;
                ant.carryPreferredTimer = 0;
                ant.carryPreferredAngle = ant.angle;
                ant.forageTrail = null;
                ant.carryTrail = null;
                ant.carryTrailIndex = 0;
                ant.trailPoints = [{ x: ant.x, y: ant.y }];
                ant.recentPoints = [{ x: ant.x, y: ant.y }];
                ant.millAnchorX = ant.x;
                ant.millAnchorY = ant.y;
                ant.millTravelDist = 0;
                ant.millFrames = 0;
            } 
            return;
        }

        if (ant.state !== 'ENRAGED' && ant.state !== 'FIGHT') {
            for (let al of alarms) {
                const dAlarm = Math.hypot(al.x - ant.x, al.y - ant.y);
                const nearR = CONFIG.alarmRadius;
                const farR = CONFIG.alarmRadius * CONFIG.alarmResponseRangeFarFactor;
                if (dAlarm < farR) {
                    const tResp = clamp((dAlarm - nearR) / Math.max(1, farR - nearR), 0, 1);
                    const respChance = CONFIG.alarmResponseChanceNear * (1 - tResp) + CONFIG.alarmResponseChanceFar * tResp;
                    if (dAlarm <= nearR || Math.random() < respChance) {
                        ant.state = 'ENRAGED';
                        if(ant.carryMesh) { ant.mesh.remove(ant.carryMesh); ant.carryMesh = null; }
                        break;
                    }
                }
            }
        }
        
        if (ant.state === 'ENRAGED') {
            ant.speed = ant.baseSpeed * CONFIG.antEnragedSpeedMult; 
            let targetSpider = findNearestLiveSpider(ant.x, ant.y);
            if (targetSpider) {
                ant.angle = turnTowards(ant.angle, Math.atan2(targetSpider.y - ant.y, targetSpider.x - ant.x), CONFIG.antEnragedTurnStrength);

                let nearbyEnraged = 0;
                for (const a2 of ants) {
                    if (a2 === ant || a2.isDead || a2.state !== 'ENRAGED') continue;
                    if (Math.hypot(a2.x - targetSpider.x, a2.y - targetSpider.y) < CONFIG.antCrowdSlowRadius) nearbyEnraged++;
                }
                if (nearbyEnraged >= CONFIG.antAttackersPerSpider) {
                    ant.speed *= 0.25;
                    ant.angle += (Math.random() - 0.5) * 0.25;
                } else if (nearbyEnraged > 0) {
                    const slowN = Math.min(CONFIG.antCrowdSlowMaxNeighbors, nearbyEnraged);
                    const slowRatio = (slowN / Math.max(1, CONFIG.antCrowdSlowMaxNeighbors)) * CONFIG.antCrowdSlowFactor;
                    ant.speed *= (1 - slowRatio);
                }

                if (Math.hypot(targetSpider.x - ant.x, targetSpider.y - ant.y) < CONFIG.antVsSpiderContactRange && ant.spiderHitCd <= 0) {
                    targetSpider.hp -= CONFIG.antVsSpiderDamage; playSound('bite'); ant.angle += Math.PI; ant.spiderHitCd = CONFIG.antVsSpiderHitCooldown; if (Math.random() < CONFIG.antVsSpiderSelfDeathChance) killAnt(ant); 
                    if (targetSpider.hp <= 0) { killSpider(targetSpider); }
                }
            } else { ant.state = 'WANDER'; }
        }
        else if (ant.state === 'FIGHT' || ant.state === 'FIGHT_SPIDER') {
            ant.speed = 0; ant.angle += (Math.random() - 0.5); ant.fightTimer -= dtScale;
            if (ant.fightTimer <= 0 && ant.hp > 0) ant.state = 'WANDER';
        } 
        else if (ant.state === 'FLEE') {
            ant.speed = ant.baseSpeed * CONFIG.antFleeSpeedMult; ant.fightTimer -= dtScale; if (ant.fightTimer <= 0) ant.state = 'WANDER';
        }
        else if (ant.state === 'CARRY_SUGAR' || ant.state === 'CARRY_CORPSE') {
            ant.speed = ant.baseSpeed * CONFIG.antCarrySpeedMult; 

            const nestAngle = Math.atan2(ant.nestY - ant.y, ant.nestX - ant.x);
            let carryTargetAngle = nestAngle;
            if (ant.carryTrail && ant.carryTrailIndex < ant.carryTrail.length) {
                const wp = ant.carryTrail[ant.carryTrailIndex];
                const dwp = Math.hypot(wp.x - ant.x, wp.y - ant.y);
                if (dwp < CONFIG.antCarryTrailWaypointRadius) {
                    ant.carryTrailIndex += 1;
                }
                const wp2 = ant.carryTrail[Math.min(ant.carryTrailIndex, ant.carryTrail.length - 1)];
                const wpAngle = Math.atan2(wp2.y - ant.y, wp2.x - ant.x);
                carryTargetAngle = turnTowards(nestAngle, wpAngle, CONFIG.antCarryTrailWeight);
            }

            if (ant.carryPreferredTimer > 0) {
                const prefProbeX = ant.x + Math.cos(ant.carryPreferredAngle) * CONFIG.antCarryProbeDist;
                const prefProbeY = ant.y + Math.sin(ant.carryPreferredAngle) * CONFIG.antCarryProbeDist;
                if (!isNearRock(prefProbeX, prefProbeY, CONFIG.antCollisionRadius)) {
                    carryTargetAngle = turnTowards(carryTargetAngle, ant.carryPreferredAngle, CONFIG.antCarryPreferredAngleTrust);
                } else {
                    ant.carryPreferredTimer = 0;
                }
            }
            const nestDistNow = Math.hypot(ant.nestX - ant.x, ant.nestY - ant.y);
            if (nestDistNow < ant.carryLastNestDist - 0.8) ant.carryNoProgressFrames = Math.max(0, ant.carryNoProgressFrames - dtScale * 3);
            else ant.carryNoProgressFrames += dtScale;
            ant.carryLastNestDist = nestDistNow;
            const probeX = ant.x + Math.cos(nestAngle) * CONFIG.antCarryProbeDist;
            const probeY = ant.y + Math.sin(nestAngle) * CONFIG.antCarryProbeDist;
            const directBlocked = isNearRock(probeX, probeY, CONFIG.antCollisionRadius);

            if (!directBlocked && ant.randomRoamTimer <= 0) {
                const sideOffset = CONFIG.antCarryCorridorAngleDeg * (Math.PI / 180);
                const candidates = [carryTargetAngle, carryTargetAngle + sideOffset, carryTargetAngle - sideOffset];
                let bestAngle = carryTargetAngle;
                let bestScore = -Infinity;
                for (const cand of candidates) {
                    const sx = ant.x + Math.cos(cand) * CONFIG.antCarryProbeDist;
                    const sy = ant.y + Math.sin(cand) * CONFIG.antCarryProbeDist;
                    if (isNearRock(sx, sy, CONFIG.antCollisionRadius)) continue;
                    const nestAlign = Math.max(0.05, Math.cos(normalizeAngle(cand - nestAngle)));
                    const crowd = rockDensityAt(sx, sy, CONFIG.antCarryRockDensityRadius);
                    const score = nestAlign / (1 + crowd * CONFIG.antCarryRockDensityWeight);
                    if (score > bestScore) {
                        bestScore = score;
                        bestAngle = cand;
                    }
                }
                carryTargetAngle = bestAngle;
            }
            if (ant.state === 'CARRY_SUGAR' && !directBlocked && ant.carryBlockedFrames < 6 && ant.carryFollowSuppressTimer <= 0 && Math.random() < CONFIG.carryPheroDropChancePerFrame60 * dtScale) {
                pheromones.push({ x: ant.x, y: ant.y, angle: ant.angle + Math.PI, life: 1.2, ownerTypeId: ant.typeId, ownerAntId: ant.id, role: 'food' });
                if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
            }
            if (ant.carryNoProgressFrames > CONFIG.antCarryNoProgressFrames && ant.carryFollowSuppressTimer <= 0 && isNearRock(ant.x, ant.y, CONFIG.antCollisionRadius * 1.4)) {
                ant.carryFollowSuppressTimer = CONFIG.antCarryFollowSuppressionFrames;
                ant.wallFollowSide *= -1;
                ant.carryBlockedFrames += dtScale * 6;
            }
            const forceCarryExplore = ant.carryFollowSuppressTimer > 0 || (ant.carryWallCommitTimer > 0 && isNearRock(ant.x, ant.y, CONFIG.antCollisionRadius * 1.3));

            if (directBlocked) {
                ant.carryBlockedFrames += dtScale;

                const scanStep = CONFIG.antCarryTurnScanStepDeg * (Math.PI / 180);
                ant.carryTurnScanIndex = Math.max(1, ant.carryTurnScanIndex + 1);
                if (ant.carryTurnScanIndex > CONFIG.antCarryTurnScanMaxSteps) {
                    ant.carryTurnScanDir *= -1;
                    ant.carryTurnScanIndex = 1;
                }

                const scanAngle = nestAngle + ant.carryTurnScanDir * ant.carryTurnScanIndex * scanStep;
                const scanProbeX = ant.x + Math.cos(scanAngle) * CONFIG.antCarryProbeDist;
                const scanProbeY = ant.y + Math.sin(scanAngle) * CONFIG.antCarryProbeDist;
                const scanBlocked = isNearRock(scanProbeX, scanProbeY, CONFIG.antCollisionRadius);

                if (!scanBlocked) {
                    carryTargetAngle = scanAngle;
                    ant.carryPreferredAngle = scanAngle;
                    ant.carryPreferredTimer = CONFIG.antCarryPreferredAngleHoldFrames;
                }

                const nearRock = getNearestRock(ant.x, ant.y, CONFIG.wallFollowDetectRadius);
                if (scanBlocked && nearRock) {
                    const toRock = Math.atan2(nearRock.y - ant.y, nearRock.x - ant.x);
                    carryTargetAngle = toRock + ant.wallFollowSide * Math.PI * 0.5;
                    if (ant.wallFollowTimer <= 0) {
                        ant.wallFollowTimer = CONFIG.wallFollowMinFrames + Math.random() * Math.max(1, (CONFIG.wallFollowMaxFrames - CONFIG.wallFollowMinFrames));
                    }
                    if (ant.carryWallCommitTimer <= 0) {
                        ant.carryWallCommitTimer = CONFIG.antCarryWallCommitMin + Math.random() * Math.max(1, (CONFIG.antCarryWallCommitMax - CONFIG.antCarryWallCommitMin));
                    }
                }

                if (ant.carryBlockedFrames > CONFIG.antCarryBlockedFramesToExplore && ant.randomRoamTimer <= 0 && ant.randomRoamCooldown <= 0) {
                    ant.randomRoamTimer = CONFIG.antRandomRoamMinFrames + Math.random() * Math.max(1, (CONFIG.antRandomRoamMaxFrames - CONFIG.antRandomRoamMinFrames));
                    ant.randomRoamCooldown = CONFIG.antRandomRoamCooldownMin + Math.random() * Math.max(1, (CONFIG.antRandomRoamCooldownMax - CONFIG.antRandomRoamCooldownMin));
                    if (ant.carryFlipCooldown <= 0) {
                        ant.wallFollowSide *= -1;
                        ant.carryFlipCooldown = CONFIG.antCarryFlipCooldownMin + Math.random() * Math.max(1, (CONFIG.antCarryFlipCooldownMax - CONFIG.antCarryFlipCooldownMin));
                    }
                    ant.carryBlockedFrames = 0;
                    pheromones.push({ x: ant.x, y: ant.y, angle: ant.angle, life: CONFIG.antDeadendDropLife, ownerTypeId: ant.typeId, ownerAntId: ant.id, role: 'deadend' });
                    if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
                }
            } else if (forceCarryExplore) {
                ant.carryBlockedFrames = Math.max(0, ant.carryBlockedFrames - dtScale * 1.2);
                ant.carryNoProgressFrames = Math.max(0, ant.carryNoProgressFrames - dtScale * 0.8);
                ant.carryWallCommitTimer = Math.max(0, ant.carryWallCommitTimer - dtScale * 1.1);
                ant.carryTurnScanIndex = 0;
            } else {
                ant.carryBlockedFrames = Math.max(0, ant.carryBlockedFrames - dtScale * 3);
                ant.carryNoProgressFrames = Math.max(0, ant.carryNoProgressFrames - dtScale * 1.5);
                ant.carryWallCommitTimer = Math.max(0, ant.carryWallCommitTimer - dtScale * 2.2);
                ant.carryTurnScanIndex = 0;
            }

            if (ant.randomRoamTimer > 0 && (directBlocked || ant.carryBlockedFrames > 2)) {
                carryTargetAngle = ant.angle + (Math.random() - 0.5) * 2.2;
                ant.angle = turnTowards(ant.angle, carryTargetAngle, CONFIG.antCarryExploreTurnStrength) + (Math.random() - 0.5) * CONFIG.antCarryExploreJitter;
            } else {
                ant.angle = turnTowards(ant.angle, carryTargetAngle, CONFIG.antCarryTurnStrength);
            }
            
            if (Math.hypot(ant.nestX - ant.x, ant.nestY - ant.y) < 30) {
                ant.mesh.remove(ant.carryMesh); ant.carryMesh = null;
                ant.lifeTicks = 0; // 巣到着で寿命リセット
                ant.carryBlockedFrames = 0;
                ant.carryNoProgressFrames = 0;
                ant.carryLastNestDist = Infinity;
                ant.carryFollowSuppressTimer = 0;
                ant.carryWallCommitTimer = 0;
                ant.carryFlipCooldown = 0;
                ant.carryTurnScanIndex = 0;
                ant.carryTurnScanDir = Math.random() < 0.5 ? -1 : 1;
                ant.carryPreferredTimer = 0;
                ant.carryPreferredAngle = ant.angle;
                const completedForageTrail = ant.forageTrail;
                if (ant.state === 'CARRY_SUGAR') {
                    reinforceFoodTrail(completedForageTrail, ant.typeId, ant.id);
                    const ck = colonyKey(ant.typeId, ant.nestX, ant.nestY);
                    const trips = (colonySugarTrips.get(ck) || 0) + 1;
                    if (trips >= 3) {
                        colonySugarTrips.set(ck, trips - 3);
                        createAnt(ant.typeId, ant.nestX + (Math.random()-0.5)*20, ant.nestY + (Math.random()-0.5)*20, ant.nestX, ant.nestY);
                    } else {
                        colonySugarTrips.set(ck, trips);
                    }
                    ant.state = 'NEST'; ant.nestTimer = CONFIG.antNestRespawnMin + Math.random() * Math.max(1, (CONFIG.antNestRespawnMax - CONFIG.antNestRespawnMin)); ant.mesh.visible = false;
                } else {
                    // CARRY_CORPSE: 50%の確率で同種アリをスポーン
                    gravesFilled++; updateUI();
                    if (Math.random() < 0.5) {
                        createAnt(ant.typeId, ant.nestX + (Math.random()-0.5)*20, ant.nestY + (Math.random()-0.5)*20, ant.nestX, ant.nestY);
                    }
                    ant.state = 'WANDER'; ant.angle += Math.PI;
                }
                ant.forageTrail = null;
                ant.carryTrail = null;
                ant.carryTrailIndex = 0;
            }
        }
        else {
            // WANDER state
            ant.speed = ant.baseSpeed;
            let interacted = false;

            if (ant.randomRoamTimer <= 0 && ant.randomRoamCooldown <= 0 && Math.random() < CONFIG.antRandomRoamChancePerFrame60 * dtScale) {
                ant.randomRoamTimer = CONFIG.antRandomRoamMinFrames + Math.random() * Math.max(1, (CONFIG.antRandomRoamMaxFrames - CONFIG.antRandomRoamMinFrames));
                ant.randomRoamCooldown = CONFIG.antRandomRoamCooldownMin + Math.random() * Math.max(1, (CONFIG.antRandomRoamCooldownMax - CONFIG.antRandomRoamCooldownMin));
                ant.pheroFollowFrames = 0;
            }

            if (!ant.hasDroppedStartTrail) {
                pheromones.push({ x: ant.x, y: ant.y, angle: ant.angle, life: CONFIG.spawnTrailDropLife, ownerTypeId: ant.typeId, ownerAntId: ant.id, role: 'explore' });
                if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
                ant.hasDroppedStartTrail = true;
                ant.lastPheroX = ant.x;
                ant.lastPheroY = ant.y;
                ant.pheroDropCooldown = CONFIG.wanderPheroDropIntervalMin + Math.random() * Math.max(1, (CONFIG.wanderPheroDropIntervalMax - CONFIG.wanderPheroDropIntervalMin));
            } else if (ant.pheroDropCooldown <= 0) {
                const moved = Math.hypot(ant.x - ant.lastPheroX, ant.y - ant.lastPheroY);
                if (moved >= CONFIG.wanderPheroDropMinDistance) {
                    pheromones.push({ x: ant.x, y: ant.y, angle: ant.angle, life: 0.85, ownerTypeId: ant.typeId, ownerAntId: ant.id, role: 'explore' });
                    if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
                    ant.lastPheroX = ant.x;
                    ant.lastPheroY = ant.y;
                }
                ant.pheroDropCooldown = CONFIG.wanderPheroDropIntervalMin + Math.random() * Math.max(1, (CONFIG.wanderPheroDropIntervalMax - CONFIG.wanderPheroDropIntervalMin));
            }

            // Priority 1: sugar detection and carrying
            let targetSugar = null, minSugarDist = Infinity;
            sugars.forEach(s => { let d = Math.hypot(s.x - ant.x, s.y - ant.y); if (d < minSugarDist) { minSugarDist = d; targetSugar = s; } });

            if (targetSugar && minSugarDist > CONFIG.antDetectSugarRange && minSugarDist < CONFIG.sugarScentRange) {
                const probeDist = CONFIG.acoSampleDistance;
                const probeSpread = 0.45;
                const leftA = ant.angle + probeSpread;
                const rightA = ant.angle - probeSpread;
                const leftS = sampleSugarScentAt(ant.x + Math.cos(leftA) * probeDist, ant.y + Math.sin(leftA) * probeDist, CONFIG.sugarScentRange * 0.6);
                const rightS = sampleSugarScentAt(ant.x + Math.cos(rightA) * probeDist, ant.y + Math.sin(rightA) * probeDist, CONFIG.sugarScentRange * 0.6);
                const scentBias = clamp(leftS - rightS, -1, 1);
                ant.angle += scentBias * CONFIG.antSugarScentTurnStrength;
            }

            if (targetSugar) {
                if (minSugarDist < ant.lastSugarDist - 0.8) ant.noProgressFrames = Math.max(0, ant.noProgressFrames - dtScale * 4);
                else ant.noProgressFrames += dtScale;
                ant.lastSugarDist = minSugarDist;
            } else {
                ant.lastSugarDist = Infinity;
                ant.noProgressFrames = 0;
            }

            if (targetSugar && minSugarDist < CONFIG.antDetectSugarRange) {
                let angleDiff = Math.atan2(targetSugar.y - ant.y, targetSugar.x - ant.x) - ant.angle;
                while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                ant.angle += angleDiff * 0.2;
                if (minSugarDist < CONFIG.antPickupSugarRange && targetSugar.pieces > 0) {
                    targetSugar.pieces -= 1; targetSugar.mesh.scale.setScalar(targetSugar.pieces / 100);
                    if (targetSugar.pieces <= 0) { scene.remove(targetSugar.mesh); sugars.splice(sugars.indexOf(targetSugar), 1); updateUI(); }
                    ant.carryMesh = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), mats.sugar); ant.carryMesh.position.set(10, 0, 4); ant.mesh.add(ant.carryMesh);
                    ant.state = 'CARRY_SUGAR'; ant.carryBlockedFrames = 0; ant.carryNoProgressFrames = 0; ant.carryLastNestDist = Infinity; ant.carryFollowSuppressTimer = 0; ant.carryWallCommitTimer = 0; ant.carryFlipCooldown = 0; ant.carryTurnScanDir = Math.random() < 0.5 ? -1 : 1; ant.carryTurnScanIndex = 0; ant.carryPreferredTimer = 0; ant.carryPreferredAngle = ant.angle; ant.forageTrail = ant.trailPoints.length > 1 ? ant.trailPoints.slice() : null; ant.carryTrail = ant.trailPoints.length > 1 ? ant.trailPoints.slice().reverse() : null; ant.carryTrailIndex = 0; ant.angle += Math.PI;
                }
                interacted = true;
            }

            // Priority 2: corpse detection and carrying
            let targetCorpse = null, minCorpseDist = Infinity;
            
            ants.forEach(other => {
                if (other.isDead && !other.isDisposed && other.mesh.parent === scene) {
                    let d = Math.hypot(other.x - ant.x, other.y - ant.y);
                    if (d < minCorpseDist) { minCorpseDist = d; targetCorpse = other; }
                }
            });

            if (!interacted && targetCorpse && minCorpseDist < CONFIG.antDetectCorpseRange) {
                let angleDiff = Math.atan2(targetCorpse.y - ant.y, targetCorpse.x - ant.x) - ant.angle;
                while(angleDiff > Math.PI) angleDiff -= Math.PI*2; while(angleDiff < -Math.PI) angleDiff += Math.PI*2;
                ant.angle += angleDiff * 0.15;
                
                if (minCorpseDist < CONFIG.antPickupCorpseRange) {
                    targetCorpse.isDisposed = true; scene.remove(targetCorpse.mesh); 
                    ant.carryMesh = targetCorpse.mesh;
                    let relScale = (targetCorpse.baseScale * 0.85) / ant.baseScale;
                    ant.carryMesh.scale.set(relScale, relScale, relScale);
                    ant.carryMesh.position.set(12, 0, 4); ant.carryMesh.rotation.set(Math.PI, 0, Math.PI / 2); 
                    ant.mesh.add(ant.carryMesh); ant.state = 'CARRY_CORPSE'; ant.carryBlockedFrames = 0; ant.carryNoProgressFrames = 0; ant.carryLastNestDist = Infinity; ant.carryFollowSuppressTimer = 0; ant.carryWallCommitTimer = 0; ant.carryFlipCooldown = 0; ant.carryTurnScanDir = Math.random() < 0.5 ? -1 : 1; ant.carryTurnScanIndex = 0; ant.carryPreferredTimer = 0; ant.carryPreferredAngle = ant.angle; ant.forageTrail = null; ant.carryTrail = ant.trailPoints.length > 1 ? ant.trailPoints.slice().reverse() : null; ant.carryTrailIndex = 0; ant.angle += Math.PI; updateUI();
                }
                interacted = true;
            }

            // Priority 3: adjacent ant interaction (fight / communication)
            if (!interacted) {
                const cx = Math.floor(ant.x / CELL_SIZE), cy = Math.floor(ant.y / CELL_SIZE);
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        const neighbors = grid.get((cx+dx) + ',' + (cy+dy)); if (!neighbors) continue;
                        for (let other of neighbors) {
                            if (ant === other || other.isDead || other.state === 'NEST') continue;
                            let dist = Math.hypot(ant.x - other.x, ant.y - other.y);
                            
                            if (dist < CONFIG.antInteractionRange) {
                                if (ant.typeId !== other.typeId && other.state !== 'FLEE') {
                                    interacted = true;
                                    if (Math.random() > 0.5) {
                                        playSound('bite'); ant.state = 'FIGHT'; other.state = 'FIGHT'; 
                                        ant.fightTimer = CONFIG.antFightPauseMin + Math.random() * Math.max(1, (CONFIG.antFightPauseMax - CONFIG.antFightPauseMin)); other.fightTimer = ant.fightTimer; 
                                        let dmgA = 5 + Math.random() * 10; let dmgB = 5 + Math.random() * 10;
                                        ant.hp -= dmgB; other.hp -= dmgA;
                                        if(ant.carryMesh) { ant.mesh.remove(ant.carryMesh); ant.carryMesh = null; } 
                                        if(other.carryMesh) { other.mesh.remove(other.carryMesh); other.carryMesh = null; }
                                        if(ant.hp <= 0) { killAnt(ant); setTimeout(()=> { if(scene.children.includes(ant.mesh)) {scene.remove(ant.mesh); ant.isDisposed = true;} }, 60000); }
                                        if(other.hp <= 0) { killAnt(other); setTimeout(()=> { if(scene.children.includes(other.mesh)) {scene.remove(other.mesh); other.isDisposed = true;} }, 60000); }
                                    } else { ant.state = 'FLEE'; ant.fightTimer = CONFIG.antFleeFrames; ant.angle += Math.PI; }
                                    break;
                                } 
                                else if (ant.typeId === other.typeId && ant.commTimer <= 0 && other.commTimer <= 0 && ant.commCooldown <= 0 && other.commCooldown <= 0 && ant.spawnCooldown <= 0 && other.spawnCooldown <= 0) {
                                    interacted = true;
                                    let cTime = CONFIG.antCommMin + Math.floor(Math.random() * Math.max(1, (CONFIG.antCommMax - CONFIG.antCommMin)));
                                    ant.commTimer = cTime; other.commTimer = cTime;
                                    let cCooldown = CONFIG.antCommRefractoryMin + Math.floor(Math.random() * Math.max(1, (CONFIG.antCommRefractoryMax - CONFIG.antCommRefractoryMin)));
                                    ant.commCooldown = cCooldown; other.commCooldown = cCooldown;
                                    if ((other.state.includes('CARRY')) && ant.state === 'WANDER') { ant.angle = other.angle + Math.PI + (Math.random() - 0.5) * 0.2; } 
                                    else if ((ant.state.includes('CARRY')) && other.state === 'WANDER') { other.angle = ant.angle + Math.PI + (Math.random() - 0.5) * 0.2; }
                                }
                            }
                        }
                        if (interacted) break;
                    }
                    if (interacted) break;
                }
            }

            const distToNest = Math.hypot(ant.nestX - ant.x, ant.nestY - ant.y);
            const homeLifeUrgency = clamp((ant.lifeTicks - CONFIG.acoHomeLifeStart) / Math.max(1, CONFIG.acoHomeLifeSpan), 0, 1);
            const noProgressUrgency = clamp((ant.noProgressFrames - 90) / 260, 0, 1);
            const homeUrgency = clamp(Math.max(homeLifeUrgency, noProgressUrgency * CONFIG.acoNoProgressHomeBoost), 0, 1);

            // Priority 4: pheromone following
            if (!interacted) {
                let usedPhero = false;
                if (ant.randomRoamTimer <= 0) {
                    let bestPhero = null; let bestPheroScore = -Infinity; let bestPheroFollowAngle = ant.angle;
                    const cx = Math.floor(ant.x / CELL_SIZE), cy = Math.floor(ant.y / CELL_SIZE);
                    for (let dx = -1; dx <= 1; dx++) {
                        for (let dy = -1; dy <= 1; dy++) {
                            let key = (cx+dx) + ',' + (cy+dy);
                            let cellPheros = pheroGrid.get(key);
                            if (cellPheros) {
                                let evalCount = 0;
                                for (let p of cellPheros) {
                                    if (evalCount++ >= CONFIG.pheroEvalPerCell) break;
                                    let d = Math.hypot(p.x - ant.x, p.y - ant.y);
                                    if (d < CONFIG.pheroSenseRadius) {
                                        const desired = Math.atan2(p.y - ant.y, p.x - ant.x);
                                        const forwardAlignment = Math.cos(normalizeAngle(desired - ant.angle));
                                        let score = p.life - (d / CONFIG.pheroSenseRadius) * CONFIG.pheroDistanceWeight + forwardAlignment * CONFIG.pheroForwardWeight;
                                        const probeDist = Math.min(d, CONFIG.pheroObstacleProbeDist);
                                        const probeX = ant.x + Math.cos(desired) * probeDist;
                                        const probeY = ant.y + Math.sin(desired) * probeDist;
                                        if (isNearRock(probeX, probeY, CONFIG.antCollisionRadius)) score *= CONFIG.pheroBlockedPenalty;
                                        if (p.ownerTypeId === ant.typeId) score *= CONFIG.pheroSameTypeBoost;
                                        if (p.ownerAntId === ant.id) {
                                            score *= (homeUrgency >= CONFIG.pheroOwnBacktrackUrgency) ? CONFIG.pheroOwnTrailBoost : CONFIG.pheroOwnTrailExploreFactor;
                                        }
                                        if (p.role === 'food') score *= CONFIG.pheroFoodTrailBoost;
                                        if (p.role === 'deadend') score /= Math.max(1.05, CONFIG.pheroDeadendPenalty);

                                        let followAngle = p.angle;
                                        if (p.ownerAntId === ant.id && homeUrgency >= CONFIG.pheroOwnBacktrackUrgency) {
                                            followAngle = p.angle + Math.PI;
                                        } else if (p.role === 'deadend') {
                                            followAngle = p.angle + Math.PI;
                                        }

                                        if (score > bestPheroScore) {
                                            bestPheroScore = score;
                                            bestPhero = p;
                                            bestPheroFollowAngle = followAngle;
                                        }
                                    }
                                }
                            }
                        }
                    }
                    if (bestPhero) {
                        usedPhero = true;
                        ant.pheroFollowFrames += dtScale;
                        ant.angle = turnTowards(ant.angle, bestPheroFollowAngle, CONFIG.pheroTurnStrength) + (Math.random() - 0.5) * 0.1;
                    } else {
                        ant.pheroFollowFrames = Math.max(0, ant.pheroFollowFrames - dtScale * 2);
                    }
                } else {
                    ant.pheroFollowFrames = Math.max(0, ant.pheroFollowFrames - dtScale * 3);
                }

                if (!usedPhero) {
                    // Priority 5: ACO-style wandering (replace pure noise)
                    if (CONFIG.useAcoWander) {
                        const nearWallRock = getNearestRock(ant.x, ant.y, CONFIG.wallFollowDetectRadius);
                        const shouldWallFollow = !!nearWallRock && (ant.wallFollowTimer > 0 || Math.random() < CONFIG.wallFollowStartChance);

                        if (shouldWallFollow) {
                            const toRock = Math.atan2(nearWallRock.y - ant.y, nearWallRock.x - ant.x);
                            const tangent = toRock + ant.wallFollowSide * Math.PI * 0.5;
                            ant.angle = turnTowards(ant.angle, tangent, CONFIG.wallFollowTurnStrength) + (Math.random() - 0.5) * 0.05;
                            if (ant.wallFollowTimer <= 0) {
                                ant.wallFollowTimer = CONFIG.wallFollowMinFrames + Math.random() * Math.max(1, (CONFIG.wallFollowMaxFrames - CONFIG.wallFollowMinFrames));
                            }
                        }

                        const offsets = [-1.0, -0.55, -0.22, 0, 0.22, 0.55, 1.0];
                        let chosenOffset = 0;

                        if (ant.randomRoamTimer > 0) {
                            chosenOffset = (Math.random() - 0.5) * 2.4;
                        } else if (Math.random() < CONFIG.acoExploreChance) {
                            chosenOffset = offsets[Math.floor(Math.random() * offsets.length)];
                        } else {
                            const weights = [];
                            let totalW = 0;
                            for (const off of offsets) {
                                const cand = ant.angle + off;
                                const sx = ant.x + Math.cos(cand) * CONFIG.acoSampleDistance;
                                const sy = ant.y + Math.sin(cand) * CONFIG.acoSampleDistance;

                                const phero = samplePheroStrengthAt(sx, sy, CONFIG.pheroSenseRadius * 0.75);
                                const pheroBase = Math.max(0.01, 0.05 + phero);
                                const pheroTerm = Math.pow(pheroBase, CONFIG.acoPheroAlpha);

                                const sugarScent = sampleSugarScentAt(sx, sy, CONFIG.sugarScentRange);
                                const sugarTerm = 1 + sugarScent * CONFIG.sugarScentWeight;

                                const forward = Math.max(0.05, Math.cos(off * 0.85));
                                const forwardTerm = Math.pow(forward, CONFIG.acoForwardBeta);

                                const nearRockPenalty = isNearRock(sx, sy, CONFIG.rockCollisionRadius * 0.85) ? CONFIG.acoRockPenalty : 1.0;

                                let tabuPenalty = 1.0;
                                const rp = ant.recentPoints;
                                if (rp && rp.length > 1) {
                                    for (let ri = 0; ri < rp.length - 1; ri++) {
                                        const q = rp[ri];
                                        if (Math.hypot(q.x - sx, q.y - sy) < CONFIG.antTabuRadius) {
                                            tabuPenalty = CONFIG.antTabuPenalty;
                                            break;
                                        }
                                    }
                                }

                                const edgePad = 20;
                                const inBounds = sx > edgePad && sx < width - edgePad && sy > edgePad && sy < height - edgePad;
                                const edgePenalty = inBounds ? 1.0 : CONFIG.acoEdgePenalty;

                                const toNest = Math.atan2(ant.nestY - ant.y, ant.nestX - ant.x);
                                const nestAlign = Math.max(0, Math.cos(normalizeAngle(cand - toNest)));
                                const nestDistFactor = clamp((distToNest - 80) / 420, 0, 1);
                                const homeTerm = 1 + nestAlign * nestDistFactor * homeUrgency * CONFIG.acoHomeWeight;

                                const w = pheroTerm * sugarTerm * forwardTerm * nearRockPenalty * tabuPenalty * edgePenalty * homeTerm;
                                weights.push(w);
                                totalW += w;
                            }

                            if (totalW <= 0.0001) {
                                chosenOffset = offsets[Math.floor(Math.random() * offsets.length)];
                            } else {
                                let roll = Math.random() * totalW;
                                for (let i = 0; i < offsets.length; i++) {
                                    roll -= weights[i];
                                    if (roll <= 0) {
                                        chosenOffset = offsets[i];
                                        break;
                                    }
                                }
                            }
                        }

                        if (!shouldWallFollow && ant.wallFollowTimer <= 0 && targetSugar && minSugarDist > CONFIG.antDetectSugarRange && ant.noProgressFrames > CONFIG.antNoProgressFrames && isNearRock(ant.x, ant.y, CONFIG.wallFollowDetectRadius)) {
                            pheromones.push({ x: ant.x, y: ant.y, angle: ant.angle, life: CONFIG.antDeadendDropLife, ownerTypeId: ant.typeId, ownerAntId: ant.id, role: 'deadend' });
                            if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
                            ant.wallFollowSide *= -1;
                            ant.wallFollowTimer = CONFIG.wallFollowMinFrames + Math.random() * Math.max(1, (CONFIG.wallFollowMaxFrames - CONFIG.wallFollowMinFrames));
                            ant.noProgressFrames = 0;
                        }

                        const target = ant.angle + chosenOffset;
                        const roamTurn = ant.randomRoamTimer > 0 ? Math.max(CONFIG.acoTurnStrength, 0.30) : CONFIG.acoTurnStrength;
                        const roamJitter = ant.randomRoamTimer > 0 ? 0.22 : 0.08;
                        ant.angle = turnTowards(ant.angle, target, roamTurn) + (Math.random() - 0.5) * ant.wiggle * roamJitter;

                        if (ant.randomRoamTimer <= 0 && Math.random() < CONFIG.acoWanderPheroDropChancePerFrame60 * dtScale) {
                            pheromones.push({ x: ant.x, y: ant.y, angle: ant.angle, life: 0.8, ownerTypeId: ant.typeId, ownerAntId: ant.id, role: 'explore' });
                            if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
                        }
                    } else {
                        ant.angle += noise1D(time * 0.3 + ant.noiseOffset) * ant.wiggle * 0.7 + (Math.random() - 0.5) * ant.wiggle * 0.3;
                    }
                }
            }
            
            // Tier 2: アイドル行動
            if (ant.speed < 0.1 && ant.state === 'WANDER') {
                ant.idleTimer += dtScale;
                if (ant.idleTimer > 60) {
                    const idleRoll = Math.random();
                    if (idleRoll < 0.02) {
                        // 周りを見回す
                        ant.angle += Math.sin(time * 2 + ant.noiseOffset) * 0.15;
                    } else if (idleRoll < 0.03) {
                        // ちょっとした円運動
                        ant.angle += 0.08;
                    }
                }
            } else {
                ant.idleTimer = 0;
            }
        }

        // 移動計算: currentSpeedを使用
        const prevX = ant.x;
        const prevY = ant.y;
        let nextX = ant.x + Math.cos(ant.angle) * ant.currentSpeed * dtScale;
        let nextY = ant.y + Math.sin(ant.angle) * ant.currentSpeed * dtScale;
        let hitRock = false;
        let nearestRock = null;
        let nearestRockDist = Infinity;

        const isRockBlocked = (x, y) => {
            const rkX = Math.floor(x / CELL_SIZE), rkY = Math.floor(y / CELL_SIZE);
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    const cellRocks = rockGrid.get((rkX + dx) + ',' + (rkY + dy));
                    if (!cellRocks) continue;
                    for (const r of cellRocks) {
                        const d = Math.hypot(r.x - x, r.y - y);
                        const blockDist = r.r + CONFIG.antCollisionRadius;
                        if (d < blockDist) {
                            const clearance = d - blockDist;
                            if (clearance < nearestRockDist) {
                                nearestRockDist = clearance;
                                nearestRock = r;
                            }
                            return true;
                        }
                    }
                }
            }
            return false;
        };

        if (ant.currentSpeed > 0) {
            hitRock = isRockBlocked(nextX, nextY);
        }

        if (hitRock) {
            ant.rockStuckFrames = (ant.rockStuckFrames || 0) + 1;
            if (nearestRock) {
                const toRock = Math.atan2(nearestRock.y - ant.y, nearestRock.x - ant.x);
                const tangentA = toRock + Math.PI * 0.5;
                const tangentB = toRock - Math.PI * 0.5;
                const diffA = Math.abs(normalizeAngle(tangentA - ant.angle));
                const diffB = Math.abs(normalizeAngle(tangentB - ant.angle));
                const targetSlideAngle = ant.rockStuckFrames > 2
                    ? (ant.wallFollowSide >= 0 ? tangentA : tangentB)
                    : ((diffA <= diffB) ? tangentA : tangentB);

                ant.angle = turnTowards(ant.angle, targetSlideAngle, 0.75) + (Math.random() - 0.5) * 0.08;

                const slideStep = ant.currentSpeed * dtScale * 0.8;
                const slideX = ant.x + Math.cos(ant.angle) * slideStep;
                const slideY = ant.y + Math.sin(ant.angle) * slideStep;

                nearestRock = null;
                nearestRockDist = Infinity;
                if (!isRockBlocked(slideX, slideY) && ant.commTimer <= 0) {
                    ant.x = slideX;
                    ant.y = slideY;
                    ant.rockStuckFrames = 0;
                }
            } else {
                ant.angle += CONFIG.antRockTurnBounce + (Math.random() - 0.5);
            }

            if (ant.rockStuckFrames >= CONFIG.antRockStuckFrames) {
                let repelX = 0;
                let repelY = 0;
                const cx = Math.floor(ant.x / CELL_SIZE);
                const cy = Math.floor(ant.y / CELL_SIZE);
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        const cellRocks = rockGrid.get((cx + dx) + ',' + (cy + dy));
                        if (!cellRocks) continue;
                        for (const r of cellRocks) {
                            const vx = ant.x - r.x;
                            const vy = ant.y - r.y;
                            const d = Math.hypot(vx, vy);
                            if (d <= (r.r + CONFIG.antCollisionRadius) * 2.2 && d > 0.001) {
                                const inv = 1 / (d * d);
                                repelX += vx * inv;
                                repelY += vy * inv;
                            }
                        }
                    }
                }

                let escapeAngle = Math.atan2(repelY, repelX);
                if (!Number.isFinite(escapeAngle)) escapeAngle = ant.angle + Math.PI + (Math.random() - 0.5);
                const tries = [escapeAngle, escapeAngle + 0.6, escapeAngle - 0.6, escapeAngle + 1.2, escapeAngle - 1.2];
                const escapeStep = ant.currentSpeed * dtScale * CONFIG.antRockEscapeStepMult;
                let escaped = false;
                for (const ta of tries) {
                    const ex = ant.x + Math.cos(ta) * escapeStep;
                    const ey = ant.y + Math.sin(ta) * escapeStep;
                    nearestRock = null;
                    nearestRockDist = Infinity;
                    if (!isRockBlocked(ex, ey) && ant.commTimer <= 0) {
                        ant.x = ex;
                        ant.y = ey;
                        ant.angle = turnTowards(ant.angle, ta, CONFIG.antRockEscapeTurnStrength);
                        ant.rockStuckFrames = 0;
                        escaped = true;
                        break;
                    }
                }
                if (!escaped) {
                    ant.angle = turnTowards(ant.angle, escapeAngle, CONFIG.antRockEscapeTurnStrength) + (Math.random() - 0.5) * 0.25;
                }
            }
        } else if (ant.currentSpeed > 0 && ant.commTimer <= 0) {
            ant.x = nextX; ant.y = nextY;
            ant.rockStuckFrames = 0;
        }

        if (ant.state === 'WANDER' || ant.state === 'FLEE' || ant.state === 'ENRAGED') {
            const m = 15;
            if (ant.x < m || ant.x > width - m) { ant.angle = Math.PI - ant.angle; ant.x = Math.max(m, Math.min(ant.x, width - m)); }
            if (ant.y < m || ant.y > height - m) { ant.angle = -ant.angle; ant.y = Math.max(m, Math.min(ant.y, height - m)); }
        }

        if (ant.state === 'WANDER') {
            const stepDist = Math.hypot(ant.x - prevX, ant.y - prevY);

            const lastTrail = ant.trailPoints[ant.trailPoints.length - 1];
            if (!lastTrail || Math.hypot(ant.x - lastTrail.x, ant.y - lastTrail.y) >= CONFIG.antTrailSampleDistance) {
                ant.trailPoints.push({ x: ant.x, y: ant.y });
                if (ant.trailPoints.length > CONFIG.antTrailMaxPoints) ant.trailPoints.shift();
            }

            const lastRecent = ant.recentPoints[ant.recentPoints.length - 1];
            if (!lastRecent || Math.hypot(ant.x - lastRecent.x, ant.y - lastRecent.y) >= CONFIG.antTrailSampleDistance) {
                ant.recentPoints.push({ x: ant.x, y: ant.y });
                if (ant.recentPoints.length > CONFIG.antTabuMemoryMax) ant.recentPoints.shift();
            }

            ant.millTravelDist += stepDist;
            ant.millFrames += dtScale;

            if (ant.millFrames >= CONFIG.antMillCheckFrames) {
                const netDisp = Math.hypot(ant.x - ant.millAnchorX, ant.y - ant.millAnchorY);
                const millDetected = ant.millTravelDist > CONFIG.antMillMinTravel && netDisp < CONFIG.antMillMaxNetDisplacement && ant.pheroFollowFrames > CONFIG.antMillPheroFollowMin;
                if (millDetected) {
                    ant.randomRoamTimer = Math.max(ant.randomRoamTimer, CONFIG.antRandomRoamMinFrames + Math.random() * Math.max(1, (CONFIG.antRandomRoamMaxFrames - CONFIG.antRandomRoamMinFrames)));
                    ant.randomRoamCooldown = CONFIG.antRandomRoamCooldownMin + Math.random() * Math.max(1, (CONFIG.antRandomRoamCooldownMax - CONFIG.antRandomRoamCooldownMin));
                    ant.wallFollowSide *= -1;
                    ant.pheroFollowFrames = 0;
                    pheromones.push({ x: ant.x, y: ant.y, angle: ant.angle, life: CONFIG.antDeadendDropLife, ownerTypeId: ant.typeId, ownerAntId: ant.id, role: 'deadend' });
                    if (pheromones.length > CONFIG.maxPheromones) pheromones.shift();
                }
                ant.millAnchorX = ant.x;
                ant.millAnchorY = ant.y;
                ant.millTravelDist = 0;
                ant.millFrames = 0;
            }
        }

        // Tier 1: ボビング（歩行時の上下揺れ）
        const speedRatio = ant.baseSpeed > 0 ? ant.currentSpeed / ant.baseSpeed : 0;
        const bobAmount = Math.abs(Math.sin(time * ant.currentSpeed * 2 + ant.legOffset)) * 1.5 * Math.min(1, speedRatio);
        ant.mesh.position.set(ant.x, ant.y, bobAmount);
        ant.mesh.rotation.z = ant.angle;
        
        // Tier 2: 腹部の脈動（呼吸）
        const antAbdomen = ant.mesh.children[2]; // abdomen is third child (head, thorax, abdomen)
        if (antAbdomen) {
            const breathAmp = ant.currentSpeed < 0.3 ? 0.12 : 0.08; // アイドル時により目立つ
            antAbdomen.scale.x = 1.5 + Math.sin(time * 0.8 + ant.legOffset) * breathAmp;
        }
        
        let legSpeedMultiplier = (ant.state === 'FIGHT' || ant.state === 'FLEE' || ant.state === 'ENRAGED') ? 3.0 : 1.5;
        ant.legs.forEach(leg => { 
            let swing = Math.sin(time * ant.currentSpeed * legSpeedMultiplier + leg.userData.offset + ant.legOffset) * 0.7; 
            if(ant.currentSpeed < 0.05 && ant.state !== 'FIGHT' && ant.state !== 'FIGHT_SPIDER') swing = 0; 
            leg.rotation.z = leg.userData.isLeft ? swing : -swing; 
        });
        
        // Tier 3: 砂埃パーティクル
        if (ant.currentSpeed > 0.3 && Math.random() < CONFIG.dustEmitChance * dtScale) {
            emitDust(ant.x, ant.y);
        }
    });

    const aliveAntsCount = ants.filter(a => !a.isDead).length;
    if (aliveAntsCount === 0 && emergencyReseedCooldown <= 0) {
        const nestsByType = new Map();
        for (const ant of ants) {
            const key = ant.typeId + ':' + Math.round(ant.nestX) + ':' + Math.round(ant.nestY);
            if (!nestsByType.has(key)) nestsByType.set(key, { typeId: ant.typeId, nestX: ant.nestX, nestY: ant.nestY });
        }
        if (nestsByType.size > 0) {
            for (const nest of nestsByType.values()) {
                for (let i = 0; i < CONFIG.antEmergencyReseedCount; i++) {
                    const sx = nest.nestX + (Math.random() - 0.5) * 18;
                    const sy = nest.nestY + (Math.random() - 0.5) * 18;
                    createAnt(nest.typeId, sx, sy, nest.nestX, nest.nestY);
                }
            }
            emergencyReseedCooldown = CONFIG.antEmergencyReseedCooldown;
        }
    }

    // ========== Tier 3: フェロモン可視化更新 ==========
    pheroVisMat.size = CONFIG.pheroVisSize;
    pheroVisPoints.visible = showDebug;
    const posAttr = pheroVisGeo.attributes.position;
    const colAttr = pheroVisGeo.attributes.color;
    const pLen = pheromones.length;
    for (let i = 0; i < CONFIG.maxPheromones; i++) {
        if (i < pLen) {
            const p = pheromones[i];
            pheroVisPositions[i * 3] = p.x;
            pheroVisPositions[i * 3 + 1] = p.y;
            pheroVisPositions[i * 3 + 2] = 0.5;
            const intensity = Math.min(1, p.life * 0.5);
            pheroVisColors[i * 3] = 0.0;                       // R
            pheroVisColors[i * 3 + 1] = 0.85 * intensity;      // G (cyan)
            pheroVisColors[i * 3 + 2] = 1.0 * intensity;       // B
        } else {
            pheroVisPositions[i * 3] = -9999;
            pheroVisPositions[i * 3 + 1] = -9999;
            pheroVisPositions[i * 3 + 2] = -9999;
            pheroVisColors[i * 3] = 0;
            pheroVisColors[i * 3 + 1] = 0;
            pheroVisColors[i * 3 + 2] = 0;
        }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    // ========== Tier 3: 砂埃パーティクル更新 ==========
    const dPosAttr = dustGeo.attributes.position;
    const dColAttr = dustGeo.attributes.color;
    for (let i = 0; i < dustMax; i++) {
        const dp = dustPool[i];
        if (dp.active) {
            dp.life -= dtScale;
            if (dp.life <= 0) {
                dp.active = false;
                dustPositions[i * 3] = -9999;
                dustPositions[i * 3 + 1] = -9999;
                dustPositions[i * 3 + 2] = -9999;
            } else {
                dp.x += dp.vx * dtScale;
                dp.y += dp.vy * dtScale;
                const fadeRatio = dp.life / dp.maxLife;
                dustPositions[i * 3] = dp.x;
                dustPositions[i * 3 + 1] = dp.y;
                dustPositions[i * 3 + 2] = 0.2;
                dustColors[i * 3] = 0.6 * fadeRatio;
                dustColors[i * 3 + 1] = 0.5 * fadeRatio;
                dustColors[i * 3 + 2] = 0.35 * fadeRatio;
            }
        } else {
            dustPositions[i * 3] = -9999;
            dustPositions[i * 3 + 1] = -9999;
            dustPositions[i * 3 + 2] = -9999;
        }
    }
    dPosAttr.needsUpdate = true;
    dColAttr.needsUpdate = true;

    cleanupFrameCounter++;
    if (cleanupFrameCounter >= CONFIG.cleanupEveryFrames) {
        cleanupFrameCounter = 0;
        for (let i = ants.length - 1; i >= 0; i--) {
            const a = ants[i];
            if (a.isDisposed && (!a.mesh || a.mesh.parent !== scene)) ants.splice(i, 1);
        }
        for (let i = spiders.length - 1; i >= 0; i--) {
            const sp = spiders[i];
            if (sp.isDead && (!sp.mesh || sp.mesh.parent !== scene)) spiders.splice(i, 1);
        }
    }

    if (showDebug) {
        updateMiniDebug();
    }
    renderer.render(scene, camera);
}

animate();
window.addEventListener('resize', () => {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setSize(width, height);
    camera.right = width;
    camera.bottom = height;
    camera.updateProjectionMatrix();
    clampPanelInViewport();
});
}); // DOMContentLoaded 閉じる
