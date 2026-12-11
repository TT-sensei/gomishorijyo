import { Card4RDef, CraftIdea, EcoQuizQuestion, FacilityHotspot, MissionMeta, SortItemDef, WhyQuestion } from './types';

export const MUNICIPALITY_NOTICE_HTML =
  '※ ゴミの<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>は、<ruby>住<rt>す</rt></ruby>んでいる<ruby>市<rt>し</rt></ruby>や<ruby>町<rt>まち</rt></ruby>によってちがうことがあります。';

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
    id: 'solar',
    screen: 'hub',
    xPct: 55,
    yPct: 40,
    labelHtml: '☀️ ソーラーパネル',
    factHtml: '<ruby>太陽<rt>たいよう</rt></ruby>の<ruby>光<rt>ひかり</rt></ruby>で<ruby>電気<rt>でんき</rt></ruby>をつくって、<ruby>処理場<rt>しょりじょう</rt></ruby>の<ruby>機械<rt>きかい</rt></ruby>をうごかしているよ！',
  },
  {
    id: 'chimney',
    screen: 'hub',
    xPct: 67,
    yPct: 33,
    labelHtml: '☁️ クリーン<ruby>煙突<rt>えんとつ</rt></ruby>',
    factHtml: 'フィルターでけむりをきれいにしてから、<ruby>空<rt>そら</rt></ruby>へだしているんだ！',
  },
  {
    id: 'entrance',
    screen: 'hub',
    xPct: 37,
    yPct: 48,
    labelHtml: '🚛 <ruby>搬入口<rt>はんにゅうこう</rt></ruby>',
    factHtml: 'まちから<ruby>集<rt>あつ</rt></ruby>めたゴミが、ごみ<ruby>収集車<rt>しゅうしゅうしゃ</rt></ruby>でここに<ruby>運<rt>はこ</rt></ruby>びこまれるよ！',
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
    id: 'furnace_window',
    screen: 'processing',
    xPct: 18,
    yPct: 34,
    labelHtml: '🔥 <ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>',
    factHtml: 'もやすゴミをとても<ruby>高<rt>たか</rt></ruby>い<ruby>温度<rt>おんど</rt></ruby>でもやして、ゴミの<ruby>量<rt>りょう</rt></ruby>をぐんと<ruby>減<rt>へ</rt></ruby>らすよ！',
  },
  {
    id: 'recycle_press',
    screen: 'processing',
    xPct: 82,
    yPct: 34,
    labelHtml: '⚙️ <ruby>選別<rt>せんべつ</rt></ruby>・<ruby>加工機<rt>かこうき</rt></ruby>',
    factHtml: '<ruby>資源<rt>しげん</rt></ruby>ゴミを<ruby>種類<rt>しゅるい</rt></ruby>ごとにわけ、つぶして<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にするよ！',
  },
];

export const SORT_ITEMS_CATALOG: Record<string, SortItemDef> = {
  // ===== 資源ゴミ (Recyclables: 8 items) =====
  pet: {
    id: 'pet',
    nameHtml: 'ペットボトル',
    plainName: 'ペットボトル',
    spriteKey: 'pet',
    category: 'resource',
    isPetBottle: true,
    hintHtml: '♻️ ペットボトルは<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！あたらしいボトルや<ruby>服<rt>ふく</rt></ruby>にうまれかわるよ。',
    whyHtml: 'ペットボトルは、きれいに<ruby>集<rt>あつ</rt></ruby>めると<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>になる<ruby>資源<rt>しげん</rt></ruby>だよ！',
  },
  can: {
    id: 'can',
    nameHtml: 'あきかん（アルミかん）',
    plainName: 'あきかん',
    spriteKey: 'can',
    category: 'resource',
    hintHtml: '♻️ あきかん（アルミかん）は<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！とかしてまた<ruby>新<rt>あたら</rt></ruby>しいかんにできるよ。',
    whyHtml: 'あきかんは、とかすとまた<ruby>新<rt>あたら</rt></ruby>しいかんにうまれかわる<ruby>資源<rt>しげん</rt></ruby>だよ！',
  },
  steel_can: {
    id: 'steel_can',
    nameHtml: 'スチールかん（<ruby>缶詰<rt>かんづめ</rt></ruby>のかん）',
    plainName: 'スチールかん',
    spriteKey: 'steel_can',
    category: 'resource',
    hintHtml: '♻️ <ruby>缶詰<rt>かんづめ</rt></ruby>などのスチールかんは<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！<ruby>鉄<rt>てつ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にうまれかわるよ。',
    whyHtml: 'スチールかんは、<ruby>鉄<rt>てつ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にうまれかわる<ruby>資源<rt>しげん</rt></ruby>だよ！',
  },
  glass_bottle: {
    id: 'glass_bottle',
    nameHtml: 'あきびん（ガラスびん）',
    plainName: 'あきびん',
    spriteKey: 'glass_bottle',
    category: 'resource',
    hintHtml: '♻️ きれいに<ruby>洗<rt>あら</rt></ruby>ったあきびんは<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！とかしてまた<ruby>新<rt>あたら</rt></ruby>しいびんになるよ。',
    whyHtml: 'あきびんは、とかすとまた<ruby>新<rt>あたら</rt></ruby>しいびんになる<ruby>資源<rt>しげん</rt></ruby>だよ！',
  },
  paper: {
    id: 'paper',
    nameHtml: '<ruby>新聞<rt>しんぶん</rt></ruby>・ざっし',
    plainName: '新聞・ざっし',
    spriteKey: 'paper',
    category: 'resource',
    hintHtml: '♻️ きれいな<ruby>新聞<rt>しんぶん</rt></ruby>やざっしは<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！ノートや<ruby>再生紙<rt>さいせいし</rt></ruby>にうまれかわるよ。',
    whyHtml: '<ruby>新聞<rt>しんぶん</rt></ruby>や<ruby>雑誌<rt>ざっし</rt></ruby>は、<ruby>集<rt>あつ</rt></ruby>めて<ruby>新<rt>あたら</rt></ruby>しい<ruby>紙<rt>かみ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にできるよ！',
  },
  cardboard: {
    id: 'cardboard',
    nameHtml: 'ダンボール',
    plainName: 'ダンボール',
    spriteKey: 'cardboard_box',
    category: 'resource',
    hintHtml: '♻️ きれいなダンボールは<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！たたんでひもでしばって<ruby>出<rt>だ</rt></ruby>すと、またダンボールになるよ。',
    whyHtml: 'ダンボールは、<ruby>集<rt>あつ</rt></ruby>めてまたダンボールや<ruby>紙<rt>かみ</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>にできるよ！',
  },
  milk_carton: {
    id: 'milk_carton',
    nameHtml: '<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パック',
    plainName: '牛乳パック',
    spriteKey: 'milk_carton',
    category: 'resource',
    hintHtml: '♻️ <ruby>洗<rt>あら</rt></ruby>ってひらいた<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パックは<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！トイレットペーパーなどにうまれかわるよ。',
    whyHtml: '<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>パックは、<ruby>洗<rt>あら</rt></ruby>ってひらくとトイレットペーパーなどの<ruby>材料<rt>ざいりょう</rt></ruby>になるよ！',
  },
  food_tray: {
    id: 'food_tray',
    nameHtml: 'きれいな<ruby>食品<rt>しょくひん</rt></ruby>トレイ',
    plainName: '食品トレイ',
    spriteKey: 'food_tray',
    category: 'resource',
    hintHtml: '♻️ きれいに<ruby>洗<rt>あら</rt></ruby>った<ruby>食品<rt>しょくひん</rt></ruby>トレイは<strong><ruby>資源<rt>しげん</rt></ruby>ゴミ</strong>だよ！また<ruby>新<rt>あたら</rt></ruby>しいトレイにリサイクルできるよ。',
    whyHtml: 'きれいなトレイは、<ruby>洗<rt>あら</rt></ruby>うとまた<ruby>新<rt>あたら</rt></ruby>しいトレイの<ruby>材料<rt>ざいりょう</rt></ruby>になるよ！',
  },

  // ===== もやすゴミ (Burnable trash: 7 items) =====
  food: {
    id: 'food',
    nameHtml: '<ruby>生<rt>なま</rt></ruby>ゴミ（くだものの<ruby>皮<rt>かわ</rt></ruby>）',
    plainName: '生ゴミ（くだものの皮）',
    spriteKey: 'food',
    category: 'burnable',
    hintHtml: '🔥 くだものの<ruby>皮<rt>かわ</rt></ruby>などの<ruby>生<rt>なま</rt></ruby>ゴミは<strong>もやすゴミ</strong>だよ！<ruby>水気<rt>みずけ</rt></ruby>をきってだすと<ruby>焼却<rt>しょうきゃく</rt></ruby>しやすいよ。',
    whyHtml: '<ruby>生<rt>なま</rt></ruby>ゴミは<ruby>水分<rt>すいぶん</rt></ruby>が<ruby>多<rt>おお</rt></ruby>いと<ruby>燃<rt>も</rt></ruby>えにくいよ。<ruby>水気<rt>みずけ</rt></ruby>を<ruby>切<rt>き</rt></ruby>る<ruby>工夫<rt>くふう</rt></ruby>も<ruby>大切<rt>たいせつ</rt></ruby>だね！',
  },
  fish_veggie: {
    id: 'fish_veggie',
    nameHtml: '<ruby>生<rt>なま</rt></ruby>ゴミ（<ruby>魚<rt>さかな</rt></ruby>のほね・<ruby>野菜<rt>やさい</rt></ruby>くず）',
    plainName: '生ゴミ（魚のほね・野菜くず）',
    spriteKey: 'fish_veggie',
    category: 'burnable',
    hintHtml: '🔥 <ruby>魚<rt>さかな</rt></ruby>のほねや<ruby>野菜<rt>やさい</rt></ruby>くずの<ruby>生<rt>なま</rt></ruby>ゴミは<strong>もやすゴミ</strong>だよ！<ruby>水気<rt>みずけ</rt></ruby>をよくきって<ruby>出<rt>だ</rt></ruby>そう。',
    whyHtml: '<ruby>生<rt>なま</rt></ruby>ゴミは<ruby>水分<rt>すいぶん</rt></ruby>が<ruby>多<rt>おお</rt></ruby>いと<ruby>燃<rt>も</rt></ruby>えにくいよ。<ruby>水気<rt>みずけ</rt></ruby>をよく<ruby>切<rt>き</rt></ruby>って<ruby>出<rt>だ</rt></ruby>そう！',
  },
  fallen_leaves: {
    id: 'fallen_leaves',
    nameHtml: '<ruby>落<rt>お</rt></ruby>ち<ruby>葉<rt>ば</rt></ruby>・えだ',
    plainName: '落ち葉・えだ',
    spriteKey: 'fallen_leaves',
    category: 'burnable',
    hintHtml: '🔥 にわの<ruby>落<rt>お</rt></ruby>ち<ruby>葉<rt>ば</rt></ruby>や小えだは<strong>もやすゴミ</strong>だよ！かわかしてから<ruby>出<rt>だ</rt></ruby>すとかるくなるよ。',
    whyHtml: '<ruby>落<rt>お</rt></ruby>ち<ruby>葉<rt>ば</rt></ruby>やえだは、かわかすと<ruby>燃<rt>も</rt></ruby>やしやすくなるよ！',
  },
  dirty_tissue: {
    id: 'dirty_tissue',
    nameHtml: 'よごれた<ruby>紙<rt>かみ</rt></ruby>・ティッシュ',
    plainName: 'よごれた紙・ティッシュ',
    spriteKey: 'dirty_tissue',
    category: 'burnable',
    hintHtml: '🔥 つかったティッシュやよごれた<ruby>紙<rt>かみ</rt></ruby>はリサイクルできないから、<strong>もやすゴミ</strong>に<ruby>分<rt>わ</rt></ruby>けるよ！',
    whyHtml: 'よごれが<ruby>強<rt>つよ</rt></ruby>い<ruby>紙<rt>かみ</rt></ruby>は、きれいな<ruby>古紙<rt>こし</rt></ruby>とは<ruby>分<rt>わ</rt></ruby>けて<ruby>処理<rt>しょり</rt></ruby>する<ruby>場合<rt>ばあい</rt></ruby>があるよ！',
  },
  chopsticks: {
    id: 'chopsticks',
    nameHtml: 'わりばし',
    plainName: 'わりばし',
    spriteKey: 'chopsticks',
    category: 'burnable',
    hintHtml: '🔥 つかいおわった<ruby>木<rt>き</rt></ruby>のわりばしは<strong>もやすゴミ</strong>だよ！マイはしを<ruby>使<rt>つか</rt></ruby>うとゴミも<ruby>減<rt>へ</rt></ruby>らせるね。',
    whyHtml: '<ruby>木<rt>き</rt></ruby>のわりばしは、もやして<ruby>処理<rt>しょり</rt></ruby>するよ。マイはしを<ruby>使<rt>つか</rt></ruby>うとゴミも<ruby>減<rt>へ</rt></ruby>らせるね！',
  },
  old_cloth: {
    id: 'old_cloth',
    nameHtml: '<ruby>布<rt>ぬの</rt></ruby>・<ruby>古<rt>ふる</rt></ruby>ぎ（よごれたぞうきん）',
    plainName: '布・古ぎ',
    spriteKey: 'old_cloth',
    category: 'burnable',
    hintHtml: '🔥 よごれてボロボロになった<ruby>布<rt>ぬの</rt></ruby>やぞうきんは<strong>もやすゴミ</strong>だよ！',
    whyHtml: 'よごれてボロボロの<ruby>布<rt>ぬの</rt></ruby>は、もやすゴミとして<ruby>処理<rt>しょり</rt></ruby>するよ！',
  },
  snack_wrapper: {
    id: 'snack_wrapper',
    nameHtml: 'よごれたおかし<ruby>袋<rt>ぶくろ</rt></ruby>',
    plainName: 'よごれたおかし袋',
    spriteKey: 'snack_wrapper',
    category: 'burnable',
    hintHtml: '🔥 あぶらやこなでよごれたおかし<ruby>袋<rt>ぶくろ</rt></ruby>は<strong>もやすゴミ</strong>に<ruby>分<rt>わ</rt></ruby>けることが多いよ！（<ruby>市<rt>し</rt></ruby>や<ruby>町<rt>まち</rt></ruby>のルールもたしかめてね）',
    whyHtml: 'あぶらでよごれた<ruby>袋<rt>ぶくろ</rt></ruby>は、きれいな<ruby>資源<rt>しげん</rt></ruby>とは<ruby>分<rt>わ</rt></ruby>けて、もやすゴミにする<ruby>場合<rt>ばあい</rt></ruby>が<ruby>多<rt>おお</rt></ruby>いよ！',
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
 * Builds a fresh, varied sorting queue from the expanded 15-item catalog.
 * - Balances resource (資源ゴミ) and burnable (もやすゴミ) items (~50/50).
 * - Draws unique items without duplicates when count <= catalog size.
 * - Guarantees no two consecutive items share the same id.
 */
export function buildVariedSortQueue(
  count: number,
  options?: { includePet?: boolean }
): SortItemDef[] {
  const allItems = Object.values(SORT_ITEMS_CATALOG);
  const resourceAll = allItems.filter((item) => item.category === 'resource');
  const burnableAll = allItems.filter((item) => item.category === 'burnable');

  const resourceTarget = Math.min(resourceAll.length, Math.ceil(count / 2));
  const burnableTarget = Math.min(burnableAll.length, count - resourceTarget);

  let chosenResources: SortItemDef[] = [];
  if (options?.includePet && SORT_ITEMS_CATALOG.pet) {
    const others = shuffleArray(resourceAll.filter((it) => it.id !== 'pet'));
    chosenResources = [SORT_ITEMS_CATALOG.pet, ...others.slice(0, Math.max(0, resourceTarget - 1))];
  } else {
    chosenResources = shuffleArray(resourceAll).slice(0, resourceTarget);
  }

  const chosenBurnables = shuffleArray(burnableAll).slice(0, burnableTarget);

  // If count exceeds single-pass unique pool, top up from shuffled catalog
  const selected: SortItemDef[] = [...chosenResources, ...chosenBurnables];
  while (selected.length < count) {
    const extra = shuffleArray(allItems);
    for (const item of extra) {
      if (selected.length >= count) break;
      selected.push(item);
    }
  }

  // Shuffle and prevent back-to-back identical items or long runs of the same category
  let result = shuffleArray(selected);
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
        // Find a swap candidate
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

  // Keep PET bottle within the first 4 items when requested for Mission 3 tip pacing
  if (options?.includePet) {
    const petIdx = result.findIndex((it) => it.id === 'pet');
    if (petIdx > 3) {
      const targetIdx = Math.floor(Math.random() * 3) + 1;
      [result[petIdx], result[targetIdx]] = [result[targetIdx], result[petIdx]];
    }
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
];

export const ECO_QUIZ_QUESTIONS: EcoQuizQuestion[] = [
  {
    id: 'q_pet_prep',
    badge: '🧴 ペットボトルのひみつ',
    badgeColor: '#639eb5',
    spriteKey: 'pet',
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
];
