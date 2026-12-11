import { Card4RDef, CraftIdea, EcoQuizQuestion, FacilityHotspot, FinalReviewQuestion, FlowStep, M1Question, M2JudgeQuestion, M3Stage, M4SortBin, MissionMeta, SortCategory, SortItemDef, TownRole, TownScene, WhyQuestion } from './types';

export const MUNICIPALITY_NOTICE_HTML =
  '※ このゲームでは、<ruby>学習用<rt>がくしゅうよう</rt></ruby>のモデル<ruby>市<rt>し</rt></ruby>の<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>で<ruby>遊<rt>あそ</rt></ruby>ぶよ。ゴミの<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>は、<ruby>住<rt>す</rt></ruby>んでいる<ruby>市<rt>し</rt></ruby>や<ruby>町<rt>まち</rt></ruby>によってちがうことがあります。';

/** localRule=true の品目に共通で表示する文 */
export const LOCAL_RULE_HTML =
  'このゴミは、<ruby>住<rt>す</rt></ruby>んでいる<ruby>市<rt>し</rt></ruby>や<ruby>町<rt>まち</rt></ruby>によって<ruby>出<rt>だ</rt></ruby>し<ruby>方<rt>かた</rt></ruby>がちがうよ。<ruby>市役所<rt>しやくしょ</rt></ruby>のゴミ<ruby>分別表<rt>ぶんべつひょう</rt></ruby>を<ruby>調<rt>しら</rt></ruby>べてみよう！';

/** 分別を扱うミッション・体験の最初に一言で示す地域差の注意（ユーザーの指定文言） */
export const LOCAL_FIRST_HTML =
  'ゴミの<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>は、<ruby>住<rt>す</rt></ruby>んでいるまちによってちがうよ。ここでは<ruby>学習用<rt>がくしゅうよう</rt></ruby>の<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>で<ruby>練習<rt>れんしゅう</rt></ruby>しよう！';

/** 分別区分の子ども向け表示名（ruby付きHTML） */
export const SORT_CATEGORY_LABELS: Record<SortCategory, string> = {
  burnable: 'もやすゴミ',
  nonburnable: 'もやさないゴミ',
  plastic: 'プラスチック<ruby>資源<rt>しげん</rt></ruby>',
  pet: 'PETボトル',
  metal: 'かんなどの<ruby>金属資源<rt>きんぞくしげん</rt></ruby>',
  glass: 'びんなどのガラス<ruby>資源<rt>しげん</rt></ruby>',
  paper: '<ruby>紙<rt>かみ</rt></ruby>の<ruby>資源<rt>しげん</rt></ruby>',
  hazardous: '<ruby>危険<rt>きけん</rt></ruby>・<ruby>有害<rt>ゆうがい</rt></ruby>ごみ',
  bulky: '<ruby>大型<rt>おおがた</rt></ruby>ゴミ・<ruby>粗大<rt>そだい</rt></ruby>ゴミ',
  local_rule: '<ruby>地域<rt>ちいき</rt></ruby>のルールを<ruby>確認<rt>かくにん</rt></ruby>',
};

export const FOUR_R_PRINCIPLE_HTML =
  '4Rは、ゴミを<ruby>減<rt>へ</rt></ruby>らすための4つの<ruby>工夫<rt>くふう</rt></ruby>だよ。3Rでは、リデュース、リユース、リサイクルの<ruby>順<rt>じゅん</rt></ruby>に<ruby>考<rt>かんが</rt></ruby>えることが<ruby>大切<rt>たいせつ</rt></ruby>だよ。リフューズも、ゴミを<ruby>生<rt>う</rt></ruby>まないための<ruby>工夫<rt>くふう</rt></ruby>だね！';

// ---------- ナビキャラ（6人の案内役） ----------
export const NAVI_PATHS: Record<string, string> = {
  groupStart: 'assets/navi/group-start-dash.webp',
  groupCelebration: 'assets/navi/group-celebration.webp',
  riku: 'assets/navi/riku-07-encouraging.webp',
  sora: 'assets/navi/sora-07-encouraging.webp',
  kai: 'assets/navi/kai-07-encouraging.webp',
  saku: 'assets/navi/saku-07-encouraging.webp',
  tsuki: 'assets/navi/tsuki-07-encouraging.webp',
  nami: 'assets/navi/nami-07-encouraging.webp',
};

export const NAVI_NAMES: Record<string, string> = {
  riku: 'りく',
  sora: 'そら',
  kai: 'かい',
  saku: 'さく',
  tsuki: 'つき',
  nami: 'なみ',
};

/** 画面ごとの担当ナビ（ミッション1〜5＋ミニゲーム＋クイズ＋ハブ） */
export const NAVI_GUIDES: Record<string, string> = {
  mission1: 'sora',
  mission2: 'saku',
  mission3: 'riku',
  mission4: 'tsuki',
  mission5: 'nami',
  minigame_pet: 'kai',
  minigame_crane: 'sora',
  eco_quiz: 'kai',
  town_challenge: 'nami',
  final_review: 'sora',
};

/** ミッションクリア時の担当ナビのひとこと（短い問いかけ＋認める言葉） */
export const NAVI_CLEAR_LINES: Record<number, string> = {
  1: 'へらす<ruby>工夫<rt>くふう</rt></ruby>、ばっちり！ つぎは なにする？',
  2: 'まだ<ruby>使<rt>つか</rt></ruby>えるものを<ruby>大切<rt>たいせつ</rt></ruby>にできたね！ すごいじゃん！',
  3: '<ruby>分別<rt>ぶんべつ</rt></ruby>、かんぺき！ つぎは なにする？',
  4: 'コンボ、すごかったよ！ できてる。すごいじゃん！',
  5: 'ゴミのゆくえ、さいごまで<ruby>見<rt>み</rt></ruby>られたね！ すごいじゃん！',
};

export const SPRITE_PATHS: Record<string, string> = {
  guide: 'assets/sprites/guide_char.png',
  pet: 'assets/sprites/item_pet_bottle.png',
  can: 'assets/sprites/item_can.png',
  food: 'assets/sprites/item_food_waste.png',
  paper: 'assets/sprites/item_paper.png',
  mybag: 'assets/sprites/item_mybag.png',
  plastic_bag: 'assets/sprites/item_plastic_bag.png',
  refill: 'assets/sprites/item_refill.png',
  shampoo_bottle: 'assets/sprites/item_shampoo_bottle.png',
  glass_jar: 'assets/sprites/item_glass_jar.png',
  reused_jar: 'assets/sprites/item_reused_jar.png',
  cardboard_box: 'assets/sprites/item_cardboard_box.png',
  craft_robot: 'assets/sprites/item_craft_robot.png',
  shirt: 'assets/sprites/item_shirt.png',
  recycled_goods: 'assets/sprites/item_recycled_goods.png',
  glass_bottle: 'assets/sprites/item_glass_bottle.png',
  milk_carton: 'assets/sprites/item_milk_carton.png',
  food_tray: 'assets/sprites/item_food_tray.png',
  steel_can: 'assets/sprites/item_steel_can.png',
  fish_veggie: 'assets/sprites/item_fish_veggie.png',
  fallen_leaves: 'assets/sprites/item_fallen_leaves.png',
  dirty_tissue: 'assets/sprites/item_dirty_tissue.png',
  chopsticks: 'assets/sprites/item_chopsticks.png',
  old_cloth: 'assets/sprites/item_old_cloth.png',
  snack_wrapper: 'assets/sprites/item_snack_wrapper.png',
};

export const BG_PATHS: Record<string, string> = {
  facility: 'assets/backgrounds/facility_exterior.webp',
  shop: 'assets/backgrounds/shop_interior.webp',
  home: 'assets/backgrounds/home_room.webp',
  sorting: 'assets/backgrounds/sorting_station.webp',
  processing: 'assets/backgrounds/processing_hall.webp',
};

export const MISSIONS: MissionMeta[] = [
  {
    id: 1,
    titleHtml: 'ゴミを<ruby>減<rt>へ</rt></ruby>らそう',
    subtitleHtml: 'リフューズ・リデュース',
    icon: '🛍️',
    stampLabelHtml: 'へらす',
  },
  {
    id: 2,
    titleHtml: 'もう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>おう',
    subtitleHtml: 'リユース',
    icon: '✨',
    stampLabelHtml: 'リユース',
  },
  {
    id: 3,
    titleHtml: 'ゴミを<ruby>分<rt>わ</rt></ruby>けよう',
    subtitleHtml: '<ruby>分別<rt>ぶんべつ</rt></ruby>ステーション',
    icon: '♻️',
    stampLabelHtml: 'ぶんべつ',
  },
  {
    id: 4,
    titleHtml: 'コンベアに<ruby>挑戦<rt>ちょうせん</rt></ruby>',
    subtitleHtml: '<ruby>仕分<rt>しわ</rt></ruby>けチャレンジ',
    icon: '🌈',
    stampLabelHtml: 'しわけ',
  },
  {
    id: 5,
    titleHtml: 'ゴミのゆくえを<ruby>追<rt>お</rt></ruby>おう',
    subtitleHtml: '<ruby>焼却<rt>しょうきゃく</rt></ruby>・リサイクル',
    icon: '🏭',
    stampLabelHtml: 'ゆくえ',
  },
];

export const CARDS_4R: Card4RDef[] = [
  {
    id: 'refuse',
    en: 'REFUSE',
    kana: 'リフューズ',
    actionHtml: '<ruby>断<rt>ことわ</rt></ruby>る',
    descHtml: 'いらないレジ<ruby>袋<rt>ぶくろ</rt></ruby>などを<ruby>断<rt>ことわ</rt></ruby>って、ゴミをふやさないこと。',
    color: '#c98454',
    spriteKey: 'mybag',
  },
  {
    id: 'reduce',
    en: 'REDUCE',
    kana: 'リデュース',
    actionHtml: '<ruby>減<rt>へ</rt></ruby>らす',
    descHtml: 'つめかえ<ruby>用<rt>よう</rt></ruby>をえらぶなどして、ゴミそのものを<ruby>減<rt>へ</rt></ruby>らすこと。',
    color: '#bfa048',
    spriteKey: 'refill',
  },
  {
    id: 'reuse',
    en: 'REUSE',
    kana: 'リユース',
    actionHtml: '<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>う',
    descHtml: '<ruby>空<rt>あ</rt></ruby>きびんや<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>など、まだ<ruby>使<rt>つか</rt></ruby>えるものを<ruby>捨<rt>す</rt></ruby>てずに<ruby>活用<rt>かつよう</rt></ruby>すること。',
    color: '#639eb5',
    spriteKey: 'reused_jar',
  },
  {
    id: 'recycle',
    en: 'RECYCLE',
    kana: 'リサイクル',
    actionHtml: '<ruby>再生利用<rt>さいせいりよう</rt></ruby>する',
    descHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミを<ruby>選別<rt>せんべつ</rt></ruby>・<ruby>加工<rt>かこう</rt></ruby>して、<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にすること。',
    color: '#5b9a6b',
    spriteKey: 'recycled_goods',
  },
];

export const FACILITY_HOTSPOTS: FacilityHotspot[] = [
  {
    id: 'entrance',
    screen: 'hub',
    xPct: 37,
    yPct: 44,
    labelHtml: '🚛 <ruby>搬入口<rt>はんにゅうこう</rt></ruby>',
    factHtml: 'まちから<ruby>集<rt>あつ</rt></ruby>めたゴミが、ごみ<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>でここに<ruby>運<rt>はこ</rt></ruby>びこまれるよ！ここから<ruby>処理場<rt>しょりじょう</rt></ruby>の<ruby>中<rt>なか</rt></ruby>へすすむんだ。',
  },
  {
    id: 'pit',
    screen: 'hub',
    xPct: 32,
    yPct: 36,
    labelHtml: '🕳️ ごみピット',
    factHtml: '<ruby>運<rt>はこ</rt></ruby>ばれてきたもやすゴミを、ためておくおおきな<ruby>穴<rt>あな</rt></ruby>だよ。ここにためて、クレーンで<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ぶんだ。',
  },
  {
    id: 'crane',
    screen: 'hub',
    xPct: 79,
    yPct: 44,
    labelHtml: '🏗️ ごみクレーン',
    factHtml: 'ピットのゴミを大きなクレーンでつかんで、まぜて、<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ぶよ。まぜると<ruby>燃<rt>も</rt></ruby>え<ruby>方<rt>かた</rt></ruby>が<ruby>安定<rt>あんてい</rt></ruby>するんだ。',
  },
  {
    id: 'solar',
    screen: 'hub',
    xPct: 77,
    yPct: 36,
    labelHtml: '☀️ ソーラーパネル',
    factHtml: '<ruby>太陽<rt>たいよう</rt></ruby>の<ruby>光<rt>ひかり</rt></ruby>で<ruby>電気<rt>でんき</rt></ruby>をつくって、<ruby>処理場<rt>しょりじょう</rt></ruby>の<ruby>機械<rt>きかい</rt></ruby>をうごかしているよ！（この<ruby>施設<rt>しせつ</rt></ruby>だけのとくちょうだよ）',
  },
  {
    id: 'chimney',
    screen: 'hub',
    xPct: 70,
    yPct: 28,
    labelHtml: '☁️ クリーン<ruby>煙突<rt>えんとつ</rt></ruby>',
    factHtml: 'けむりは、<ruby>排<rt>はい</rt></ruby>ガス<ruby>処理<rt>しょり</rt></ruby>の<ruby>設備<rt>せつび</rt></ruby>できれいにしてから、<ruby>煙突<rt>えんとつ</rt></ruby>から<ruby>空<rt>そら</rt></ruby>へだしているんだ！',
  },
  {
    id: 'air_pipe',
    screen: 'sorting',
    xPct: 14,
    yPct: 33,
    labelHtml: '🌀 <ruby>換気<rt>かんき</rt></ruby>パイプ',
    factHtml: '<ruby>分別<rt>ぶんべつ</rt></ruby>ステーションの<ruby>空気<rt>くうき</rt></ruby>をきれいにたもつ<ruby>大切<rt>たいせつ</rt></ruby>なパイプだよ！',
  },
  {
    id: 'sort_line',
    screen: 'sorting',
    xPct: 45,
    yPct: 45,
    labelHtml: '🔍 <ruby>資源選別設備<rt>しげんせんべつせつび</rt></ruby>',
    factHtml: '<ruby>集<rt>あつ</rt></ruby>めた<ruby>資源<rt>しげん</rt></ruby>ゴミを、<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けなおす<ruby>設備<rt>せつび</rt></ruby>だよ。ちがうものがまざると、リサイクルしにくくなるんだ。',
  },
  {
    id: 'press',
    screen: 'sorting',
    xPct: 72,
    yPct: 50,
    labelHtml: '🗜️ <ruby>圧縮設備<rt>あっしゅくせつび</rt></ruby>',
    factHtml: '<ruby>選別<rt>せんべつ</rt></ruby>した<ruby>資源<rt>しげん</rt></ruby>をぎゅっと<ruby>圧縮<rt>あっしゅく</rt></ruby>して、<ruby>運<rt>はこ</rt></ruby>びやすくする<ruby>設備<rt>せつび</rt></ruby>だよ。ペットボトルは<ruby>圧縮<rt>あっしゅく</rt></ruby>してベール（かたまり）にするよ。',
  },
  {
    id: 'furnace_window',
    screen: 'processing',
    xPct: 18,
    yPct: 34,
    labelHtml: '🔥 <ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>',
    factHtml: 'もやすゴミをとても<ruby>高<rt>たか</rt></ruby>い<ruby>温度<rt>おんど</rt></ruby>でもやして、ゴミの<ruby>量<rt>りょう</rt></ruby>をぐんと<ruby>減<rt>へ</rt></ruby>らすよ！',
  },
  {
    id: 'heat_recovery',
    screen: 'processing',
    xPct: 38,
    yPct: 40,
    labelHtml: '♨️ <ruby>熱回収設備<rt>ねつかいしゅうせつび</rt></ruby>',
    factHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やしたときの<ruby>熱<rt>ねつ</rt></ruby>を<ruby>集<rt>あつ</rt></ruby>めて、<ruby>蒸気<rt>じょうき</rt></ruby>をつくる<ruby>設備<rt>せつび</rt></ruby>だよ。<ruby>施設<rt>しせつ</rt></ruby>によっては、この<ruby>蒸気<rt>じょうき</rt></ruby>で<ruby>電気<rt>でんき</rt></ruby>をつくったり、おゆをわかしたりするよ。',
  },
  {
    id: 'exhaust',
    screen: 'processing',
    xPct: 58,
    yPct: 36,
    labelHtml: '🌫️ <ruby>排<rt>はい</rt></ruby>ガス<ruby>処理設備<rt>しょりせつび</rt></ruby>',
    factHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やすと、けむりやガスが<ruby>出<rt>で</rt></ruby>るよ。ここでは、<ruby>薬品<rt>やくひん</rt></ruby>やろ過などの<ruby>設備<rt>せつび</rt></ruby>で、けむりに<ruby>含<rt>ふく</rt></ruby>まれるよごれなどを<ruby>取<rt>と</rt></ruby>りのぞいているんだ。',
  },
  {
    id: 'ash_out',
    screen: 'processing',
    xPct: 78,
    yPct: 55,
    labelHtml: '🪨 <ruby>灰<rt>はい</rt></ruby>の<ruby>搬出設備<rt>はんしゅつせつび</rt></ruby>',
    factHtml: 'もやしたあとに<ruby>残<rt>のこ</rt></ruby>った<ruby>灰<rt>はい</rt></ruby>などを、<ruby>外<rt>そと</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>び<ruby>出<rt>だ</rt></ruby>す<ruby>設備<rt>せつび</rt></ruby>だよ。<ruby>灰<rt>はい</rt></ruby>などは、<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ばれることがあるよ。',
  },
  {
    id: 'recycle_press',
    screen: 'sorting',
    xPct: 82,
    yPct: 34,
    labelHtml: '⚙️ <ruby>選別<rt>せんべつ</rt></ruby>・<ruby>加工機<rt>かこうき</rt></ruby>',
    factHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミを<ruby>種類<rt>しゅるい</rt></ruby>ごとにわけ、つぶして<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にするよ！',
  },
];

export const SORT_ITEMS_CATALOG: Record<string, SortItemDef> = {
  // ===== PETボトル =====
  pet: {
    id: 'pet',
    nameHtml: 'ペットボトル',
    plainName: 'ペットボトル',
    spriteKey: 'pet',
    category: 'pet',
    isPetBottle: true,
    hintHtml: '♻️ ペットボトルは<strong>PETボトル</strong>として<ruby>集<rt>あつ</rt></ruby>めるよ！あたらしいボトルや<ruby>服<rt>ふく</rt></ruby>にうまれかわるよ。',
    whyHtml: 'ペットボトルは、きれいに<ruby>集<rt>あつ</rt></ruby>めると<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>になる<ruby>資源<rt>しげん</rt></ruby>だよ！',
    prepHtml: 'キャップとラベルを<ruby>外<rt>はず</rt></ruby>して、<ruby>中<rt>なか</rt></ruby>をすすごう。',
    reasonHtml: '<ruby>飲料用<rt>いんりょうよう</rt></ruby>のペットボトルは、<ruby>識別表示<rt>しきべつひょうじ</rt></ruby>マークを<ruby>確認<rt>かくにん</rt></ruby>して、きれいに<ruby>集<rt>あつ</rt></ruby>めるとリサイクルできるよ。',
    pitfallHtml: 'シャンプーや<ruby>洗剤<rt>せんざい</rt></ruby>の<ruby>容器<rt>ようき</rt></ruby>は、ペットボトルと<ruby>同<rt>おな</rt></ruby>じ<ruby>形<rt>かたち</rt></ruby>でもペットボトルじゃないよ。マークを<ruby>見<rt>み</rt></ruby>てみよう。あぶらがついたものや、とくべつな<ruby>調味料<rt>ちょうみりょう</rt></ruby>の<ruby>容器<rt>ようき</rt></ruby>には<ruby>例外<rt>れいがい</rt></ruby>もあるよ。',
  },

  // ===== プラスチックの容器（PETボトルとまちがえやすいもの） =====
  shampoo_bottle: {
    id: 'shampoo_bottle',
    nameHtml: 'シャンプーの<ruby>容器<rt>ようき</rt></ruby>',
    plainName: 'シャンプーの容器',
    spriteKey: 'shampoo_bottle',
    category: 'plastic',
    hintHtml: '🧴 シャンプーなどの<ruby>容器<rt>ようき</rt></ruby>は、<ruby>飲料用<rt>いんりょうよう</rt></ruby>のペットボトルとはべつのものだよ。',
    whyHtml: 'シャンプーや<ruby>洗剤<rt>せんざい</rt></ruby>の<ruby>容器<rt>ようき</rt></ruby>は、プラスチックの<ruby>容器包装<rt>ようきほうそう</rt></ruby>の<ruby>仲間<rt>なかま</rt></ruby>だよ。<ruby>飲料用<rt>いんりょうよう</rt></ruby>のペットボトルとは<ruby>別<rt>べつ</rt></ruby>に<ruby>集<rt>あつ</rt></ruby>めるんだ。',
    prepHtml: '<ruby>中身<rt>なかみ</rt></ruby>を<ruby>使<rt>つか</rt></ruby>いきって、<ruby>中<rt>なか</rt></ruby>をかるくすすごう。',
    reasonHtml: 'プラスチックの<ruby>容器<rt>ようき</rt></ruby>は、ペットボトルとは<ruby>素材<rt>そざい</rt></ruby>やリサイクルの<ruby>方法<rt>ほうほう</rt></ruby>が<ruby>違<rt>ちが</rt></ruby>うよ。',
    pitfallHtml: '<ruby>形<rt>かたち</rt></ruby>はにているけれど、<ruby>飲<rt>の</rt></ruby>み<ruby>物<rt>もの</rt></ruby>のペットボトルとは<ruby>素材<rt>そざい</rt></ruby>や<ruby>用途<rt>ようと</rt></ruby>が<ruby>違<rt>ちが</rt></ruby>うよ。<ruby>識別<rt>しきべつ</rt></ruby>マークを<ruby>見<rt>み</rt></ruby>てみよう！',
  },

  // ===== 缶などの金属資源 =====
  can: {
    id: 'can',
    nameHtml: 'あきかん（アルミかん）',
    plainName: 'あきかん',
    spriteKey: 'can',
    category: 'metal',
    hintHtml: '♻️ あきかん（アルミかん）は<strong><ruby>金属資源<rt>きんぞくしげん</rt></ruby></strong>だよ！とかしてまた<ruby>新<rt>あたら</rt></ruby>しいかんにできるよ。',
    whyHtml: 'あきかんは、とかすとまた<ruby>新<rt>あたら</rt></ruby>しいかんにうまれかわる<ruby>資源<rt>しげん</rt></ruby>だよ！',
    prepHtml: '<ruby>中<rt>なか</rt></ruby>をかるくすすいでから<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: 'アルミは、とかすとまたかんの<ruby>材料<rt>ざいりょう</rt></ruby>になるよ。',
    pitfallHtml: 'アルミかんとスチールかんは、べつの<ruby>種類<rt>しゅるい</rt></ruby>だよ。スチールかんは<ruby>鉄<rt>てつ</rt></ruby>でできていて、じしゃくにつくよ。',
  },
  steel_can: {
    id: 'steel_can',
    nameHtml: 'スチールかん（<ruby>缶詰<rt>かんづめ</rt></ruby>のかん）',
    plainName: 'スチールかん',
    spriteKey: 'steel_can',
    category: 'metal',
    hintHtml: '♻️ <ruby>缶詰<rt>かんづめ</rt></ruby>などのスチールかんは<strong><ruby>金属資源<rt>きんぞくしげん</rt></ruby></strong>だよ！<ruby>鉄<rt>てつ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にうまれかわるよ。',
    whyHtml: 'スチールかんは、<ruby>鉄<rt>てつ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にうまれかわる<ruby>資源<rt>しげん</rt></ruby>だよ！',
    prepHtml: '<ruby>中<rt>なか</rt></ruby>をかるくすすいでから<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: 'スチールかんは<ruby>鉄<rt>てつ</rt></ruby>でできているよ。とかすとまた<ruby>鉄<rt>てつ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>になるよ。',
    pitfallHtml: 'アルミかんとスチールかんは、べつの<ruby>種類<rt>しゅるい</rt></ruby>だよ。じしゃくにつくほうがスチールかんだよ。',
  },

  // ===== びんなどのガラス資源 =====
  glass_bottle: {
    id: 'glass_bottle',
    nameHtml: 'あきびん（ガラスびん）',
    plainName: 'あきびん',
    spriteKey: 'glass_bottle',
    category: 'glass',
    hintHtml: '♻️ きれいに<ruby>洗<rt>あら</rt></ruby>ったあきびんは<strong>ガラス<ruby>資源<rt>しげん</rt></ruby></strong>だよ！とかしてまた<ruby>新<rt>あたら</rt></ruby>しいびんになるよ。',
    whyHtml: 'あきびんは、とかすとまた<ruby>新<rt>あたら</rt></ruby>しいびんになる<ruby>資源<rt>しげん</rt></ruby>だよ！',
    prepHtml: '<ruby>中身<rt>なかみ</rt></ruby>を<ruby>空<rt>あ</rt></ruby>にして、かるくすすごう。',
    reasonHtml: 'ガラスびんは、とかすとまたびんの<ruby>材料<rt>ざいりょう</rt></ruby>になるよ。',
    pitfallHtml: 'われたガラスや、せともの、<ruby>耐熱<rt>たいねつ</rt></ruby>ガラスは、あきびんとはべつだよ。まぜないようにしよう。',
  },

  // ===== 紙の資源 =====
  paper: {
    id: 'paper',
    nameHtml: '<ruby>新聞<rt>しんぶん</rt></ruby>・ざっし',
    plainName: '新聞・ざっし',
    spriteKey: 'paper',
    category: 'paper',
    hintHtml: '♻️ きれいな<ruby>新聞<rt>しんぶん</rt></ruby>やざっしは<strong><ruby>紙<rt>かみ</rt></ruby>の<ruby>資源<rt>しげん</rt></ruby></strong>だよ！ノートや<ruby>再生紙<rt>さいせいし</rt></ruby>にうまれかわるよ。',
    whyHtml: '<ruby>新聞<rt>しんぶん</rt></ruby>や<ruby>雑誌<rt>ざっし</rt></ruby>は、<ruby>集<rt>あつ</rt></ruby>めて<ruby>新<rt>あたら</rt></ruby>しい<ruby>紙<rt>かみ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にできるよ！',
    prepHtml: '<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けて、ひもでしばって<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: '<ruby>紙<rt>かみ</rt></ruby>は、ほぐして<ruby>原料<rt>げんりょう</rt></ruby>に<ruby>戻<rt>もど</rt></ruby>すと、また<ruby>紙<rt>かみ</rt></ruby>の<ruby>製品<rt>せいひん</rt></ruby>になるよ。',
    pitfallHtml: '<ruby>紙<rt>かみ</rt></ruby>は<ruby>種類<rt>しゅるい</rt></ruby>やよごれで<ruby>扱<rt>あつか</rt></ruby>いがちがうよ。よごれた<ruby>紙<rt>かみ</rt></ruby>は、きれいな<ruby>紙<rt>かみ</rt></ruby>とは<ruby>分<rt>わ</rt></ruby>けよう。',
  },
  cardboard: {
    id: 'cardboard',
    nameHtml: 'ダンボール',
    plainName: 'ダンボール',
    spriteKey: 'cardboard_box',
    category: 'paper',
    hintHtml: '♻️ きれいなダンボールは<strong><ruby>紙<rt>かみ</rt></ruby>の<ruby>資源<rt>しげん</rt></ruby></strong>だよ！たたんでひもでしばって<ruby>出<rt>だ</rt></ruby>すと、またダンボールになるよ。',
    whyHtml: 'ダンボールは、<ruby>集<rt>あつ</rt></ruby>めてまたダンボールや<ruby>紙<rt>かみ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にできるよ！',
    prepHtml: 'たたんで、ひもでしばって<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: 'ダンボールも<ruby>紙<rt>かみ</rt></ruby>のなかまだよ。ほぐして<ruby>原料<rt>げんりょう</rt></ruby>に<ruby>戻<rt>もど</rt></ruby>すと、また<ruby>紙<rt>かみ</rt></ruby>の<ruby>製品<rt>せいひん</rt></ruby>になるよ。',
    pitfallHtml: 'あぶらなどでよごれたダンボールは、きれいなダンボールとはべつに<ruby>扱<rt>あつか</rt></ruby>うことがあるよ。',
  },
  milk_carton: {
    id: 'milk_carton',
    nameHtml: '<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パック',
    plainName: '牛乳パック',
    spriteKey: 'milk_carton',
    category: 'paper',
    hintHtml: '♻️ <ruby>洗<rt>あら</rt></ruby>ってひらいた<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パックは<strong><ruby>紙<rt>かみ</rt></ruby>の<ruby>資源<rt>しげん</rt></ruby></strong>だよ！トイレットペーパーなどにうまれかわるよ。',
    whyHtml: '<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パックは、<ruby>洗<rt>あら</rt></ruby>ってひらくとトイレットペーパーなどの<ruby>材料<rt>ざいりょう</rt></ruby>になるよ！',
    prepHtml: '<ruby>洗<rt>あら</rt></ruby>って、ひらいて、かわかしてから<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: '<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パックは<ruby>紙<rt>かみ</rt></ruby>のなかまだよ。ほぐして<ruby>原料<rt>げんりょう</rt></ruby>に<ruby>戻<rt>もど</rt></ruby>すと、また<ruby>紙<rt>かみ</rt></ruby>の<ruby>製品<rt>せいひん</rt></ruby>になるよ。',
    pitfallHtml: '<ruby>中<rt>なか</rt></ruby>がぎん<ruby>色<rt>いろ</rt></ruby>のアルミつきのパックは、べつに<ruby>集<rt>あつ</rt></ruby>めることがあるよ。<ruby>住<rt>す</rt></ruby>んでいるまちのルールを<ruby>見<rt>み</rt></ruby>てみよう。',
  },

  // ===== プラスチック資源（地域差あり） =====
  food_tray: {
    id: 'food_tray',
    nameHtml: 'きれいな<ruby>食品<rt>しょくひん</rt></ruby>トレイ',
    plainName: '食品トレイ',
    spriteKey: 'food_tray',
    category: 'plastic',
    localRule: true,
    localRuleHtml: LOCAL_RULE_HTML,
    hintHtml: '♻️ きれいに<ruby>洗<rt>あら</rt></ruby>った<ruby>食品<rt>しょくひん</rt></ruby>トレイは、プラスチック<ruby>資源<rt>しげん</rt></ruby>として<ruby>集<rt>あつ</rt></ruby>めるまちもあるよ。',
    whyHtml: 'きれいなトレイは、<ruby>洗<rt>あら</rt></ruby>うとまた<ruby>新<rt>あたら</rt></ruby>しいトレイの<ruby>材料<rt>ざいりょう</rt></ruby>になることがあるよ！',
    prepHtml: 'よごれを<ruby>落<rt>お</rt></ruby>として、きれいに<ruby>洗<rt>あら</rt></ruby>おう。',
    reasonHtml: 'よごれを<ruby>落<rt>お</rt></ruby>としたトレイは、プラスチックの<ruby>資源<rt>しげん</rt></ruby>としてリサイクルできることがあるよ。',
    pitfallHtml: 'よごれが<ruby>落<rt>お</rt></ruby>ちないトレイや、トレイを<ruby>集<rt>あつ</rt></ruby>めていないまちもあるよ。よごれやまちで<ruby>扱<rt>あつか</rt></ruby>いがちがうんだ。',
  },
  snack_wrapper: {
    id: 'snack_wrapper',
    nameHtml: 'よごれたおかし<ruby>袋<rt>ぶくろ</rt></ruby>',
    plainName: 'よごれたおかし袋',
    spriteKey: 'snack_wrapper',
    category: 'plastic',
    localRule: true,
    localRuleHtml: LOCAL_RULE_HTML,
    hintHtml: '⚠️ おかしの<ruby>袋<rt>ぶくろ</rt></ruby>はプラスチックの<ruby>容器包装<rt>ようきほうそう</rt></ruby>だけど、よごれていると<ruby>扱<rt>あつか</rt></ruby>いがまちによってちがうよ。',
    whyHtml: 'よごれたプラスチックの<ruby>袋<rt>ぶくろ</rt></ruby>は、きれいな<ruby>資源<rt>しげん</rt></ruby>とは<ruby>分<rt>わ</rt></ruby>けて<ruby>考<rt>かんが</rt></ruby>えることがあるよ。',
    prepHtml: 'あぶらやこなのよごれを<ruby>確認<rt>かくにん</rt></ruby>しよう。',
    reasonHtml: 'プラスチックの<ruby>袋<rt>ぶくろ</rt></ruby>は、きれいなものは<ruby>資源<rt>しげん</rt></ruby>として<ruby>集<rt>あつ</rt></ruby>めるまちがあるよ。',
    pitfallHtml: 'あぶらでよごれた<ruby>袋<rt>ぶくろ</rt></ruby>は、かならずもやすゴミとはきまっていないよ。まちのルールで<ruby>扱<rt>あつか</rt></ruby>いがちがうんだ。',
  },

  // ===== もやすゴミ =====
  food: {
    id: 'food',
    nameHtml: '<ruby>生<rt>なま</rt></ruby>ゴミ（くだものの<ruby>皮<rt>かわ</rt></ruby>）',
    plainName: '生ゴミ（くだものの皮）',
    spriteKey: 'food',
    category: 'burnable',
    hintHtml: '🔥 くだものの<ruby>皮<rt>かわ</rt></ruby>などの<ruby>生<rt>なま</rt></ruby>ゴミは<strong>もやすゴミ</strong>だよ！<ruby>水気<rt>みずけ</rt></ruby>をきってだすと<ruby>焼却<rt>しょうきゃく</rt></ruby>しやすいよ。',
    whyHtml: '<ruby>生<rt>なま</rt></ruby>ゴミは<ruby>水分<rt>すいぶん</rt></ruby>が<ruby>多<rt>おお</rt></ruby>いと<ruby>燃<rt>も</rt></ruby>えにくいよ。<ruby>水気<rt>みずけ</rt></ruby>を<ruby>切<rt>き</rt></ruby>る<ruby>工夫<rt>くふう</rt></ruby>も<ruby>大切<rt>たいせつ</rt></ruby>だね！',
    prepHtml: '<ruby>水気<rt>みずけ</rt></ruby>をよく<ruby>切<rt>き</rt></ruby>ってから<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: '<ruby>生<rt>なま</rt></ruby>ゴミは<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でもやして<ruby>処理<rt>しょり</rt></ruby>するよ。',
    pitfallHtml: '<ruby>水気<rt>みずけ</rt></ruby>が<ruby>多<rt>おお</rt></ruby>いままだと、<ruby>燃<rt>も</rt></ruby>えにくくなるよ。',
  },
  fish_veggie: {
    id: 'fish_veggie',
    nameHtml: '<ruby>生<rt>なま</rt></ruby>ゴミ（<ruby>魚<rt>さかな</rt></ruby>のほね・<ruby>野菜<rt>やさい</rt></ruby>くず）',
    plainName: '生ゴミ（魚のほね・野菜くず）',
    spriteKey: 'fish_veggie',
    category: 'burnable',
    hintHtml: '🔥 <ruby>魚<rt>さかな</rt></ruby>のほねや<ruby>野菜<rt>やさい</rt></ruby>くずの<ruby>生<rt>なま</rt></ruby>ゴミは<strong>もやすゴミ</strong>だよ！<ruby>水気<rt>みずけ</rt></ruby>をよくきって<ruby>出<rt>だ</rt></ruby>そう。',
    whyHtml: '<ruby>生<rt>なま</rt></ruby>ゴミは<ruby>水分<rt>すいぶん</rt></ruby>が<ruby>多<rt>おお</rt></ruby>いと<ruby>燃<rt>も</rt></ruby>えにくいよ。<ruby>水気<rt>みずけ</rt></ruby>をよく<ruby>切<rt>き</rt></ruby>って<ruby>出<rt>だ</rt></ruby>そう！',
    prepHtml: '<ruby>水気<rt>みずけ</rt></ruby>をよく<ruby>切<rt>き</rt></ruby>ってから<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: '<ruby>生<rt>なま</rt></ruby>ゴミは<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でもやして<ruby>処理<rt>しょり</rt></ruby>するよ。',
    pitfallHtml: 'おおきなほねや<ruby>貝<rt>かい</rt></ruby>がらは、まちによって<ruby>扱<rt>あつか</rt></ruby>いがちがうことがあるよ。',
  },
  fallen_leaves: {
    id: 'fallen_leaves',
    nameHtml: '<ruby>落<rt>お</rt></ruby>ち<ruby>葉<rt>ば</rt></ruby>・えだ',
    plainName: '落ち葉・えだ',
    spriteKey: 'fallen_leaves',
    category: 'burnable',
    hintHtml: '🔥 にわの<ruby>落<rt>お</rt></ruby>ち<ruby>葉<rt>ば</rt></ruby>や小えだは<strong>もやすゴミ</strong>だよ！かわかしてから<ruby>出<rt>だ</rt></ruby>すとかるくなるよ。',
    whyHtml: '<ruby>落<rt>お</rt></ruby>ち<ruby>葉<rt>ば</rt></ruby>やえだは、かわかすと<ruby>燃<rt>も</rt></ruby>やしやすくなるよ！',
    prepHtml: 'かわかして、かるくしてから<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: '<ruby>落<rt>お</rt></ruby>ち<ruby>葉<rt>ば</rt></ruby>やえだは、<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でもやして<ruby>処理<rt>しょり</rt></ruby>するよ。',
    pitfallHtml: 'おおきなえだは、<ruby>長<rt>なが</rt></ruby>さを<ruby>切<rt>き</rt></ruby>って<ruby>出<rt>だ</rt></ruby>すまちもあるよ。',
  },
  dirty_tissue: {
    id: 'dirty_tissue',
    nameHtml: 'よごれた<ruby>紙<rt>かみ</rt></ruby>・ティッシュ',
    plainName: 'よごれた紙・ティッシュ',
    spriteKey: 'dirty_tissue',
    category: 'burnable',
    hintHtml: '🔥 つかったティッシュやよごれた<ruby>紙<rt>かみ</rt></ruby>はリサイクルできないから、<strong>もやすゴミ</strong>に<ruby>分<rt>わ</rt></ruby>けるよ！',
    whyHtml: 'よごれが<ruby>強<rt>つよ</rt></ruby>い<ruby>紙<rt>かみ</rt></ruby>は、きれいな<ruby>古紙<rt>こし</rt></ruby>とは<ruby>分<rt>わ</rt></ruby>けて<ruby>処理<rt>しょり</rt></ruby>する<ruby>場合<rt>ばあい</rt></ruby>があるよ！',
    prepHtml: 'よごれを<ruby>確認<rt>かくにん</rt></ruby>して、きれいな<ruby>紙<rt>かみ</rt></ruby>とは<ruby>分<rt>わ</rt></ruby>けよう。',
    reasonHtml: 'よごれた<ruby>紙<rt>かみ</rt></ruby>は、きれいな<ruby>紙<rt>かみ</rt></ruby>の<ruby>原料<rt>げんりょう</rt></ruby>にはできないよ。',
    pitfallHtml: 'ティッシュは、きれいでも<ruby>紙<rt>かみ</rt></ruby>の<ruby>資源<rt>しげん</rt></ruby>にはならないことが<ruby>多<rt>おお</rt></ruby>いよ。',
  },
  chopsticks: {
    id: 'chopsticks',
    nameHtml: 'わりばし',
    plainName: 'わりばし',
    spriteKey: 'chopsticks',
    category: 'burnable',
    hintHtml: '🔥 つかいおわった<ruby>木<rt>き</rt></ruby>のわりばしは<strong>もやすゴミ</strong>だよ！マイはしを<ruby>使<rt>つか</rt></ruby>うとゴミも<ruby>減<rt>へ</rt></ruby>らせるね。',
    whyHtml: '<ruby>木<rt>き</rt></ruby>のわりばしは、もやして<ruby>処理<rt>しょり</rt></ruby>するよ。マイはしを<ruby>使<rt>つか</rt></ruby>うとゴミも<ruby>減<rt>へ</rt></ruby>らせるね！',
    prepHtml: 'つかいおわったら、ほかのゴミと<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>出<rt>だ</rt></ruby>せるよ。',
    reasonHtml: '<ruby>木<rt>き</rt></ruby>のわりばしは、<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でもやして<ruby>処理<rt>しょり</rt></ruby>するよ。',
    pitfallHtml: 'プラスチックのはしは、<ruby>木<rt>き</rt></ruby>のわりばしとはべつだよ。',
  },
  old_cloth: {
    id: 'old_cloth',
    nameHtml: '<ruby>布<rt>ぬの</rt></ruby>・<ruby>古<rt>ふる</rt></ruby>ぎ（よごれたぞうきん）',
    plainName: '布・古ぎ',
    spriteKey: 'old_cloth',
    category: 'burnable',
    localRule: true,
    localRuleHtml: LOCAL_RULE_HTML,
    hintHtml: '⚠️ よごれてボロボロになった<ruby>布<rt>ぬの</rt></ruby>やぞうきんは、まちによって<ruby>出<rt>だ</rt></ruby>し<ruby>方<rt>かた</rt></ruby>がちがうよ。',
    whyHtml: 'まだきれいな<ruby>服<rt>ふく</rt></ruby>は、ゆずったり<ruby>回収<rt>かいしゅう</rt></ruby>に<ruby>出<rt>だ</rt></ruby>したりできることもあるよ。',
    prepHtml: 'まだきれいなものは、<ruby>洗<rt>あら</rt></ruby>ってゆずる・<ruby>回収<rt>かいしゅう</rt></ruby>に<ruby>出<rt>だ</rt></ruby>すことも<ruby>考<rt>かんが</rt></ruby>えよう。',
    reasonHtml: 'よごれてつかえなくなった<ruby>布<rt>ぬの</rt></ruby>は、もやすゴミとして<ruby>処理<rt>しょり</rt></ruby>するまちもあるよ。',
    pitfallHtml: '<ruby>古<rt>ふる</rt></ruby>ぎをかならずもやすゴミとはきめないよ。きれいなものは<ruby>資源<rt>しげん</rt></ruby>として<ruby>集<rt>あつ</rt></ruby>めるまちもあるんだ。',
  },

  // ===== 危険・有害ごみ（スプライト無し・icon表示） =====
  battery: {
    id: 'battery',
    nameHtml: '<ruby>乾電池<rt>かんでんち</rt></ruby>',
    plainName: '乾電池',
    icon: '🔋',
    category: 'hazardous',
    hintHtml: '⚠️ <ruby>乾電池<rt>かんでんち</rt></ruby>は<strong><ruby>危険<rt>きけん</rt></ruby>・<ruby>有害<rt>ゆうがい</rt></ruby>ごみ</strong>だよ！ほかのゴミとまぜちゃダメだよ。',
    whyHtml: '<ruby>電池<rt>でんち</rt></ruby>は、ほかのものとふれると<ruby>熱<rt>ねつ</rt></ruby>をもって、<ruby>火事<rt>かじ</rt></ruby>の<ruby>原因<rt>げんいん</rt></ruby>になることがあるよ。',
    prepHtml: '<ruby>電極<rt>でんきょく</rt></ruby>（＋と－のところ）にテープをはって、ぜつえんしよう。',
    reasonHtml: '<ruby>電池<rt>でんち</rt></ruby>は、<ruby>集<rt>あつ</rt></ruby>めてあんぜんに<ruby>処理<rt>しょり</rt></ruby>するよ。まちの<ruby>案内<rt>あんない</rt></ruby>にしたがって<ruby>出<rt>だ</rt></ruby>そう。',
    pitfallHtml: 'ボタン<ruby>電池<rt>でんち</rt></ruby>や、じゅうでんできる<ruby>電池<rt>でんち</rt></ruby>（モバイルバッテリーなど）は、もっと<ruby>注意<rt>ちゅうい</rt></ruby>がいるよ。お<ruby>店<rt>みせ</rt></ruby>の<ruby>回収<rt>かいしゅう</rt></ruby>ボックスを<ruby>使<rt>つか</rt></ruby>うこともあるよ。',
  },
  spray_can: {
    id: 'spray_can',
    nameHtml: 'スプレーかん',
    plainName: 'スプレー缶',
    icon: '🧴',
    category: 'hazardous',
    hintHtml: '⚠️ スプレーかんは<strong><ruby>危険<rt>きけん</rt></ruby>・<ruby>有害<rt>ゆうがい</rt></ruby>ごみ</strong>だよ！<ruby>中身<rt>なかみ</rt></ruby>が<ruby>残<rt>のこ</rt></ruby>ったままだと<ruby>危<rt>あぶ</rt></ruby>ないよ。',
    whyHtml: 'スプレーかんにガスが<ruby>残<rt>のこ</rt></ruby>っていると、<ruby>火事<rt>かじ</rt></ruby>や<ruby>事故<rt>じこ</rt></ruby>につながることがあるよ。',
    prepHtml: '<ruby>中身<rt>なかみ</rt></ruby>をしっかりつかい<ruby>切<rt>き</rt></ruby>ろう。あなをあけてはいけないよ。',
    reasonHtml: 'ガスが<ruby>残<rt>のこ</rt></ruby>ったスプレーかんは、<ruby>火事<rt>かじ</rt></ruby>の<ruby>原因<rt>げんいん</rt></ruby>になるよ。まちの<ruby>案内<rt>あんない</rt></ruby>にしたがって<ruby>出<rt>だ</rt></ruby>そう。',
    pitfallHtml: 'あなをあけるのは<ruby>危<rt>あぶ</rt></ruby>ないよ。まちによっては「あなをあけないで」ときまっているよ。',
  },
  fluorescent: {
    id: 'fluorescent',
    nameHtml: '<ruby>蛍光灯<rt>けいこうとう</rt></ruby>',
    plainName: '蛍光灯',
    icon: '💡',
    category: 'hazardous',
    hintHtml: '⚠️ <ruby>蛍光灯<rt>けいこうとう</rt></ruby>は<strong><ruby>危険<rt>きけん</rt></ruby>・<ruby>有害<rt>ゆうがい</rt></ruby>ごみ</strong>だよ！われないように<ruby>気<rt>き</rt></ruby>をつけよう。',
    whyHtml: '<ruby>蛍光灯<rt>けいこうとう</rt></ruby>には<ruby>水銀<rt>すいぎん</rt></ruby>が<ruby>含<rt>ふく</rt></ruby>まれているものがあるよ。われると<ruby>危<rt>あぶ</rt></ruby>ないんだ。',
    prepHtml: 'われないように、<ruby>買<rt>か</rt></ruby>ったときの<ruby>箱<rt>はこ</rt></ruby>や<ruby>新聞紙<rt>しんぶんし</rt></ruby>でつつんで<ruby>出<rt>だ</rt></ruby>そう。',
    reasonHtml: '<ruby>蛍光灯<rt>けいこうとう</rt></ruby>は、ほかのゴミと<ruby>分<rt>わ</rt></ruby>けて<ruby>集<rt>あつ</rt></ruby>め、あんぜんに<ruby>処理<rt>しょり</rt></ruby>するよ。まちの<ruby>案内<rt>あんない</rt></ruby>にしたがって<ruby>出<rt>だ</rt></ruby>そう。',
    pitfallHtml: 'われた<ruby>蛍光灯<rt>けいこうとう</rt></ruby>は、す手でさわらないで、おうちの<ruby>人<rt>ひと</rt></ruby>にしらせよう。',
  },
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 新しい分別区分に対応した汎用キュー生成。
 * - options.categories: 出題プールにする分類（未指定なら判定対象の全分類）。
 *   localRule=true の品目は、判定ゲームでは既定で除外する
 *   （includeLocalRule: true を渡すと「調べよう」品目としても出せる）。
 * - 旧シグネチャ buildVariedSortQueue(count, { includePet }) はそのまま使える。
 *   'resource' / 'burnable' の2分類前提はやめ、分類ごとに均等に近い配分で選ぶ。
 * - 同じ id の連続と、同じ分類の3連続を避ける。
 */
export function buildVariedSortQueue(
  count: number,
  options?: {
    includePet?: boolean;
    categories?: SortCategory[];
    includeLocalRule?: boolean;
  }
): SortItemDef[] {
  const allItems = Object.values(SORT_ITEMS_CATALOG);
  const judged = options?.includeLocalRule
    ? allItems
    : allItems.filter((item) => !item.localRule);
  const pool = options?.categories?.length
    ? judged.filter((item) => options.categories!.includes(item.category))
    : judged;
  const source = pool.length > 0 ? pool : judged;

  // 分類ごとにシャッフルして、均等に近い配分で選ぶ
  const byCategory = new Map<SortCategory, SortItemDef[]>();
  for (const item of shuffleArray(source)) {
    const list = byCategory.get(item.category) ?? [];
    list.push(item);
    byCategory.set(item.category, list);
  }
  const categories = [...byCategory.keys()];
  const selected: SortItemDef[] = [];
  let round = 0;
  while (selected.length < count && round < 100) {
    let added = false;
    for (const cat of shuffleArray(categories)) {
      if (selected.length >= count) break;
      const list = byCategory.get(cat)!;
      const next = list.find((it) => !selected.includes(it));
      if (next) {
        selected.push(next);
        added = true;
      }
    }
    if (!added) break;
    round++;
  }
  // プールより多い件数を頼まれた場合は、重複ありで補う
  while (selected.length < count) {
    const extra = shuffleArray(source);
    for (const item of extra) {
      if (selected.length >= count) break;
      selected.push(item);
    }
  }

  // PETボトルを先頭付近に置く（ミッション3のヒントの流れ用）
  let result = shuffleArray(selected);
  if (options?.includePet && SORT_ITEMS_CATALOG.pet && result.some((it) => it.id === 'pet')) {
    const petIdx = result.findIndex((it) => it.id === 'pet');
    if (petIdx > 3) {
      const targetIdx = Math.floor(Math.random() * 3) + 1;
      [result[petIdx], result[targetIdx]] = [result[targetIdx], result[petIdx]];
    }
  } else if (options?.includePet && SORT_ITEMS_CATALOG.pet && !result.some((it) => it.id === 'pet')) {
    result = [SORT_ITEMS_CATALOG.pet, ...result.slice(0, Math.max(0, count - 1))];
  }

  // 同じ id の連続と、同じ分類の3連続を避ける
  for (let pass = 0; pass < 8; pass++) {
    let hasIssue = false;
    for (let i = 1; i < result.length; i++) {
      const sameId = result[i].id === result[i - 1].id;
      const longCatRun =
        i >= 2 &&
        result[i].category === result[i - 1].category &&
        result[i - 1].category === result[i - 2].category;
      if (sameId || longCatRun) {
        hasIssue = true;
        const swapIdx = result.findIndex(
          (cand, idx) =>
            idx !== i &&
            cand.id !== result[i - 1].id &&
            cand.category !== result[i - 1].category &&
            (idx === 0 || result[i].id !== result[idx - 1].id)
        );
        if (swapIdx >= 0) {
          [result[i], result[swapIdx]] = [result[swapIdx], result[i]];
        }
      }
    }
    if (!hasIssue) break;
  }

  return result;
}


export const CRAFT_IDEAS: CraftIdea[] = [
  {
    id: 'craft_robot_stand',
    titleHtml: '<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>ロボット えんぴつたて',
    subtitleHtml: 'おかしやティッシュの<ruby>箱<rt>はこ</rt></ruby>が<ruby>大変身<rt>だいへんしん</rt></ruby>！',
    icon: '🤖',
    spriteKey: 'craft_robot',
    cardId: 'reuse',
    difficulty: '★☆☆ かんたん',
    materialsHtml: [
      'おかしやティッシュの<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>（1〜2こ）',
      'ペットボトルのキャップ（2こ：めになるよ）',
      '<ruby>色<rt>いろ</rt></ruby>がみ・マスキングテープ・のり・ハサミ',
    ],
    stepsHtml: [
      '<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>を<ruby>開<rt>あ</rt></ruby>けて、えんぴつが<ruby>入<rt>はい</rt></ruby>る<ruby>高<rt>たか</rt></ruby>さに<ruby>整<rt>ととの</rt></ruby>えよう。',
      '<ruby>箱<rt>ばこ</rt></ruby>のまわりに<ruby>好<rt>す</rt></ruby>きな<ruby>色<rt>いろ</rt></ruby>がみやテープをはって、ロボットのからだをつくろう。',
      'キャップに<ruby>目<rt>め</rt></ruby>をかいてはりつけ、ボタンや<ruby>口<rt>くち</rt></ruby>を<ruby>飾<rt>かざ</rt></ruby>ったら<ruby>完成<rt>かんせい</rt></ruby>！',
    ],
    safetyTipHtml: 'ハサミをつかうときは、ゆびをきらないように<ruby>気<rt>き</rt></ruby>をつけてね。',
    ecoPointHtml: 'まだじょうぶな<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>を<ruby>工作<rt>こうさく</rt></ruby>にいかす、すてきな<strong>リユース</strong>だよ！',
  },
  {
    id: 'craft_jar_vase',
    titleHtml: 'キラキラ ジャムびん<ruby>花<rt>はな</rt></ruby>びん',
    subtitleHtml: '<ruby>透明<rt>とうめい</rt></ruby>なびんが<ruby>光<rt>ひか</rt></ruby>るインテリアに！',
    icon: '🌼',
    spriteKey: 'reused_jar',
    cardId: 'reuse',
    difficulty: '★☆☆ かんたん',
    materialsHtml: [
      'きれいに<ruby>洗<rt>あら</rt></ruby>ってかわかしたジャムの<ruby>空<rt>あ</rt></ruby>きびん',
      'カラーセロハン・シール・リボン・マスキングテープ',
      'お<ruby>水<rt>みず</rt></ruby>と<ruby>好<rt>す</rt></ruby>きなお<ruby>花<rt>はな</rt></ruby>（おりがみの<ruby>花<rt>はな</rt></ruby>でもOK！）',
    ],
    stepsHtml: [
      'ジャムびんの<ruby>中<rt>なか</rt></ruby>と<ruby>外<rt>そと</rt></ruby>をピカピカに<ruby>洗<rt>あら</rt></ruby>って、しっかりかわかそう。',
      'びんのまわりにシールやテープ、カラーセロハンをペタペタはって<ruby>飾<rt>かざ</rt></ruby>ろう。',
      'びんのくびのところにリボンをむすんで、お<ruby>花<rt>はな</rt></ruby>をかざったら<ruby>完成<rt>かんせい</rt></ruby>！',
    ],
    safetyTipHtml: 'ガラスびんは<ruby>落<rt>お</rt></ruby>とすとわれるので、<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>でそっとつくろうね。',
    ecoPointHtml: 'おうちにある<ruby>空<rt>あ</rt></ruby>きびんを<ruby>洗<rt>あら</rt></ruby>ってもう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>う<strong>リユース</strong>のアイデアだよ！',
  },
  {
    id: 'craft_pet_windchime',
    titleHtml: 'ペットボトルの<ruby>涼<rt>すず</rt></ruby>しい<ruby>風鈴<rt>ふうりん</rt></ruby>',
    subtitleHtml: '<ruby>風<rt>かぜ</rt></ruby>にゆれてキラキラ<ruby>光<rt>ひか</rt></ruby>るよ！',
    icon: '🎐',
    spriteKey: 'pet',
    cardId: 'reuse',
    difficulty: '★★☆ ふつう',
    materialsHtml: [
      '500mLの<ruby>空<rt>あ</rt></ruby>きペットボトル（<ruby>上<rt>うえ</rt></ruby>はんぶん）',
      'たこ<ruby>糸<rt>いと</rt></ruby>・すず・<ruby>画用紙<rt>がようし</rt></ruby>（たんざく用）',
      '油性ペン・ビニールテープ・シール',
    ],
    stepsHtml: [
      'おうちの<ruby>人<rt>ひと</rt></ruby>と<ruby>一緒<rt>いっしょ</rt></ruby>にペットボトルの<ruby>上<rt>うえ</rt></ruby>はんぶんをカットし、<ruby>切<rt>き</rt></ruby>り<ruby>口<rt>くち</rt></ruby>にテープをはろう。',
      'ボトルの<ruby>外側<rt>そとがわ</rt></ruby>にペンやシールで<ruby>夏<rt>なつ</rt></ruby>の<ruby>絵<rt>え</rt></ruby>や<ruby>星<rt>ほし</rt></ruby>をかこう。',
      'たこ<ruby>糸<rt>いと</rt></ruby>にすずと<ruby>画用紙<rt>がようし</rt></ruby>のたんざくをむすび、キャップの<ruby>穴<rt>あな</rt></ruby>に<ruby>通<rt>とお</rt></ruby>して<ruby>完成<rt>かんせい</rt></ruby>！',
    ],
    safetyTipHtml: 'ペットボトルの<ruby>切<rt>き</rt></ruby>り<ruby>口<rt>くち</rt></ruby>は<ruby>危<rt>あぶ</rt></ruby>ないので、かならずテープでガードしておうちの<ruby>人<rt>ひと</rt></ruby>とつくろう！',
    ecoPointHtml: 'つかいおわったペットボトルをすてずに<ruby>工作<rt>こうさく</rt></ruby>にいかす、すてきな<strong>リユース</strong>だよ！',
  },
  {
    id: 'craft_pet_watering',
    titleHtml: 'ペットボトルの<ruby>簡単<rt>かんたん</rt></ruby>じょうろ',
    subtitleHtml: 'お<ruby>花<rt>はな</rt></ruby>や<ruby>野菜<rt>やさい</rt></ruby>にやさしく<ruby>水<rt>みず</rt></ruby>やり！',
    icon: '🚿',
    spriteKey: 'refill',
    cardId: 'reuse',
    difficulty: '★☆☆ かんたん',
    materialsHtml: [
      'きれいに<ruby>洗<rt>あら</rt></ruby>ったペットボトルとキャップ',
      'きり や <ruby>画<rt>が</rt></ruby>びょう（おうちの<ruby>人<rt>ひと</rt></ruby>にあなをあけてもらおう）',
      '防水シール・油性ペン',
    ],
    stepsHtml: [
      'ペットボトルにシールやペンで<ruby>元気<rt>げんき</rt></ruby>なイラストをかこう。',
      'おうちの<ruby>人<rt>ひと</rt></ruby>にキャップに<ruby>小<rt>ちい</rt></ruby>さな<ruby>穴<rt>あな</rt></ruby>を5〜8こあけてもらおう。',
      'ボトルに<ruby>水<rt>みず</rt></ruby>を<ruby>入<rt>い</rt></ruby>れてキャップをしめたら、やさしいシャワーじょうろの<ruby>完成<rt>かんせい</rt></ruby>！',
    ],
    safetyTipHtml: 'キャップに<ruby>穴<rt>あな</rt></ruby>をあけるときは、かならずおうちの<ruby>人<rt>ひと</rt></ruby>にやってもらおうね！',
    ecoPointHtml: 'つかいおわったペットボトルをじょうろにうまれかわらせる、すてきな<strong>リユース</strong>だよ！<ruby>新<rt>あたら</rt></ruby>しいじょうろを<ruby>買<rt>か</rt></ruby>わずにすむね！',
  },
  {
    id: 'craft_paper_organizer',
    titleHtml: '<ruby>紙<rt>かみ</rt></ruby>パックのひみつ<ruby>小物入<rt>こものい</rt></ruby>れ',
    subtitleHtml: 'けしゴムやクリップをすっきり<ruby>整理<rt>せいり</rt></ruby>！',
    icon: '📦',
    spriteKey: 'paper',
    cardId: 'reuse',
    difficulty: '★★☆ ふつう',
    materialsHtml: [
      '<ruby>洗<rt>あら</rt></ruby>ってかわかした<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パック（1こ）',
      'おりがみ・マスキングテープ・ホッチキスまたはのり',
      'ハサミ・じょうぎ',
    ],
    stepsHtml: [
      '<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パックを<ruby>底<rt>そこ</rt></ruby>から8cmくらいの<ruby>高<rt>たか</rt></ruby>さでぐるっと<ruby>切<rt>き</rt></ruby>ろう。',
      '<ruby>外側<rt>そとがわ</rt></ruby>に<ruby>好<rt>す</rt></ruby>きなおりがみや<ruby>布<rt>ぬの</rt></ruby>テープをきれいにはりつけよう。',
      'のこった<ruby>紙<rt>かみ</rt></ruby>で<ruby>中<rt>なか</rt></ruby>にしきりをつくったら、<ruby>整理<rt>せいり</rt></ruby>じょうずな<ruby>小物入<rt>こものい</rt></ruby>れの<ruby>完成<rt>かんせい</rt></ruby>！',
    ],
    safetyTipHtml: 'パックはかたいので、ハサミをゆっくりうごかして<ruby>切<rt>き</rt></ruby>ろうね。',
    ecoPointHtml: '<ruby>紙<rt>かみ</rt></ruby>パックはじょうぶで<ruby>水<rt>みず</rt></ruby>にもつよい！<ruby>工作<rt>こうさく</rt></ruby>や<ruby>資源<rt>しげん</rt></ruby>回収にぴったりだよ。',
  },
  {
    id: 'craft_shirt_bag',
    titleHtml: '<ruby>古<rt>ふる</rt></ruby>いTシャツのエコマイバッグ',
    subtitleHtml: 'ぬわずにむすぶだけ！お<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>につかおう！',
    icon: '🛍️',
    spriteKey: 'mybag',
    cardId: 'reuse',
    difficulty: '★★☆ ふつう',
    materialsHtml: [
      '<ruby>小<rt>ちい</rt></ruby>さくなって<ruby>着<rt>き</rt></ruby>なくなったTシャツ（1まい）',
      '<ruby>布<rt>ぬの</rt></ruby>がよくきれるハサミ',
      'チャコペン（またはえんぴつ）',
    ],
    stepsHtml: [
      'Tシャツのそでと<ruby>首<rt>くび</rt></ruby>のところをまるく<ruby>切<rt>き</rt></ruby>って、バッグのもち<ruby>手<rt>て</rt></ruby>をつくろう。',
      'すその<ruby>部分<rt>ぶぶん</rt></ruby>に、たて2cmはばのきりこみをならべて<ruby>入<rt>い</rt></ruby>れよう。',
      '<ruby>前<rt>まえ</rt></ruby>と<ruby>後<rt>うし</rt></ruby>ろのきりこみをぎゅっとかたくむすび<ruby>合<rt>あ</rt></ruby>わせたら、オリジナルマイバッグの<ruby>完成<rt>かんせい</rt></ruby>！',
    ],
    safetyTipHtml: '<ruby>布<rt>ぬの</rt></ruby>を<ruby>切<rt>き</rt></ruby>るときは、おうちの<ruby>人<rt>ひと</rt></ruby>に<ruby>見守<rt>みまも</rt></ruby>ってもらいながらやろうね！',
    ecoPointHtml: '<ruby>古<rt>ふる</rt></ruby>いTシャツをバッグにつくりかえるのは<strong>リユース</strong>。つくったバッグでお<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>してレジ<ruby>袋<rt>ぶくろ</rt></ruby>を<ruby>断<rt>ことわ</rt></ruby>るのは<strong>リフューズ</strong>だよ！',
  },
];

/** ミッション4「どうして？」ミニ問題（3品目・6品目・9品目を仕分けたあとに出る） */
/** ミッション4「どうして？」ミニ問題（3品目・6品目・9品目を仕分けたあとに出る） */
export const M4_WHY_QUESTIONS: WhyQuestion[] = [
  {
    id: 'why_pet_rinse',
    questionHtml: 'ペットボトルの<ruby>中<rt>なか</rt></ruby>をすすぐのはなぜ？',
    choices: [
      { id: 'a', labelHtml: 'きれいな<ruby>資源<rt>しげん</rt></ruby>としてリサイクルしやすくするため', isCorrect: true },
      { id: 'b', labelHtml: 'ボトルを<ruby>重<rt>おも</rt></ruby>くするため', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>色<rt>いろ</rt></ruby>を<ruby>変<rt>か</rt></ruby>えるため', isCorrect: false },
    ],
    explainHtml:
      '<ruby>中<rt>なか</rt></ruby>をすすぐと、きれいな<ruby>資源<rt>しげん</rt></ruby>としてリサイクルしやすくなるよ！キャップとラベルも<ruby>外<rt>はず</rt></ruby>して<ruby>出<rt>だ</rt></ruby>そう！',
  },
  {
    id: 'why_food_drain',
    questionHtml: '<ruby>生<rt>なま</rt></ruby>ゴミの<ruby>水気<rt>みずけ</rt></ruby>を<ruby>切<rt>き</rt></ruby>るのはなぜ？',
    choices: [
      { id: 'a', labelHtml: '<ruby>燃<rt>も</rt></ruby>えにくくするため', isCorrect: false },
      { id: 'b', labelHtml: '<ruby>水分<rt>すいぶん</rt></ruby>を<ruby>減<rt>へ</rt></ruby>らして<ruby>燃<rt>も</rt></ruby>やしやすくするため', isCorrect: true },
      { id: 'c', labelHtml: '<ruby>色<rt>いろ</rt></ruby>をきれいにするため', isCorrect: false },
    ],
    explainHtml:
      '<ruby>水気<rt>みずけ</rt></ruby>を<ruby>切<rt>き</rt></ruby>ると、ゴミがかるくなって<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でもやしやすくなるよ！',
  },
  {
    id: 'why_sort_by_type',
    questionHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミを<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けるのはなぜ？',
    choices: [
      { id: 'a', labelHtml: '<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>適<rt>てき</rt></ruby>した<ruby>方法<rt>ほうほう</rt></ruby>で<ruby>再生利用<rt>さいせいりよう</rt></ruby>するため', isCorrect: true },
      { id: 'b', labelHtml: 'ぜんぶ<ruby>同<rt>おな</rt></ruby>じものにするため', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>燃<rt>も</rt></ruby>やす<ruby>量<rt>りょう</rt></ruby>を<ruby>増<rt>ふ</rt></ruby>やすため', isCorrect: false },
    ],
    explainHtml:
      '<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けると、それぞれに<ruby>合<rt>あ</rt></ruby>った<ruby>方法<rt>ほうほう</rt></ruby>で<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にできるよ！',
  },
  {
    id: 'why_tray_wash',
    questionHtml: '<ruby>食品<rt>しょくひん</rt></ruby>トレイのよごれを<ruby>落<rt>お</rt></ruby>とすのはなぜ？',
    choices: [
      { id: 'a', labelHtml: 'よごれがついたままだと、きれいな<ruby>資源<rt>しげん</rt></ruby>としてリサイクルしにくいから', isCorrect: true },
      { id: 'b', labelHtml: 'トレイを<ruby>重<rt>おも</rt></ruby>くするため', isCorrect: false },
      { id: 'c', labelHtml: 'トレイの<ruby>色<rt>いろ</rt></ruby>を<ruby>変<rt>か</rt></ruby>えるため', isCorrect: false },
    ],
    explainHtml:
      'よごれがついたままだと、<ruby>選別<rt>せんべつ</rt></ruby>やリサイクルのじゃまになるよ。きれいに<ruby>洗<rt>あら</rt></ruby>うと、<ruby>資源<rt>しげん</rt></ruby>としてつかいやすくなるんだ。',
  },
  {
    id: 'why_remove_foreign',
    questionHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミの<ruby>中<rt>なか</rt></ruby>から、ちがうものを<ruby>取<rt>と</rt></ruby>りのぞくのはなぜ？',
    choices: [
      { id: 'a', labelHtml: 'ちがうものがまざると、リサイクルできなくなったり、<ruby>機械<rt>きかい</rt></ruby>がこわれたりするから', isCorrect: true },
      { id: 'b', labelHtml: 'ゴミの<ruby>量<rt>りょう</rt></ruby>を<ruby>増<rt>ふ</rt></ruby>やすため', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>色<rt>いろ</rt></ruby>をそろえるため', isCorrect: false },
    ],
    explainHtml:
      'ちがうものがまざると、きれいな<ruby>資源<rt>しげん</rt></ruby>としてリサイクルできなくなったり、<ruby>機械<rt>きかい</rt></ruby>がこわれたり、<ruby>火事<rt>かじ</rt></ruby>の<ruby>原因<rt>げんいん</rt></ruby>になったりするよ。だから<ruby>選別<rt>せんべつ</rt></ruby>が<ruby>大切<rt>たいせつ</rt></ruby>なんだ。',
  },
  {
    id: 'why_compress',
    questionHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミをぎゅっと<ruby>圧縮<rt>あっしゅく</rt></ruby>するのはなぜ？',
    choices: [
      { id: 'a', labelHtml: 'おもくするため', isCorrect: false },
      { id: 'b', labelHtml: 'かさを<ruby>小<rt>ちい</rt></ruby>さくして、<ruby>運<rt>はこ</rt></ruby>びやすくするため', isCorrect: true },
      { id: 'c', labelHtml: '<ruby>色<rt>いろ</rt></ruby>を<ruby>変<rt>か</rt></ruby>えるため', isCorrect: false },
    ],
    explainHtml:
      'ぎゅっと<ruby>圧縮<rt>あっしゅく</rt></ruby>すると、かさが<ruby>小<rt>ちい</rt></ruby>さくなって、トラックにたくさんつめて<ruby>運<rt>はこ</rt></ruby>べるよ。ペットボトルは<ruby>圧縮<rt>あっしゅく</rt></ruby>してベール（かたまり）にするんだ。',
  },
  {
    id: 'why_can_metal',
    questionHtml: 'アルミかんとスチールかんを<ruby>区別<rt>くべつ</rt></ruby>するのはなぜ？',
    choices: [
      { id: 'a', labelHtml: 'アルミと<ruby>鉄<rt>てつ</rt></ruby>では、とかす<ruby>温度<rt>おんど</rt></ruby>や<ruby>使<rt>つか</rt></ruby>い<ruby>方<rt>かた</rt></ruby>がちがうから', isCorrect: true },
      { id: 'b', labelHtml: '<ruby>色<rt>いろ</rt></ruby>がちがうから', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>重<rt>おも</rt></ruby>さをそろえるため', isCorrect: false },
    ],
    explainHtml:
      'アルミはアルミ、スチールは<ruby>鉄<rt>てつ</rt></ruby>のなかまだよ。べつに<ruby>分<rt>わ</rt></ruby>けると、それぞれに<ruby>合<rt>あ</rt></ruby>った<ruby>方法<rt>ほうほう</rt></ruby>でとかして、またかんなどの<ruby>材料<rt>ざいりょう</rt></ruby>にできるんだ。じしゃくにつくほうがスチールかんだよ。',
  },
  {
    id: 'why_paper_types',
    questionHtml: '<ruby>紙<rt>かみ</rt></ruby>を<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けるのはなぜ？',
    choices: [
      { id: 'a', labelHtml: '<ruby>種類<rt>しゅるい</rt></ruby>ごとに、ほぐし<ruby>方<rt>かた</rt></ruby>や<ruby>使<rt>つか</rt></ruby>い<ruby>方<rt>かた</rt></ruby>がちがうから', isCorrect: true },
      { id: 'b', labelHtml: 'ぜんぶ<ruby>同<rt>おな</rt></ruby>じ<ruby>紙<rt>かみ</rt></ruby>にするため', isCorrect: false },
      { id: 'c', labelHtml: 'よごれた<ruby>紙<rt>かみ</rt></ruby>を<ruby>増<rt>ふ</rt></ruby>やすため', isCorrect: false },
    ],
    explainHtml:
      '<ruby>新聞<rt>しんぶん</rt></ruby>・ダンボール・<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パックは、それぞれほぐし<ruby>方<rt>かた</rt></ruby>や<ruby>使<rt>つか</rt></ruby>い<ruby>方<rt>かた</rt></ruby>がちがうよ。<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けると、きれいな<ruby>再生紙<rt>さいせいし</rt></ruby>になりやすいんだ。よごれた<ruby>紙<rt>かみ</rt></ruby>はべつにしよう。',
  },
];

export const ECO_QUIZ_QUESTIONS: EcoQuizQuestion[] = [
  {
    id: 'q_pet_prep',
    badge: '🧴 ペットボトルのひみつ',
    badgeColor: '#639eb5',
    spriteKey: 'pet',
    field: 'PET準備',
    questionHtml: 'ペットボトルをリサイクルに<ruby>出<rt>だ</rt></ruby>すまえに、どんな<ruby>準備<rt>じゅんび</rt></ruby>をするといいかな？',
    choices: [
      { id: 'a', labelHtml: 'キャップとラベルを<ruby>外<rt>はず</rt></ruby>し、<ruby>中<rt>なか</rt></ruby>をすすぐ', isCorrect: true },
      { id: 'b', labelHtml: '<ruby>飲<rt>の</rt></ruby>み<ruby>残<rt>のこ</rt></ruby>しを<ruby>入<rt>い</rt></ruby>れたままキャップをしめる', isCorrect: false },
      { id: 'c', labelHtml: 'ラベルをつけたままもやすゴミに<ruby>出<rt>だ</rt></ruby>す', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>だいせいかい！</strong> キャップとラベルを<ruby>外<rt>はず</rt></ruby>して<ruby>中<rt>なか</rt></ruby>をすすぐと、きれいな<ruby>資源<rt>しげん</rt></ruby>としてリサイクルしやすくなるよ！',
    wrongHintHtml:
      '💡 おしい！ペットボトルの<ruby>本体<rt>ほんたい</rt></ruby>と、キャップやラベルは<ruby>素材<rt>そざい</rt></ruby>がちがうことが多いよ。<ruby>外<rt>はず</rt></ruby>して<ruby>洗<rt>あら</rt></ruby>うほうをえらんでみよう！',
  },
  {
    id: 'q_refuse',
    badge: '🛍️ 4R：リフューズ',
    badgeColor: '#c98454',
    spriteKey: 'mybag',
    field: '4R',
    questionHtml: '4Rのうち、いらないレジ<ruby>袋<rt>ぶくろ</rt></ruby>を「いりません！」と<ruby>断<rt>ことわ</rt></ruby>ることはどれかな？',
    choices: [
      { id: 'a', labelHtml: 'リサイクル（<ruby>再生利用<rt>さいせいりよう</rt></ruby>する）', isCorrect: false },
      { id: 'b', labelHtml: 'リフューズ（<ruby>断<rt>ことわ</rt></ruby>る）', isCorrect: true },
      { id: 'c', labelHtml: 'リユース（<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>う）', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>せいかい！</strong> マイバッグを<ruby>持<rt>も</rt></ruby>っていって、いらないレジ<ruby>袋<rt>ぶくろ</rt></ruby>を<ruby>断<rt>ことわ</rt></ruby>るのが<strong>リフューズ（REFUSE）</strong>だよ！',
    wrongHintHtml:
      '💡 ヒント！「<ruby>断<rt>ことわ</rt></ruby>る」という意味の4Rをさがしてみよう！',
  },
  {
    id: 'q_reduce',
    badge: '🧴 4R：リデュース',
    badgeColor: '#b5943c',
    spriteKey: 'refill',
    field: '4R',
    questionHtml: 'シャンプーなどの「つめかえ<ruby>用<rt>よう</rt></ruby>」をえらんで、ゴミそのものを<ruby>減<rt>へ</rt></ruby>らすのは4Rのどれかな？',
    choices: [
      { id: 'a', labelHtml: 'リユース（<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>う）', isCorrect: false },
      { id: 'b', labelHtml: 'リフューズ（<ruby>断<rt>ことわ</rt></ruby>る）', isCorrect: false },
      { id: 'c', labelHtml: 'リデュース（<ruby>減<rt>へ</rt></ruby>らす）', isCorrect: true },
    ],
    correctFeedbackHtml:
      '🌟 <strong>ナイス！</strong> つめかえ<ruby>用<rt>よう</rt></ruby>をえらんだり、<ruby>食<rt>た</rt></ruby>べ<ruby>残<rt>のこ</rt></ruby>しをなくしたりしてゴミを<ruby>減<rt>へ</rt></ruby>らすのが<strong>リデュース（REDUCE）</strong>だよ！',
    wrongHintHtml:
      '💡 ヒント！「ゴミそのものを<ruby>減<rt>へ</rt></ruby>らす」という意味の4Rをえらんでみよう！',
  },
  {
    id: 'q_reuse',
    badge: '✨ 4R：リユース',
    badgeColor: '#639eb5',
    spriteKey: 'reused_jar',
    field: '4R',
    questionHtml: 'ジャムの<ruby>空<rt>あ</rt></ruby>きびんをきれいに<ruby>洗<rt>あら</rt></ruby>って、<ruby>花<rt>はな</rt></ruby>びんや<ruby>小物入<rt>こものい</rt></ruby>れに<ruby>使<rt>つか</rt></ruby>うのはどれかな？',
    choices: [
      { id: 'a', labelHtml: 'リユース（<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>う）', isCorrect: true },
      { id: 'b', labelHtml: 'リデュース（<ruby>減<rt>へ</rt></ruby>らす）', isCorrect: false },
      { id: 'c', labelHtml: 'リフューズ（<ruby>断<rt>ことわ</rt></ruby>る）', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>ばっちり！</strong> まだ<ruby>使<rt>つか</rt></ruby>えるものを<ruby>捨<rt>す</rt></ruby>てずに<ruby>工夫<rt>くふう</rt></ruby>して<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>うのが<strong>リユース（REUSE）</strong>だよ！',
    wrongHintHtml:
      '💡 ヒント！「もう<ruby>一度<rt>いちど</rt></ruby><ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>う」という意味の4Rをえらんでみよう！',
  },
  {
    id: 'q_reuse_craft',
    badge: '🤖 工作＆リユース',
    badgeColor: '#588ea3',
    spriteKey: 'craft_robot',
    field: '4R',
    questionHtml: 'まだじょうぶな<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>や、<ruby>小<rt>ちい</rt></ruby>さくなったけどきれいな<ruby>服<rt>ふく</rt></ruby>は、どうするとエコかな？',
    choices: [
      { id: 'a', labelHtml: 'まだきれいだけどすぐゴミばこへ<ruby>捨<rt>す</rt></ruby>てる', isCorrect: false },
      { id: 'b', labelHtml: '<ruby>工作<rt>こうさく</rt></ruby>に<ruby>使<rt>つか</rt></ruby>ったり、<ruby>必要<rt>ひつよう</rt></ruby>な<ruby>人<rt>ひと</rt></ruby>にゆずったりする', isCorrect: true },
      { id: 'c', labelHtml: '<ruby>水<rt>みず</rt></ruby>をかけてぐしゃぐしゃにする', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>大せいかい！</strong> えんぴつたてに<ruby>工作<rt>こうさく</rt></ruby>したり、<ruby>弟<rt>おとうと</rt></ruby>や<ruby>妹<rt>いもうと</rt></ruby>にゆずったりするのもすてきな<strong>リユース</strong>だよ！',
    wrongHintHtml:
      '💡 ヒント！まだ<ruby>使<rt>つか</rt></ruby>えるものを<ruby>大切<rt>たいせつ</rt></ruby>にいかす<ruby>方法<rt>ほうほう</rt></ruby>をえらんでみよう！',
  },
  {
    id: 'q_4r_principle',
    badge: '🌈 4Rのひみつ',
    badgeColor: '#5b9a6b',
    spriteKey: 'guide',
    field: '4R',
    questionHtml: '「リフューズ・リデュース・リユース・リサイクル」の4Rについて、<ruby>正<rt>ただ</rt></ruby>しいのはどれかな？',
    choices: [
      { id: 'a', labelHtml: 'リサイクルだけすれば、リデュースやリユースはしなくていい', isCorrect: false },
      { id: 'b', labelHtml: 'おとなしかできないむずかしいルール', isCorrect: false },
      { id: 'c', labelHtml: 'ゴミを<ruby>減<rt>へ</rt></ruby>らし<ruby>資源<rt>しげん</rt></ruby>を<ruby>大切<rt>たいせつ</rt></ruby>にする4つの<ruby>考<rt>かんが</rt></ruby>え<ruby>方<rt>かた</rt></ruby>', isCorrect: true },
    ],
    correctFeedbackHtml:
      '🌟 <strong>そのとおり！</strong> 4Rはゴミを<ruby>減<rt>へ</rt></ruby>らすための4つの<ruby>工夫<rt>くふう</rt></ruby>だよ。3Rでは、リデュース、リユース、リサイクルの<ruby>順<rt>じゅん</rt></ruby>に<ruby>考<rt>かんが</rt></ruby>えることが<ruby>大切<rt>たいせつ</rt></ruby>だよ！',
    wrongHintHtml:
      '💡 ヒント！4Rは<ruby>小学生<rt>しょうがくせい</rt></ruby>にもできる、ゴミを<ruby>減<rt>へ</rt></ruby>らし<ruby>資源<rt>しげん</rt></ruby>を<ruby>大切<rt>たいせつ</rt></ruby>にする<ruby>考<rt>かんが</rt></ruby>え<ruby>方<rt>かた</rt></ruby>だよ！',
  },
  {
    id: 'q_sort_can',
    badge: '🥫 分別：かん',
    badgeColor: '#5b9a6b',
    spriteKey: 'can',
    field: '分別',
    questionHtml: '<ruby>飲<rt>の</rt></ruby>み<ruby>終<rt>お</rt></ruby>わったアルミかんは、<ruby>中<rt>なか</rt></ruby>をかるくすすいだあと、おもにどのゴミに<ruby>分<rt>わ</rt></ruby>けるかな？',
    choices: [
      { id: 'a', labelHtml: '🔥 もやすゴミ', isCorrect: false },
      { id: 'b', labelHtml: '♻️ <ruby>資源<rt>しげん</rt></ruby>ゴミ', isCorrect: true },
      { id: 'c', labelHtml: '🗑️ <ruby>生<rt>なま</rt></ruby>ゴミとまぜてすてる', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>せいかい！</strong> アルミかんはとかしてまた<ruby>新<rt>あたら</rt></ruby>しいかんにうまれかわる<ruby>大切<rt>たいせつ</rt></ruby>な<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！',
    wrongHintHtml:
      '💡 ヒント！アルミかんは、とかしてあたらしいかんの<ruby>材料<rt>ざいりょう</rt></ruby>になる<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！',
  },
  {
    id: 'q_sort_paper',
    badge: '📰 分別：紙類',
    badgeColor: '#669e74',
    spriteKey: 'paper',
    field: '分別',
    questionHtml: 'きれいな<ruby>新聞<rt>しんぶん</rt></ruby>やダンボールを<ruby>資源<rt>しげん</rt></ruby>ゴミに<ruby>出<rt>だ</rt></ruby>すと、どんなものにうまれかわるかな？',
    choices: [
      { id: 'a', labelHtml: 'あたらしいノートやダンボール、トイレットペーパー', isCorrect: true },
      { id: 'b', labelHtml: 'アルミかんやペットボトル', isCorrect: false },
      { id: 'c', labelHtml: 'ガラスのびんやコップ', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>すごい！</strong> <ruby>紙類<rt>かみるい</rt></ruby>は<ruby>再生紙<rt>さいせいし</rt></ruby>になって、ノートやダンボール、トイレットペーパーなどにうまれかわるんだよ！',
    wrongHintHtml:
      '💡 ヒント！<ruby>紙<rt>かみ</rt></ruby>からできるあたらしい<ruby>紙<rt>かみ</rt></ruby>の<ruby>製品<rt>せいひん</rt></ruby>をえらんでみよう！',
  },
  {
    id: 'q_food_waste',
    badge: '🍌 分別：生ゴミ',
    badgeColor: '#c97e57',
    spriteKey: 'food',
    field: '分別',
    questionHtml: '<ruby>生<rt>なま</rt></ruby>ゴミをもやすゴミに<ruby>出<rt>だ</rt></ruby>すとき、<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でもやしやすくする<ruby>工夫<rt>くふう</rt></ruby>はどれかな？',
    choices: [
      { id: 'a', labelHtml: 'お<ruby>水<rt>みず</rt></ruby>をたっぷりかけて<ruby>重<rt>おも</rt></ruby>くする', isCorrect: false },
      { id: 'b', labelHtml: '<ruby>水気<rt>みずけ</rt></ruby>をよく<ruby>切<rt>き</rt></ruby>ってから<ruby>出<rt>だ</rt></ruby>す', isCorrect: true },
      { id: 'c', labelHtml: 'アルミかんと<ruby>一緒<rt>いっしょ</rt></ruby>に<ruby>袋<rt>ふくろ</rt></ruby>へ<ruby>入<rt>い</rt></ruby>れる', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>パーフェクト！</strong> <ruby>生<rt>なま</rt></ruby>ゴミの<ruby>水気<rt>みずけ</rt></ruby>をよく<ruby>切<rt>き</rt></ruby>ると、ゴミがかるくなって<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でもやすエネルギーも<ruby>節約<rt>せつやく</rt></ruby>できるんだ！',
    wrongHintHtml:
      '💡 ヒント！<ruby>水<rt>みず</rt></ruby>がたくさんついているともえにくいよ。<ruby>水気<rt>みずけ</rt></ruby>をどうするといいかな？',
  },
  {
    id: 'q_recycle_goods',
    badge: '♻️ リサイクルのひみつ',
    badgeColor: '#5b9a6b',
    spriteKey: 'recycled_goods',
    field: 'リサイクル',
    questionHtml: 'きれいに<ruby>集<rt>あつ</rt></ruby>めたペットボトルをリサイクルすると、どんなものにうまれかわることがあるかな？',
    choices: [
      { id: 'a', labelHtml: 'あたらしいペットボトルや<ruby>服<rt>ふく</rt></ruby>（フリースなど）', isCorrect: true },
      { id: 'b', labelHtml: 'ガラスのコップやおさら', isCorrect: false },
      { id: 'c', labelHtml: 'アルミかんや<ruby>鉄<rt>てつ</rt></ruby>のなべ', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>すごい！せいかい！</strong> ペットボトルはこまかくくだいて、あたらしいボトルやフリース、たまごパックなどにうまれかわるんだよ！',
    wrongHintHtml:
      '💡 ヒント！ペットボトルはプラスチックのなかまだよ。あたらしいボトルやあたたかい<ruby>服<rt>ふく</rt></ruby>になることがあるんだ！',
  },
  {
    id: 'q_facility_burn',
    badge: '🔥 処理場：焼却施設',
    badgeColor: '#c2744a',
    spriteKey: 'plastic_bag',
    field: '焼却',
    questionHtml: 'ゴミ<ruby>処理場<rt>しょりじょう</rt></ruby>の「<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>」では、もやすゴミをどうしているかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>高<rt>たか</rt></ruby>い<ruby>温度<rt>おんど</rt></ruby>でもやして、ゴミの<ruby>量<rt>りょう</rt></ruby>をぐんと<ruby>減<rt>へ</rt></ruby>らす', isCorrect: true },
      { id: 'b', labelHtml: 'お<ruby>水<rt>みず</rt></ruby>につけて大きくふくらませる', isCorrect: false },
      { id: 'c', labelHtml: 'そのまま<ruby>山<rt>やま</rt></ruby>につんでおく', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>よくしってるね！</strong> <ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>はとても<ruby>高<rt>たか</rt></ruby>い<ruby>温度<rt>おんど</rt></ruby>でもやしてゴミの<ruby>量<rt>りょう</rt></ruby>を<ruby>減<rt>へ</rt></ruby>らし、けむりもフィルターできれいにしてから<ruby>空<rt>そら</rt></ruby>へだしているよ！',
    wrongHintHtml:
      '💡 ヒント！<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>（しょうきゃくろ）は、ゴミをもやして<ruby>量<rt>りょう</rt></ruby>を<ruby>減<rt>へ</rt></ruby>らす<ruby>施設<rt>しせつ</rt></ruby>だよ！',
  },
  {
    id: 'q_facility_recycle',
    badge: '⚙️ 処理場：リサイクル施設',
    badgeColor: '#8c76a8',
    spriteKey: 'cardboard_box',
    field: 'リサイクル',
    questionHtml: 'リサイクル<ruby>施設<rt>しせつ</rt></ruby>にはこばれた<ruby>資源<rt>しげん</rt></ruby>ゴミは、どうやってうまれかわるかな？',
    choices: [
      { id: 'a', labelHtml: 'ぜんぶもやして<ruby>灰<rt>はい</rt></ruby>にしてしまう', isCorrect: false },
      { id: 'b', labelHtml: 'そのまま<ruby>土<rt>つち</rt></ruby>の<ruby>中<rt>なか</rt></ruby>にうめてしまう', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>選別<rt>せんべつ</rt></ruby>・<ruby>加工<rt>かこう</rt></ruby>して、<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にする', isCorrect: true },
    ],
    correctFeedbackHtml:
      '🌟 <strong>カンペキ！</strong> リサイクル<ruby>施設<rt>しせつ</rt></ruby>で<ruby>選別<rt>せんべつ</rt></ruby>・<ruby>加工<rt>かこう</rt></ruby>された<ruby>資源<rt>しげん</rt></ruby>ゴミが、ぼくたちのくらしをささえる<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>にうまれかわるんだね！',
    wrongHintHtml:
      '💡 ヒント！リサイクル<ruby>施設<rt>しせつ</rt></ruby>では、<ruby>資源<rt>しげん</rt></ruby>ゴミをわけて<ruby>新<rt>あたら</rt></ruby>しいものの<ruby>材料<rt>ざいりょう</rt></ruby>にするよ！',
  },
  {
    id: 'q_heat_use',
    badge: '♨️ 処理場：熱の利用',
    badgeColor: '#c2744a',
    spriteKey: 'guide',
    field: '焼却',
    questionHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やしたときの<ruby>熱<rt>ねつ</rt></ruby>は、どうやってつかわれることがあるかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>熱<rt>ねつ</rt></ruby>で<ruby>蒸気<rt>じょうき</rt></ruby>をつくって、<ruby>電気<rt>でんき</rt></ruby>をつくったりおゆをわかしたりする', isCorrect: true },
      { id: 'b', labelHtml: '<ruby>熱<rt>ねつ</rt></ruby>は、ぜんぶすててしまう', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>熱<rt>ねつ</rt></ruby>でゴミをふやす', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>せいかい！</strong> <ruby>施設<rt>しせつ</rt></ruby>によっては、ゴミを<ruby>燃<rt>も</rt></ruby>やした<ruby>熱<rt>ねつ</rt></ruby>で<ruby>蒸気<rt>じょうき</rt></ruby>をつくって、<ruby>電気<rt>でんき</rt></ruby>をつくったりおゆをわかしたりするよ！',
    wrongHintHtml:
      '💡 ヒント！ゴミを<ruby>燃<rt>も</rt></ruby>やした<ruby>熱<rt>ねつ</rt></ruby>は、むだにせずにつかう<ruby>工夫<rt>くふう</rt></ruby>があるよ。',
  },
  {
    id: 'q_smoke',
    badge: '🌫️ 処理場：煙の処理',
    badgeColor: '#8c76a8',
    spriteKey: 'guide',
    field: '煙・灰',
    questionHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やすと<ruby>出<rt>で</rt></ruby>るけむりは、どうしているかな？',
    choices: [
      { id: 'a', labelHtml: 'そのまま<ruby>空<rt>そら</rt></ruby>へ<ruby>出<rt>だ</rt></ruby>す', isCorrect: false },
      { id: 'b', labelHtml: '<ruby>薬品<rt>やくひん</rt></ruby>やろ過などの<ruby>設備<rt>せつび</rt></ruby>で、けむりのよごれを<ruby>取<rt>と</rt></ruby>りのぞいてから<ruby>出<rt>だ</rt></ruby>す', isCorrect: true },
      { id: 'c', labelHtml: 'けむりを<ruby>水<rt>みず</rt></ruby>にすててしまう', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>そのとおり！</strong> <ruby>施設<rt>しせつ</rt></ruby>では、<ruby>薬品<rt>やくひん</rt></ruby>やろ過などの<ruby>設備<rt>せつび</rt></ruby>で、けむりに<ruby>含<rt>ふく</rt></ruby>まれるよごれなどを<ruby>取<rt>と</rt></ruby>りのぞいているんだ！',
    wrongHintHtml:
      '💡 ヒント！けむりは、きれいにしてから<ruby>煙突<rt>えんとつ</rt></ruby>から<ruby>出<rt>だ</rt></ruby>しているよ。',
  },
  {
    id: 'q_ash',
    badge: '🪨 処理場：灰のゆくえ',
    badgeColor: '#8a8a8a',
    spriteKey: 'guide',
    field: '煙・灰',
    questionHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やしたあとに<ruby>残<rt>のこ</rt></ruby>った<ruby>灰<rt>はい</rt></ruby>などは、どうなることがあるかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ばれることがある', isCorrect: true },
      { id: 'b', labelHtml: 'ぜんぶなくなって、なにも<ruby>残<rt>のこ</rt></ruby>らない', isCorrect: false },
      { id: 'c', labelHtml: 'そのまま<ruby>川<rt>かわ</rt></ruby>にながす', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>せいかい！</strong> もやしても、<ruby>灰<rt>はい</rt></ruby>などが<ruby>残<rt>のこ</rt></ruby>るよ。<ruby>残<rt>のこ</rt></ruby>ったものは、<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ばれることがあるんだ。',
    wrongHintHtml:
      '💡 ヒント！ゴミを<ruby>燃<rt>も</rt></ruby>やしても、<ruby>量<rt>りょう</rt></ruby>は<ruby>減<rt>へ</rt></ruby>るけど、なにも<ruby>残<rt>のこ</rt></ruby>らないわけじゃないよ。',
  },
  {
    id: 'q_landfill',
    badge: '⛰️ 最終処分場',
    badgeColor: '#7186a0',
    spriteKey: 'guide',
    field: '最終処分場',
    questionHtml: '<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>について、<ruby>正<rt>ただ</rt></ruby>しいのはどれかな？',
    choices: [
      { id: 'a', labelHtml: 'どんなものでも、むげんにすてられる場所', isCorrect: false },
      { id: 'b', labelHtml: 'リサイクルできずに<ruby>残<rt>のこ</rt></ruby>ったものを、あんぜんに<ruby>管理<rt>かんり</rt></ruby>してうめる場所', isCorrect: true },
      { id: 'c', labelHtml: 'ゴミを<ruby>増<rt>ふ</rt></ruby>やすための場所', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>ばっちり！</strong> <ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>は、<ruby>残<rt>のこ</rt></ruby>ったものをあんぜんに<ruby>管理<rt>かんり</rt></ruby>してうめる場所だよ。うめられる場所には、かぎりがあるんだ。',
    wrongHintHtml:
      '💡 ヒント！<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>は、なんでもすてられる場所じゃないよ。',
  },
  {
    id: 'q_cooperation',
    badge: '🤝 みんなの協力',
    badgeColor: '#5b9a6b',
    spriteKey: 'guide',
    field: '協力',
    questionHtml: 'ゴミの<ruby>処理<rt>しょり</rt></ruby>をささえているのは、だれかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>住民<rt>じゅうみん</rt></ruby>・<ruby>自治体<rt>じちたい</rt></ruby>・<ruby>収集<rt>しゅうしゅう</rt></ruby>する<ruby>人<rt>ひと</rt></ruby>・<ruby>施設<rt>しせつ</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>・リサイクルする<ruby>会社<rt>かいしゃ</rt></ruby>など、たくさんの<ruby>人<rt>ひと</rt></ruby>', isCorrect: true },
      { id: 'b', labelHtml: '子どもだけ', isCorrect: false },
      { id: 'c', labelHtml: 'だれもささえていない', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>そのとおり！</strong> ゴミの<ruby>処理<rt>しょり</rt></ruby>は、たくさんの<ruby>人<rt>ひと</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>でささえられているよ。みんなが<ruby>協力<rt>きょうりょく</rt></ruby>しているんだね！',
    wrongHintHtml:
      '💡 ヒント！ゴミを<ruby>出<rt>だ</rt></ruby>す<ruby>人<rt>ひと</rt></ruby>、<ruby>集<rt>あつ</rt></ruby>める<ruby>人<rt>ひと</rt></ruby>、<ruby>処理<rt>しょり</rt></ruby>する<ruby>人<rt>ひと</rt></ruby>、リサイクルする<ruby>会社<rt>かいしゃ</rt></ruby>…みんなでささえているよ。',
  },
  {
    id: 'q_hazard',
    badge: '⚠️ 危険ごみ',
    badgeColor: '#c2744a',
    spriteKey: 'guide',
    field: '分別',
    questionHtml: '<ruby>乾電池<rt>かんでんち</rt></ruby>やスプレーかん、<ruby>蛍光灯<rt>けいこうとう</rt></ruby>は、どうしてほかのゴミと<ruby>分<rt>わ</rt></ruby>けるのかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>火事<rt>かじ</rt></ruby>や<ruby>事故<rt>じこ</rt></ruby>の<ruby>原因<rt>げんいん</rt></ruby>になることがあるから', isCorrect: true },
      { id: 'b', labelHtml: '<ruby>色<rt>いろ</rt></ruby>がきれいだから', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>重<rt>おも</rt></ruby>いから', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>せいかい！</strong> <ruby>電池<rt>でんち</rt></ruby>やスプレーかんは、<ruby>火事<rt>かじ</rt></ruby>の<ruby>原因<rt>げんいん</rt></ruby>になることがあるよ。<ruby>蛍光灯<rt>けいこうとう</rt></ruby>には<ruby>水銀<rt>すいぎん</rt></ruby>が<ruby>含<rt>ふく</rt></ruby>まれているものもあるよ。まちの<ruby>案内<rt>あんない</rt></ruby>にしたがって<ruby>出<rt>だ</rt></ruby>そう！',
    wrongHintHtml:
      '💡 ヒント！<ruby>電池<rt>でんち</rt></ruby>やスプレーかんは、ほかのゴミとまざると<ruby>危<rt>あぶ</rt></ruby>ないよ。',
  },
  {
    id: 'q_plastic_local',
    badge: '🛍️ プラスチックの地域差',
    badgeColor: '#639eb5',
    spriteKey: 'plastic_bag',
    field: '分別',
    questionHtml: 'プラスチックの<ruby>袋<rt>ぶくろ</rt></ruby>やトレイの<ruby>出<rt>だ</rt></ruby>し<ruby>方<rt>かた</rt></ruby>について、<ruby>正<rt>ただ</rt></ruby>しいのはどれかな？',
    choices: [
      { id: 'a', labelHtml: 'どのまちでも、ぜんぶおなじ<ruby>出<rt>だ</rt></ruby>し<ruby>方<rt>かた</rt></ruby>', isCorrect: false },
      { id: 'b', labelHtml: 'よごれや、<ruby>住<rt>す</rt></ruby>んでいるまちで、<ruby>扱<rt>あつか</rt></ruby>いがちがうことがある', isCorrect: true },
      { id: 'c', labelHtml: 'よごれていても、かならず<ruby>資源<rt>しげん</rt></ruby>ゴミに<ruby>出<rt>だ</rt></ruby>す', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>そのとおり！</strong> プラスチックの<ruby>袋<rt>ぶくろ</rt></ruby>やトレイは、よごれやまちで<ruby>扱<rt>あつか</rt></ruby>いがちがうよ。<ruby>市役所<rt>しやくしょ</rt></ruby>のゴミ<ruby>分別表<rt>ぶんべつひょう</rt></ruby>を<ruby>調<rt>しら</rt></ruby>べてみよう！',
    wrongHintHtml:
      '💡 ヒント！ゴミの<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>は、<ruby>住<rt>す</rt></ruby>んでいるまちによってちがうことがあるよ。',
  },
  {
    id: 'q_recycle_pet_flow',
    badge: '♻️ PETボトルのゆくえ',
    badgeColor: '#639eb5',
    spriteKey: 'pet',
    field: 'リサイクル',
    questionHtml: '<ruby>集<rt>あつ</rt></ruby>められたペットボトルは、どんな<ruby>順番<rt>じゅんばん</rt></ruby>でうまれかわるかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>分別<rt>ぶんべつ</rt></ruby> → <ruby>回収<rt>かいしゅう</rt></ruby> → <ruby>圧縮<rt>あっしゅく</rt></ruby> → <ruby>工場<rt>こうじょう</rt></ruby>で<ruby>洗<rt>あら</rt></ruby>ってくだく → <ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>', isCorrect: true },
      { id: 'b', labelHtml: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby> → <ruby>分別<rt>ぶんべつ</rt></ruby> → <ruby>回収<rt>かいしゅう</rt></ruby>', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>圧縮<rt>あっしゅく</rt></ruby> → <ruby>分別<rt>ぶんべつ</rt></ruby> → そのまま<ruby>土<rt>つち</rt></ruby>にうめる', isCorrect: false },
    ],
    correctFeedbackHtml:
      '🌟 <strong>カンペキ！</strong> ペットボトルは、<ruby>分別<rt>ぶんべつ</rt></ruby>・<ruby>回収<rt>かいしゅう</rt></ruby>・<ruby>圧縮<rt>あっしゅく</rt></ruby>をへて、<ruby>工場<rt>こうじょう</rt></ruby>で<ruby>洗<rt>あら</rt></ruby>ってくだかれ、あたらしいボトルや<ruby>服<rt>ふく</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>になるよ！',
    wrongHintHtml:
      '💡 ヒント！ペットボトルは、<ruby>分別<rt>ぶんべつ</rt></ruby>して<ruby>集<rt>あつ</rt></ruby>め、ぎゅっと<ruby>圧縮<rt>あっしゅく</rt></ruby>してから<ruby>工場<rt>こうじょう</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ばれるよ。',
  },
];

/* ============================================================
   第2弾・第1段階（データ層）で追加した定義
   問題文・選択肢・解説はすべて data.ts にまとめ、main.ts には書かない。
   すべての問題文・選択肢・解説は <ruby> 付きの子ども向けの短い言葉。
   選択肢の正誤は必ず isCorrect で持つ（正解はちょうど1つ）。
   ============================================================ */

// ---------- ミッション1：ゴミを減らす工夫（5場面・3〜4問をランダム出題） ----------
export const M1_QUESTIONS: M1Question[] = [
  {
    id: 'm1_shopping',
    questionHtml: 'お<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>にいくとき、ゴミをふやさない<ruby>工夫<rt>くふう</rt></ruby>はどれかな？',
    choices: [
      { id: 'a', labelHtml: 'マイバッグを<ruby>持<rt>も</rt></ruby>っていって、レジ<ruby>袋<rt>ぶくろ</rt></ruby>を「いりません」と<ruby>断<rt>ことわ</rt></ruby>る', isCorrect: true },
      { id: 'b', labelHtml: 'レジ<ruby>袋<rt>ぶくろ</rt></ruby>をたくさんもらう', isCorrect: false },
      { id: 'c', labelHtml: 'いらないものも、とりあえず<ruby>買<rt>か</rt></ruby>う', isCorrect: false },
    ],
    category: 'refuse',
    reasonHtml: 'いらないレジ<ruby>袋<rt>ぶくろ</rt></ruby>を<ruby>断<rt>ことわ</rt></ruby>るのは、ゴミを<ruby>生<rt>う</rt></ruby>まない<ruby>工夫<rt>くふう</rt></ruby>「リフューズ」だよ！',
    reducesHtml: 'レジ<ruby>袋<rt>ぶくろ</rt></ruby>そのものが<ruby>減<rt>へ</rt></ruby>るよ。<ruby>袋<rt>ぶくろ</rt></ruby>をつくるための<ruby>材料<rt>ざいりょう</rt></ruby>も、すくなくできるね。',
  },
  {
    id: 'm1_refill',
    questionHtml: 'シャンプーがなくなったよ。ゴミを<ruby>減<rt>へ</rt></ruby>らすえらび<ruby>方<rt>かた</rt></ruby>はどれかな？',
    choices: [
      { id: 'a', labelHtml: 'あたらしいボトルを<ruby>買<rt>か</rt></ruby>う', isCorrect: false },
      { id: 'b', labelHtml: 'つめかえ<ruby>用<rt>よう</rt></ruby>を<ruby>買<rt>か</rt></ruby>って、ボトルを<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>う', isCorrect: true },
      { id: 'c', labelHtml: 'ボトルごとすてて、べつのものを<ruby>買<rt>か</rt></ruby>う', isCorrect: false },
    ],
    category: 'reduce',
    reasonHtml: 'つめかえ<ruby>用<rt>よう</rt></ruby>をえらぶと、あたらしいボトルを<ruby>買<rt>か</rt></ruby>わずにすむよ。これがゴミを<ruby>減<rt>へ</rt></ruby>らす「リデュース」だよ！',
    reducesHtml: 'あたらしいボトルが<ruby>減<rt>へ</rt></ruby>るよ。ボトルをつくるための<ruby>材料<rt>ざいりょう</rt></ruby>も、すくなくできるね。',
  },
  {
    id: 'm1_leftovers',
    questionHtml: 'ごはんが<ruby>残<rt>のこ</rt></ruby>りそうだよ。ゴミを<ruby>減<rt>へ</rt></ruby>らす<ruby>工夫<rt>くふう</rt></ruby>はどれかな？',
    choices: [
      { id: 'a', labelHtml: 'のこさないように、たべられる<ruby>量<rt>りょう</rt></ruby>だけよそる', isCorrect: true },
      { id: 'b', labelHtml: 'たくさんよそって、のこしたらすてる', isCorrect: false },
      { id: 'c', labelHtml: 'たべるまえに、すててしまう', isCorrect: false },
    ],
    category: 'reduce',
    reasonHtml: 'たべられる<ruby>量<rt>りょう</rt></ruby>だけよそると、たべ<ruby>残<rt>のこ</rt></ruby>しが<ruby>減<rt>へ</rt></ruby>るよ。これもゴミを<ruby>減<rt>へ</rt></ruby>らす「リデュース」だよ！',
    reducesHtml: '<ruby>生<rt>なま</rt></ruby>ゴミが<ruby>減<rt>へ</rt></ruby>るよ。たべものを<ruby>作<rt>つく</rt></ruby>るための<ruby>水<rt>みず</rt></ruby>やエネルギーも、むだにしないね。',
  },
  {
    id: 'm1_packaging',
    questionHtml: 'プレゼントを<ruby>買<rt>か</rt></ruby>うよ。ゴミを<ruby>減<rt>へ</rt></ruby>らすえらび<ruby>方<rt>かた</rt></ruby>はどれかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>箱<rt>はこ</rt></ruby>の<ruby>中<rt>なか</rt></ruby>に<ruby>箱<rt>はこ</rt></ruby>、さらにリボンをたくさんつける', isCorrect: false },
      { id: 'b', labelHtml: 'おおきすぎる<ruby>箱<rt>はこ</rt></ruby>をえらぶ', isCorrect: false },
      { id: 'c', labelHtml: 'シンプルな<ruby>包装<rt>ほうそう</rt></ruby>をえらぶ', isCorrect: true },
    ],
    category: 'reduce',
    reasonHtml: 'シンプルな<ruby>包装<rt>ほうそう</rt></ruby>をえらぶと、すてられる<ruby>包装<rt>ほうそう</rt></ruby>が<ruby>減<rt>へ</rt></ruby>るよ。これもゴミを<ruby>減<rt>へ</rt></ruby>らす「リデュース」だよ！',
    reducesHtml: '<ruby>包装<rt>ほうそう</rt></ruby>の<ruby>紙<rt>かみ</rt></ruby>やプラスチックが<ruby>減<rt>へ</rt></ruby>るよ。つくるための<ruby>材料<rt>ざいりょう</rt></ruby>も、すくなくできるね。',
  },
  {
    id: 'm1_bottle',
    questionHtml: 'のどがかわいたよ。ゴミを<ruby>減<rt>へ</rt></ruby>らす<ruby>工夫<rt>くふう</rt></ruby>はどれかな？',
    choices: [
      { id: 'a', labelHtml: 'ペットボトルを<ruby>買<rt>か</rt></ruby>って、その場ですてる', isCorrect: false },
      { id: 'b', labelHtml: 'おうちから<ruby>水筒<rt>すいとう</rt></ruby>を<ruby>持<rt>も</rt></ruby>っていく', isCorrect: true },
      { id: 'c', labelHtml: 'ペットボトルを<ruby>買<rt>か</rt></ruby>って、<ruby>中身<rt>なかみ</rt></ruby>をのこす', isCorrect: false },
    ],
    category: 'reduce',
    reasonHtml: '<ruby>水筒<rt>すいとう</rt></ruby>を<ruby>持<rt>も</rt></ruby>っていくと、ペットボトルを<ruby>買<rt>か</rt></ruby>わずにすむよ。ゴミそのものを<ruby>減<rt>へ</rt></ruby>らす「リデュース」だね！',
    reducesHtml: 'ペットボトルが<ruby>減<rt>へ</rt></ruby>るよ。ボトルをつくるための<ruby>材料<rt>ざいりょう</rt></ruby>や、はこぶためのエネルギーも、すくなくできるね。',
  },
];

// ---------- ミッション2：リユース ----------
export const M2_REUSE_EXAMPLES: { id: string; textHtml: string }[] = [
  { id: 'repair', textHtml: 'こわれたおもちゃを、<ruby>直<rt>なお</rt></ruby>して<ruby>使<rt>つか</rt></ruby>う。' },
  { id: 'give', textHtml: 'まだ<ruby>使<rt>つか</rt></ruby>えるものを、<ruby>必要<rt>ひつよう</rt></ruby>な<ruby>人<rt>ひと</rt></ruby>にゆずる。' },
  { id: 'secondhand', textHtml: '<ruby>中古品<rt>ちゅうこひん</rt></ruby>を<ruby>買<rt>か</rt></ruby>って、<ruby>大切<rt>たいせつ</rt></ruby>に<ruby>使<rt>つか</rt></ruby>う。' },
  { id: 'reusable', textHtml: '<ruby>水筒<rt>すいとう</rt></ruby>やマイバッグなど、<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>える<ruby>容器<rt>ようき</rt></ruby>を<ruby>使<rt>つか</rt></ruby>う。' },
  { id: 'longuse', textHtml: 'ものを<ruby>大切<rt>たいせつ</rt></ruby>にあつかって、ながく<ruby>使<rt>つか</rt></ruby>う。' },
];

export const M2_JUDGE_QUESTIONS: M2JudgeQuestion[] = [
  {
    id: 'm2_toy_give',
    questionHtml: 'まだ<ruby>使<rt>つか</rt></ruby>えるおもちゃが、いらなくなったよ。どうするのがリユースかな？',
    choices: [
      { id: 'a', labelHtml: 'こわれていないけど、すぐすてる', isCorrect: false },
      { id: 'b', labelHtml: '<ruby>必要<rt>ひつよう</rt></ruby>な<ruby>人<rt>ひと</rt></ruby>にゆずる', isCorrect: true },
      { id: 'c', labelHtml: '<ruby>水<rt>みず</rt></ruby>につけて、つかえなくする', isCorrect: false },
    ],
    explainHtml: 'まだ<ruby>使<rt>つか</rt></ruby>えるものを、<ruby>必要<rt>ひつよう</rt></ruby>な<ruby>人<rt>ひと</rt></ruby>に<ruby>使<rt>つか</rt></ruby>ってもらうのもリユースだよ！',
  },
  {
    id: 'm2_toy_repair',
    questionHtml: 'おもちゃのタイヤがはずれちゃったよ。どうするのがリユースかな？',
    choices: [
      { id: 'a', labelHtml: 'はずれたら、すぐすてる', isCorrect: false },
      { id: 'b', labelHtml: 'あたらしいのを<ruby>買<rt>か</rt></ruby>って、こわれたのはかざる', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>直<rt>なお</rt></ruby>して、また<ruby>使<rt>つか</rt></ruby>う', isCorrect: true },
    ],
    explainHtml: 'こわれたものを<ruby>直<rt>なお</rt></ruby>して<ruby>使<rt>つか</rt></ruby>うのも、すてきなリユースだよ！',
  },
  {
    id: 'm2_bottle_reuse',
    questionHtml: '<ruby>水筒<rt>すいとう</rt></ruby>を<ruby>毎日<rt>まいにち</rt></ruby><ruby>使<rt>つか</rt></ruby>っているよ。これは4Rのどれかな？',
    choices: [
      { id: 'a', labelHtml: 'リユース（<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>う）', isCorrect: true },
      { id: 'b', labelHtml: 'リサイクル（<ruby>再生利用<rt>さいせいりよう</rt></ruby>する）', isCorrect: false },
      { id: 'c', labelHtml: 'リフューズ（<ruby>断<rt>ことわ</rt></ruby>る）', isCorrect: false },
    ],
    explainHtml: '<ruby>水筒<rt>すいとう</rt></ruby>を<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>うのはリユースだよ。ペットボトルを<ruby>買<rt>か</rt></ruby>わずにすむから、リデュースにもなるね！',
  },
];

export const M2_CRAFT_NOTE =
  '<ruby>工作図鑑<rt>こうさくずかん</rt></ruby>は、リユースの「はってん」だよ。まだ<ruby>使<rt>つか</rt></ruby>えるものを、べつのものにうまれかわらせる<ruby>工夫<rt>くふう</rt></ruby>だね。リユースそのものは、ものを<ruby>製品<rt>せいひん</rt></ruby>としてそのまま、もう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>うことだよ。';

// ---------- ミッション5：焼却施設の流れ（8段階） ----------
export const M5_INCINERATION_STEPS: FlowStep[] = [
  { id: 'collect', titleHtml: '<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>で<ruby>運<rt>はこ</rt></ruby>ばれてくる', descHtml: 'まちで<ruby>集<rt>あつ</rt></ruby>めたゴミが、<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>で<ruby>処理場<rt>しょりじょう</rt></ruby>に<ruby>運<rt>はこ</rt></ruby>ばれてくるよ。', icon: '🚛' },
  { id: 'pit', titleHtml: 'ごみピットにためる', descHtml: '<ruby>運<rt>はこ</rt></ruby>ばれてきたゴミを、おおきな<ruby>穴<rt>あな</rt></ruby>（ピット）にためるよ。', icon: '🕳️' },
  { id: 'crane', titleHtml: 'クレーンでまぜる・<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>へ', descHtml: 'クレーンでゴミをつかんでまぜて、<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>へ<ruby>送<rt>おく</rt></ruby>るよ。', icon: '🏗️' },
  { id: 'burn', titleHtml: '<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>で<ruby>燃<rt>も</rt></ruby>やす', descHtml: 'とても<ruby>高<rt>たか</rt></ruby>い<ruby>温度<rt>おんど</rt></ruby>でゴミを<ruby>燃<rt>も</rt></ruby>やして、<ruby>量<rt>りょう</rt></ruby>をぐんと<ruby>減<rt>へ</rt></ruby>らすよ。', icon: '🔥' },
  { id: 'heat', titleHtml: '<ruby>熱回収<rt>ねつかいしゅう</rt></ruby>', descHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やしたときの<ruby>熱<rt>ねつ</rt></ruby>を<ruby>集<rt>あつ</rt></ruby>めるよ。<ruby>施設<rt>しせつ</rt></ruby>によっては、<ruby>電気<rt>でんき</rt></ruby>をつくったり、おゆをわかしたりするよ。', icon: '♨️' },
  { id: 'exhaust', titleHtml: '<ruby>排<rt>はい</rt></ruby>ガス<ruby>処理<rt>しょり</rt></ruby>', descHtml: 'けむりやガスは、<ruby>薬品<rt>やくひん</rt></ruby>やろ過などの<ruby>設備<rt>せつび</rt></ruby>できれいにするよ。', icon: '🌫️' },
  { id: 'chimney', titleHtml: '<ruby>煙突<rt>えんとつ</rt></ruby>から<ruby>出<rt>だ</rt></ruby>す', descHtml: 'きれいにしたけむりを、<ruby>煙突<rt>えんとつ</rt></ruby>から<ruby>空<rt>そら</rt></ruby>へ<ruby>出<rt>だ</rt></ruby>すよ。', icon: '☁️' },
  { id: 'ash', titleHtml: '<ruby>灰<rt>はい</rt></ruby>などの<ruby>処理<rt>しょり</rt></ruby>', descHtml: 'もやしたあとに<ruby>残<rt>のこ</rt></ruby>った<ruby>灰<rt>はい</rt></ruby>などは、<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ばれることがあるよ。', icon: '🪨' },
];

// ---------- ミッション5：熱の流れ（5段階） ----------
export const M5_HEAT_FLOW: FlowStep[] = [
  { id: 'heat_burn', titleHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やす', descHtml: '<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>でゴミを<ruby>燃<rt>も</rt></ruby>やすと、<ruby>熱<rt>ねつ</rt></ruby>が<ruby>出<rt>で</rt></ruby>るよ。', icon: '🔥' },
  { id: 'heat_collect', titleHtml: '<ruby>熱<rt>ねつ</rt></ruby>を<ruby>集<rt>あつ</rt></ruby>める', descHtml: '<ruby>出<rt>で</rt></ruby>た<ruby>熱<rt>ねつ</rt></ruby>を、<ruby>熱回収設備<rt>ねつかいしゅうせつび</rt></ruby>で<ruby>集<rt>あつ</rt></ruby>めるよ。', icon: '♨️' },
  { id: 'heat_steam', titleHtml: '<ruby>蒸気<rt>じょうき</rt></ruby>をつくる', descHtml: '<ruby>集<rt>あつ</rt></ruby>めた<ruby>熱<rt>ねつ</rt></ruby>で<ruby>水<rt>みず</rt></ruby>をわかして、<ruby>蒸気<rt>じょうき</rt></ruby>をつくるよ。', icon: '💨' },
  { id: 'heat_turbine', titleHtml: 'タービンを<ruby>回<rt>まわ</rt></ruby>す', descHtml: '<ruby>蒸気<rt>じょうき</rt></ruby>のちからで、タービン（おおきなはね）を<ruby>回<rt>まわ</rt></ruby>すよ。', icon: '🌀' },
  { id: 'heat_power', titleHtml: '<ruby>電気<rt>でんき</rt></ruby>をつくる', descHtml: 'タービンが<ruby>回<rt>まわ</rt></ruby>ると、<ruby>電気<rt>でんき</rt></ruby>がつくれるよ。', icon: '💡' },
];

export const M5_HEAT_NOTE_HTML =
  '<ruby>施設<rt>しせつ</rt></ruby>によっては、ゴミを<ruby>燃<rt>も</rt></ruby>やした<ruby>熱<rt>ねつ</rt></ruby>で<ruby>電気<rt>でんき</rt></ruby>をつくったり、おゆをわかしたりするよ。すべての<ruby>施設<rt>しせつ</rt></ruby>でおなじではないよ。';

export const M5_EXHAUST_HTML =
  'ゴミを<ruby>燃<rt>も</rt></ruby>やすと、けむりやガスが<ruby>発生<rt>はっせい</rt></ruby>するよ。<ruby>施設<rt>しせつ</rt></ruby>では、<ruby>薬品<rt>やくひん</rt></ruby>やろ過などを使った<ruby>設備<rt>せつび</rt></ruby>で、けむりに<ruby>含<rt>ふく</rt></ruby>まれるよごれなどを<ruby>取<rt>と</rt></ruby>りのぞいているんだ。';

// ---------- ミッション5：PETボトルのリサイクル（並べ替え用・8段階） ----------
// 「場所」と「だれが」を各工程に付け、2つの「運ぶ」（回収する／リサイクル工場へ）を区別できるようにする
export const M5_PET_FLOW: FlowStep[] = [
  { id: 'pet_sort', titleHtml: '<ruby>分別<rt>ぶんべつ</rt></ruby>する', descHtml: 'キャップとラベルを<ruby>外<rt>はず</rt></ruby>して、<ruby>中<rt>なか</rt></ruby>をすすいで<ruby>出<rt>だ</rt></ruby>すよ。', icon: '🧴', placeHtml: '🏠 <ruby>家庭<rt>かてい</rt></ruby>', whoHtml: 'わたしたち' },
  { id: 'pet_collect', titleHtml: '<ruby>回収<rt>かいしゅう</rt></ruby>する', descHtml: '<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>が、ペットボトルを<ruby>集<rt>あつ</rt></ruby>めて<ruby>運<rt>はこ</rt></ruby>ぶよ。', icon: '🚛', placeHtml: 'まち → <ruby>回収施設<rt>かいしゅうしせつ</rt></ruby>', whoHtml: '<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>' },
  { id: 'pet_remove', titleHtml: '<ruby>異物<rt>いぶつ</rt></ruby>を<ruby>取<rt>と</rt></ruby>りのぞく', descHtml: 'ペットボトルじゃないものや、よごれたものを<ruby>取<rt>と</rt></ruby>りのぞくよ。', icon: '🔍', placeHtml: '<ruby>回収施設<rt>かいしゅうしせつ</rt></ruby>', whoHtml: '<ruby>施設<rt>しせつ</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>' },
  { id: 'pet_press', titleHtml: '<ruby>圧縮<rt>あっしゅく</rt></ruby>する', descHtml: 'ペットボトルをぎゅっと<ruby>圧縮<rt>あっしゅく</rt></ruby>して、ベール（かたまり）にするよ。', icon: '🗜️', placeHtml: '<ruby>回収施設<rt>かいしゅうしせつ</rt></ruby>', whoHtml: '<ruby>施設<rt>しせつ</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>' },
  { id: 'pet_factory', titleHtml: 'リサイクル<ruby>工場<rt>こうじょう</rt></ruby>へ', descHtml: 'ベールを、リサイクル<ruby>工場<rt>こうじょう</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ぶよ。', icon: '🏭', placeHtml: '<ruby>回収施設<rt>かいしゅうしせつ</rt></ruby> → リサイクル<ruby>工場<rt>こうじょう</rt></ruby>', whoHtml: '<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>' },
  { id: 'pet_wash', titleHtml: '<ruby>選別<rt>せんべつ</rt></ruby>・<ruby>洗浄<rt>せんじょう</rt></ruby>', descHtml: '<ruby>工場<rt>こうじょう</rt></ruby>で、もう<ruby>一度<rt>いちど</rt></ruby>えらんで、きれいに<ruby>洗<rt>あら</rt></ruby>うよ。', icon: '🫧', placeHtml: 'リサイクル<ruby>工場<rt>こうじょう</rt></ruby>', whoHtml: '<ruby>工場<rt>こうじょう</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>' },
  { id: 'pet_flake', titleHtml: 'こまかくくだいてフレークなどの<ruby>原料<rt>げんりょう</rt></ruby>にする', descHtml: 'ペットボトルをこまかくくだいて、フレークなどの<ruby>原料<rt>げんりょう</rt></ruby>にするよ。', icon: '✨', placeHtml: 'リサイクル<ruby>工場<rt>こうじょう</rt></ruby>', whoHtml: '<ruby>工場<rt>こうじょう</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>' },
  { id: 'pet_new', titleHtml: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にする', descHtml: '<ruby>原料<rt>げんりょう</rt></ruby>から、あたらしいボトルや<ruby>服<rt>ふく</rt></ruby>などがつくられるよ。', icon: '👕', placeHtml: 'リサイクル<ruby>工場<rt>こうじょう</rt></ruby>', whoHtml: '<ruby>工場<rt>こうじょう</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>' },
];

/** PETの2つの「運ぶ」の区別（「回収する」と「リサイクル工場へ」は別の段階） */
export const M5_PET_TRANSPORT_NOTE_HTML =
  '🚛 「<ruby>回収<rt>かいしゅう</rt></ruby>する」は<ruby>家庭<rt>かてい</rt></ruby>→<ruby>回収施設<rt>かいしゅうしせつ</rt></ruby>へ、「リサイクル<ruby>工場<rt>こうじょう</rt></ruby>へ」は<ruby>回収施設<rt>かいしゅうしせつ</rt></ruby>→<ruby>工場<rt>こうじょう</rt></ruby>へ。<ruby>運<rt>はこ</rt></ruby>ぶものと<ruby>行<rt>い</rt></ruby>き<ruby>先<rt>さき</rt></ruby>がちがうよ。';

/** 焼却の3点（灰・排ガス・熱）をつなげて示す一文（「燃やしたら全部なくなる」の誤解を防ぐ） */
export const M5_BURN_LINK_HTML =
  '🔥→♨️→🌫️→⛰️ <ruby>燃<rt>も</rt></ruby>やした<ruby>熱<rt>ねつ</rt></ruby>は、<ruby>施設<rt>しせつ</rt></ruby>によっては<ruby>電気<rt>でんき</rt></ruby>やおゆに、けむりはきれいにしてから<ruby>煙突<rt>えんとつ</rt></ruby>へ、<ruby>残<rt>のこ</rt></ruby>った<ruby>灰<rt>はい</rt></ruby>は<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>へ。<ruby>燃<rt>も</rt></ruby>やしても、すべてなくなるわけではないよ。';

// ---------- ミッション5：ほかの資源のリサイクル ----------
export const M5_RECYCLE_OTHERS: FlowStep[] = [
  { id: 'recycle_can', titleHtml: 'かん（<ruby>金属<rt>きんぞく</rt></ruby>）', descHtml: 'アルミかんとスチールかんを<ruby>選別<rt>せんべつ</rt></ruby>して、とかすなどして<ruby>材料<rt>ざいりょう</rt></ruby>にするよ。', icon: '🥫' },
  { id: 'recycle_paper', titleHtml: '<ruby>紙<rt>かみ</rt></ruby>', descHtml: '<ruby>紙<rt>かみ</rt></ruby>をほぐして<ruby>原料<rt>げんりょう</rt></ruby>に<ruby>戻<rt>もど</rt></ruby>し、<ruby>再生紙<rt>さいせいし</rt></ruby>などにするよ。', icon: '📰' },
  { id: 'recycle_glass', titleHtml: 'びん（ガラス）', descHtml: 'びんを<ruby>選別<rt>せんべつ</rt></ruby>して、もう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>ったり、くだいてガラスの<ruby>原料<rt>げんりょう</rt></ruby>にしたりするよ。', icon: '🍾' },
];

// ---------- ミッション5：最終処分場（5点＋結びの2文） ----------
export const M5_LANDFILL_POINTS: string[] = [
  '<ruby>焼却<rt>しょうきゃく</rt></ruby>したあとの<ruby>灰<rt>はい</rt></ruby>など、リサイクルできずに<ruby>残<rt>のこ</rt></ruby>ったものをうめる場所だよ。',
  'あんぜんに<ruby>管理<rt>かんり</rt></ruby>されている場所だよ。',
  'どんなものでも、むげんにすてられるわけじゃないよ。',
  'うめることができる場所には、かぎりがあるよ。',
  'ゴミを<ruby>減<rt>へ</rt></ruby>らして、<ruby>資源<rt>しげん</rt></ruby>をゆうこうに<ruby>使<rt>つか</rt></ruby>うことが<ruby>大切<rt>たいせつ</rt></ruby>だよ。',
];

export const M5_LANDFILL_CLOSING_HTML =
  'ごみが<ruby>減<rt>へ</rt></ruby>っても、<ruby>最後<rt>さいご</rt></ruby>に<ruby>残<rt>のこ</rt></ruby>るものがあるんだね。だから、ごみそのものを<ruby>減<rt>へ</rt></ruby>らしたり、<ruby>資源<rt>しげん</rt></ruby>を<ruby>有効<rt>ゆうこう</rt></ruby>に<ruby>使<rt>つか</rt></ruby>ったりすることが<ruby>大切<rt>たいせつ</rt></ruby>なんだ。';

// ---------- クレーン体験 ----------
export const CRANE_PIT_STEPS: FlowStep[] = [
  { id: 'crane_collect', titleHtml: '<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>からもやすゴミが<ruby>運<rt>はこ</rt></ruby>びこまれる', descHtml: 'まちで<ruby>集<rt>あつ</rt></ruby>めたもやすゴミが、<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>で<ruby>処理場<rt>しょりじょう</rt></ruby>にやってくるよ。', icon: '🚛' },
  { id: 'crane_pit', titleHtml: 'ピットにためる', descHtml: 'ゴミは、おおきな<ruby>穴<rt>あな</rt></ruby>（ピット）にためられるよ。', icon: '🕳️' },
  { id: 'crane_grab', titleHtml: 'クレーンでつかむ', descHtml: 'おおきなクレーンが、ゴミをがっしりつかむよ。', icon: '🏗️' },
  { id: 'crane_mix', titleHtml: 'まぜる', descHtml: 'つかんだゴミを、ピットの<ruby>中<rt>なか</rt></ruby>でまぜるよ。', icon: '🌀' },
  { id: 'crane_furnace', titleHtml: '<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>へ<ruby>送<rt>おく</rt></ruby>る', descHtml: 'まぜたゴミを、クレーンで<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ぶよ。', icon: '🔥' },
];

export const CRANE_MIX_REASON_HTML =
  'いろいろな<ruby>種類<rt>しゅるい</rt></ruby>や<ruby>水分<rt>すいぶん</rt></ruby>のゴミをまぜると、<ruby>燃<rt>も</rt></ruby>え<ruby>方<rt>かた</rt></ruby>が<ruby>安定<rt>あんてい</rt></ruby>するよ。<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>で、ずっと<ruby>同<rt>おな</rt></ruby>じように<ruby>燃<rt>も</rt></ruby>やせるようにする<ruby>工夫<rt>くふう</rt></ruby>なんだ。';

// ---------- まちチャレンジ ----------
export const TOWN_ROLES: TownRole[] = [
  { id: 'resident', nameHtml: '<ruby>住民<rt>じゅうみん</rt></ruby>', roleHtml: 'ゴミを<ruby>分<rt>わ</rt></ruby>けて<ruby>出<rt>だ</rt></ruby>したり、ゴミを<ruby>減<rt>へ</rt></ruby>らす<ruby>工夫<rt>くふう</rt></ruby>をしたりする<ruby>人<rt>ひと</rt></ruby>たちだよ。' },
  { id: 'city', nameHtml: '<ruby>市役所<rt>しやくしょ</rt></ruby>・<ruby>自治体<rt>じちたい</rt></ruby>', roleHtml: 'ゴミの<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>や<ruby>出<rt>だ</rt></ruby>し<ruby>方<rt>かた</rt></ruby>をきめて、みんなにしらせる<ruby>仕事<rt>しごと</rt></ruby>だよ。' },
  { id: 'collector', nameHtml: '<ruby>収集業者<rt>しゅうしゅうぎょうしゃ</rt></ruby>', roleHtml: 'ごみ<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>で、まちのゴミを<ruby>集<rt>あつ</rt></ruby>めて<ruby>運<rt>はこ</rt></ruby>ぶ<ruby>人<rt>ひと</rt></ruby>たちだよ。' },
  { id: 'facility', nameHtml: '<ruby>処理施設<rt>しょりしせつ</rt></ruby>の<ruby>職員<rt>しょくいん</rt></ruby>', roleHtml: '<ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>や<ruby>選別<rt>せんべつ</rt></ruby>の<ruby>設備<rt>せつび</rt></ruby>をうごかして、ゴミを<ruby>処理<rt>しょり</rt></ruby>する<ruby>人<rt>ひと</rt></ruby>たちだよ。' },
  { id: 'recycler', nameHtml: 'リサイクル<ruby>事業者<rt>じぎょうしゃ</rt></ruby>', roleHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミを<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にうまれかわらせる<ruby>会社<rt>かいしゃ</rt></ruby>だよ。' },
  { id: 'maker', nameHtml: '<ruby>製造業者<rt>せいぞうぎょうしゃ</rt></ruby>', roleHtml: 'リサイクルされた<ruby>材料<rt>ざいりょう</rt></ruby>をつかって、あたらしい<ruby>製品<rt>せいひん</rt></ruby>をつくる<ruby>会社<rt>かいしゃ</rt></ruby>だよ。' },
];

export const TOWN_SCENES: TownScene[] = [
  {
    id: 'town_more_waste',
    titleHtml: 'ごみが<ruby>増<rt>ふ</rt></ruby>えてきた！',
    naviQuestionHtml: 'まちのゴミがどんどん<ruby>増<rt>ふ</rt></ruby>えてきたよ。どうしたらいいかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>必要<rt>ひつよう</rt></ruby>のないものを<ruby>買<rt>か</rt></ruby>わない<ruby>工夫<rt>くふう</rt></ruby>をする', isCorrect: true },
      { id: 'b', labelHtml: 'ゴミをかくす', isCorrect: false },
      { id: 'c', labelHtml: 'ゴミをどんどん<ruby>増<rt>ふ</rt></ruby>やす', isCorrect: false },
    ],
    explainHtml: 'そもそもゴミを<ruby>出<rt>だ</rt></ruby>さない<ruby>工夫<rt>くふう</rt></ruby>が<ruby>大切<rt>たいせつ</rt></ruby>だね！',
  },
  {
    id: 'town_mixed',
    titleHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミに、ちがうものがまざっている！',
    naviQuestionHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミに、ちがうものがまざっているよ。どうしたらいいかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>分別方法<rt>ぶんべつほうほう</rt></ruby>を、わかりやすくしらせる', isCorrect: true },
      { id: 'b', labelHtml: 'まざったままでいいや、とそのままにする', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミを、ぜんぶもやすゴミにする', isCorrect: false },
    ],
    explainHtml: '<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>がわかりやすく<ruby>伝<rt>つた</rt></ruby>わると、みんなが<ruby>正<rt>ただ</rt></ruby>しく<ruby>分<rt>わ</rt></ruby>けられるようになるね！',
  },
  {
    id: 'town_truck',
    titleHtml: '<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>',
    naviQuestionHtml: 'ごみ<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>は、どんな<ruby>仕事<rt>しごと</rt></ruby>をしているかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>が<ruby>集<rt>あつ</rt></ruby>めて<ruby>運<rt>はこ</rt></ruby>ぶ', isCorrect: true },
      { id: 'b', labelHtml: 'ゴミをその場でもやす', isCorrect: false },
      { id: 'c', labelHtml: 'ゴミを<ruby>家<rt>いえ</rt></ruby>に<ruby>持<rt>も</rt></ruby>ってかえる', isCorrect: false },
    ],
    explainHtml: 'ごみ<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>は、まちのゴミを<ruby>集<rt>あつ</rt></ruby>めて、<ruby>処理場<rt>しょりじょう</rt></ruby>まで<ruby>運<rt>はこ</rt></ruby>ぶ<ruby>大切<rt>たいせつ</rt></ruby>な<ruby>仕事<rt>しごと</rt></ruby>をしているよ！',
  },
];

export const TOWN_SUMMARY_HTML =
  'ゴミ<ruby>処理<rt>しょり</rt></ruby>は、<ruby>一人<rt>ひとり</rt></ruby>だけではできないんだ。<ruby>住民<rt>じゅうみん</rt></ruby>、<ruby>自治体<rt>じちたい</rt></ruby>、<ruby>収集<rt>しゅうしゅう</rt></ruby>する<ruby>人<rt>ひと</rt></ruby>、<ruby>施設<rt>しせつ</rt></ruby>で<ruby>働<rt>はたら</rt></ruby>く<ruby>人<rt>ひと</rt></ruby>、リサイクルする<ruby>会社<rt>かいしゃ</rt></ruby>など、たくさんの<ruby>人<rt>ひと</rt></ruby>が<ruby>協力<rt>きょうりょく</rt></ruby>しているんだね！';

// ---------- 最終まとめ「ナビからの最後のたしかめ！」 ----------
export const FINAL_REVIEW_QUESTIONS: FinalReviewQuestion[] = [
  {
    id: 'final_flow',
    questionHtml: 'ゴミのゆくえとして、<ruby>正<rt>ただ</rt></ruby>しい<ruby>順番<rt>じゅんばん</rt></ruby>はどれかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>収集<rt>しゅうしゅう</rt></ruby> → <ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby> → <ruby>焼却<rt>しょうきゃく</rt></ruby>したあとの<ruby>灰<rt>はい</rt></ruby>などの<ruby>処理<rt>しょり</rt></ruby>', isCorrect: true },
      { id: 'b', labelHtml: '<ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby> → <ruby>収集<rt>しゅうしゅう</rt></ruby> → <ruby>灰<rt>はい</rt></ruby>の<ruby>処理<rt>しょり</rt></ruby>', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>灰<rt>はい</rt></ruby>の<ruby>処理<rt>しょり</rt></ruby> → <ruby>収集<rt>しゅうしゅう</rt></ruby> → <ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby>', isCorrect: false },
    ],
    explainHtml: 'ゴミは<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>で<ruby>集<rt>あつ</rt></ruby>められて、<ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby>で<ruby>燃<rt>も</rt></ruby>やされるよ。<ruby>残<rt>のこ</rt></ruby>った<ruby>灰<rt>はい</rt></ruby>などは、<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>へ<ruby>運<rt>はこ</rt></ruby>ばれることがあるよ。',
  },
  {
    id: 'final_why_sort',
    questionHtml: 'どうしてゴミを<ruby>分<rt>わ</rt></ruby>けるのかな？',
    choices: [
      { id: 'a', labelHtml: 'リサイクルしやすくして、<ruby>資源<rt>しげん</rt></ruby>を<ruby>大切<rt>たいせつ</rt></ruby>につかうため', isCorrect: true },
      { id: 'b', labelHtml: 'ゴミを<ruby>増<rt>ふ</rt></ruby>やすため', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>分<rt>わ</rt></ruby>けなくても、ぜんぶおなじになるから', isCorrect: false },
    ],
    explainHtml: 'ゴミを<ruby>分<rt>わ</rt></ruby>けると、<ruby>資源<rt>しげん</rt></ruby>になるものはリサイクルできて、もやすゴミもあんぜんに<ruby>処理<rt>しょり</rt></ruby>できるよ。',
  },
  {
    id: 'final_who',
    questionHtml: 'わたしたちのくらしを、ゴミの<ruby>面<rt>めん</rt></ruby>からささえているのはだれかな？',
    choices: [
      { id: 'a', labelHtml: 'ゴミを<ruby>出<rt>だ</rt></ruby>す<ruby>人<rt>ひと</rt></ruby>だけ', isCorrect: false },
      { id: 'b', labelHtml: '<ruby>住民<rt>じゅうみん</rt></ruby>・<ruby>自治体<rt>じちたい</rt></ruby>・<ruby>収集<rt>しゅうしゅう</rt></ruby>する<ruby>人<rt>ひと</rt></ruby>・<ruby>施設<rt>しせつ</rt></ruby>の<ruby>人<rt>ひと</rt></ruby>・リサイクルする<ruby>会社<rt>かいしゃ</rt></ruby>など、たくさんの<ruby>人<rt>ひと</rt></ruby>', isCorrect: true },
      { id: 'c', labelHtml: 'だれもささえていない', isCorrect: false },
    ],
    explainHtml: 'ゴミの<ruby>処理<rt>しょり</rt></ruby>は、たくさんの<ruby>人<rt>ひと</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>でささえられているよ。みんなが<ruby>協力<rt>きょうりょく</rt></ruby>しているんだね！',
  },
  {
    id: 'final_myself',
    questionHtml: 'じぶんにできることとして、いちばんいいのはどれかな？',
    choices: [
      { id: 'a', labelHtml: 'マイバッグを<ruby>使<rt>つか</rt></ruby>う・つめかえをえらぶ・たべ<ruby>残<rt>のこ</rt></ruby>しを<ruby>減<rt>へ</rt></ruby>らす・ものをながく<ruby>使<rt>つか</rt></ruby>う', isCorrect: true },
      { id: 'b', labelHtml: 'いらないものを、たくさん<ruby>買<rt>か</rt></ruby>う', isCorrect: false },
      { id: 'c', labelHtml: 'ゴミを<ruby>分<rt>わ</rt></ruby>けずに、ぜんぶおなじ<ruby>袋<rt>ふくろ</rt></ruby>に<ruby>入<rt>い</rt></ruby>れる', isCorrect: false },
    ],
    explainHtml: 'マイバッグやつめかえ、たべ<ruby>残<rt>のこ</rt></ruby>しを<ruby>減<rt>へ</rt></ruby>らすこと、ものをながく<ruby>使<rt>つか</rt></ruby>うことは、きょうからできる<ruby>工夫<rt>くふう</rt></ruby>だよ。',
  },
  {
    id: 'final_ash',
    questionHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やしたあとにも<ruby>灰<rt>はい</rt></ruby>が<ruby>残<rt>のこ</rt></ruby>るのはなぜ？ だから、わたしたちにはどんな<ruby>工夫<rt>くふう</rt></ruby>ができるかな？',
    choices: [
      { id: 'a', labelHtml: '<ruby>燃<rt>も</rt></ruby>やしても<ruby>灰<rt>はい</rt></ruby>などが<ruby>残<rt>のこ</rt></ruby>るから、ゴミそのものを<ruby>減<rt>へ</rt></ruby>らす<ruby>工夫<rt>くふう</rt></ruby>（リデュース・リフューズ）が<ruby>大切<rt>たいせつ</rt></ruby>だよ', isCorrect: true },
      { id: 'b', labelHtml: '<ruby>燃<rt>も</rt></ruby>やせば<ruby>灰<rt>はい</rt></ruby>もなくなるから、たくさん<ruby>燃<rt>も</rt></ruby>やせばいい', isCorrect: false },
      { id: 'c', labelHtml: '<ruby>灰<rt>はい</rt></ruby>が<ruby>残<rt>のこ</rt></ruby>るのは、<ruby>燃<rt>も</rt></ruby>やし<ruby>方<rt>かた</rt></ruby>が<ruby>悪<rt>わる</rt></ruby>いから', isCorrect: false },
    ],
    explainHtml: 'ゴミを<ruby>燃<rt>も</rt></ruby>やしても、<ruby>灰<rt>はい</rt></ruby>などが<ruby>残<rt>のこ</rt></ruby>るよ。だから、はじめからゴミを<ruby>出<rt>だ</rt></ruby>さない<ruby>工夫<rt>くふう</rt></ruby>（マイバッグ・つめかえ・たべ<ruby>残<rt>のこ</rt></ruby>しを<ruby>減<rt>へ</rt></ruby>らす・ものをながく<ruby>使<rt>つか</rt></ruby>う）が<ruby>大切<rt>たいせつ</rt></ruby>なんだ。4Rのはじめの<ruby>一歩<rt>いっぽ</rt></ruby>と、<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>の<ruby>学習<rt>がくしゅう</rt></ruby>がつながっているね！',
  },
];

export const FINAL_MESSAGE_HTML =
  'ゴミを<ruby>減<rt>へ</rt></ruby>らす<ruby>工夫<rt>くふう</rt></ruby>をして、<ruby>正<rt>ただ</rt></ruby>しく<ruby>分<rt>わ</rt></ruby>けて<ruby>出<rt>だ</rt></ruby>すこと。そして、<ruby>集<rt>あつ</rt></ruby>める<ruby>人<rt>ひと</rt></ruby>、<ruby>処理<rt>しょり</rt></ruby>する<ruby>人<rt>ひと</rt></ruby>、<ruby>資源<rt>しげん</rt></ruby>をうまれかわらせる<ruby>人<rt>ひと</rt></ruby>たちが<ruby>協力<rt>きょうりょく</rt></ruby>すること。みんなの<ruby>暮<rt>く</rt></ruby>らしは、たくさんの<ruby>人<rt>ひと</rt></ruby>の<ruby>仕事<rt>しごと</rt></ruby>によって<ruby>支<rt>ささ</rt></ruby>えられているんだね！';

// ---------- M3：段階学習 ----------
export const M3_STAGES: M3Stage[] = [
  {
    id: 'm3_stage1',
    titleHtml: 'ステージ1：きほんの<ruby>分別<rt>ぶんべつ</rt></ruby>',
    descHtml: 'まずは、おおまかに3つに<ruby>分<rt>わ</rt></ruby>けよう。「<ruby>資源<rt>しげん</rt></ruby>として<ruby>集<rt>あつ</rt></ruby>めるもの」「もやすゴミ」「そのほかの<ruby>分別<rt>ぶんべつ</rt></ruby>が<ruby>必要<rt>ひつよう</rt></ruby>なもの」だよ。',
    bins: [
      { labelHtml: '<ruby>資源<rt>しげん</rt></ruby>として<ruby>集<rt>あつ</rt></ruby>めるもの', categories: ['plastic', 'pet', 'metal', 'glass', 'paper'] },
      { labelHtml: 'もやすゴミ', categories: ['burnable'] },
      { labelHtml: 'そのほかの<ruby>分別<rt>ぶんべつ</rt></ruby>が<ruby>必要<rt>ひつよう</rt></ruby>なもの', categories: ['nonburnable', 'hazardous', 'bulky', 'local_rule'] },
    ],
    itemCategories: ['plastic', 'pet', 'metal', 'glass', 'paper', 'burnable', 'hazardous'],
  },
  {
    id: 'm3_stage2',
    titleHtml: 'ステージ2：<ruby>資源<rt>しげん</rt></ruby>の<ruby>種類<rt>しゅるい</rt></ruby>',
    descHtml: '<ruby>資源<rt>しげん</rt></ruby>を、もっとくわしく4つに<ruby>分<rt>わ</rt></ruby>けよう。PETボトル・かん・びん・<ruby>古紙<rt>こし</rt></ruby>だよ。',
    bins: [
      { labelHtml: 'PETボトル', categories: ['pet'] },
      { labelHtml: 'かん・<ruby>金属<rt>きんぞく</rt></ruby>', categories: ['metal'] },
      { labelHtml: 'ガラスびん', categories: ['glass'] },
      { labelHtml: '<ruby>古紙<rt>こし</rt></ruby>', categories: ['paper'] },
    ],
    itemCategories: ['pet', 'metal', 'glass', 'paper'],
  },
  {
    id: 'm3_stage3',
    titleHtml: 'ステージ3：<ruby>出<rt>だ</rt></ruby>すまえの<ruby>準備<rt>じゅんび</rt></ruby>',
    descHtml: '<ruby>出<rt>だ</rt></ruby>すまえの<ruby>準備<rt>じゅんび</rt></ruby>を<ruby>確認<rt>かくにん</rt></ruby>しよう。PETボトルはキャップとラベルを<ruby>外<rt>はず</rt></ruby>して<ruby>中<rt>なか</rt></ruby>をすすぐ、かん・びんは<ruby>中身<rt>なかみ</rt></ruby>を<ruby>空<rt>あ</rt></ruby>きにする、<ruby>古紙<rt>こし</rt></ruby>は<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けてよごれを<ruby>確認<rt>かくにん</rt></ruby>するよ。',
    bins: [
      { labelHtml: '<ruby>準備<rt>じゅんび</rt></ruby>ばっちり！', categories: ['pet', 'metal', 'glass', 'paper'] },
      { labelHtml: 'もういちど<ruby>確認<rt>かくにん</rt></ruby>', categories: ['pet', 'metal', 'glass', 'paper'] },
    ],
    itemCategories: ['pet', 'metal', 'glass', 'paper'],
  },
];

// ---------- M4：選別施設のビン ----------
export const M4_SORT_BINS: M4SortBin[] = [
  { id: 'bin_pet', labelHtml: 'PETボトル', color: '#639eb5', category: 'pet', exampleHtml: 'キャップとラベルを<ruby>外<rt>はず</rt></ruby>して、<ruby>中<rt>なか</rt></ruby>をすすいだペットボトル' },
  { id: 'bin_metal', labelHtml: 'かん・<ruby>金属<rt>きんぞく</rt></ruby>', color: '#bfa048', category: 'metal', exampleHtml: 'アルミかん・スチールかん' },
  { id: 'bin_glass', labelHtml: 'ガラスびん', color: '#588ea3', category: 'glass', exampleHtml: 'きれいなあきびん' },
  { id: 'bin_paper', labelHtml: '<ruby>紙類<rt>かみるい</rt></ruby>', color: '#5b9a6b', category: 'paper', exampleHtml: '<ruby>新聞<rt>しんぶん</rt></ruby>・ダンボール・<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パック' },
  { id: 'bin_other', labelHtml: '<ruby>異物<rt>いぶつ</rt></ruby>・<ruby>対象外<rt>たいしょうがい</rt></ruby>', color: '#8a8a8a', category: null, exampleHtml: 'よごれたプラスチック<ruby>包装<rt>ほうそう</rt></ruby>や<ruby>乾電池<rt>かんでんち</rt></ruby>など、ほかのビンに<ruby>入<rt>はい</rt></ruby>らないもの' },
];
