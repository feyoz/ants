// ========== 多言語化 (i18n) ==========
const I18N = {
    ja: {
        // HTML title & header
        pageTitle: 'アリのミクロ生態系 - Micro Ant Ecosystem',
        panelTitle: '⚙️ アリのミクロ生態サンドボックス',
        
        // Controls
        loadBtn: '読込',
        randomSpecies: '🎲 ランダム種',
        blackAnt: '🐜️ クロオオアリ',
        redAnt: '🔴 アカヒアリ',
        brownAnt: '🫡️ オオハリアリ',
        debugOff: 'デバッグ: OFF',
        debugOn: 'デバッグ: ON',
        releaseAnts: '🚀 アリの群れを放つ',
        dropSpider: '🕷️ 改良タランチュラ投下',
        
        // Tools
        godTools: '👇 神のツール 👇',
        toolObserve: '🖱️ 観察',
        toolSwat: '🎯 打退',
        toolFeed: '🍬 給餵',
        toolPhero: '🖌️ 誘導(ドラッグ)',
        toolRock: '🧸 岩石(ドラッグ)',
        
        // Advanced tuning
        advPanelTitle: '🧪 高度パラメータパネル（非表示）',
        presetSim: 'シミュレーション',
        presetBalanced: 'バランス',
        presetFun: '爽急',
        resetParams: '現在のパラメータをリセット',
        
        // Stats
        statsAnts: 'アリ',
        statsGraves: '墓地',
        
        // Debug mini
        fpsLabel: 'FPS',
        pheroLabel: 'フェロモン',
        toolLabel: 'ツール',
        antsLabel: 'アリ',
        spidersLabel: 'クモ',
        
        // Tool names in debug
        toolNames: { none:'観察', swatter:'撃退', sugar:'給餌', phero:'誘導', rock:'岩石' },
        
        // Tuning sections
        tuneSectionCombat: '戦闘・警報',
        tuneSectionMove: '移動',
        tuneSectionSense: '感知・フェロモン',
        tuneSectionSpecies: '種別・アリ種パラメータ',
        tuneSectionSpace: '空間・出現',
        
        // Tuning labels
        tuneAlarmRadius: '警報半径',
        tuneAttackersPerSpider: '囲攻可能数上限/蜘蛛1体',
        tuneAntSpiderRange: 'アリ→クモ攻撃距離',
        tuneAntSpiderDmg: 'アリ→クモダメージ',
        tuneAntBiteCooldown: 'アリ噛みクールダウン(60fps基準)',
        tuneAntSelfDeathChance: 'アリ自損確率',
        tuneSpiderContactRange: 'クモ攻撃距離',
        tuneSpiderAtkMin: 'クモダメージ下限',
        tuneSpiderAtkMax: 'クモダメージ上限',
        tuneSpiderCounterMin: 'クモ被反撃下限',
        tuneSpiderCounterMax: 'クモ被反撃上限',
        tuneSpiderFightPause: 'クモ戦闘停止時間',
        tuneSpiderEatPause: 'クモ捕食停止時間',
        tuneEnragedSpeed: 'アリ狂暴化速度倍率',
        tuneEnragedTurn: 'アリ狂暴化旋回強度',
        tuneFleeSpeed: 'アリ逃走速度倍率',
        tuneCarrySpeed: '運搬速度倍率',
        tuneSpiderBaseSpeed: 'クモ巡回速度',
        tuneSpiderSprintSpeed: 'クモ追跡速度',
        tuneSpiderLeaveSpeed: 'クモ離脱速度',
        tuneSpiderTurnStr: 'クモ追跡旋回強度',
        tuneSpiderWanderJitter: 'クモ遊走ゆらぎ',
        tunePheroSenseRadius: 'フェロモン感知半径',
        tunePheroTurnStr: 'フェロモン追従旋回',
        tunePheroDistWeight: 'フェロモン距離重み',
        tunePheroFwdWeight: 'フェロモン前方重み',
        tuneCarryPheroDrop: '運搬時のフェロモン残し確率',
        tuneMaxPheromones: 'フェロモン上限',
        tunePheroVisSize: 'フェロモン表示サイズ',
        tuneBlackSpeed: '黒アリ速度係数',
        tuneRedSpeed: '赤アリ速度係数',
        tuneBrownSpeed: '褐色アリ速度係数',
        tuneBlackHp: '黒アリHP',
        tuneRedHp: '赤アリHP',
        tuneBrownHp: '褐色アリHP',
        tuneAntSpawnClear: 'アリ出現間隔',
        tuneSpiderSpawnClear: 'クモ出現クリアランス',
        tuneNestRespawnJitter: '巣からの出現散布半径',
        tuneSpiderAcquireRange: 'クモ索敵範囲',
        tuneSpiderLockRange: 'クモロック維持範囲',
        
        // Wikipedia background
        defaultBgUrl: 'https://ja.wikipedia.org/wiki/アリ'
    },
    en: {
        pageTitle: 'Micro Ant Ecosystem',
        panelTitle: '⚙️ Micro Ant Ecosystem Sandbox',
        
        loadBtn: 'Load',
        randomSpecies: '🎲 Random',
        blackAnt: '🐜️ Black Ant',
        redAnt: '🔴 Fire Ant',
        brownAnt: '🫡️ Bull Ant',
        debugOff: 'Debug: OFF',
        debugOn: 'Debug: ON',
        releaseAnts: '🚀 Release Ants',
        dropSpider: '🕷️ Drop Tarantula',
        
        godTools: '👇 God Tools 👇',
        toolObserve: '🖱️ Observe',
        toolSwat: '🎯 Swat',
        toolFeed: '🍬 Feed',
        toolPhero: '🖌️ Pheromone (drag)',
        toolRock: '🧸 Rock (drag)',
        
        advPanelTitle: '🧪 Advanced Parameters (hidden)',
        presetSim: 'Simulation',
        presetBalanced: 'Balanced',
        presetFun: 'Fun',
        resetParams: 'Reset Parameters',
        
        statsAnts: 'Ants',
        statsGraves: 'Graves',
        
        fpsLabel: 'FPS',
        pheroLabel: 'Phero',
        toolLabel: 'Tool',
        antsLabel: 'Ants',
        spidersLabel: 'Spiders',
        
        toolNames: { none:'Observe', swatter:'Swat', sugar:'Feed', phero:'Phero', rock:'Rock' },
        
        tuneSectionCombat: 'Combat & Alarm',
        tuneSectionMove: 'Movement',
        tuneSectionSense: 'Sensing & Pheromone',
        tuneSectionSpecies: 'Species Parameters',
        tuneSectionSpace: 'Spawn & Space',
        
        tuneAlarmRadius: 'Alarm Radius',
        tuneAttackersPerSpider: 'Max Attackers / Spider',
        tuneAntSpiderRange: 'Ant→Spider Attack Range',
        tuneAntSpiderDmg: 'Ant→Spider Damage',
        tuneAntBiteCooldown: 'Ant Bite Cooldown (60fps)',
        tuneAntSelfDeathChance: 'Ant Self-Death Chance',
        tuneSpiderContactRange: 'Spider Attack Range',
        tuneSpiderAtkMin: 'Spider Dmg Min',
        tuneSpiderAtkMax: 'Spider Dmg Max',
        tuneSpiderCounterMin: 'Spider Counter Min',
        tuneSpiderCounterMax: 'Spider Counter Max',
        tuneSpiderFightPause: 'Spider Fight Pause',
        tuneSpiderEatPause: 'Spider Eat Pause',
        tuneEnragedSpeed: 'Ant Enraged Speed Mult',
        tuneEnragedTurn: 'Ant Enraged Turn Strength',
        tuneFleeSpeed: 'Ant Flee Speed Mult',
        tuneCarrySpeed: 'Carry Speed Mult',
        tuneSpiderBaseSpeed: 'Spider Patrol Speed',
        tuneSpiderSprintSpeed: 'Spider Sprint Speed',
        tuneSpiderLeaveSpeed: 'Spider Leave Speed',
        tuneSpiderTurnStr: 'Spider Turn Strength',
        tuneSpiderWanderJitter: 'Spider Wander Jitter',
        tunePheroSenseRadius: 'Pheromone Sense Radius',
        tunePheroTurnStr: 'Pheromone Turn Strength',
        tunePheroDistWeight: 'Pheromone Dist Weight',
        tunePheroFwdWeight: 'Pheromone Fwd Weight',
        tuneCarryPheroDrop: 'Carry Phero Drop Chance',
        tuneMaxPheromones: 'Max Pheromones',
        tunePheroVisSize: 'Pheromone Dot Size',
        tuneBlackSpeed: 'Black Ant Speed',
        tuneRedSpeed: 'Red Ant Speed',
        tuneBrownSpeed: 'Brown Ant Speed',
        tuneBlackHp: 'Black Ant HP',
        tuneRedHp: 'Red Ant HP',
        tuneBrownHp: 'Brown Ant HP',
        tuneAntSpawnClear: 'Ant Spawn Clearance',
        tuneSpiderSpawnClear: 'Spider Spawn Clearance',
        tuneNestRespawnJitter: 'Nest Respawn Spread',
        tuneSpiderAcquireRange: 'Spider Acquire Range',
        tuneSpiderLockRange: 'Spider Lock Range',
        
        defaultBgUrl: 'https://en.wikipedia.org/wiki/Ant'
    },
    zh: {
        pageTitle: '蚂蚁微观生态系统',
        panelTitle: '⚙️ 蚂蚁微生态沙盒',
        
        loadBtn: '加载',
        randomSpecies: '🎲 随机',
        blackAnt: '🐜️ 大黑蚁',
        redAnt: '🔴 红火蚁',
        brownAnt: '🫡️ 斗牛蚁',
        debugOff: '调试: 关',
        debugOn: '调试: 开',
        releaseAnts: '🚀 释放蚁群',
        dropSpider: '🕷️ 投放狼蛛',
        
        godTools: '👇 上帝工具 👇',
        toolObserve: '🖱️ 观察',
        toolSwat: '🎯 拍打',
        toolFeed: '🍬 喂食',
        toolPhero: '🖌️ 信息素(拖拽)',
        toolRock: '🧸 岩石(拖拽)',
        
        advPanelTitle: '🧪 高级参数面板（隐藏）',
        presetSim: '仿真',
        presetBalanced: '平衡',
        presetFun: '爽快',
        resetParams: '重置参数',
        
        statsAnts: '蚂蚁',
        statsGraves: '墓地',
        
        fpsLabel: 'FPS',
        pheroLabel: '信息素',
        toolLabel: '工具',
        antsLabel: '蚂蚁',
        spidersLabel: '蜘蛛',
        
        toolNames: { none:'观察', swatter:'拍打', sugar:'喂食', phero:'信息素', rock:'岩石' },
        
        tuneSectionCombat: '战斗与警报',
        tuneSectionMove: '移动',
        tuneSectionSense: '感知与信息素',
        tuneSectionSpecies: '物种参数',
        tuneSectionSpace: '生成与空间',
        
        tuneAlarmRadius: '警报半径',
        tuneAttackersPerSpider: '每蛛最大攻击数',
        tuneAntSpiderRange: '蚁→蛛攻击距离',
        tuneAntSpiderDmg: '蚁→蛛伤害',
        tuneAntBiteCooldown: '蚁咬冷却(60fps)',
        tuneAntSelfDeathChance: '蚁自损概率',
        tuneSpiderContactRange: '蛛攻击距离',
        tuneSpiderAtkMin: '蛛伤害下限',
        tuneSpiderAtkMax: '蛛伤害上限',
        tuneSpiderCounterMin: '蛛受反击下限',
        tuneSpiderCounterMax: '蛛受反击上限',
        tuneSpiderFightPause: '蛛战斗停顿',
        tuneSpiderEatPause: '蛛捕食停顿',
        tuneEnragedSpeed: '蚁暴怒速度倍率',
        tuneEnragedTurn: '蚁暴怒转向强度',
        tuneFleeSpeed: '蚁逃跑速度倍率',
        tuneCarrySpeed: '搬运速度倍率',
        tuneSpiderBaseSpeed: '蛛巡逻速度',
        tuneSpiderSprintSpeed: '蛛冲刺速度',
        tuneSpiderLeaveSpeed: '蛛离开速度',
        tuneSpiderTurnStr: '蛛追踪转向',
        tuneSpiderWanderJitter: '蛛游荡抖动',
        tunePheroSenseRadius: '信息素感知半径',
        tunePheroTurnStr: '信息素追随转向',
        tunePheroDistWeight: '信息素距离权重',
        tunePheroFwdWeight: '信息素前方权重',
        tuneCarryPheroDrop: '搬运信息素释放率',
        tuneMaxPheromones: '信息素上限',
        tunePheroVisSize: '信息素显示大小',
        tuneBlackSpeed: '黑蚁速度',
        tuneRedSpeed: '红蚁速度',
        tuneBrownSpeed: '褐蚁速度',
        tuneBlackHp: '黑蚁HP',
        tuneRedHp: '红蚁HP',
        tuneBrownHp: '褐蚁HP',
        tuneAntSpawnClear: '蚁生成间隔',
        tuneSpiderSpawnClear: '蛛生成间隔',
        tuneNestRespawnJitter: '巢穴重生散布',
        tuneSpiderAcquireRange: '蛛索敌范围',
        tuneSpiderLockRange: '蛛锁定范围',
        
        defaultBgUrl: 'https://zh.wikipedia.org/wiki/蚂蚁'
    }
};

// 言語検出＆切替ロジック
function detectLang() {
    const params = new URLSearchParams(window.location.search);
    const p = params.get('lang');
    if (p && I18N[p]) return p;
    const nav = (navigator.language || 'en').toLowerCase();
    if (nav.startsWith('ja')) return 'ja';
    if (nav.startsWith('zh')) return 'zh';
    return 'en';
}

let currentLang = detectLang();

function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || (I18N['en'] && I18N['en'][key]) || key;
}

function setLang(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    const url = new URL(window.location);
    url.searchParams.set('lang', lang);
    window.history.replaceState({}, '', url);
    applyI18n();
}

function applyI18n() {
    // HTML title
    document.title = t('pageTitle');
    
    // data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    
    // data-i18n-placeholder
    document.querySelectorAll('[data-i18n-value]').forEach(el => {
        el.value = t(el.getAttribute('data-i18n-value'));
    });
    
    // Language selector highlight
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === currentLang);
    });
    
    // Debug toggle
    const dbgBtn = document.getElementById('btn-debug-toggle');
    if (dbgBtn) dbgBtn.textContent = (typeof showDebug !== 'undefined' && showDebug) ? t('debugOn') : t('debugOff');
}
