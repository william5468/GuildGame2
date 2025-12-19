const strSound = new Audio('STR_Attack.mp3');
const wisSound = new Audio('WIS_Attack.mp3');
let currentCharIndex = 0;
let selectedMix1 = null;
let selectedMix2 = null;
let currentBattle = null;
let currentSelectingAdvId = null;
let draggedAdvId = null;  // ← Add this line

const cities = [
    {name: "セントラルシティ", guild: true},
    {name: "鉱山の街ドラゴラ", items: [{name: "鉄鉱石", minPrice: 20, maxPrice: 40}]},
    {name: "農村エルグリーン", items: [{name: "薬草", minPrice: 10, maxPrice: 30}]},
    {name: "商人の街バザリア", items: [{name: "スパイス", minPrice: 40, maxPrice: 70}]},
    {name: "宝石の街クリスタリス", items: [{name: "宝石", minPrice: 80, maxPrice: 150}]}
];

const alchemyRecipes = [
    {inputs: ["薬草", "鉄鉱石"], output: {name: "鋼のインゴット", type: "material"}},
    {inputs: ["スパイス", "薬草"], output: {name: "活力の粉", type: "material"}},
    {inputs: ["宝石", "活力の粉"], output: {name: "魔法の結晶", type: "material"}},
    {inputs: ["鉄鉱石", "スパイス"], output: {name: "炎の粉", type: "material"}},
    {inputs: ["薬草", "活力の粉"], output: {name: "上級HPポーション", type: "potion", restore: "hp", amount: 60}},
    {inputs: ["魔法の結晶", "スパイス"], output: {name: "上級MPポーション", type: "potion", restore: "mp", amount: 45}},
    
];

const blacksmithRecipes = [
    {level: 1, name: "上級の剣", stat: "strength", bonus: 12, cost: 400, materials: []},
    {level: 2, name: "鋼鉄の剣", stat: "strength", bonus: 25, cost: 1200, materials: [{name: "鋼のインゴット", qty: 3}]},
    {level: 3, name: "ドラゴンスレイヤー", stat: "strength", bonus: 45, cost: 3000, materials: [{name: "魔法の結晶", qty: 2}, {name: "鋼のインゴット", qty: 5}]},
    {level: 1, name: "賢者の杖", stat: "wisdom", bonus: 12, cost: 400, materials: []},
    {level: 2, name: "神秘の杖", stat: "wisdom", bonus: 25, cost: 1200, materials: [{name: "魔法の結晶", qty: 2}]}
];

const tavernRecipes = [
    {level: 1, name: "力のスープ", buff: {stat: "strength", percent: true, bonus: 20, days: 5}, cost: 250, materials: []},
    {level: 2, name: "巨人の煮込み", buff: {stat: "strength", percent: true, bonus: 40, days: 7}, cost: 800, materials: [{name: "活力の粉", qty: 2}]},
    {level: 1, name: "知恵の茶", buff: {stat: "wisdom", percent: true, bonus: 20, days: 5}, cost: 250, materials: []},
    {level: 2, name: "予言者の飲料", buff: {stat: "wisdom", percent: true, bonus: 40, days: 7}, cost: 800, materials: [{name: "魔法の結晶", qty: 1}]},
    {level: 1, name: "回復のパン", buff: {type: "hpRegen", bonus: 15, days: 3}, cost: 200, materials: []}
];

const mainQuests = [
    {
        desc: "ギルドの名声を高める最初の試練 - 地域の盗賊団を壊滅せよ。近年、盗賊団の動きが異常に組織的だという噂がある。",
        difficulty: 35,
        reward: 2000,
        minStrength: 40, minWisdom: 25, minDexterity: 30, minLuck: 15,
        focusStat: "strength",
        minFocus: 50,
        repRequired: 0
    },
    {
        desc: "古代の遺跡を守る守護者が暴走した。遺跡の封印が弱まっている兆候だ。守護者を倒し、封印石を調査せよ。",
        difficulty: 70,
        reward: 5000,
        minStrength: 60, minWisdom: 55, minDexterity: 50, minLuck: 30,
        focusStat: "wisdom",
        minFocus: 70,
        repRequired: 0
    },
    {
        desc: "伝説のドラゴンが覚醒し、周辺を焼き払っている。ドラゴンを討伐し、その心臓を持ち帰れ。心臓には異常な闇の力が宿っているようだ。",
        difficulty: 120,
        reward: 15000,
        minStrength: 100, minWisdom: 90, minDexterity: 85, minLuck: 70,
        focusStat: "all",
        minFocus: 100,
        repRequired: 0
    },
    {
        desc: "森全体が腐敗し、動植物が狂暴化している。原因は深部の『腐敗の核』らしい。核を破壊し、森のドルイドに報告せよ。（成功時：森のドルイド リオラを発見しやすくなる）",
        difficulty: 160,
        reward: 22000,
        minStrength: 120, minWisdom: 110, minDexterity: 100, minLuck: 80,
        focusStat: "wisdom",
        minFocus: 140,
        repRequired: 50
    },
    {
        desc: "闇のカルト集団が各地で儀式を行っている。彼らの指導者を捕らえ、深淵の王ヴォルガスの復活計画を暴け。",
        difficulty: 200,
        reward: 30000,
        minStrength: 140, minWisdom: 140, minDexterity: 120, minLuck: 100,
        focusStat: "all",
        minFocus: 160,
        repRequired: 100
    },
    {
        desc: "失われた『光の神器』が深淵の迷宮に眠っている。神器を回収し、星の観測者アストリッドに届けて解析させよ。（成功時：星の観測者 アストリッドを発見しやすくなる）",
        difficulty: 250,
        reward: 40000,
        minStrength: 160, minWisdom: 160, minDexterity: 150, minLuck: 120,
        focusStat: "dexterity",
        minFocus: 180,
        repRequired: 150
    },
    {
        desc: "深淵の軍勢が王都へ進軍を開始した。王都防衛戦を指揮し、敵の先鋒を壊滅させよ。施設で準備を整える時だ。",
        difficulty: 300,
        reward: 55000,
        minStrength: 190, minWisdom: 180, minDexterity: 170, minLuck: 140,
        focusStat: "strength",
        minFocus: 210,
        repRequired: 200
    },
    {
        desc: "古代の賢者たちが残した封印陣を修復せよ。地図の賢者エルドリンと歴史の語り部タリアの助言が必要だ。（成功時：上記2人の発見確率大幅アップ）",
        difficulty: 350,
        reward: 70000,
        minStrength: 210, minWisdom: 220, minDexterity: 190, minLuck: 160,
        focusStat: "wisdom",
        minFocus: 240,
        repRequired: 250
    },
    {
        desc: "深淵の要塞が顕現した。要塞内部に侵入し、ヴォルガスの四天王をすべて倒せ。すべての施設と装備を最大限に活用せよ。",
        difficulty: 420,
        reward: 90000,
        minStrength: 240, minWisdom: 240, minDexterity: 220, minLuck: 190,
        focusStat: "all",
        minFocus: 280,
        repRequired: 300
    },
    {
        desc: "深淵の王ヴォルガスが完全に復活した。すべての冒険者と発見したNPCの力を結集し、最終決戦に挑め。世界の命運がギルドにかかっている。",
        difficulty: 500,
        reward: 150000,
        minStrength: 280, minWisdom: 280, minDexterity: 260, minLuck: 240,
        focusStat: "all",
        minFocus: 350,
        repRequired: 350
    }
];

let gameState = {
    day: 1,
    gold: 1000,
    reputation: 10,
    adventurers: [],
    quests: [],
    inventory: [],
    sellables: [],
    recruitPending: [],
    eventHistory: [],
    nextId: 0,
    maxPermanentSlots: 4,
    gameOver: false,
    discoveredNPCs: [],
    receivedNPCs: [],
    discoveryMultiplier: 10,
    facilities: {blacksmith: 0, tavern: 0, alchemy: 0},
    dailyPrices: {},
    mainProgress: 0,
    dailyMaterials: []
};

const statIcons = {
    strength: 'STR',
    wisdom: 'WIS',
    dexterity: 'DEX',
    luck: 'LUC'
};

const statFull = {
    strength: '筋力',
    wisdom: '知恵',
    dexterity: '敏捷',
    luck: '運'
};

const statColors = {
    0: '#ff0000',
    1: '#0000ff',
    2: '#00ff00',
    3: '#ffff00'
};

const maleNames = [
    'アキラ', 'ハルト', 'ケン', 'リュウ', 'ソラ',
    'タイチ', 'ユウト', 'カズキ', 'リョウ', 'ショウ',
    'トモヤ', 'ダイキ', 'ヒロ', 'マサト', 'ナオキ',
    'ユウキ', 'レイ', 'セイジ', 'タカシ', 'ノブ'
];

const femaleNames = [
    'アヤカ', 'ハルカ', 'ミカ', 'サクラ', 'ユイ',
    'リナ', 'モモ', 'ナナ', 'ユナ', 'アカリ',
    'ヒナタ', 'ソラ', 'ミユ', 'リコ', 'サヤ',
    'マユ', 'ノゾミ', 'ルナ', 'エマ', 'キラ'
];

const discoveryNPCs = [
    '地図の賢者 エルドリン',
    '歴史の語り部 タリア',
    '深海の探求者 コルバト',
    '反響の予見者 シララ',
    '星の観測者 アストリッド',
    '森のドルイド リオラ',
    '灰の学者 ボルカン',
    '幻の舞姫 ザラ',
    '宝石の彫刻師 トーン',
    '永遠の守護者 フェイ'
];

const enemyConfigs = [
    {ja: '暗殺者（男）', en: 'Assassin(M)'},
    {ja: '暗殺者（女）', en: 'Assassin(F)'},
    {ja: 'ハンター（男）', en: 'Hunter(M)'},
    {ja: 'ハンター（女）', en: 'Hunter(F)'}
];

const killDescs = [
    '北の農場を荒らす10頭の凶暴な狼を討伐せよ。彼らの遠吠えが家畜を眠れなくしている。',
    '放棄された塔の不正なガーゴイルを狩れ。旅行者から宝石を盗んでいる。',
    'ハイウェイキャンプの8人の盗賊アウトローを排除せよ。キャラバンを待ち伏せしすぎだ。',
    'マークウォーターボグの沼のヒドラを倒せ。頭を焼却しないと再生する。',
    '山道の15人のゴブリン襲撃者を懸賞金で。侵略のための武器を備蓄中。',
    '氷のツンドラのフロストワームを殺せ。川を凍らせ、下流に洪水を引き起こす。',
    'ダークウッドの12匹の影の蜘蛛を根絶せよ。毒が犠牲者を麻痺させる。',
    '古い鍛冶を守る鉄のゴーレムを倒せ。故障して暴走中。',
    'クリムゾンケイブの7人のオークの野蛮人を虐殺せよ。ドワーフ鉱山への襲撃を計画中。',
    '墓地遺跡のネクロマンサーの骸骨チャンピオンに懸賞金。死者を蘇らせる。'
];

const discoveryDescs = [
    '迷宮のような峡谷の隠された道を地図化せよ。伝説の宝の噂。',
    '砂漠の砂丘の失われた星の神殿を発掘せよ。星座に一致する。',
    'アジュール湖の下の沈んだ遺跡を見つけよ。古代の水生文明。',
    'エコーケイブの秘密の間を発見せよ。ささやきが予言を明らかにする。',
    'クラウドピークの忘れられた天文台を位置づけよ。多宇宙を眺める。',
    'ウィスパリングウッドのハートツリーを探検せよ。すべての森の魔法の源。',
    'アッシェンウェイストの埋もれた天文台を発掘せよ。火山の異常。',
    'エンドレスサンドのミラージュオアシスを見つけよ。幻か現実か？',
    'クリスタルカーブンの輝く鉱脈をチャートせよ。アーティファクトの力源。',
    'ソーンウォールメイズの隠されたグローブを発見せよ。永遠の若さが咲く。'
];

const escortDescs = [
    '負傷した斥候を盗賊の領土を通ってキャンプに戻す護衛せよ。彼は重要な地図を持っている。',
    '商人キャラバンをストームプレインズを安全に横断するガイドせよ。雷撃が頻繁。',
    '学者を禁断のアーカイブまで護衛せよ。隠された罠と守護者が待つ。',
    '孤児を狼がうろつく道を通って包囲された村の叔母まで護衛せよ。',
    '外交官を敵の線を通って平和サミットまで安全に届ける。',
    '女司祭を呪われた橋を横断する護衛せよ。不浄な者を霊が攻撃。',
    'エンジニアをダムサイトまで護衛せよ。破壊工作員が丘に潜む。',
    '旅の芸人をホーンテッドフォレストを通る護衛せよ。ゴーストが彼女の声に嫉妬。',
    '難民を戦争地帯を超えた安全な避難所までガイドせよ。兵士が積極的に巡回。',
    '珍しい獣使いと彼の生き物をアリーナまで護衛せよ。密猟者が道に。'
];

const fetchDescs = [
    'エルドリアの錬金術師がウィスパリングケイブから5つのグローキャップキノコを必要とする。暗闇で輝く珍しい菌類。',
    '村長がスカイリーチピークからゴールデンフェザーを求める。未来のビジョンを与えると言われる。',
    '鍛冶屋がフローズンデプスから3つのクリスタルシャードを必要とする。魔法の刃を鍛造するのに完璧。',
    'ヒーラーが真夜中のエンチャンテッドグローブからムーンブルームペタルを求める。疫病の治療。',
    '商人がボルカニックルインズからドラゴンスケールを欲しがる。どんな鎧よりも頑丈。',
    '賢者がバリードライブラリーからエンシェントスクロール断片を必要とする。古の神々の失われた知識。',
    '宿屋の主人がデザートバザールからレアスパイスを求める。伝説のシチューの秘密。',
    'ハンターがフォッギーマーシュからゴーストウルフペルトを必要とする。月明かりで不可視。',
    'エンチャンターがメテオークレーターからスターファルオーレを求める。宇宙の力で注入。',
    '農夫がフェイワイルドオーチャードからマナベリーを必要とする。作物の収穫を10倍に増加。'
];

const defenseDescs = [
    'ギルドが謎の侵略者に襲われています！急いで防衛を！',
    '敵の軍勢がギルドの門を叩いています。冒険者たちよ、立ち上がれ！',
    '闇の勢力がギルドを包囲。防衛戦が始まる！',
    '野蛮なモンスターの群れがギルドを急襲！防衛せよ！',
    'スパイと暗殺者がギルドに侵入。迎え撃て！'
];

const fetchItems = [
    {name: 'グローキャップキノコ', minPrice: 40, maxPrice: 60},
    {name: 'ゴールデンフェザー', minPrice: 70, maxPrice: 100},
    {name: 'クリスタルシャード', minPrice: 60, maxPrice: 90},
    {name: 'ムーンブルームペタル', minPrice: 50, maxPrice: 80},
    {name: 'ドラゴンスケール', minPrice: 120, maxPrice: 180},
    {name: 'エンシェントスクロール断片', minPrice: 100, maxPrice: 150},
    {name: 'レアスパイス', minPrice: 30, maxPrice: 50},
    {name: 'ゴーストウルフペルト', minPrice: 80, maxPrice: 110},
    {name: 'スターファルオーレ', minPrice: 90, maxPrice: 130},
    {name: 'マナベリー', minPrice: 40, maxPrice: 70}
];

const questTypeDescs = [killDescs, discoveryDescs, escortDescs, fetchDescs, defenseDescs];
const questTypeClasses = ['kill', 'discovery', 'escort', 'fetch', 'defense', 'training', 'main', 'dungeon', 'trade'];

const shopItems = [
    {name:'基本の剣', cost:50, stat:'strength', bonus:3},
    {name:'鉄の剣', cost:100, stat:'strength', bonus:5},
    {name:'鋼の剣', cost:200, stat:'strength', bonus:8},
    {name:'見習いの書物', cost:40, stat:'wisdom', bonus:3},
    {name:'賢者の巻物', cost:90, stat:'wisdom', bonus:5},
    {name:'古代のグリモア', cost:180, stat:'wisdom', bonus:8},
    {name:'革の手袋', cost:30, stat:'dexterity', bonus:2},
    {name:'鎖のブラサー', cost:80, stat:'dexterity', bonus:4},
    {name:'エルフのブーツ', cost:150, stat:'dexterity', bonus:7},
    {name:'幸運のコイン', cost:60, stat:'luck', bonus:4},
    {name:'兎の足', cost:120, stat:'luck', bonus:6},
    {name:'四つ葉のクローバー', cost:240, stat:'luck', bonus:9},
    {name:'HPポーション', cost:25, type:'potion', restore:'hp', amount:30},
    {name:'MPポーション', cost:35, type:'potion', restore:'mp', amount:20}
];

const materialShop = [
    {name: "鉄鉱石", basePrice: 30, variance: 1.5},
    {name: "薬草", basePrice: 20, variance: 1.5},
    {name: "スパイス", basePrice: 55, variance: 1.8},
    {name: "宝石", basePrice: 115, variance: 2.0}
];

function cleanupAdventurers() {
    gameState.adventurers = gameState.adventurers.filter(a => !(a.temp && !a.busy && a.generatedDay < gameState.day));
    gameState.quests.forEach(q => {
        q.assigned = q.assigned.filter(id => {
            const adv = findAdv(id);
            if (!adv) return false;
            if (adv.temp && !adv.busy && adv.generatedDay < gameState.day) {
                const idx = gameState.adventurers.findIndex(a => a.id === id);
                if (idx > -1) gameState.adventurers.splice(idx, 1);
                return false;
            }
            return true;
        });
    });
    gameState.recruitPending = gameState.recruitPending.filter(adv => adv.generatedDay >= gameState.day - 2);
}

function saveGame() {
    localStorage.setItem('guildMasterSave', JSON.stringify(gameState));
    alert('ゲームを保存しました！');
}

function loadGame() {
    const saved = localStorage.getItem('guildMasterSave');
    if (saved) {
        Object.assign(gameState, JSON.parse(saved));
        if (!gameState.facilities) gameState.facilities = {blacksmith: 0, tavern: 0, alchemy: 0};
        if (!gameState.dailyPrices) gameState.dailyPrices = {};
        if (gameState.mainProgress === undefined) gameState.mainProgress = 0;
        gameState.adventurers.forEach(a => {
            if (!a.buffs) a.buffs = [];
        });
        cleanupAdventurers();
        checkGameOver();
        updateDisplays();
        ensureTrainingQuest();
        alert('ゲームを読み込みました！');
    } else {
        alert('セーブデータが見つかりません！');
    }
}

// Counts total quantity of an item by name (handles stacks)
function countItem(name) {
    const stack = gameState.inventory.find(i => i.name === name);
    return stack ? (stack.qty || 0) : 0;
}

// Removes up to `count` from stack by name
function removeItems(name, count) {
    const stackIdx = gameState.inventory.findIndex(i => i.name === name);
    if (stackIdx === -1) return 0;
    const avail = gameState.inventory[stackIdx].qty || 0;
    const consume = Math.min(avail, count);
    gameState.inventory[stackIdx].qty -= consume;
    if (gameState.inventory[stackIdx].qty <= 0) {
        gameState.inventory.splice(stackIdx, 1);
    }
    return consume;
}

// Adds `qty` of item, stacking if identical name (stacks consumables/materials; individual for equip if qty>1)
function addToInventory(template, qty = 1) {
    if (qty <= 0) return;
    const name = template.name;

    if (template.stat) {
        // Equipment: add individually (each gets a unique ID, no stacking)
        for (let i = 0; i < qty; i++) {
            const newItem = { ...template, id: gameState.nextId++ };
            gameState.inventory.push(newItem);
        }
    } else {
        // Stackables (potions, materials, consumables): stack by name
        let stack = gameState.inventory.find(i => i.name === name);
        if (stack) {
            // Existing stack – just increase the quantity
            stack.qty = (stack.qty || 1) + qty;
        } else {
            // No existing stack – create a new stacked item
            const newItem = { ...template, id: gameState.nextId++, qty: qty };
            gameState.inventory.push(newItem);
        }
    }
}





// Generate options HTML for material dropdowns
function getAlchemyMaterialOptions() {
    let html = '<option value="">材料を選択</option>';
    allAlchemyMaterials.forEach(mat => {
        const cnt = countItem(mat);
        if (cnt > 0) {
            html += `<option value="${mat}">${mat} (在庫: ${cnt})</option>`;
        }
    });
    return html;
}

// Update the preview box below the selectors
function updateAlchemyPreview() {
    const ing1 = document.getElementById('alchemyIng1')?.value || '';
    const ing2 = document.getElementById('alchemyIng2')?.value || '';
    const qty = parseInt(document.getElementById('alchemyQty')?.value) || 1;
    const preview = document.getElementById('alchemyPreview');
    if (!preview) return;

    if (!ing1 || !ing2 || ing1 === ing2) {
        preview.innerHTML = '<span style="color: #999;">異なる材料を2つ選択してください</span>';
        return;
    }

    const sortedInputs = [ing1, ing2].sort();
    const recipe = alchemyRecipes.find(r => {
        const rInputs = [...r.inputs].sort();
        return rInputs[0] === sortedInputs[0] && rInputs[1] === sortedInputs[1];
    });

    if (!recipe) {
        preview.innerHTML = '<span style="color: red;">有効なレシピがありません</span>';
        return;
    }

    const cnt1 = countItem(ing1);
    const cnt2 = countItem(ing2);
    const color1 = cnt1 >= qty ? 'green' : 'red';
    const color2 = cnt2 >= qty ? 'green' : 'red';

    preview.innerHTML = `
        <strong>出力:</strong> ${recipe.output.name} × ${qty}<br>
        <strong>必要:</strong><br>
        ${ing1} × ${qty} <span style="color:${color1};">(在庫 ${cnt1})</span><br>
        ${ing2} × ${qty} <span style="color:${color2};">(在庫 ${cnt2})</span>
    `;
}

// Main crafting function — this is what the button calls!
function performAlchemy() {
    const ing1 = document.getElementById('alchemyIng1').value;
    const ing2 = document.getElementById('alchemyIng2').value;
    const qty = parseInt(document.getElementById('alchemyQty').value) || 1;
    console.log(ing1,ing2)

    if (!ing1 || !ing2 || ing1 === ing2) {
        alert('異なる有効な材料を2つ選択してください。');
        return;
    }

    if (gameState.facilities.alchemy < 1) {
        alert('錬金術施設がありません！');
        return;
    }

    const sortedInputs = [ing1, ing2].sort();
    const recipe = alchemyRecipes.find(r => {
        const rInputs = [...r.inputs].sort();
        return rInputs[0] === sortedInputs[0] && rInputs[1] === sortedInputs[1];
    });

    if (!recipe) {
        alert('この組み合わせにはレシピがありません。');
        return;
    }

    if (countItem(ing1) < qty || countItem(ing2) < qty) {
        alert('材料が不足しています！');
        return;
    }

    // Success: consume materials and produce output
    removeItems(ing1, qty);
    removeItems(ing2, qty);
    addToInventory(recipe.output, qty);

    // Refresh dropdowns and preview
    const optionsHtml = getAlchemyMaterialOptions();
    document.getElementById('alchemyIng1').innerHTML = optionsHtml;
    document.getElementById('alchemyIng2').innerHTML = optionsHtml;
    updateAlchemyPreview();

    alert(`${recipe.output.name} を ${qty}個 作成しました！`);
}

function spendGold(amount) {
    if (gameState.gold < amount) {
        alert("ゴールドが不足しています");
        return false;
    }
    gameState.gold -= amount;
    checkGameOver();
    return true;
}

function addBattleLog(msg) {
    const log = document.getElementById('battleLog');
    if (log) {
        const line = document.createElement('div');
        line.textContent = msg;
        log.appendChild(line);
        log.scrollTop = log.scrollHeight;  // Auto-scroll to bottom
    } else {
        console.warn('battleLog not found - cannot add:', msg);
    }
}

function showDamagePopup(parentElement, amount, isHeal = false, isCritical = false) {
    if (!parentElement) return;
    console.log(parentElement)
    const popup = document.createElement('div');
    popup.className = 'damage-popup';
    popup.textContent = `-${amount}`;



    parentElement.appendChild(popup);
    console.log(parentElement)
    setTimeout(() => {
        if (popup.parentNode) popup.remove();
    }, 800);
}

function corrupt() {
    if (gameState.reputation < 10) {
        alert("評判が不足しています");
        return;
    }
    gameState.reputation -= 10;
    gameState.gold += 100;
    checkGameOver();
    updateDisplays();
}

function checkGameOver() {
    if (gameState.gameOver) return;
    if (gameState.gold <= 0 || gameState.reputation <= 0) {
        const reason = gameState.gold <= 0 ? "資金不足" : "評判ゼロ";
        alert(`ゲームオーバー！ギルドは${reason}により崩壊しました。`);
        gameState.gameOver = true;
        const endBtn = document.querySelector('button[onclick="playDay()"]');
        if (endBtn) endBtn.disabled = true;
        updateDisplays();
    }
}

function buyExpansion() {
    const current = gameState.maxPermanentSlots;
    if (current >= 12) {
        alert('最大拡張に達しました');
        return;
    }
    const next = current + 1;
    const level = next - 4;
    const cost = 500 + 250 * (level - 1);
    if (!spendGold(cost)) return;
    gameState.maxPermanentSlots = next;
    updateDisplays();
}

function randomName(gender){
    const names = gender === 'M' ? maleNames : femaleNames;
    return names[Math.floor(Math.random()*names.length)];
}

function generateQuest(){
    const repFactor = Math.max(0, gameState.reputation);
    const minDiff = 1;
    const maxDiff = Math.min(100, Math.floor(repFactor / 3.5) + 1);
    const difficulty = minDiff + Math.floor(Math.random() * (maxDiff - minDiff + 1));
    const primary = Math.floor(Math.random()*4);
    let minStrength=0,minWisdom=0,minDexterity=0,minLuck=0;
    if(primary===0){minStrength = Math.floor(Math.random()*10 + difficulty*5); minWisdom = Math.floor(Math.random()*5 + difficulty*2); minDexterity = Math.floor(Math.random()*5 + difficulty*2); minLuck = Math.floor(Math.random()*3 + difficulty);}
    else if(primary===1){minWisdom = Math.floor(Math.random()*10 + difficulty*5); minStrength = Math.floor(Math.random()*5 + difficulty*2); minDexterity = Math.floor(Math.random()*5 + difficulty*2); minLuck = Math.floor(Math.random()*3 + difficulty);}
    else if(primary===2){minDexterity = Math.floor(Math.random()*10 + difficulty*5); minStrength = Math.floor(Math.random()*5 + difficulty*2); minWisdom = Math.floor(Math.random()*5 + difficulty*2); minLuck = Math.floor(Math.random()*3 + difficulty);}
    else{minLuck = Math.floor(Math.random()*10 + difficulty*5); minStrength = Math.floor(Math.random()*3 + difficulty); minWisdom = Math.floor(Math.random()*3 + difficulty); minDexterity = Math.floor(Math.random()*5 + difficulty*2);}
    const descs = questTypeDescs[primary];
    let desc;
    let item = null;
    let npcIdx = null;
    if (primary === 1) {
        npcIdx = Math.floor(Math.random() * discoveryDescs.length);
        desc = discoveryDescs[npcIdx];
    } else if (primary === 3) {
        const itemIdx = Math.floor(Math.random() * fetchDescs.length);
        desc = fetchDescs[itemIdx];
        item = {...fetchItems[itemIdx]};
    } else {
        desc = descs[Math.floor(Math.random() * descs.length)];
    }
    const focusStat = ['strength', 'wisdom', 'dexterity', 'luck'][primary];
    const minFocus = primary === 0 ? minStrength : primary === 1 ? minWisdom : primary === 2 ? minDexterity : minLuck;
    return {
        id: gameState.nextId++,
        desc: desc,
        difficulty,
        minStrength, minWisdom, minDexterity, minLuck,
        focusStat: focusStat,
        minFocus: minFocus,
        type: primary,
        item: item,
        npcIdx: npcIdx,
        daysLeft: 7 + Math.floor(Math.random() * 8),
        reward: difficulty*100,
        assigned:[],
        inProgress: false
    };
}

let currentDayEvents = [];
let currentPage = 0;

function showModal(day) {
    currentDayEvents = gameState.eventHistory.filter(e => e.day === day);
    if (currentDayEvents.length === 0) {
        startDay();
        return;
    }
    currentPage = 0;
    document.getElementById('eventModal').style.display = 'flex';
    updateModal();
}





const allAlchemyMaterials = ["鉄鉱石", "薬草", "スパイス", "宝石", "鋼のインゴット", "活力の粉", "炎の粉", "魔法の結晶"];

function getAlchemyMaterialOptions() {
    let html = '<option value="">材料を選択</option>';
    allAlchemyMaterials.forEach(mat => {
        const cnt = countItem(mat);
        if (cnt > 0) {
            html += `<option value="${mat}">${mat} (在庫: ${cnt})</option>`;
        }
    });
    return html;
}

function updateAlchemyPreview() {
    const ing1 = document.getElementById('alchemyIng1')?.value || '';
    const ing2 = document.getElementById('alchemyIng2')?.value || '';
    const qtySel = document.getElementById('alchemyQty');
    const qty = parseInt(qtySel?.value) || 1;
    const preview = document.getElementById('alchemyPreview');
    if (!preview) return;

    if (!ing1 || !ing2 || ing1 === ing2) {
        preview.innerHTML = '';
        return;
    }

    const sortedInputs = [ing1, ing2].sort();
    const recipe = alchemyRecipes.find(r => {
        const rInputs = [...r.inputs].sort();
        return rInputs[0] === sortedInputs[0] && rInputs[1] === sortedInputs[1];
    });

    if (!recipe) {
        preview.innerHTML = '<span style="color: red;">有効なレシピがありません</span>';
        return;
    }

    const cnt1 = countItem(ing1);
    const cnt2 = countItem(ing2);
    const color1 = cnt1 >= qty ? 'green' : 'red';
    const color2 = cnt2 >= qty ? 'green' : 'red';

    preview.innerHTML = `
        <strong>出力:</strong> ${recipe.output.name} × ${qty}<br>
        <strong>必要:</strong><br>
        ${ing1} × ${qty} <span style="color:${color1};">(在庫 ${cnt1})</span><br>
        ${ing2} × ${qty} <span style="color:${color2};">(在庫 ${cnt2})</span>
    `;
}



function updateModal() {
    const modalTitle = document.getElementById('modalTitle');
    const modalContent = document.getElementById('modalContent');
    const pageInfo = document.getElementById('pageInfo');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    if (currentDayEvents.length === 0) {
        closeModal();
        return;
    }
    modalTitle.innerHTML = `日 ${currentDayEvents[0].day} のイベント`;
    modalContent.innerHTML = `<p><strong>${currentDayEvents[currentPage].message}</strong></p>`;
    pageInfo.innerHTML = `ページ ${currentPage + 1} / ${currentDayEvents.length}`;
    prevBtn.style.display = currentPage > 0 ? 'inline-block' : 'none';
    nextBtn.style.display = currentPage < currentDayEvents.length - 1 ? 'inline-block' : 'none';
}

function prevPage() {
    if (currentPage > 0) {
        currentPage--;
        updateModal();
    }
}

function nextPage() {
    if (currentPage < currentDayEvents.length - 1) {
        currentPage++;
        updateModal();
    }
}

function closeModal() {
    document.getElementById('eventModal').style.display = 'none';
    if (!gameState.gameOver) {
        startDay();
    }
}

function generateDefenseQuest() {
    const difficulty = 1;
    let minDexterity = Math.floor(Math.random() * 10 + difficulty * 5);
    const desc = defenseDescs[Math.floor(Math.random() * defenseDescs.length)];
    const numEnemies = 1 + Math.floor(Math.random() * 4);
    return {
        id: gameState.nextId++,
        desc: desc,
        difficulty: difficulty,
        minStrength: 0, minWisdom: 0, minDexterity: minDexterity, minLuck: 0,
        focusStat: 'dexterity',
        minFocus: minDexterity,
        type: 4,
        daysLeft: 1,
        reward: 0,
        assigned: [],
        inProgress: false,
        defense: true,
        numEnemies: numEnemies,
        enemies: []
    };
}

function generateTrainingQuest() {
    return {
        id: gameState.nextId++,
        desc: 'トレーニングクエスト',
        difficulty: 1,
        minStrength: 0,
        minWisdom: 0,
        minDexterity: 0,
        minLuck: 0,
        focusStat: 'strength',
        minFocus: 0,
        type: 5,
        training: true,
        daysLeft: 99999,
        reward: 0,
        assigned: [],
        inProgress: false
    };
}

function ensureTrainingQuest() {
    if (!gameState.quests.some(q => q.training)) {
        const tq = generateTrainingQuest();
        gameState.quests.unshift(tq);
    }
}

function generateSideQuest(npcIdx) {
    const repFactor = Math.max(0, gameState.reputation);
    const minDiff = 1;
    const maxDiff = Math.min(100, Math.floor(repFactor / 3.5) + 1);
    const normalDifficulty = minDiff + Math.floor(Math.random() * (maxDiff - minDiff + 1));
    const difficulty = Math.min(110, normalDifficulty + Math.floor(Math.random() * 6) + 5);
    const primary = Math.floor(Math.random()*4);
    let minStrength=0,minWisdom=0,minDexterity=0,minLuck=0;
    const focusMult = 1.5;
    const otherMult = 0.5;
    if(primary===0){
        minStrength = Math.floor((Math.random()*10 + difficulty*5) * focusMult);
        minWisdom = Math.floor((Math.random()*5 + difficulty*2) * otherMult);
        minDexterity = Math.floor((Math.random()*5 + difficulty*2) * otherMult);
        minLuck = Math.floor((Math.random()*3 + difficulty) * otherMult);
    } else if(primary===1){
        minWisdom = Math.floor((Math.random()*10 + difficulty*5) * focusMult);
        minStrength = Math.floor((Math.random()*5 + difficulty*2) * otherMult);
        minDexterity = Math.floor((Math.random()*5 + difficulty*2) * otherMult);
        minLuck = Math.floor((Math.random()*3 + difficulty) * otherMult);
    } else if(primary===2){
        minDexterity = Math.floor((Math.random()*10 + difficulty*5) * focusMult);
        minStrength = Math.floor((Math.random()*5 + difficulty*2) * otherMult);
        minWisdom = Math.floor((Math.random()*5 + difficulty*2) * otherMult);
        minLuck = Math.floor((Math.random()*3 + difficulty) * otherMult);
    } else {
        minLuck = Math.floor((Math.random()*10 + difficulty*5) * focusMult);
        minStrength = Math.floor((Math.random()*3 + difficulty) * otherMult);
        minWisdom = Math.floor((Math.random()*3 + difficulty) * otherMult);
        minDexterity = Math.floor((Math.random()*5 + difficulty*2) * otherMult);
    }
    const descs = questTypeDescs[primary];
    let desc;
    let item = null;
    if (primary === 3) {
        const itemIdx = Math.floor(Math.random() * fetchDescs.length);
        desc = fetchDescs[itemIdx];
        item = {...fetchItems[itemIdx]};
    } else {
        desc = descs[Math.floor(Math.random() * descs.length)];
    }
    const focusStat = ['strength', 'wisdom', 'dexterity', 'luck'][primary];
    const minFocus = primary === 0 ? minStrength : primary === 1 ? minWisdom : primary === 2 ? minDexterity : minLuck;
    return {
        id: gameState.nextId++,
        desc: desc,
        difficulty,
        minStrength, minWisdom, minDexterity, minLuck,
        focusStat: focusStat,
        minFocus: minFocus,
        type: primary,
        item: item,
        npcIdx: npcIdx,
        daysLeft: 30 + Math.floor(Math.random() * 10),
        reward: difficulty * 150,
        assigned:[],
        inProgress: false,
        side: true
    };
}

function generateTempAdventurer(){
    const repFactor = Math.max(0.1, (gameState.reputation + 50) / 100);
    const primary = Math.floor(Math.random()*4);
    let s=Math.max(1, Math.floor((1+Math.random()*5) * repFactor)), w=Math.max(1, Math.floor((1+Math.random()*5) * repFactor)), d=Math.max(1, Math.floor((1+Math.random()*5) * repFactor)), l=Math.max(1, Math.floor((1+Math.random()*5) * repFactor));
    if(primary===0) s=Math.floor(20 * repFactor + Math.random()*(20 * repFactor)) + Math.floor(gameState.reputation / 20);
    else if(primary===1) w=Math.floor(20 * repFactor + Math.random()*(20 * repFactor)) + Math.floor(gameState.reputation / 20);
    else if(primary===2) d=Math.floor(20 * repFactor + Math.random()*(20 * repFactor)) + Math.floor(gameState.reputation / 20);
    else l=Math.floor(20 * repFactor + Math.random()*(20 * repFactor)) + Math.floor(gameState.reputation / 20);
    const total = s+w+d+l;
    const gender = Math.random() < 0.5 ? 'M' : 'F';
    const name = randomName(gender);
    const statAbbr = ['STR','WIS','DEX','LUC'][primary];
    const image = `${statAbbr}_${gender}.png`;
    return {
        id: gameState.nextId++,
        name: name,
        level:1, exp:0,
        strength:s, wisdom:w, dexterity:d, luck:l,
        hp:100, maxHp:100, mp:50, maxMp:50,
        equipment:[],
        buffs: [],
        image: image,
        hiringCost:Math.floor(20+total),
        recruitingCost:Math.floor(100+total*3),
        temp:true, busy:false, generatedDay:0,
        primary: primary
    };
}

// Use 1 potion from stack on character
function usePotionOnChar(charIdx, potionName) {
    const perms = gameState.adventurers.filter(a => !a.temp);
    const adv = perms[charIdx];
    if (!adv) return;
    const stackIdx = gameState.inventory.findIndex(i => i.name === potionName);
    if (stackIdx === -1) {
        alert('ポーションが見つかりません');
        return;
    }
    const potion = gameState.inventory[stackIdx];
    if ((potion.qty || 1) <= 0) {
        gameState.inventory.splice(stackIdx, 1);
        return;
    }
    if (potion.restore === 'hp') {
        adv.hp = Math.min(adv.maxHp, adv.hp + potion.amount);
    } else if (potion.restore === 'mp') {
        adv.mp = Math.min(adv.maxMp, adv.mp + potion.amount);
    }
    potion.qty--;
    if (potion.qty <= 0) {
        gameState.inventory.splice(stackIdx, 1);
    }
    renderCurrentCharacter();
}



function generateKillRecruit(difficulty) {
    const primary = Math.floor(Math.random()*4);
    const repFactor = Math.max(0.1, (gameState.reputation + difficulty * 20 + 50) / 100);
    let s = Math.max(1, Math.floor((1 + Math.random() * 5) * repFactor)), w = Math.max(1, Math.floor((1 + Math.random() * 5) * repFactor)), d = Math.max(1, Math.floor((1 + Math.random() * 5) * repFactor)), l = Math.max(1, Math.floor((1 + Math.random() * 5) * repFactor));
    if (primary === 0) s = Math.floor(20 * repFactor + Math.random() * (20 * repFactor)) + Math.floor(gameState.reputation / 20) + Math.floor(difficulty / 2);
    else if (primary === 1) w = Math.floor(20 * repFactor + Math.random() * (20 * repFactor)) + Math.floor(gameState.reputation / 20) + Math.floor(difficulty / 2);
    else if (primary === 2) d = Math.floor(20 * repFactor + Math.random() * (20 * repFactor)) + Math.floor(gameState.reputation / 20) + Math.floor(difficulty / 2);
    else l = Math.floor(20 * repFactor + Math.random() * (20 * repFactor)) + Math.floor(gameState.reputation / 20) + Math.floor(difficulty / 2);
    const gender = Math.random() < 0.5 ? 'M' : 'F';
    const name = randomName(gender);
    const statAbbr = ['STR','WIS','DEX','LUC'][primary];
    const image = `${statAbbr}_${gender}.png`;
    let adv = {
        id: gameState.nextId++,
        name: name,
        level: 1, exp: 0,
        strength: s, wisdom: w, dexterity: d, luck: l,
        hp: 100, maxHp: 100, mp: 50, maxMp: 50,
        equipment: [],
        buffs: [],
        image: image,
        busy: false,
        primary: primary
    };
    const startLevel = Math.max(1, Math.floor(difficulty / 10));
    for (let lv = 1; lv < startLevel; lv++) {
        const r = Math.random();
        let sb = 1, wb = 1, db = 1, lb = 1;
        if (r < 0.4) wb += 4;
        else if (r < 0.6) sb += 4;
        else if (r < 0.8) db += 4;
        else lb += 4;
        adv.strength += sb;
        adv.wisdom += wb;
        adv.dexterity += db;
        adv.luck += lb;
        adv.maxHp += 20;
        adv.maxMp += 10;
    }
    adv.level = startLevel;
    adv.hp = adv.maxHp;
    adv.mp = adv.maxMp;
    adv.exp = 0;
    return adv;
}

function generateEnemies(q) {
    q.enemies = [];
    for (let i = 0; i < q.numEnemies; i++) {
        const config = enemyConfigs[Math.floor(Math.random() * enemyConfigs.length)];
        const baseStat = Math.floor((Math.floor(gameState.reputation) + 1) * 0.6 + Math.random() * 10);
        const e = {
            id: `enemy_${q.id}_${i}`,
            name: config.ja + ` ${i + 1}`,
            image: `${config.en}_enemy.png`,
            hp: Math.floor(60 + baseStat * 1.5 + Math.random() * 30),
            maxHp: 0,
            mp: Math.floor(20 + baseStat * 0.5 + Math.random() * 10),
            maxMp: 0,
            strength: Math.max(1, Math.floor(baseStat * 0.8 + Math.random() * 5)),
            wisdom: Math.max(1, Math.floor(baseStat * 0.8 + Math.random() * 5)),
            dexterity: Math.max(1, Math.floor(baseStat * 0.8 + Math.random() * 5)),
            luck: Math.max(1, Math.floor(baseStat * 0.5 + Math.random() * 3)),
            defending: false,
            action: null,
            target: null
        };
        e.maxHp = e.hp;
        e.maxMp = e.mp;
        q.enemies.push(e);
    }
}

function rollStat(adv, statName) {
    if (!adv) return 0;
    const base = getEffectiveStat(adv, statName);
    const variance = 0.25;
    const minMod = base * (1 - variance);
    const maxMod = base * (1 + variance);
    const final = Math.max(Math.round(minMod + Math.random() * (maxMod - minMod)), 1);
    return final;
}

function getEffectiveStat(obj, stat) {
    if (!obj) return 0;
    const base = obj[stat];
    let equipmentBonus = obj.equipment ? obj.equipment.reduce((sum, e) => e.stat === stat ? sum + e.bonus : sum, 0) : 0;
    let buffBonus = 0;
    if (obj.buffs) {
        obj.buffs.forEach(b => {
            if (b.stat === stat) buffBonus += b.bonus;
        });
    }
    const mpPct = obj && typeof obj.mp === 'number' && typeof obj.maxMp === 'number' && obj.maxMp > 0 ? obj.mp / obj.maxMp : 1;
    let mpBonus;
    if (mpPct >= 0.5) {
        mpBonus = 0.20 * (mpPct - 0.5) / 0.5;
    } else {
        mpBonus = -0.20 * (0.5 - mpPct) / 0.5;
    }
    const totalPctBonus = equipmentBonus + buffBonus + (mpBonus * 100);
    return Math.max(1, Math.floor(base * (1 + totalPctBonus / 100)));
}

function calcSumStats(adv){
    return ['strength','wisdom','dexterity','luck'].reduce((sum, st) => sum + getEffectiveStat(adv, st), 0);
}

function levelUp(adv){
    while(adv.exp >= adv.level*100){
        adv.exp -= adv.level*100;
        adv.level++;
        const r=Math.random();
        let sb=1,wb=1,db=1,lb=1;
        if(r<0.4) wb+=4;
        else if(r<0.6) sb+=4;
        else if(r<0.8) db+=4;
        else lb+=4;
        adv.strength+=sb; adv.wisdom+=wb; adv.dexterity+=db; adv.luck+=lb;
        adv.maxHp+=20; adv.maxMp+=10;
        adv.hp=adv.maxHp; adv.mp=adv.maxMp;
    }
}

function findAdv(id){return gameState.adventurers.find(a=>a.id===id);}

function assign(questId, advId){
    const q=gameState.quests.find(q=>q.id===questId);
    if(!q) return;
    if (q.inProgress && !q.training && q.type !== 8) {
        alert("クエスト進行中は冒険者を追加できません");
        return;
    }
    const maxSlots = q.training ? 2 : 4;
    if(q.assigned.length >= maxSlots){
        alert(q.training ? "トレーニングクエストは最大2人までです。" : "クエストは満員です");
        return;
    }
    const adv=findAdv(advId);
    if(!adv) return;
    if(adv.mp <= 0){ alert(`${adv.name}のMPがありません！ポーションで回復するか、回復を待ってください。`); return; }
    const cost=adv.temp?adv.hiringCost:0;
    if(cost > 0 && !spendGold(cost)) return;
    q.assigned.push(advId);
    adv.busy=true;
    updateDisplays();
}

function unassign(questId, advId){
    const q=gameState.quests.find(q=>q.id===questId);
    if(!q || q.inProgress) return;
    const idx = q.assigned.indexOf(advId);
    if(idx === -1) return;
    q.assigned.splice(idx, 1);
    const adv = findAdv(advId);
    if(adv){
        adv.busy = false;
        if(adv.temp){
            gameState.gold += adv.hiringCost;
        }
    }
    updateDisplays();
}

function rejectQuest(qId) {
    const q = gameState.quests.find(qq => qq.id === qId);
    if (!q) return;
    if (q.assigned.length > 0 || q.inProgress || q.defense || q.training || q.playerPosted) return;
    const penalty = 0.1 * q.difficulty;
    gameState.reputation -= penalty;
    gameState.eventHistory.unshift({day: gameState.day, message: `クエスト "${q.desc}" を拒否。評判 -${penalty.toFixed(1)}。`});
    const idx = gameState.quests.findIndex(qq => qq.id === qId);
    if (idx !== -1) {
        gameState.quests.splice(idx, 1);
    }
    alert(`クエストを拒否しました！評判 -${penalty.toFixed(1)}`);
    updateDisplays();
}

function buy(i){
    const it=shopItems[i];
    if(!spendGold(it.cost)) return;
    addToInventory(it, 1);
    updateDisplays();
}



function recruit(i){
    const numPerms = gameState.adventurers.filter(a => !a.temp).length;
    if(numPerms >= gameState.maxPermanentSlots){
        alert('ギルドは満杯です！拡張を購入してさらに募集してください。');
        return;
    }
    const adv=gameState.recruitPending[i];
    if(!spendGold(adv.recruitingCost)) return;
    const newAdv={...adv};
    delete newAdv.temp; delete newAdv.generatedDay;
    newAdv.hp = newAdv.maxHp;
    newAdv.mp = newAdv.maxMp;
    newAdv.busy=false;
    newAdv.buffs = [];
    gameState.adventurers.push(newAdv);
    gameState.recruitPending.splice(i,1);
    updateDisplays();
}

function firePerm(pIdx){
    const perms=gameState.adventurers.filter(a=>!a.temp);
    const adv=perms[pIdx];
    if (!adv) return;
    if (adv.busy) {
        alert("現在クエスト中の冒険者を解雇できません！");
        return;
    }
    if(confirm(`${adv.name}を解雇しますか？取り消せません。`)){
        gameState.quests.forEach(q => {
            const idx = q.assigned.indexOf(adv.id);
            if (idx > -1) {
                q.assigned.splice(idx, 1);
            }
        });
        const idx = gameState.adventurers.findIndex(a=>a.id===adv.id);
        if(idx > -1){
            gameState.adventurers.splice(idx,1);
        }
        currentCharIndex = Math.max(0, currentCharIndex - 1);
        renderCurrentCharacter();
        updateDisplays();
    }
}

function equipToChar(pIdx, itemId) {
    const perms = gameState.adventurers.filter(a => !a.temp);
    const adv = perms[pIdx];
    if (!adv) return;
    if (adv.equipment.length >= 2) {
        alert('最大2つまで装備可能です');
        return;
    }
    const itemIdx = gameState.inventory.findIndex(it => it.id === itemId);
    if (itemIdx === -1) return;
    const item = gameState.inventory[itemIdx];
    if (!item || !item.stat) return;
    adv.equipment.push(item);
    gameState.inventory.splice(itemIdx, 1);
    renderCurrentCharacter();
}

function removeFromChar(pIdx, eqIdx){
    const perms = gameState.adventurers.filter(a => !a.temp);
    const adv = perms[pIdx];
    const item = adv.equipment[eqIdx];
    adv.equipment.splice(eqIdx,1);
    addToInventory(item,1);
    renderCurrentCharacter();
}



function useConsumable(pIdx, itemId) {
    const perms = gameState.adventurers.filter(a => !a.temp);
    const adv = perms[pIdx];
    if (!adv) return;
    const itemIdx = gameState.inventory.findIndex(it => it.id === itemId);
    if (itemIdx === -1) return;
    const item = gameState.inventory[itemIdx];
    if (!item || !item.buff) return;
    adv.buffs = adv.buffs || [];
    adv.buffs.push({
        stat: item.buff.stat,
        bonus: item.buff.bonus,
        daysLeft: item.buff.days,
        percent: item.buff.percent || false,
        type: item.buff.type
    });
    gameState.inventory.splice(itemIdx, 1);
    renderCurrentCharacter();
}

function buyMaterial(idx) {
    if (idx >= gameState.dailyMaterials.length) return;
    const mat = gameState.dailyMaterials[idx];
    if (!spendGold(mat.price)) return;
    addToInventory(mat, 1);
    gameState.dailyMaterials.splice(idx, 1);
    document.getElementById('shopContent').innerHTML = getShopContent();
    updateDisplays();
}

function getShopContent(){
    let html = '<h3>店</h3><ul>';
    shopItems.forEach((it,i)=>{
        html+=`<li>${it.name} - ${it.cost}g`;
        if(it.stat) html+=` (+${it.bonus} ${statFull[it.stat]})`;
        if(it.type==='potion') html+=` (${it.restore.toUpperCase()} +${it.amount})`;
        html+=` <button onclick="buy(${i})">購入</button></li>`;
    });
    html+='</ul>';
    if (gameState.dailyMaterials && gameState.dailyMaterials.length > 0) {
        html += '<h3>今日の素材（在庫切れまで）</h3><ul>';
        gameState.dailyMaterials.forEach((mat, i) => {
            html += `<li>${mat.name} - ${mat.price}g <button onclick="buyMaterial(${i})">購入</button></li>`;
        });
        html += '</ul>';
    }
    const currentSlots = gameState.maxPermanentSlots;
    if (currentSlots < 12) {
        const nextSlots = currentSlots + 1;
        const level = nextSlots - 4;
        const cost = 500 + 250 * (level - 1);
        html += `<h3>ギルド拡張</h3><ul><li>現在の恒久冒険者最大数: ${currentSlots} | ${nextSlots} スロットにアップグレード - ${cost}g <button onclick="buyExpansion()">購入</button></li></ul>`;
    }
    html += `<h3>腐敗</h3><ul><li>10 評判で 100g を得る <button onclick="corrupt()">腐敗</button></li></ul>`;
    // getShopContent() の売却セクション全体を以下のように置き換えてください
    html += `<h3>アイテムを売る</h3>`;
    const allItems = [];
    if (gameState.sellables) {
        gameState.sellables.forEach(item => {
            allItems.push({...item, source: 'sellables'});
        });
    }
    gameState.inventory.forEach(item => {
        allItems.push({...item, source: 'inventory'});
    });
    if (allItems.length === 0) {
        html += '<p>売却可能なアイテムがありません。</p>';
        // return html; を削除（ショップ全体を返すため継続）
    } else {
        const grouped = {};
        allItems.forEach((item, origIndex) => {
            const key = item.name;
            if (!grouped[key]) {
                grouped[key] = {
                    name: item.name,
                    stat: item.stat,
                    bonus: item.bonus,
                    type: item.type,
                    restore: item.restore,
                    amount: item.amount,
                    minPrice: item.minPrice,
                    maxPrice: item.maxPrice,
                    buff: item.buff,
                    items: []
                };
            }
            grouped[key].items.push({source: item.source, index: origIndex});
        });

        html += '<ul>';
        Object.values(grouped).forEach(group => {
            // 正しい数量を計算（qtyを考慮）
            let count = 0;
            group.items.forEach(entry => {
                let actualItem;
                if (entry.source === 'inventory') {
                    actualItem = gameState.inventory[entry.index];
                } else if (entry.source === 'sellables') {
                    actualItem = gameState.sellables ? gameState.sellables[entry.index] : null;
                }
                if (actualItem) {
                    count += (actualItem.qty || 1);
                }
            });

            // 日付固定の擬似乱数（sellStackedItemと完全に一致）
            const randMinMax   = getDailyRandomFraction(group.name);
            const randVariance = getDailyRandomFraction(group.name + 'var');

            let basePrice = 0;
            if (group.stat) {
                basePrice = Math.floor((shopItems.find(s => s.name === group.name)?.cost || 100) * 0.7);
            } else if (group.type === 'potion') {
                basePrice = Math.floor((shopItems.find(s => s.name === group.name)?.cost || 30) * 0.5);
            } else if (group.type === 'consumable') {
                basePrice = Math.floor((group.buff?.bonus || 100) * 5);
            } else if (group.minPrice !== undefined && group.maxPrice !== undefined) {
                basePrice = Math.floor(group.minPrice + randMinMax * (group.maxPrice - group.minPrice + 1));
            } else {
                const materialBases = { "鉄鉱石": 30, "薬草": 20, "スパイス": 55, "宝石": 115, "鋼のインゴット": 80, "活力の粉": 60, "魔法の結晶": 150, "炎の粉": 70 };
                basePrice = materialBases[group.name] || 50;
            }

            const variance = Math.floor(basePrice * 0.4);
            const singlePrice = Math.max(5, basePrice + Math.floor(randVariance * (variance * 2 + 1) - variance));

            const priceInfo = `${singlePrice}g/個 (合計 ${singlePrice * count}g)`;

            html += `<li>${group.name}`;
            if (group.stat) html += ` (+${group.bonus} ${statFull[group.stat]})`;
            if (group.type === 'potion') html += ` (${group.restore?.toUpperCase()} +${group.amount})`;
            html += ` x${count} - ${priceInfo}`;
            if (count === 1) {
                html += ` <button onclick="sellStackedItem('${group.name}', 1)">売却</button>`;
            } else {
                html += ` <button onclick="sellStackedItem('${group.name}', 1)">1つ売却</button>`;
                html += ` <button onclick="sellStackedItem('${group.name}', ${count})">すべて売却</button>`;
            }
            html += `</li>`;
        });
        html += '</ul>';
    }
    return html;
}

function sellStackedItem(name, amount) {
    let remaining = amount;
    let totalGold = 0;

    // サンプルアイテムを探す
    const sampleItem = gameState.inventory.find(i => i.name === name) ||
                       (gameState.sellables ? gameState.sellables.find(i => i.name === name) : null);

    if (!sampleItem) {
        alert('売却するアイテムが見つかりません。');
        return;
    }

    // 日付固定の擬似乱数を取得（表示価格と完全に一致させるため）
    const randMinMax   = getDailyRandomFraction(name);           // minPrice/maxPrice 用
    const randVariance = getDailyRandomFraction(name + 'var');   // 変動幅用

    let basePrice = 0;
    if (sampleItem.stat) {  // 装備品
        basePrice = Math.floor((shopItems.find(s => s.name === name)?.cost || 100) * 0.7);
    } else if (sampleItem.type === 'potion') {  // ポーション（固定価格）
        basePrice = Math.floor((shopItems.find(s => s.name === name)?.cost || 30) * 0.5);
    } else if (sampleItem.type === 'consumable') {
        basePrice = Math.floor((sampleItem.buff?.bonus || 100) * 5);
    } else if (sampleItem.minPrice !== undefined && sampleItem.maxPrice !== undefined) {
        // 日固定乱数で価格決定（ショップ表示と一致）
        basePrice = Math.floor(sampleItem.minPrice + randMinMax * (sampleItem.maxPrice - sampleItem.minPrice + 1));
    } else {
        const materialBases = { "鉄鉱石": 30, "薬草": 20, "スパイス": 55, "宝石": 115, "鋼のインゴット": 80, "活力の粉": 60, "魔法の結晶": 150, "炎の粉": 70 };
        basePrice = materialBases[name] || 50;
    }

    const variance = Math.floor(basePrice * 0.4);
    // 日固定乱数で変動幅を決定（ショップ表示と一致）
    const singlePrice = Math.max(5, basePrice + Math.floor(randVariance * (variance * 2 + 1) - variance));

    // inventoryから売却
    for (let i = gameState.inventory.length - 1; i >= 0 && remaining > 0; i--) {
        const item = gameState.inventory[i];
        if (item.name === name) {
            const available = item.qty || 1;
            const sellNow = Math.min(remaining, available);

            if (item.qty) {  // スタックアイテム（ポーション・素材など）
                item.qty -= sellNow;
                if (item.qty <= 0) {
                    gameState.inventory.splice(i, 1);
                }
            } else {  // 個別アイテム（装備品など）
                gameState.inventory.splice(i, 1);
            }

            remaining -= sellNow;
            totalGold += singlePrice * sellNow;
        }
    }

    // sellablesからも売却（必要に応じて）
    if (gameState.sellables && remaining > 0) {
        for (let i = gameState.sellables.length - 1; i >= 0 && remaining > 0; i--) {
            const item = gameState.sellables[i];
            if (item.name === name) {
                gameState.sellables.splice(i, 1);
                remaining--;
                totalGold += singlePrice;
            }
        }
    }

    if (remaining > 0) {
        alert('在庫が不足しています。');
        return;
    }

    gameState.gold += totalGold;
    alert(`${name} を ${amount}個 売却しました！ +${totalGold}g`);

    // ショップモーダルを更新（価格が日固定なので再計算しても同じ値になる）
    document.getElementById('shopContent').innerHTML = getShopContent();

    // 他の表示も更新
    updateDisplays();
}

// この関数をコードのどこかに追加してください（他の関数の外、グローバルスコープに）
function getDailyRandomFraction(str) {
    let hash = gameState.day * 7919;  // 日付をシードに
    for (let i = 0; i < str.length; i++) {
        hash = (hash * 31 + str.charCodeAt(i)) & 0xFFFFFFFF;
    }
    // 0.0 ~ 1.0 の範囲の擬似乱数（同じ日・同じ文字列なら常に同じ値）
    return ((hash >>> 0) % 1000000) / 1000000;
}

function getRecruitsHtml(){
    const numPerms = gameState.adventurers.filter(a => !a.temp).length;
    const full = numPerms >= gameState.maxPermanentSlots;
    if(!gameState.recruitPending.length) return '<h2>募集保留</h2><p>なし</p>';
    let html='<h2>募集保留</h2>';
    gameState.recruitPending.forEach((adv,i)=>{
        const baseStr = adv.strength;
        const baseWis = adv.wisdom;
        const baseDex = adv.dexterity;
        const baseLuk = adv.luck;
        const effStr = getEffectiveStat(adv, 'strength');
        const effWis = getEffectiveStat(adv, 'wisdom');
        const effDex = getEffectiveStat(adv, 'dexterity');
        const effLuk = getEffectiveStat(adv, 'luck');
        const equipStr = effStr - baseStr;
        const equipWis = effWis - baseWis;
        const equipDex = effDex - baseDex;
        const equipLuk = effLuk - baseLuk;
        const stats=`Lv ${adv.level} | <img src="STR.png" class="stat-icon" title="筋力"> 筋力 ${effStr} (${baseStr}+${equipStr}) <img src="WIS.png" class="stat-icon" title="知恵"> 知恵 ${effWis} (${baseWis}+${equipWis}) <img src="DEX.png" class="stat-icon" title="敏捷"> 敏捷 ${effDex} (${baseDex}+${equipDex}) <img src="LUC.png" class="stat-icon" title="運"> 運 ${effLuk} (${baseLuk}+${equipLuk})`;
        const expNeeded = adv.level * 100;
        const expPct = Math.min(100, (adv.exp / expNeeded) * 100);
        const img=`<img src="${adv.image}" class="adventurer-img" alt="${adv.name}">`;
        const nameHtml = getNameHtml(adv);
        const btnHtml = full ? '<button disabled>ギルド満杯</button>' : `<button onclick="recruit(${i})">募集する</button>`;
        html+=`<div class="adventurer-card" draggable="true" data-adv-id="${adv.id}">
            ${img}${nameHtml}<br><small class="stats">${stats}</small><br>
            <div class="progress-bar"><div class="progress-fill exp-fill" style="width:${expPct}%"></div></div> 経験値 ${adv.exp}/${expNeeded}<br>
            コスト: ${adv.recruitingCost}g ${btnHtml}
        </div>`;
    });
    return html;
}

function getAvailableHtml(){
    const avail=gameState.adventurers.filter(a=>!a.busy);
    let html='<h2>利用可能冒険者</h2>';
    avail.forEach(adv=>{
        const baseStr = adv.strength;
        const baseWis = adv.wisdom;
        const baseDex = adv.dexterity;
        const baseLuk = adv.luck;
        const effStr = getEffectiveStat(adv, 'strength');
        const effWis = getEffectiveStat(adv, 'wisdom');
        const effDex = getEffectiveStat(adv, 'dexterity');
        const effLuk = getEffectiveStat(adv, 'luck');
        const equipStr = effStr - baseStr;
        const equipWis = effWis - baseWis;
        const equipDex = effDex - baseDex;
        const equipLuk = effLuk - baseLuk;
        const stats=`Lv ${adv.level} | <img src="STR.png" class="stat-icon" title="筋力"> 筋力 ${effStr} (${baseStr}+${equipStr}) <img src="WIS.png" class="stat-icon" title="知恵"> 知恵 ${effWis} (${baseWis}+${equipWis}) <img src="DEX.png" class="stat-icon" title="敏捷"> 敏捷 ${effDex} (${baseDex}+${equipDex}) <img src="LUC.png" class="stat-icon" title="運"> 運 ${effLuk} (${baseLuk}+${equipLuk})`;
        const expNeeded = adv.level * 100;
        const expPct = Math.min(100, (adv.exp / expNeeded) * 100);
        const hpPct = adv && typeof adv.hp === 'number' && typeof adv.maxHp === 'number' && adv.maxHp > 0 ? Math.max(0, Math.min(100, (adv.hp / adv.maxHp) * 100)) : 0;
        const mpPct = adv && typeof adv.mp === 'number' && typeof adv.maxMp === 'number' && adv.maxMp > 0 ? Math.max(0, Math.min(100, (adv.mp / adv.maxMp) * 100)) : 0;
        const hpDisplay = Number(adv.hp) || 0;
        const maxHpDisplay = Number(adv.maxHp) || 0;
        const mpDisplay = Number(adv.mp) || 0;
        const maxMpDisplay = Number(adv.maxMp) || 0;
        const img=`<img src="${adv.image}" class="adventurer-img" alt="${adv.name}">`;
        const nameHtml = getNameHtml(adv);
        const cost=adv.temp?`雇用: ${adv.hiringCost}g`:'恒久的';
        html+=`<div class="adventurer-card" draggable="true" data-adv-id="${adv.id}">
            ${img}${nameHtml}<br>
            <small class="stats">${stats}</small><br>
            <div class="progress-bar"><div class="progress-fill exp-fill" style="width:${expPct}%"></div></div> 経験値 ${adv.exp}/${expNeeded}<br>
            <div class="progress-bar"><div class="progress-fill hp-fill" style="width:${hpPct}%"></div></div> HP ${hpDisplay}/${maxHpDisplay}<br>
            <div class="progress-bar"><div class="progress-fill mp-fill" style="width:${mpPct}%"></div></div> MP ${mpDisplay}/${maxMpDisplay}<br>
            ${cost}
        </div>`;
    });
    if(!avail.length) html+='<p>今日利用可能な冒険者なし。</p>';
    return html;
}

function getQuestsHtml(){
    let html='<h2>利用可能クエスト</h2>';
    gameState.quests.forEach(q=>{
        let typeClass = questTypeClasses[q.type] || '';
        if (q.side) typeClass += ' side';
        if (q.training) typeClass = 'training';
        if (q.playerPosted) {
            if (q.type === 6) typeClass = 'main';
            else if (q.type === 7) typeClass = 'dungeon';
            else if (q.type === 8) typeClass = 'trade';
        }
        const teamStr=q.assigned.reduce((s,id)=>s + getEffectiveStat(findAdv(id), 'strength'), 0);
        const teamWis=q.assigned.reduce((s,id)=>s + getEffectiveStat(findAdv(id), 'wisdom'), 0);
        const teamDex=q.assigned.reduce((s,id)=>s + getEffectiveStat(findAdv(id), 'dexterity'), 0);
        const teamLuk=q.assigned.reduce((s,id)=>s + getEffectiveStat(findAdv(id), 'luck'), 0);
        let estDays = 'N/A';
        let chance = 0;
        const maxSlots = q.training ? 2 : 4;
        if (q.assigned.length > 0) {
            if (q.training) {
                estDays = '1日';
                chance = 100;
            } else if (q.defense) {
                estDays = 'Today: Battle';
                chance = 'Tactical Combat';
            } else if (q.type === 8) {
                const meetsAll = teamDex >= q.minDexterity && teamLuk >= q.minLuck;
                if (!meetsAll) {
                    estDays = '失敗 (DEX/LUC不足)';
                    chance = 0;
                } else {
                    let days;
                    if (q.inProgress && q.tradeRemainingDays !== undefined && q.tradeRemainingDays > 0) {
                        days = q.tradeRemainingDays;
                        estDays = `${days}日残り (確定成功)`;
                    } else {
                        const avgDex = teamDex / q.assigned.length || 1;
                        const avgLuc = teamLuk / q.assigned.length || 1;
                        days = calcTradeRequiredDays(avgDex, avgLuc);
                        estDays = q.inProgress ? `${days}日残り (確定成功)` : `${days}日 (確定成功)`;
                    }
                    chance = 100;
                }
            } else {
                const meetsAll = teamStr >= q.minStrength && teamWis >= q.minWisdom && teamDex >= q.minDexterity && teamLuk >= q.minLuck;
                if (!meetsAll) {
                    estDays = '失敗';
                    chance = 0;
                } else {
                    let teamFocus = q.assigned.reduce((s, id) => s + getEffectiveStat(findAdv(id), q.focusStat), 0);
                    const excess = (teamFocus / q.minFocus) - 1;
                    const prob = Math.min(0.5, 0.1 + Math.max(0, excess) * 0.2);
                    chance = Math.round(prob * 100);
                    estDays = Math.max(1, Math.ceil(1 / prob));
                }
            }
        }
        let assignedHtml = '';
        q.assigned.forEach(id=>{
            const a=findAdv(id);
            if(a){
                if(q.inProgress){
                    const nameHtml = getNameHtml(a);
                    assignedHtml += `<span class="assigned-adventurer"><img src="${a.image}" class="adventurer-img">${nameHtml}</span>`;
                } else {
                    const nameHtml = getNameHtml(a);
                    assignedHtml += `<span class="assigned-adventurer"><img src="${a.image}" class="adventurer-img">${nameHtml} <button class="cancel-btn" onclick="unassign(${q.id}, ${id})">X</button></span>`;
                }
            }
        });
        const minHtml = `<img src="STR.png" class="stat-icon" title="筋力"> 筋力 ${q.minStrength} | <img src="WIS.png" class="stat-icon" title="知恵"> 知恵 ${q.minWisdom} | <img src="DEX.png" class="stat-icon" title="敏捷"> 敏捷 ${q.minDexterity} | <img src="LUC.png" class="stat-icon" title="運"> 運 ${q.minLuck}`;
        const teamHtml = `<img src="STR.png" class="stat-icon" title="筋力"> 筋力 ${teamStr} | <img src="WIS.png" class="stat-icon" title="知恵"> 知恵 ${teamWis} | <img src="DEX.png" class="stat-icon" title="敏捷"> 敏捷 ${teamDex} | <img src="LUC.png" class="stat-icon" title="運"> 運 ${teamLuk}`;
        html+=`<div class="quest-card ${typeClass}" data-quest-id="${q.id}"
                 ondrop="drop(event)" ondragover="allowDrop(event)" ondragleave="dragLeave(event)">
            <h3>${q.desc}</h3>`;
        if (q.training) {
            html += `<p><strong>常時利用可能なトレーニングクエスト（最大2人）</strong></p>`;
            html += `<p>低いレベルの冒険者はペアの高いレベル相当のEXPを獲得。リスクなし、報酬なし。</p>`;
            html += `<p>難易度: ${q.difficulty}（固定） | 必要ステータス: 全て0</p>`;
        } else {
            html += `<p>難易度: ${q.difficulty} | 残り日数: ${q.daysLeft} | 報酬: ${q.reward}g</p>`;
            if (q.defense) {
                html += `<p><strong style="color:red;">防衛クエスト - 1-4人の防衛者を割り当てなければゲームオーバー！</strong></p>`;
            }
            if (!q.defense && !q.playerPosted) {
                html += `<p>必要: ${minHtml}</p>`;
            }
        }
        html += `<p>予想日数: ${estDays}</p>
            <p>チーム: ${teamHtml} | 成功確率: ${chance}%</p>
            <div>割り当て済み (${q.assigned.length}/${maxSlots}): ${assignedHtml}</div>`;
        if(q.assigned.length === 0 && !q.inProgress && !q.defense && !q.training && !q.playerPosted){
            const rejectPenalty = (0.1 * q.difficulty).toFixed(1);
            html += `<p><button onclick="rejectQuest(${q.id})" style="background:#e74c3c; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer;">クエスト拒否 (評判 -${rejectPenalty})</button></p>`;
        }
        if(q.inProgress){
            html += `<p class="in-progress">進行中 - 冒険者の割り当て解除不可</p>`;
        }
        html += `</div>`;
    });
    return html;
}

function calcTradeRequiredDays(avgDex, avgLuc) {
    const avgStat = (avgDex + avgLuc) / 2;
    return Math.max(1, Math.ceil(80 / avgStat));
}

function updateDay(){
    const current_week = Math.floor((gameState.day - 1) / 7);
    const next_tax_day = (current_week + 1) * 7;
    const daysUntilTax = next_tax_day - gameState.day;
    const estimatedTax = Math.floor(gameState.gold * 0.2);
    let taxDisplay;
    if (daysUntilTax === 0) {
        taxDisplay = `今日の税金: ${estimatedTax}g (20%)`;
    } else {
        taxDisplay = `${daysUntilTax}日後の税金: 約${estimatedTax}g (20%)`;
    }
    let status = '';
    if (gameState.gameOver) {
        status = ' | <span style="color:red; font-weight:bold;">ゲームオーバー</span>';
    }
    document.getElementById('day').innerHTML=`<h2>日 ${gameState.day} | ゴールド: ${gameState.gold} | 評判: ${Math.max(0, gameState.reputation.toFixed(0))} | ${taxDisplay}${status}</h2>`;
}

function updateDisplays(){
    updateDay();
    document.getElementById('recruits').innerHTML=getRecruitsHtml();
    document.getElementById('availableAdvs').innerHTML=getAvailableHtml();
    document.getElementById('quests').innerHTML=getQuestsHtml();
    const shopModal = document.getElementById('shopModal');
    if(shopModal && shopModal.style.display === 'flex'){
        document.getElementById('shopContent').innerHTML = getShopContent();
    }
    const npcsModal = document.getElementById('npcsModal');
    if (npcsModal && npcsModal.style.display === 'flex') {
        document.getElementById('npcsContent').innerHTML = getNPCsContent();
    }
    const facilitiesModal = document.getElementById('facilitiesModal');
    if (facilitiesModal && facilitiesModal.style.display === 'flex') {
        getFacilitiesContent();
    }
    const guildQuestsModal = document.getElementById('guildQuestsModal');
    if (guildQuestsModal && guildQuestsModal.style.display === 'flex') {
        getGuildQuestsContent();
    }
}

function startDay(){
    if (gameState.gameOver) {
        updateDisplays();
        return;
    }
    cleanupAdventurers();
    gameState.adventurers.forEach(a=>{
        if(!a.temp && !a.busy){
            a.hp=Math.min(a.maxHp, (a.hp || 0) + Math.floor(a.maxHp*0.1));
            a.mp=Math.min(a.maxMp, (a.mp || 0) + Math.floor(a.maxMp*0.1));
        }
        if (a.buffs) {
            a.buffs = a.buffs.filter(b => b.daysLeft > 1);
            a.buffs.forEach(b => b.daysLeft--);
        }
    });
    gameState.dailyMaterials = [];
    const numMaterialsToday = Math.floor(Math.random() * 3);
    const shuffled = [...materialShop].sort(() => 0.5 - Math.random());
    for (let i = 0; i < numMaterialsToday; i++) {
        const mat = shuffled[i];
        const price = Math.floor(mat.basePrice * (2 + Math.random() * mat.variance));
        gameState.dailyMaterials.push({name: mat.name, price: price});
    }
    cities.forEach(c => {
        if (c.guild) return;
        gameState.dailyPrices[c.name] = gameState.dailyPrices[c.name] || {};
        c.items.forEach(it => {
            gameState.dailyPrices[c.name][it.name] = Math.floor(it.minPrice + Math.random() * (it.maxPrice - it.minPrice + 1));
        });
    });

    // Quest limit: max 4 non-training quests
    let nonTrainingCount = gameState.quests.filter(q => !q.training).length;
    let availableSlots = 4 - nonTrainingCount;
    if (availableSlots > 0) {
        let nq = Math.min(Math.floor(Math.random() * 3) + 1, availableSlots);
        for(let i=0; i<nq; i++){
            let q=generateQuest(); 
            gameState.quests.push(q);
        }
    }

    if (gameState.day > 7 && Math.random() < 0.1 && !gameState.quests.some(q => q.defense)) {
        const dq = generateDefenseQuest();
        gameState.quests.push(dq);
    }

    let nt;
    if (gameState.reputation < 0) {
        nt = 0;
    } else {
        const repFactor = Math.max(0, gameState.reputation / 50);
        const maxNt = Math.min(5, 2 + Math.floor(repFactor));
        nt = Math.floor(Math.random() * maxNt) + 1;
    }
    for(let i=0;i<nt;i++){
        let a=generateTempAdventurer(); a.generatedDay=gameState.day; gameState.adventurers.push(a);
    }
    updateDisplays();
    ensureTrainingQuest();
}

function processQuestOutcome(q, eventDay, success, lowStatusFail, goldOverride = null) {
    if (q.training) {
        if (q.assigned.length === 0) return;
        let assignedAdvs = q.assigned.map(id => findAdv(id)).filter(a => a);
        if (assignedAdvs.length === 0) { q.assigned = []; return; }
        let levels = assignedAdvs.map(a => a.level || 1);
        let maxLv = Math.max(...levels);
        let names = assignedAdvs.map(a => a.name);
        let expDetails = [];
        assignedAdvs.forEach(adv => {
            let expGain = q.difficulty * 20;
            if (assignedAdvs.length > 1 && adv.level < maxLv) {
                expGain = maxLv * 20;
            }
            adv.exp += expGain;
            levelUp(adv);
            expDetails.push(`${adv.name} が ${expGain} EXP を獲得！`);
            adv.busy = false;
        });
        q.assigned = [];
        let msg = `トレーニングクエスト完了！<br>参加: ${names.join(' と ')}<br>${expDetails.join('<br>')}`;
        if (expDetails.some(line => line.includes((maxLv * 20).toString()))) {
            msg += `<br>低いレベルの冒険者が高いレベルの指導で大きく成長した！`;
        }
        gameState.eventHistory.unshift({day: eventDay, message: msg});
        return;
    }
    let teamRolled = {strength: 0, wisdom: 0, dexterity: 0, luck: 0};
    let adventurerRolls = {};
    q.assigned.forEach(id => {
        const adv = findAdv(id);
        if (!adv) return;
        const rolls = {
            strength: rollStat(adv, 'strength'),
            wisdom: rollStat(adv, 'wisdom'),
            dexterity: rollStat(adv, 'dexterity'),
            luck: rollStat(adv, 'luck')
        };
        adventurerRolls[id] = rolls;
        teamRolled.strength += rolls.strength;
        teamRolled.wisdom += rolls.wisdom;
        teamRolled.dexterity += rolls.dexterity;
        teamRolled.luck += rolls.luck;
    });
    const statDetails = `筋: ${teamRolled.strength} (min ${q.minStrength}), 知: ${teamRolled.wisdom} (min ${q.minWisdom}), 敏: ${teamRolled.dexterity} (min ${q.minDexterity}), 運: ${teamRolled.luck} (min ${q.minLuck})`;
    const adventurerNames = [];
    const permanentNames = [];
    let permanentCount = 0;
    const difficulty = q.difficulty;
    const damageMultiplier = success ? 1 : (lowStatusFail ? 1.5 : 2);
    for (let i = 0; i < q.assigned.length; i++) {
        const adventurerId = q.assigned[i];
        const adventurer = findAdv(adventurerId);
        if (!adventurer) {
            q.assigned.splice(i, 1);
            i--;
            continue;
        }
        if (success) {
  
            adventurer.exp += difficulty * 20;
            levelUp(adventurer);
        }
        const levelDiff = Math.max(0, q.difficulty - adventurer.level);
        const extraDamageFactor = 1 + levelDiff * 0.1;
        const hpDamage = difficulty * 5 * damageMultiplier * extraDamageFactor;
        const mpDamage = difficulty * 3 * damageMultiplier * extraDamageFactor;
        adventurer.hp = Math.max(0, (adventurer.hp || 0) - hpDamage);
        adventurer.mp = Math.max(0, (adventurer.mp || 0) - mpDamage);
        adventurer.busy = false;
        if (adventurer.hp <= 0) {
            const isPerm = !adventurer.temp;
            if (isPerm) {
                gameState.reputation = Math.max(-100, gameState.reputation - 10);
            }
            let deathMsg = `${adventurer.name} が "${q.desc}" で${isPerm ? '死亡しました' : '失われました'}！${isPerm ? ' 評判 -10。' : ''}`;
            gameState.eventHistory.unshift({day: eventDay, message: deathMsg});
            const mainIdx = gameState.adventurers.findIndex(a => a.id === adventurerId);
            if (mainIdx > -1) gameState.adventurers.splice(mainIdx, 1);
            const pendingIdx = gameState.recruitPending.findIndex(a => a.id === adventurerId);
            if (pendingIdx > -1) gameState.recruitPending.splice(pendingIdx, 1);
            q.assigned.splice(i, 1);
            i--;
            continue;
        }
        adventurerNames.push(adventurer.name);
        if (!adventurer.temp) {
            permanentCount++;
            permanentNames.push(adventurer.name);
        }
        if (adventurer.temp && success) {
            const recruitCopy = JSON.parse(JSON.stringify(adventurer));
            recruitCopy.recruitingCost = adventurer.recruitingCost;
            recruitCopy.generatedDay = eventDay + 1;
            recruitCopy.buffs = [];
            gameState.recruitPending.push(recruitCopy);
            const mainIdx = gameState.adventurers.findIndex(a => a.id === adventurerId);
            if (mainIdx > -1) gameState.adventurers.splice(mainIdx, 1);
        }
    }
    let extraMsg = '';
    if (success) {
        let payout = permanentCount * 0.1 * q.reward;
        let rewardGold = q.reward;
        if (goldOverride !== null) {
            rewardGold = goldOverride;
            payout = permanentCount * 0.1 * goldOverride;
        }
        gameState.gold += rewardGold - payout;
        let repGain = q.difficulty * 0.5;
        gameState.reputation += repGain;
        if (q.type === 6) {
            gameState.mainProgress++;
            gameState.reputation += 30;
            extraMsg += `<br><strong>ストーリーが進行しました！</strong> 次のメインクエストがギルドクエストメニューで確認できるようになりました。`;
        } else if (q.type === 7) {
            let treasureGold = q.floor * 300;
            gameState.gold += treasureGold;
            extraMsg += `<br>ダンジョン${q.floor}階の宝: +${treasureGold}g`;
            let rareStat = ['strength','wisdom','dexterity','luck'][Math.floor(Math.random()*4)];
            let rareBonus = 10 + q.floor * 5;
            addToInventory({name: `ダンジョン${q.floor}階の${statFull[rareStat]}リング`, stat: rareStat, bonus: rareBonus, id: gameState.nextId++},1);
            extraMsg += `<br>稀少装備発見！`;
        } else if (q.type === 8) {
            let td = q.tradeData;
            let cityItem = cities.find(c => c.name === td.city)?.items[0];
            if (!cityItem) {
                extraMsg += `<br>都市データエラー。`;
                return;
            }
            const currentPrice = gameState.dailyPrices[td.city][cityItem.name];
            const success = currentPrice <= td.maxPrice;
            const qty = td.qty;
            const actualCost = success ? currentPrice * qty : 0;
            const refund = td.deductedGold - actualCost;
            gameState.gold += refund;
            if (success) {
                for (let k = 0; k < qty; k++) {
                    addToInventory({
                        name: td.item,
                        minPrice: Math.floor(currentPrice * 1.2),
                        maxPrice: Math.floor(currentPrice * 1.5),
                        id: gameState.nextId++
                    },1);
                }
                extraMsg += `<br>${td.item} x${qty}個を${currentPrice}g/個で購入成功！返金${refund}g。`;
            } else {
                extraMsg += `<br>価格${currentPrice}g > 最大${td.maxPrice}gで失敗。全額${td.deductedGold}g返金。`;
            }
        } else if (q.type === 2) {
            const repChance = Math.min(0.8, 0.15 + q.difficulty * 0.0065);
            if (Math.random() < repChance) {
                const extraRep = q.difficulty * 0.6;
                gameState.reputation += extraRep;
                extraMsg += ` 感謝のクライアントが言葉を広め、+${extraRep.toFixed(1)} 評判！`;
            }
        }
        if (q.type === 1) {
            const discChance = Math.max(0.01, 0.02 + q.difficulty * 0.004) * gameState.discoveryMultiplier;
            if (Math.random() < discChance && q.npcIdx !== null && !gameState.discoveredNPCs.includes(q.npcIdx)) {
                gameState.discoveredNPCs.push(q.npcIdx);
                const npcName = discoveryNPCs[q.npcIdx];
                extraMsg += ` ${npcName}を発見！ NPCでサイドクエストを確認。`;
            }
        }
        if (q.side) {
            const ring = {
                name: `${statFull[q.focusStat]}の指輪`,
                stat: q.focusStat,
                bonus: 20,
                id: gameState.nextId++
            };
            addToInventory(ring,1);
            extraMsg += ` ${ring.name}を受け取りました！`;
        }
        if (q.type === 3 && q.item && Math.random() < 0.3) {
            const quantity = 1 + Math.floor(q.difficulty / 15);
            for (let k = 0; k < quantity; k++) {
                addToInventory({...q.item, id: gameState.nextId++},1);
            }
            extraMsg = ` 冒険者がギルドのために追加の${quantity} ${q.item.name}${quantity > 1 ? 's' : ''}を持って帰りました！${extraMsg}`;
        }
        if (q.type === 0 && Math.random() < 0.2) {
            const numPerms = gameState.adventurers.filter(a => !a.temp).length;
            if (numPerms >= gameState.maxPermanentSlots) {
                extraMsg += `${extraMsg ? ' ' : ''}感銘を受けた冒険者が加わりたがったが、ギルドは満杯です。`;
            } else {
                const newAdv = generateKillRecruit(q.difficulty);
                gameState.adventurers.push(newAdv);
                extraMsg += `${extraMsg ? ' ' : ''}感銘を受けた冒険者${newAdv.name}があなたのギルドに加わることを決めました！`;
            }
        }
        let successMsg = `
        クエスト: ${q.desc}<br>
        チーム: ${adventurerNames.join('、')}<br>
        ステータス: ${statDetails}<br>
        ギルド報酬: +${rewardGold - payout}g (恒久者支払い: ${payout}g)<br>
        評判: +${repGain.toFixed(1)}`;
        if (extraMsg) {
            successMsg += `<br>追加: ${extraMsg}`;
        }
        gameState.eventHistory.unshift({day: eventDay, message: successMsg});
    } else {
        const repLoss = q.difficulty * 2;
        gameState.reputation -= repLoss;
        let failMsg = `
        クエスト: ${q.desc}<br>
        失敗！<br>
        ステータス: ${statDetails}<br>
        評判: -${repLoss}`;
        gameState.eventHistory.unshift({day: eventDay, message: failMsg});
    }
}

function playDay(){
    if (gameState.gameOver) return;
    const evDay=gameState.day; gameState.day++;
    if (evDay % 7 === 0) {
        const tax = Math.floor(gameState.gold * 0.2);
        gameState.gold -= tax;
        gameState.eventHistory.unshift({day: evDay, message: `税金の日！${tax}g (保有の20%) を徴収。`});
        checkGameOver();
    }
    for (let i = gameState.quests.length - 1; i >= 0; i--) {
        const q = gameState.quests[i];
        if (q.defense) continue;
        if (q.type === 8) {
            if (q.assigned.length === 0) continue;
            if (!q.inProgress) {
                const teamDex = q.assigned.reduce((sum, id) => sum + getEffectiveStat(findAdv(id), 'dexterity'), 0);
                const teamLuk = q.assigned.reduce((sum, id) => sum + getEffectiveStat(findAdv(id), 'luck'), 0);
                if (teamDex < q.minDexterity || teamLuk < q.minLuck) {
                    q.assigned.forEach(id => {
                        const adv = findAdv(id);
                        if (adv) adv.busy = false;
                    });
                    q.assigned = [];
                    gameState.eventHistory.unshift({day: evDay, message: `貿易クエスト "${q.desc}" 開始失敗: DEXまたはLUC不足。`});
                    continue;
                }
                const qty = q.tradeData.qty;
                const maxPrice = q.tradeData.maxPrice;
                const neededGold = qty * maxPrice;
                if (gameState.gold < neededGold) {
                    q.assigned.forEach(id => {
                        const adv = findAdv(id);
                        if (adv) adv.busy = false;
                    });
                    q.assigned = [];
                    gameState.eventHistory.unshift({day: evDay, message: `貿易クエスト "${q.desc}" 開始失敗: 予算不足 (必要${neededGold}g)。`});
                    continue;
                }
                gameState.gold -= neededGold;
                q.inProgress = true;
                const avgDex = teamDex / q.assigned.length;
                const avgLuc = teamLuk / q.assigned.length;
                q.tradeRemainingDays = calcTradeRequiredDays(avgDex, avgLuc);
                q.deductedGold = neededGold;
                q.originalRequiredDays = q.tradeRemainingDays;
                gameState.eventHistory.unshift({day: evDay, message: `貿易クエスト開始: ${q.desc} (${q.tradeRemainingDays}日予定、予算${neededGold}g扣除)`});
            } else {
                q.tradeRemainingDays--;
                if (q.tradeRemainingDays <= 0) {
                    const city = q.tradeData.city;
                    const itemName = q.tradeData.item;
                    const qty = q.tradeData.qty;
                    const maxPrice = q.tradeData.maxPrice;
                    const currentPrice = gameState.dailyPrices[city][itemName];
                    const success = currentPrice <= maxPrice;
                    const actualCost = success ? currentPrice * qty : 0;
                    const refund = q.deductedGold - actualCost;
                    gameState.gold += refund;
                    let msg = success 
                        ? `貿易成功！${itemName} x${qty}を${currentPrice}g/個で購入（総${actualCost}g）。返金${refund}g。`
                        : `貿易失敗：価格${currentPrice}g > 最大${maxPrice}g。全額${q.deductedGold}g返金。`;
                    if (success) {
                        for (let k = 0; k < qty; k++) {
                            addToInventory({
                                name: itemName,
                                minPrice: Math.floor(currentPrice * 1.2),
                                maxPrice: Math.floor(currentPrice * 1.5),
                                id: gameState.nextId++
                            },1);
                        }
                        const expGain = 20 * q.originalRequiredDays;
                        q.assigned.forEach(id => {
                            const adv = findAdv(id);
                            if (adv) {
                                adv.exp += expGain;
                                levelUp(adv);
                                adv.busy = false;
                            }
                        });
                        msg += `<br>全員EXP +${expGain}獲得！`;
                    } else {
                        q.assigned.forEach(id => {
                            const adv = findAdv(id);
                            if (adv) adv.busy = false;
                        });
                    }
                    gameState.eventHistory.unshift({day: evDay, message: `貿易クエスト完了: ${q.desc}<br>${msg}`});
                    q.assigned = [];
                    gameState.quests.splice(i, 1);
                }
            }
            continue;
        }
        if (q.assigned.length > 0) {
            const teamStr = q.assigned.reduce((s, id) => s + getEffectiveStat(findAdv(id), 'strength'), 0);
            const teamWis = q.assigned.reduce((s, id) => s + getEffectiveStat(findAdv(id), 'wisdom'), 0);
            const teamDex = q.assigned.reduce((s, id) => s + getEffectiveStat(findAdv(id), 'dexterity'), 0);
            const teamLuk = q.assigned.reduce((s, id) => s + getEffectiveStat(findAdv(id), 'luck'), 0);
            const meetsAll = teamStr >= q.minStrength && teamWis >= q.minWisdom && teamDex >= q.minDexterity && teamLuk >= q.minLuck;
            if (!meetsAll) {
                processQuestOutcome(q, evDay, false, true);
                if (!q.training && !q.playerPosted) gameState.quests.splice(i, 1);
                continue;
            }
            let teamFocus = q.assigned.reduce((s, id) => s + getEffectiveStat(findAdv(id), q.focusStat), 0);
            const excess = (teamFocus / q.minFocus) - 1;
            const prob = Math.min(0.5, 0.1 + Math.max(0, excess) * 0.2);
            let successToday = Math.random() < prob;
            if (q.training && q.assigned.length > 0) {
                successToday = true;
            }
            if (successToday) {
                        processQuestOutcome(q, evDay, true, false);
                        if (!q.training) {  // ← !q.playerPosted を削除
                            gameState.quests.splice(i, 1);
                        }
                    } else {
                        if (!q.training) {  // ← !q.playerPosted を削除
                            q.inProgress = true;
                        }
                    }
        }
    }
    gameState.quests.forEach(q => {
        if (!q.training && !q.playerPosted && q.type !== 8) q.daysLeft--;
    });
    for (let i = gameState.quests.length - 1; i >= 0; i--) {
        const q = gameState.quests[i];
        if (q.defense || q.training || q.playerPosted || q.type === 8) continue;
        if (q.daysLeft <= 0) {
            if (q.assigned.length > 0) {
                processQuestOutcome(q, evDay, false, false);
            } else {
                const penalty = 0.5 * q.difficulty;
                gameState.reputation -= penalty;
                gameState.eventHistory.unshift({day: evDay, message: `無視されたクエスト "${q.desc}" が期限切れ。評判 -${penalty}。`});
            }
            gameState.quests.splice(i, 1);
        }
    }
    const defenseQuest = gameState.quests.find(q => q.defense);
    if (defenseQuest) {
        gameState.quests = gameState.quests.filter(q => !q.defense);
        if (defenseQuest.assigned.length === 0) {
            gameState.eventHistory.unshift({day: evDay, message: `防衛クエスト失敗！誰も割り当てられず、ギルドは崩壊。ゲームオーバー！`});
            gameState.gameOver = true;
            showModal(evDay);
            return;
        } else {
            generateEnemies(defenseQuest);
            const team = defenseQuest.assigned.map(id => {
                const adv = findAdv(id);
                return adv ? {...adv, id: id} : null;
            }).filter(a => a);
            currentBattle = {
                quest: defenseQuest,
                day: evDay,
                team: team,
                enemies: defenseQuest.enemies.map(e => ({...e})),
                round: 0,
                actions: {},
                phase: 'setup',
                actionIndex: 0,
                combatants: []
            };
            document.getElementById('battleTitle').innerHTML = `防衛戦: ${defenseQuest.desc}`;
            document.getElementById('battleModal').style.display = 'flex';
            renderBattle();
            return;
        }
    }
    checkGameOver();
    showModal(evDay);
}

function renderBattle() {
    if (!currentBattle) return;
    let topHtml = '<div class="battle-top"><h3>防衛戦</h3><div id="battleLog"></div>';
    if (currentBattle.phase === 'setup') {
        topHtml += '<button onclick="startRound()">ラウンド開始</button>';
    } else {
        topHtml += '<button onclick="nextAction()">次の行動</button>';
    }
    topHtml += '</div>';
    let enemiesHtml = '<div class="battle-section"><h3>敵 (上)</h3><div class="battle-enemies">';
    currentBattle.enemies.filter(e => e.hp > 0).forEach(e => {
        const hpPct = (e.hp / e.maxHp) * 100;
        const selectableClass = currentSelectingAdvId ? 'selectable' : '';
        enemiesHtml += `
            <div class="battle-enemy ${selectableClass}" id="div_${e.id}" data-id="${e.id}" ${currentSelectingAdvId ? `onclick="selectEnemyForCurrentAdv('${e.id}')"` : ''}>
                <img src="${e.image}" class="enemy-img" alt="${e.name}">
                ${e.name}
                <div class="progress-bar"><div class="progress-fill hp-fill" style="width:${hpPct}%"></div></div>
                HP ${Math.floor(e.hp)}/${e.maxHp}
            </div>
        `;
    });
    enemiesHtml += '</div></div>';
    let teamHtml = '<div class="battle-section"><h3>チーム (下)</h3><div class="battle-team">';
    currentBattle.team.filter(adv => adv.hp > 0).forEach(adv => {
        const hpPct = (adv.hp / adv.maxHp) * 100;
        const mpPct = (adv.mp / adv.maxMp) * 100;
        let actionHtml = '';
        if (currentBattle.phase === 'setup') {
            const act = currentBattle.actions[adv.id] || {};
            const isAttack = ['physical', 'magic'].includes(act.type);
            const targetName = act.target ? currentBattle.enemies.find(e => e.id === act.target)?.name || '不明' : 'なし';
            const selectingNote = currentSelectingAdvId === adv.id ? '<br><em>(敵をクリックして対象を選択)</em>' : '';
            actionHtml = `
                <button onclick="setAction(${adv.id}, 'physical')">Physical (STR)</button>
                <button onclick="setAction(${adv.id}, 'magic')">Magic (WIS, -10 MP)</button>
                <button onclick="setAction(${adv.id}, 'defense')">Defense</button>
                <br>行動: ${act.type || '未選択'}
                ${isAttack ? `<br>対象: ${targetName}` : ''}
                ${selectingNote}
            `;
        }
        teamHtml += `
            <div class="team-member" id="div_${adv.id}">
                <div class="adventurer-card">
                    <img src="${adv.image}" class="adventurer-img" alt="${adv.name}">
                    ${getNameHtml(adv)}
                    <br>
                    <div id="hp_${adv.id}">HP: <div class="progress-bar"><div class="progress-fill hp-fill" style="width:${hpPct}%"></div></div> ${Math.floor(adv.hp)}/${adv.maxHp}</div>
                    <br>
                    <div id="mp_${adv.id}">MP: <div class="progress-bar"><div class="progress-fill mp-fill" style="width:${mpPct}%"></div></div> ${Math.floor(adv.mp)}/${adv.maxMp}</div>
                </div>
                <div class="actions">${actionHtml}</div>
            </div>
        `;
    });
    teamHtml += '</div></div>';
    document.getElementById('battleContent').innerHTML = topHtml + enemiesHtml + teamHtml;
}

function setAction(advId, type) {
    let act = currentBattle.actions[advId] || {};
    act.type = type;
    if (type === 'defense') act.target = null;
    currentBattle.actions[advId] = act;
    currentSelectingAdvId = (type === 'physical' || type === 'magic') ? advId : null;
    renderBattle();
}

function selectEnemyForCurrentAdv(targetId) {
    if (currentSelectingAdvId) {
        const act = currentBattle.actions[currentSelectingAdvId];
        if (act && (act.type === 'physical' || act.type === 'magic')) {
            act.target = targetId;
        }
        currentSelectingAdvId = null;
    }
    renderBattle();
}

function startRound() {
    currentBattle.enemies.filter(e => e.hp > 0).forEach(e => {
        const aliveAdv = currentBattle.team.filter(a => a.hp > 0);
        if (aliveAdv.length > 0) {
            const randTarget = aliveAdv[Math.floor(Math.random() * aliveAdv.length)];
            e.action = { type: 'physical', target: randTarget.id };
        }
    });
    currentBattle.combatants = [...currentBattle.team.filter(a => a.hp > 0), ...currentBattle.enemies.filter(e => e.hp > 0)];
    currentBattle.combatants.sort((a, b) => getEffectiveStat(b, 'dexterity') - getEffectiveStat(a, 'dexterity'));
    currentBattle.actionIndex = 0;
    currentBattle.phase = 'executing';
    renderBattle();
    addBattleLog(`Round ${currentBattle.round + 1} 開始...`);
}

function nextAction() {
    executeAction();
}

function executeAction() {
    while (currentBattle.actionIndex < currentBattle.combatants.length) {
        const c = currentBattle.combatants[currentBattle.actionIndex];
        if (c.hp <= 0) {
            currentBattle.actionIndex++;
            continue;
        }
        const isPlayer = !c.id.toString().startsWith('enemy_');
        const act = isPlayer ? currentBattle.actions[c.id] : c.action;
        if (!act) {
            currentBattle.actionIndex++;
            continue;
        }
        if (act.type === 'defense') {
            c.defending = true;
            addBattleLog(`${c.name} が防御の構えを取った！`);
        } else {
            let target = null;
            let dmg = 0;
            if (isPlayer) {
                target = currentBattle.enemies.find(e => e.id === act.target);
            } else {
                target = currentBattle.team.find(a => a.id === act.target) || currentBattle.team.filter(a => a.hp > 0)[0];
            }
            if (!target || target.hp <= 0) {
                currentBattle.actionIndex++;
                continue;
            }
            if (act.type === 'physical') {
                dmg = getEffectiveStat(c, 'strength') * (1 + Math.random() * 0.5);
            } else if (act.type === 'magic') {
                if (isPlayer) c.mp = Math.max(0, c.mp - 10);
                dmg = getEffectiveStat(c, 'wisdom') * (1.5 + Math.random() * 0.5);
            }
            let finalDmg = dmg;
            if (target.defending) {
                finalDmg *= 0.5;
                target.defending = false;
            }
            target.hp = Math.max(0, target.hp - finalDmg);
            if (finalDmg > 0) {
                if (act.type === 'physical') {
                    strSound.currentTime = 0;
                    strSound.play();
                } else if (act.type === 'magic') {
                    wisSound.currentTime = 0;
                    wisSound.play();
                }
            }
            const typeStr = act.type === 'physical' ? '物理攻撃' : '魔法攻撃';
            console.log(`${c.name} の ${typeStr}！ ${target.name} に ${Math.floor(finalDmg)} ダメージ！`);
            addBattleLog(`${c.name} の ${typeStr}！ ${target.name} に ${Math.floor(finalDmg)} ダメージ！`);
            const hpPct = (target.hp / target.maxHp) * 100;
            const hpEl = document.getElementById(`hp_${target.id}`);
            if (hpEl) hpEl.innerHTML = `HP: <div class="progress-bar"><div class="progress-fill hp-fill" style="width:${hpPct}%"></div></div> ${Math.floor(target.hp)}/${target.maxHp}`;
            const targetDiv = document.getElementById(`div_${target.id}`);
            if (targetDiv) {
                const isCritical = false; // ← クリティカル判定がなければ false のまま
                showDamagePopup(targetDiv, Math.floor(finalDmg), false, isCritical);
            }
            if (act.type === 'magic' && isPlayer) {
                const mpPct = (c.mp / c.maxMp) * 100;
                const mpEl = document.getElementById(`mp_${c.id}`);
                if (mpEl) mpEl.innerHTML = `MP: <div class="progress-bar"><div class="progress-fill mp-fill" style="width:${mpPct}%"></div></div> ${Math.floor(c.mp)}/${c.maxMp}`;
            }
        }
        currentBattle.actionIndex++;
        const aliveAdv = currentBattle.team.filter(a => a.hp > 0).length;
        const aliveEn = currentBattle.enemies.filter(e => e.hp > 0).length;
        if (aliveAdv === 0) {
            endBattle(false);
            return;
        }
        if (aliveEn === 0) {
            endBattle(true);
            return;
        }
        renderBattle();
        return;
    }
    endRound();
}

function endRound() {
    currentBattle.team.forEach(a => {
        a.defending = false;
        delete currentBattle.actions[a.id];
    });
    currentBattle.enemies.forEach(e => {
        e.defending = false;
        delete e.action;
    });
    currentBattle.round++;
    currentBattle.phase = 'setup';
    renderBattle();
}

function closeBattle() {
    endBattle(false);
}

function endBattle(win) {
    document.getElementById('battleModal').style.display = 'none';
    const q = currentBattle.quest;
    const day = currentBattle.day;
    currentBattle.team.forEach(battleAdv => {
        const origAdv = findAdv(battleAdv.id);
        if (origAdv) {
            origAdv.hp = battleAdv.hp;
            origAdv.mp = battleAdv.mp;
            if (battleAdv.hp <= 0) {
                gameState.reputation = Math.max(-100, gameState.reputation - 10);
                gameState.eventHistory.unshift({day: day, message: `${battleAdv.name} が防衛戦で死亡！ 評判 -10。`});
                const idx = gameState.adventurers.findIndex(a => a.id === battleAdv.id);
                if (idx > -1) gameState.adventurers.splice(idx, 1);
            }
        }
    });
    if (win) {
        let teamLUC = currentBattle.team.reduce((sum, a) => sum + getEffectiveStat(a, 'luck'), 0);
        q.reward = Math.floor(teamLUC * (Math.floor(gameState.reputation) + 1) * 0.5);
        processQuestOutcome(q, day, true, false, q.reward);
    } else {
        gameState.eventHistory.unshift({day: day, message: '防衛戦で全滅！ギルドは陥落しました。ゲームオーバー！'});
        gameState.gameOver = true;
    }
    currentBattle = null;
    showModal(day);
}

function toggleFacilities() {
    document.getElementById('facilitiesModal').style.display = 'flex';
    getFacilitiesContent();


}

function closeFacilities() {
    document.getElementById('facilitiesModal').style.display = 'none';
}

function upgradeFacility(fac) {
    const costs = {blacksmith: [0,1500,4000,8000,15000], tavern: [0,1200,3500,7000,13000], alchemy: [0,2000,5000,10000,18000]};
    const level = gameState.facilities[fac];
    if (level >= 4) {
        alert('最大レベルです');
        return;
    }
    const cost = costs[fac][level + 1];
    if (!spendGold(cost)) return;
    gameState.facilities[fac]++;
    getFacilitiesContent();
    updateDisplays();
}

function getFacilitiesContent() {
    let html = '';
    const names = {blacksmith: '鍛冶屋', tavern: '酒場', alchemy: '錬金工房'};
    for (let f in gameState.facilities) {
        let level = gameState.facilities[f];
        html += `<h3>${names[f]} レベル ${level}</h3>`;
        if (level < 4) {
            const nextCost = {blacksmith: [1500,4000,8000,15000], tavern: [1200,3500,7000,13000], alchemy: [2000,5000,10000,18000]};
            const cost = nextCost[f][level];
            if (cost > 0) html += `<button onclick="upgradeFacility('${f}')">アップグレード (${cost}g)</button><br><br>`;
        }
        if (level > 0) {
            if (f === 'alchemy') {
                html += `
                        <div class="facility-section">
                            <h3>錬金術 Lv${gameState.facilities.alchemy}</h3>
                            <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                                <select id="alchemyIng1" onchange="updateAlchemyPreview()" style="flex: 1; min-width: 140px; padding: 5px;"></select>
                                <select id="alchemyIng2" onchange="updateAlchemyPreview()" style="flex: 1; min-width: 140px; padding: 5px;"></select>
                                <input type="number" id="alchemyQty" value="1" min="1" max="999" onchange="updateAlchemyPreview()" style="width: 80px; padding: 5px;">
                                <button onclick="performAlchemy()" style="padding: 8px 16px; background: #27ae60;">作成</button>
                            </div>
                            <div id="alchemyPreview" style="margin-top: 10px; padding: 12px; background: #e8f5e8; border-radius: 4px; border-left: 4px solid #27ae60; min-height: 60px;"></div>
                        </div>
                    `;
            } else {
                const recipes = f === 'blacksmith' ? blacksmithRecipes : tavernRecipes;
                html += `<h4>${names[f]} 生産</h4><ul>`;
                recipes.forEach((r, j) => {
                    if (r.level > level) return;
                    let canMake = gameState.gold >= r.cost;
                    let matStr = '';
                    if (r.materials && r.materials.length > 0) {
                        r.materials.forEach(m => {
                            let have = gameState.inventory.filter(it => it.name === m.name).length;
                            matStr += `${m.name} x${m.qty} (保有${have}) `;
                            if (have < m.qty) canMake = false;
                        });
                    }
                    html += `<li>${r.name} - ${r.cost}g ${matStr}
                             <button onclick="produce('${f}', ${j})" ${canMake ? '' : 'disabled'}>生産</button></li>`;
                });
                html += `</ul>`;
            }
        }
    }
    document.getElementById('facilitiesContent').innerHTML = html;
    // Add this block at the very end of toggleFacilities(), after the innerHTML is set
    if (document.getElementById('alchemyIng1')) {
        const optionsHtml = getAlchemyMaterialOptions();
        document.getElementById('alchemyIng1').innerHTML = optionsHtml;
        document.getElementById('alchemyIng2').innerHTML = optionsHtml;
        updateAlchemyPreview();  // Show preview immediately (will be empty until selections made)
}

}

function selectMix(slot, idx) {
    if (slot === 1) selectedMix1 = idx;
    else selectedMix2 = idx;
    document.getElementById('mix1').innerHTML = selectedMix1 !== null ? gameState.inventory[selectedMix1].name : 'なし';
    document.getElementById('mix2').innerHTML = selectedMix2 !== null ? gameState.inventory[selectedMix2].name : 'なし';
    document.getElementById('mixBtn').disabled = selectedMix1 === null || selectedMix2 === null || selectedMix1 === selectedMix2;
}



function produce(fac, rid) {
    const recipes = fac === 'blacksmith' ? blacksmithRecipes : tavernRecipes;
    const r = recipes[rid];
    if (!spendGold(r.cost)) return;
    if (r.materials) {
        r.materials.forEach(m => {
            for (let k = gameState.inventory.length - 1; k >= 0; k--) {
                if (gameState.inventory[k].name === m.name && m.qty > 0) {
                    gameState.inventory.splice(k, 1);
                    m.qty--;
                }
            }
        });
    }
    let item = {name: r.name, id: gameState.nextId++};
    if (r.stat) {
        item.stat = r.stat;
        item.bonus = r.bonus;
    } else {
        item.type = 'consumable';
        item.buff = r.buff;
    }
    addToInventory(item,1);
    getFacilitiesContent();
    updateDisplays();
}

function toggleGuildQuests() {
    document.getElementById('guildQuestsModal').style.display = 'flex';
    getGuildQuestsContent();
}

function closeGuildQuests() {
    document.getElementById('guildQuestsModal').style.display = 'none';
}

function getGuildQuestsContent() {
    let html = `<select id="gqType" onchange="updateGQFields()">
        <option value="main">メインクエスト</option>
        <option value="dungeon">ダンジョンクエスト</option>
        <option value="trade">トレードクエスト</option>
    </select><div id="gqFields"></div><button onclick="postGuildQuest()">投稿</button>`;
    document.getElementById('guildQuestsContent').innerHTML = html;
    updateGQFields();
}

function updateGQFields() {
    let type = document.getElementById('gqType').value;
    let html = '';
    if (type === 'main') {
        if (gameState.mainProgress >= mainQuests.length) {
            html = '<p><strong>すべてのメインクエストを完了しました！</strong><br>深淵の王ヴォルガスは倒され、世界に平和が戻った。おめでとう！</p>';
        } else {
            let mq = mainQuests[gameState.mainProgress];
            const requiredRep = mq.repRequired || 0;
            const hasActiveMain = gameState.quests.some(q => q.type === 6);
            const canPost = gameState.reputation >= requiredRep && !hasActiveMain;

            html = `<h4>現在のストーリークエスト</h4>
                    <p>${mq.desc}</p>
                    <p>難易度 ${mq.difficulty} | 報酬 ${mq.reward}g</p>
                    <p>必要評判: ${requiredRep} （現在 ${gameState.reputation}）</p>`;

            if (hasActiveMain) {
                html += '<p style="color:orange;">既にメインクエストが進行中です。完了するまで次の投稿はできません。</p>';
            } else if (gameState.reputation < requiredRep) {
                html += '<p style="color:red;">評判不足です。サイドクエストなどで評判を上げてください。</p>';
            }

            if (canPost) {
                html += '<button onclick="postGuildQuest()">このメインクエストを投稿する</button>';
            }
        }
    } else if (type === 'dungeon') {
        html = `階層: <input type="number" id="dungeonFloor" min="1" value="5">`;
    } else if (type === 'trade') {
        html = `都市: <select id="tradeCity" onchange="updateTradeInfo()">`;
        cities.filter(c => !c.guild).forEach(c => html += `<option value="${c.name}">${c.name}</option>`);
        html += `</select>`;
        html += `<div id="tradeInfo"></div>`;
        html += `数量: <input type="number" id="tradeQty" value="5" min="1">`;
        html += `最大単価: <input type="number" id="tradeMaxPrice" value="0">`;
    }
    document.getElementById('gqFields').innerHTML = html;
    if (type === 'trade') updateTradeInfo();
}

function updateTradeInfo() {
    let cityName = document.getElementById('tradeCity').value;
    let city = cities.find(c => c.name === cityName);
    let info = '';
    if (city && city.items[0]) {
        let it = city.items[0];
        info += `アイテム: ${it.name}<br>価格範囲: ${it.minPrice}~${it.maxPrice}g`;
        let curr = gameState.dailyPrices[cityName] ? gameState.dailyPrices[cityName][it.name] : 'N/A';
        info += `<br>今日の価格: ${curr}g`;
        document.getElementById('tradeMaxPrice').value = it.maxPrice;
    }
    document.getElementById('tradeInfo').innerHTML = info;
}

function postGuildQuest() {
    let type = document.getElementById('gqType').value;
    let q = null;
    let alertMessage = 'ギルドクエストを投稿しました！';

    if (type === 'main') {
        if (gameState.mainProgress >= mainQuests.length) {
            alert('すべてのメインクエストを完了しました！');
            return;
        }

        if (gameState.quests.some(q => q.type === 6)) {
            alert('既にメインクエストが進行中です。現在のメインクエストを完了してください。');
            return;
        }

        let mq = mainQuests[gameState.mainProgress];
        if (gameState.reputation < (mq.repRequired || 0)) {
            alert(`評判が不足しています（必要: ${mq.repRequired || 0} / 現在: ${gameState.reputation}）。`);
            return;
        }

        q = {
            id: gameState.nextId++,
            desc: mq.desc,
            difficulty: mq.difficulty,
            minStrength: mq.minStrength,
            minWisdom: mq.minWisdom,
            minDexterity: mq.minDexterity,
            minLuck: mq.minLuck,
            focusStat: mq.focusStat,
            minFocus: mq.minFocus,
            type: 6,
            reward: mq.reward,
            playerPosted: true,
            daysLeft: 999,
            assigned: [],
            inProgress: false
        };

        alertMessage = 'メインクエストを投稿しました！クエストボードに表示されます。';
    } else if (type === 'dungeon') {
        let floor = parseInt(document.getElementById('dungeonFloor').value) || 1;
        let diff = floor * 12;
        q = {
            id: gameState.nextId++,
            desc: `ダンジョン ${floor}階探索`,
            difficulty: diff,
            minStrength: diff * 1.2,
            minWisdom: diff * 0.8,
            minDexterity: diff * 1.5,
            minLuck: diff * 0.5,
            focusStat: "dexterity",
            minFocus: diff * 2,
            type: 7,
            reward: floor * 300,
            playerPosted: true,
            floor: floor,
            daysLeft: 999,
            assigned: [],
            inProgress: false
        };
    } else if (type === 'trade') {
        let cityName = document.getElementById('tradeCity').value;
        let city = cities.find(c => c.name === cityName);
        let itemName = city.items[0].name;
        let qty = parseInt(document.getElementById('tradeQty').value) || 1;
        let maxPrice = parseInt(document.getElementById('tradeMaxPrice').value) || city.items[0].maxPrice;
        q = {
            id: gameState.nextId++,
            desc: `${cityName}で${itemName} ${qty}個購入 (最大${maxPrice}g/個)`,
            difficulty: 1,
            minDexterity: 5,
            minLuck: 5,
            focusStat: "trade",
            minFocus: 10,
            type: 8,
            reward: 0,
            playerPosted: true,
            tradeData: {city: cityName, item: itemName, qty: qty, maxPrice: maxPrice},
            daysLeft: 999,
            assigned: [],
            inProgress: false
        };
    }

    if (q) {
        gameState.quests.push(q);
        updateDisplays();
        alert(alertMessage);
        closeGuildQuests();  // オプション: 投稿後にモーダルを閉じる
    }
}

function toggleShop() {
    const modal = document.getElementById('shopModal');
    modal.style.display = 'flex';
    document.getElementById('shopContent').innerHTML = getShopContent();
}

function closeShop() {
    document.getElementById('shopModal').style.display = 'none';
}

function toggleCharacters() {
    document.getElementById('charactersModal').style.display = 'flex';
    currentCharIndex = 0;
    renderCurrentCharacter();
}

function closeCharacters() {
    document.getElementById('charactersModal').style.display = 'none';
}

function toggleNPCs() {
    document.getElementById('npcsModal').style.display = 'flex';
    document.getElementById('npcsContent').innerHTML = getNPCsContent();
}

function closeNPCs() {
    document.getElementById('npcsModal').style.display = 'none';
}

function getNPCsContent() {
    let html = '<h3>発見したNPC</h3><ul>';
    gameState.discoveredNPCs.forEach(idx => {
        const name = discoveryNPCs[idx];
        html += `<li>${name} <button onclick="receiveSideQuest(${idx})">サイドクエスト受注</button></li>`;
    });
    html += '</ul>';
    if (gameState.discoveredNPCs.length === 0) html += '<p>まだNPCを発見していません。発見クエストを成功させてください。</p>';
    return html;
}

function useSpecificPotion(charIndex, itemId) {
    const perms = gameState.adventurers.filter(a => !a.temp);
    const adv = perms[charIndex];
    if (!adv) return;

    const idx = gameState.inventory.findIndex(i => i.id === itemId);
    if (idx === -1) return;

    const potion = gameState.inventory[idx];
    if (potion.type !== 'potion') return;

    if (potion.restore === 'hp') {
        adv.hp = Math.min(adv.maxHp, adv.hp + potion.amount);
    } else if (potion.restore === 'mp') {
        adv.mp = Math.min(adv.maxMp, adv.mp + potion.amount);
    }

    gameState.inventory.splice(idx, 1);
    renderCurrentCharacter();
}

function receiveSideQuest(idx) {
    const existing = gameState.quests.find(q => q.side && q.npcIdx === idx);
    if (existing) {
        alert('このNPCのサイドクエストは既に受注中です。');
        return;
    }
    const sq = generateSideQuest(idx);
    gameState.quests.push(sq);
    updateDisplays();
    alert(`${discoveryNPCs[idx]}からサイドクエストを受注しました！`);
}

function getNameHtml(adv) {
    if (!adv || adv.primary === undefined) return adv.name;
    const colors = ['#ff0000', '#0000ff', '#00ff00', '#ffff00'];
    const color = colors[adv.primary];
    return `<span style="color:${color}; font-weight:bold;">${adv.name}</span>`;
}

function renderCurrentCharacter() {
    const perms = gameState.adventurers.filter(a => !a.temp);
    if (perms.length === 0) {
        document.getElementById('charactersContent').innerHTML = '<p>恒久的な冒険者がいません。</p>';
        return;
    }
    if (currentCharIndex >= perms.length || currentCharIndex < 0) currentCharIndex = 0;
    const adv = perms[currentCharIndex];
    const eff = {
        strength: getEffectiveStat(adv, 'strength'),
        wisdom: getEffectiveStat(adv, 'wisdom'),
        dexterity: getEffectiveStat(adv, 'dexterity'),
        luck: getEffectiveStat(adv, 'luck')
    };
    const expNeeded = adv.level * 100;
    const expPct = Math.min(100, (adv.exp / expNeeded) * 100 || 0);
    const hpPct = (adv.hp / adv.maxHp) * 100 || 0;
    const mpPct = (adv.mp / adv.maxMp) * 100 || 0;
    const hpPotCount = gameState.inventory.filter(it => it.name === 'HPポーション').length;
    const mpPotCount = gameState.inventory.filter(it => it.name === 'MPポーション').length;
    let html = `<div class="char-nav">
        <button onclick="prevChar()">‹ 前</button>
        <span>${currentCharIndex + 1} / ${perms.length}</span>
        <button onclick="nextChar()">次 ›</button>
    </div>`;
    html += `<h2>${getNameHtml(adv)} Lv ${adv.level}</h2>`;
    html += `<img src="${adv.image}" style="width:140px; height:140px; object-fit:contain; border-radius:8px; background:#fff; display:block; margin:10px auto;">`;
    html += `<p><strong>ステータス（装備・バフ込み）</strong></p><ul>`;
    html += `<li>筋力: ${eff.strength} (ベース ${adv.strength})</li>`;
    html += `<li>知恵: ${eff.wisdom} (ベース ${adv.wisdom})</li>`;
    html += `<li>敏捷: ${eff.dexterity} (ベース ${adv.dexterity})</li>`;
    html += `<li>運: ${eff.luck} (ベース ${adv.luck})</li>`;
    html += `</ul>`;
    html += `<div class="progress-bar"><div class="progress-fill exp-fill" style="width:${expPct}%"></div></div> EXP ${adv.exp}/${expNeeded}<br>`;
    html += `<div class="progress-bar"><div class="progress-fill hp-fill" style="width:${hpPct}%"></div></div> HP ${adv.hp}/${adv.maxHp}<br>`;
    html += `<div class="progress-bar"><div class="progress-fill mp-fill" style="width:${mpPct}%"></div></div> MP ${adv.mp}/${adv.maxMp}<br><br>`;
    if (adv.buffs && adv.buffs.length > 0) {
        html += `<p><strong>アクティブバフ</strong></p><ul>`;
        adv.buffs.forEach(b => {
            const bonus = b.percent ? `${b.bonus}%` : `+${b.bonus}`;
            const target = b.stat ? statFull[b.stat] : b.type;
            html += `<li>${bonus} ${target}（残り${b.daysLeft}日）</li>`;
        });
        html += `</ul>`;
    }
    html += `<p><strong>装備（最大2）</strong></p><ul>`;
    if (adv.equipment.length === 0) html += `<li>なし</li>`;
    adv.equipment.forEach((eq, i) => {
        html += `<li>${eq.name} (+${eq.bonus} ${statFull[eq.stat]})
                 <button class="cancel-btn" onclick="removeFromChar(${currentCharIndex}, ${i})">解除</button></li>`;
    });
    html += `</ul>`;
    const equippable = gameState.inventory.filter(it => it.stat && adv.equipment.length < 2 && (it.qty || 1) > 0);
    if (equippable.length > 0) {
        html += `<p><strong>装備可能アイテム</strong></p><ul>`;
        equippable.forEach(it => {
        html += `<li>${it.name} x${it.qty || 1} (+${it.bonus} ${statFull[it.stat]}) 
            <button onclick="equipToChar(${currentCharIndex}, ${it.id})">装備</button></li>`;        });
        html += `</ul>`;
    }
    // Replace with:
    const potions = gameState.inventory.filter(it => it.type === 'potion' && (it.qty || 1) > 0);
    if (potions.length > 0) {
        html += `<p><strong>ポーション</strong></p><ul>`;
        potions.forEach(it => {
            const target = it.restore === 'hp' ? `HP +${it.amount}` : `MP +${it.amount}`;
            const safeName = it.name.replace(/'/g, "\\'");
            html += `<li>${it.name} x${it.qty || 1} (${target}) <button onclick="usePotionOnChar(${currentCharIndex}, '${safeName}')">使用</button></li>`;
        });
        html += `</ul>`;
    }
    const consumables = gameState.inventory.filter(it => it.type === 'consumable');
    if (consumables.length > 0) {
        html += `<p><strong>消費アイテム</strong></p><ul>`;
        consumables.forEach(it => {
            const bonus = it.buff.percent ? `${it.buff.bonus}%` : `+${it.buff.bonus}`;
            const target = it.buff.stat ? statFull[it.buff.stat] : it.buff.type;
            html += `<li>${it.name} (${bonus} ${target} ${it.buff.days}日)
                     <button onclick="useConsumable(${currentCharIndex}, ${it.id})">使用</button></li>`;
        });
        html += `</ul>`;
    }
    html += `<br><hr>`;
    if (adv.busy) {
        html += `<p style="color:red;">クエスト中 - 解雇不可</p>`;
    } else {
        html += `<button style="background:#e74c3c; color:white; padding:10px; border:none; border-radius:4px; cursor:pointer;"
                 onclick="firePerm(${currentCharIndex})">この冒険者を解雇</button>`;
    }
    document.getElementById('charactersContent').innerHTML = html;
}

function prevChar() {
    const perms = gameState.adventurers.filter(a => !a.temp);
    if (perms.length === 0) return;
    currentCharIndex = (currentCharIndex - 1 + perms.length) % perms.length;
    renderCurrentCharacter();
}

function nextChar() {
    const perms = gameState.adventurers.filter(a => !a.temp);
    if (perms.length === 0) return;
    currentCharIndex = (currentCharIndex + 1) % perms.length;
    renderCurrentCharacter();
}

function dragLeave(e){
    if(e.currentTarget.classList.contains('quest-card')){
        e.currentTarget.classList.remove('drag-over');
    }
}

function allowDrop(e) {
    e.preventDefault();
    if (e.currentTarget.classList.contains('quest-card')) {
        e.currentTarget.classList.add('drag-over');
    }
}

function dragLeave(e) {
    if (e.currentTarget.classList.contains('quest-card')) {
        e.currentTarget.classList.remove('drag-over');
    }
}

function drop(e) {
    e.preventDefault();
    if (e.currentTarget.classList.contains('quest-card')) {
        e.currentTarget.classList.remove('drag-over');
        const questId = parseInt(e.currentTarget.dataset.questId);
        if (draggedAdvId !== null && questId !== undefined) {
            assign(questId, parseInt(draggedAdvId));
        }
        draggedAdvId = null;
    }
}

document.addEventListener('dragstart', e => {
    const card = e.target.closest('.adventurer-card');
    if (card) {
        draggedAdvId = card.dataset.advId;
        card.classList.add('dragging');
        // Optional: for better browser compatibility
        e.dataTransfer.setData('text/plain', draggedAdvId);
    }
});

document.addEventListener('dragend', e => {
    const card = e.target.closest('.adventurer-card');
    if (card) {
        card.classList.remove('dragging');
    }
    draggedAdvId = null; // Reset on end
});

startDay();

document.getElementById('bgm').volume = 0.3;
let audioPlayed = false;
document.addEventListener('click', function() {
    if (!audioPlayed) {
        document.getElementById('bgm').play().catch(e => console.log('BGM再生エラー:', e));
        audioPlayed = true;
    }
}, { once: true });