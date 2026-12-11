(() => {
  // src/audio.ts
  var AudioManager = class {
    // BGMは使わない（効果音のみ）。BGMファイルと自動再生処理は削除済み。
    ctx = null;
    muted = false;
    unlocked = false;
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          try {
            this.ctx = new AudioCtx();
          } catch {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      this.unlocked = true;
    }
    tone(freq, duration, type, gainPeak, delay = 0, endFreq) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq !== void 0) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
        }
        gain.gain.setValueAtTime(1e-4, now);
        gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
      }
    }
    playClick() {
      this.tone(520, 0.07, "triangle", 0.14, 0, 680);
    }
    playPop() {
      this.tone(440, 0.09, "sine", 0.18, 0, 880);
      this.tone(784, 0.16, "triangle", 0.14, 0.06, 1046.5);
      this.tone(1318.5, 0.22, "sine", 0.1, 0.11);
    }
    playCombo(streak) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
      const baseIdx = Math.min(streak - 1, scale.length - 2);
      const f1 = scale[Math.max(0, baseIdx)];
      const f2 = scale[Math.min(scale.length - 1, baseIdx + 1)];
      this.tone(f1, 0.12, "triangle", 0.18, 0);
      this.tone(f2, 0.22, "sine", 0.16, 0.07, f2 * 1.15);
      if (streak >= 3) {
        this.tone(f2 * 1.5, 0.26, "sine", 0.11, 0.14);
      }
    }
    playGentleShake() {
      this.tone(260, 0.11, "sine", 0.14, 0, 220);
      this.tone(220, 0.14, "sine", 0.12, 0.11, 195);
    }
    playDiscover() {
      this.tone(659.25, 0.1, "sine", 0.14, 0);
      this.tone(880, 0.12, "sine", 0.14, 0.08);
      this.tone(1174.66, 0.22, "triangle", 0.14, 0.16);
    }
    playMachine() {
      this.tone(180, 0.25, "triangle", 0.1, 0, 320);
      this.tone(360, 0.25, "sine", 0.12, 0.18, 620);
      this.tone(880, 0.22, "sine", 0.12, 0.36);
    }
    playStamp() {
      this.tone(160, 0.12, "sine", 0.22, 0, 90);
      this.tone(523.25, 0.14, "triangle", 0.16, 0.08);
      this.tone(783.99, 0.2, "triangle", 0.16, 0.16);
      this.tone(1046.5, 0.3, "sine", 0.16, 0.24);
    }
    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.18 + (i === 3 ? 0.25 : 0), "triangle", 0.17, i * 0.11);
        this.tone(n * 1.5, 0.15, "sine", 0.07, i * 0.11 + 0.03);
      });
    }
    noiseBurst(duration, gainPeak, filterFreq, delay = 0) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime + delay;
        const sampleRate = this.ctx.sampleRate;
        const len = Math.max(1, Math.floor(sampleRate * duration));
        const buffer = this.ctx.createBuffer(1, len, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(filterFreq, now);
        filter.Q.setValueAtTime(1.8, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(gainPeak, now);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + duration + 0.02);
      } catch {
      }
    }
    playCapTwist(step) {
      const base = 340 + step * 95;
      this.tone(base, 0.06, "triangle", 0.16, 0, base * 1.35);
      this.tone(base * 1.5, 0.05, "sine", 0.1, 0.04, base * 1.75);
    }
    playCapPop() {
      this.tone(240, 0.08, "sine", 0.24, 0, 920);
      this.tone(880, 0.16, "triangle", 0.16, 0.06, 1318.5);
      this.tone(1568, 0.2, "sine", 0.1, 0.12);
    }
    playLabelPeel(step) {
      this.noiseBurst(0.11, 0.15, 1600 + step * 450, 0);
      const base = 480 + step * 130;
      this.tone(base, 0.09, "triangle", 0.14, 0.02, base * 1.3);
    }
    playWaterPour() {
      const freqs = [420, 560, 490, 680, 600, 820];
      freqs.forEach((f, i) => {
        this.tone(f, 0.08, "sine", 0.12, i * 0.05, f * 1.25);
      });
      this.noiseBurst(0.28, 0.07, 1200, 0);
    }
    playWaterShake(step) {
      const base = 360 + step * 95;
      this.noiseBurst(0.1, 0.1, 1400 + step * 250, 0);
      this.tone(base, 0.08, "sine", 0.15, 0, base * 1.45);
      this.tone(base * 1.25, 0.11, "triangle", 0.13, 0.06, base * 1.6);
    }
    playBottleCrush(step) {
      this.noiseBurst(0.12, 0.18, step >= 2 ? 2200 : 1400, 0);
      this.tone(step >= 2 ? 220 : 300, 0.12, "sawtooth", 0.09, 0, step >= 2 ? 120 : 180);
      if (step >= 2) {
        this.tone(784, 0.15, "triangle", 0.16, 0.08, 1046.5);
        this.tone(1318.5, 0.22, "sine", 0.13, 0.15);
      }
    }
    playStopperBoing() {
      this.tone(240, 0.14, "sine", 0.13, 0, 390);
      this.tone(360, 0.16, "triangle", 0.1, 0.09, 290);
    }
    playFever() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this.tone(n, 0.16, "triangle", 0.15, i * 0.055);
      });
    }
  };

  // src/data.ts
  var MUNICIPALITY_NOTICE_HTML = "\u203B \u3053\u306E\u30B2\u30FC\u30E0\u3067\u306F\u3001<ruby>\u5B66\u7FD2\u7528<rt>\u304C\u304F\u3057\u3085\u3046\u3088\u3046</rt></ruby>\u306E\u30E2\u30C7\u30EB<ruby>\u5E02<rt>\u3057</rt></ruby>\u306E<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3067<ruby>\u904A<rt>\u3042\u305D</rt></ruby>\u3076\u3088\u3002\u30B4\u30DF\u306E<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u306F\u3001<ruby>\u4F4F<rt>\u3059</rt></ruby>\u3093\u3067\u3044\u308B<ruby>\u5E02<rt>\u3057</rt></ruby>\u3084<ruby>\u753A<rt>\u307E\u3061</rt></ruby>\u306B\u3088\u3063\u3066\u3061\u304C\u3046\u3053\u3068\u304C\u3042\u308A\u307E\u3059\u3002";
  var LOCAL_RULE_HTML = "\u3053\u306E\u30B4\u30DF\u306F\u3001<ruby>\u4F4F<rt>\u3059</rt></ruby>\u3093\u3067\u3044\u308B<ruby>\u5E02<rt>\u3057</rt></ruby>\u3084<ruby>\u753A<rt>\u307E\u3061</rt></ruby>\u306B\u3088\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C\u3061\u304C\u3046\u3088\u3002<ruby>\u5E02\u5F79\u6240<rt>\u3057\u3084\u304F\u3057\u3087</rt></ruby>\u306E\u30B4\u30DF<ruby>\u5206\u5225\u8868<rt>\u3076\u3093\u3079\u3064\u3072\u3087\u3046</rt></ruby>\u3092<ruby>\u8ABF<rt>\u3057\u3089</rt></ruby>\u3079\u3066\u307F\u3088\u3046\uFF01";
  var LOCAL_FIRST_HTML = "\u30B4\u30DF\u306E<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u306F\u3001<ruby>\u4F4F<rt>\u3059</rt></ruby>\u3093\u3067\u3044\u308B\u307E\u3061\u306B\u3088\u3063\u3066\u3061\u304C\u3046\u3088\u3002\u3053\u3053\u3067\u306F<ruby>\u5B66\u7FD2\u7528<rt>\u304C\u304F\u3057\u3085\u3046\u3088\u3046</rt></ruby>\u306E<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3067<ruby>\u7DF4\u7FD2<rt>\u308C\u3093\u3057\u3085\u3046</rt></ruby>\u3057\u3088\u3046\uFF01";
  var FOUR_R_PRINCIPLE_HTML = "4R\u306F\u3001\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u305F\u3081\u306E4\u3064\u306E<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3060\u3088\u30023R\u3067\u306F\u3001\u30EA\u30C7\u30E5\u30FC\u30B9\u3001\u30EA\u30E6\u30FC\u30B9\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u306E<ruby>\u9806<rt>\u3058\u3085\u3093</rt></ruby>\u306B<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u308B\u3053\u3068\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u3060\u3088\u3002\u30EA\u30D5\u30E5\u30FC\u30BA\u3082\u3001\u30B4\u30DF\u3092<ruby>\u751F<rt>\u3046</rt></ruby>\u307E\u306A\u3044\u305F\u3081\u306E<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3060\u306D\uFF01";
  var NAVI_PATHS = {
    groupStart: "assets/navi/group-start-dash.webp",
    groupCelebration: "assets/navi/group-celebration.webp",
    riku: "assets/navi/riku-07-encouraging.webp",
    sora: "assets/navi/sora-07-encouraging.webp",
    kai: "assets/navi/kai-07-encouraging.webp",
    saku: "assets/navi/saku-07-encouraging.webp",
    tsuki: "assets/navi/tsuki-07-encouraging.webp",
    nami: "assets/navi/nami-07-encouraging.webp"
  };
  var NAVI_NAMES = {
    riku: "\u308A\u304F",
    sora: "\u305D\u3089",
    kai: "\u304B\u3044",
    saku: "\u3055\u304F",
    tsuki: "\u3064\u304D",
    nami: "\u306A\u307F"
  };
  var NAVI_GUIDES = {
    mission1: "sora",
    mission2: "saku",
    mission3: "riku",
    mission4: "tsuki",
    mission5: "nami",
    minigame_pet: "kai",
    minigame_crane: "sora",
    eco_quiz: "kai",
    town_challenge: "nami",
    final_review: "sora"
  };
  var NAVI_CLEAR_LINES = {
    1: "\u3078\u3089\u3059<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3001\u3070\u3063\u3061\u308A\uFF01 \u3064\u304E\u306F \u306A\u306B\u3059\u308B\uFF1F",
    2: "\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3067\u304D\u305F\u306D\uFF01 \u3059\u3054\u3044\u3058\u3083\u3093\uFF01",
    3: "<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u3001\u304B\u3093\u307A\u304D\uFF01 \u3064\u304E\u306F \u306A\u306B\u3059\u308B\uFF1F",
    4: "\u30B3\u30F3\u30DC\u3001\u3059\u3054\u304B\u3063\u305F\u3088\uFF01 \u3067\u304D\u3066\u308B\u3002\u3059\u3054\u3044\u3058\u3083\u3093\uFF01",
    5: "\u30B4\u30DF\u306E\u3086\u304F\u3048\u3001\u3055\u3044\u3054\u307E\u3067<ruby>\u898B<rt>\u307F</rt></ruby>\u3089\u308C\u305F\u306D\uFF01 \u3059\u3054\u3044\u3058\u3083\u3093\uFF01"
  };
  var SPRITE_PATHS = {
    guide: "assets/sprites/guide_char.png",
    pet: "assets/sprites/item_pet_bottle.png",
    can: "assets/sprites/item_can.png",
    food: "assets/sprites/item_food_waste.png",
    paper: "assets/sprites/item_paper.png",
    mybag: "assets/sprites/item_mybag.png",
    plastic_bag: "assets/sprites/item_plastic_bag.png",
    refill: "assets/sprites/item_refill.png",
    shampoo_bottle: "assets/sprites/item_shampoo_bottle.png",
    glass_jar: "assets/sprites/item_glass_jar.png",
    reused_jar: "assets/sprites/item_reused_jar.png",
    cardboard_box: "assets/sprites/item_cardboard_box.png",
    craft_robot: "assets/sprites/item_craft_robot.png",
    shirt: "assets/sprites/item_shirt.png",
    recycled_goods: "assets/sprites/item_recycled_goods.png",
    glass_bottle: "assets/sprites/item_glass_bottle.png",
    milk_carton: "assets/sprites/item_milk_carton.png",
    food_tray: "assets/sprites/item_food_tray.png",
    steel_can: "assets/sprites/item_steel_can.png",
    fish_veggie: "assets/sprites/item_fish_veggie.png",
    fallen_leaves: "assets/sprites/item_fallen_leaves.png",
    dirty_tissue: "assets/sprites/item_dirty_tissue.png",
    chopsticks: "assets/sprites/item_chopsticks.png",
    old_cloth: "assets/sprites/item_old_cloth.png",
    snack_wrapper: "assets/sprites/item_snack_wrapper.png"
  };
  var BG_PATHS = {
    facility: "assets/backgrounds/facility_exterior.webp",
    shop: "assets/backgrounds/shop_interior.webp",
    home: "assets/backgrounds/home_room.webp",
    sorting: "assets/backgrounds/sorting_station.webp",
    processing: "assets/backgrounds/processing_hall.webp"
  };
  var MISSIONS = [
    {
      id: 1,
      titleHtml: "\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u305D\u3046",
      subtitleHtml: "\u30EA\u30D5\u30E5\u30FC\u30BA\u30FB\u30EA\u30C7\u30E5\u30FC\u30B9",
      icon: "\u{1F6CD}\uFE0F",
      stampLabelHtml: "\u3078\u3089\u3059"
    },
    {
      id: 2,
      titleHtml: "\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u304A\u3046",
      subtitleHtml: "\u30EA\u30E6\u30FC\u30B9",
      icon: "\u2728",
      stampLabelHtml: "\u30EA\u30E6\u30FC\u30B9"
    },
    {
      id: 3,
      titleHtml: "\u30B4\u30DF\u3092<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3088\u3046",
      subtitleHtml: "<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u30B9\u30C6\u30FC\u30B7\u30E7\u30F3",
      icon: "\u267B\uFE0F",
      stampLabelHtml: "\u3076\u3093\u3079\u3064"
    },
    {
      id: 4,
      titleHtml: "\u30B3\u30F3\u30D9\u30A2\u306B<ruby>\u6311\u6226<rt>\u3061\u3087\u3046\u305B\u3093</rt></ruby>",
      subtitleHtml: "<ruby>\u4ED5\u5206<rt>\u3057\u308F</rt></ruby>\u3051\u30C1\u30E3\u30EC\u30F3\u30B8",
      icon: "\u{1F308}",
      stampLabelHtml: "\u3057\u308F\u3051"
    },
    {
      id: 5,
      titleHtml: "\u30B4\u30DF\u306E\u3086\u304F\u3048\u3092<ruby>\u8FFD<rt>\u304A</rt></ruby>\u304A\u3046",
      subtitleHtml: "<ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u30FB\u30EA\u30B5\u30A4\u30AF\u30EB",
      icon: "\u{1F3ED}",
      stampLabelHtml: "\u3086\u304F\u3048"
    }
  ];
  var CARDS_4R = [
    {
      id: "refuse",
      en: "REFUSE",
      kana: "\u30EA\u30D5\u30E5\u30FC\u30BA",
      actionHtml: "<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B",
      descHtml: "\u3044\u3089\u306A\u3044\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306A\u3069\u3092<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u3063\u3066\u3001\u30B4\u30DF\u3092\u3075\u3084\u3055\u306A\u3044\u3053\u3068\u3002",
      color: "#c98454",
      spriteKey: "mybag"
    },
    {
      id: "reduce",
      en: "REDUCE",
      kana: "\u30EA\u30C7\u30E5\u30FC\u30B9",
      actionHtml: "<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059",
      descHtml: "\u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby>\u3092\u3048\u3089\u3076\u306A\u3069\u3057\u3066\u3001\u30B4\u30DF\u305D\u306E\u3082\u306E\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3053\u3068\u3002",
      color: "#bfa048",
      spriteKey: "refill"
    },
    {
      id: "reuse",
      en: "REUSE",
      kana: "\u30EA\u30E6\u30FC\u30B9",
      actionHtml: "<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046",
      descHtml: "<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D\u3073\u3093\u3084<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u306A\u3069\u3001\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u305A\u306B<ruby>\u6D3B\u7528<rt>\u304B\u3064\u3088\u3046</rt></ruby>\u3059\u308B\u3053\u3068\u3002",
      color: "#639eb5",
      spriteKey: "reused_jar"
    },
    {
      id: "recycle",
      en: "RECYCLE",
      kana: "\u30EA\u30B5\u30A4\u30AF\u30EB",
      actionHtml: "<ruby>\u518D\u751F\u5229\u7528<rt>\u3055\u3044\u305B\u3044\u308A\u3088\u3046</rt></ruby>\u3059\u308B",
      descHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5<rt>\u304B\u3053\u3046</rt></ruby>\u3057\u3066\u3001<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B\u3053\u3068\u3002",
      color: "#5b9a6b",
      spriteKey: "recycled_goods"
    }
  ];
  var FACILITY_HOTSPOTS = [
    {
      id: "entrance",
      screen: "hub",
      xPct: 37,
      yPct: 44,
      labelHtml: "\u{1F69B} <ruby>\u642C\u5165\u53E3<rt>\u306F\u3093\u306B\u3085\u3046\u3053\u3046</rt></ruby>",
      factHtml: "\u307E\u3061\u304B\u3089<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u305F\u30B4\u30DF\u304C\u3001\u3054\u307F<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u3067\u3053\u3053\u306B<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3073\u3053\u307E\u308C\u308B\u3088\uFF01\u3053\u3053\u304B\u3089<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3078\u3059\u3059\u3080\u3093\u3060\u3002"
    },
    {
      id: "pit",
      screen: "hub",
      xPct: 32,
      yPct: 36,
      labelHtml: "\u{1F573}\uFE0F \u3054\u307F\u30D4\u30C3\u30C8",
      factHtml: "<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u3066\u304D\u305F\u3082\u3084\u3059\u30B4\u30DF\u3092\u3001\u305F\u3081\u3066\u304A\u304F\u304A\u304A\u304D\u306A<ruby>\u7A74<rt>\u3042\u306A</rt></ruby>\u3060\u3088\u3002\u3053\u3053\u306B\u305F\u3081\u3066\u3001\u30AF\u30EC\u30FC\u30F3\u3067<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076\u3093\u3060\u3002"
    },
    {
      id: "crane",
      screen: "hub",
      xPct: 79,
      yPct: 44,
      labelHtml: "\u{1F3D7}\uFE0F \u3054\u307F\u30AF\u30EC\u30FC\u30F3",
      factHtml: "\u30D4\u30C3\u30C8\u306E\u30B4\u30DF\u3092\u5927\u304D\u306A\u30AF\u30EC\u30FC\u30F3\u3067\u3064\u304B\u3093\u3067\u3001\u307E\u305C\u3066\u3001<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076\u3088\u3002\u307E\u305C\u308B\u3068<ruby>\u71C3<rt>\u3082</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C<ruby>\u5B89\u5B9A<rt>\u3042\u3093\u3066\u3044</rt></ruby>\u3059\u308B\u3093\u3060\u3002"
    },
    {
      id: "solar",
      screen: "hub",
      xPct: 77,
      yPct: 36,
      labelHtml: "\u2600\uFE0F \u30BD\u30FC\u30E9\u30FC\u30D1\u30CD\u30EB",
      factHtml: "<ruby>\u592A\u967D<rt>\u305F\u3044\u3088\u3046</rt></ruby>\u306E<ruby>\u5149<rt>\u3072\u304B\u308A</rt></ruby>\u3067<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u3066\u3001<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u306E<ruby>\u6A5F\u68B0<rt>\u304D\u304B\u3044</rt></ruby>\u3092\u3046\u3054\u304B\u3057\u3066\u3044\u308B\u3088\uFF01\uFF08\u3053\u306E<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3060\u3051\u306E\u3068\u304F\u3061\u3087\u3046\u3060\u3088\uFF09"
    },
    {
      id: "chimney",
      screen: "hub",
      xPct: 70,
      yPct: 28,
      labelHtml: "\u2601\uFE0F \u30AF\u30EA\u30FC\u30F3<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>",
      factHtml: "\u3051\u3080\u308A\u306F\u3001<ruby>\u6392<rt>\u306F\u3044</rt></ruby>\u30AC\u30B9<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u306E<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3067\u304D\u308C\u3044\u306B\u3057\u3066\u304B\u3089\u3001<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>\u304B\u3089<ruby>\u7A7A<rt>\u305D\u3089</rt></ruby>\u3078\u3060\u3057\u3066\u3044\u308B\u3093\u3060\uFF01"
    },
    {
      id: "air_pipe",
      screen: "sorting",
      xPct: 14,
      yPct: 33,
      labelHtml: "\u{1F300} <ruby>\u63DB\u6C17<rt>\u304B\u3093\u304D</rt></ruby>\u30D1\u30A4\u30D7",
      factHtml: "<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u30B9\u30C6\u30FC\u30B7\u30E7\u30F3\u306E<ruby>\u7A7A\u6C17<rt>\u304F\u3046\u304D</rt></ruby>\u3092\u304D\u308C\u3044\u306B\u305F\u3082\u3064<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A\u30D1\u30A4\u30D7\u3060\u3088\uFF01"
    },
    {
      id: "sort_line",
      screen: "sorting",
      xPct: 45,
      yPct: 45,
      labelHtml: "\u{1F50D} <ruby>\u8CC7\u6E90\u9078\u5225\u8A2D\u5099<rt>\u3057\u3052\u3093\u305B\u3093\u3079\u3064\u305B\u3064\u3073</rt></ruby>",
      factHtml: "<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u305F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092\u3001<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u306A\u304A\u3059<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3060\u3088\u3002\u3061\u304C\u3046\u3082\u306E\u304C\u307E\u3056\u308B\u3068\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u306B\u304F\u304F\u306A\u308B\u3093\u3060\u3002"
    },
    {
      id: "press",
      screen: "sorting",
      xPct: 72,
      yPct: 50,
      labelHtml: "\u{1F5DC}\uFE0F <ruby>\u5727\u7E2E\u8A2D\u5099<rt>\u3042\u3063\u3057\u3085\u304F\u305B\u3064\u3073</rt></ruby>",
      factHtml: "<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u3057\u305F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092\u304E\u3085\u3063\u3068<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3057\u3066\u3001<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3073\u3084\u3059\u304F\u3059\u308B<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3060\u3088\u3002\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3057\u3066\u30D9\u30FC\u30EB\uFF08\u304B\u305F\u307E\u308A\uFF09\u306B\u3059\u308B\u3088\u3002"
    },
    {
      id: "furnace_window",
      screen: "processing",
      xPct: 18,
      yPct: 34,
      labelHtml: "\u{1F525} <ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>",
      factHtml: "\u3082\u3084\u3059\u30B4\u30DF\u3092\u3068\u3066\u3082<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3044<ruby>\u6E29\u5EA6<rt>\u304A\u3093\u3069</rt></ruby>\u3067\u3082\u3084\u3057\u3066\u3001\u30B4\u30DF\u306E<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092\u3050\u3093\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3088\uFF01"
    },
    {
      id: "heat_recovery",
      screen: "processing",
      xPct: 38,
      yPct: 40,
      labelHtml: "\u2668\uFE0F <ruby>\u71B1\u56DE\u53CE\u8A2D\u5099<rt>\u306D\u3064\u304B\u3044\u3057\u3085\u3046\u305B\u3064\u3073</rt></ruby>",
      factHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F\u3068\u304D\u306E<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3092<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066\u3001<ruby>\u84B8\u6C17<rt>\u3058\u3087\u3046\u304D</rt></ruby>\u3092\u3064\u304F\u308B<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3060\u3088\u3002<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306B\u3088\u3063\u3066\u306F\u3001\u3053\u306E<ruby>\u84B8\u6C17<rt>\u3058\u3087\u3046\u304D</rt></ruby>\u3067<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u305F\u308A\u3001\u304A\u3086\u3092\u308F\u304B\u3057\u305F\u308A\u3059\u308B\u3088\u3002"
    },
    {
      id: "exhaust",
      screen: "processing",
      xPct: 58,
      yPct: 36,
      labelHtml: "\u{1F32B}\uFE0F <ruby>\u6392<rt>\u306F\u3044</rt></ruby>\u30AC\u30B9<ruby>\u51E6\u7406\u8A2D\u5099<rt>\u3057\u3087\u308A\u305B\u3064\u3073</rt></ruby>",
      factHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3059\u3068\u3001\u3051\u3080\u308A\u3084\u30AC\u30B9\u304C<ruby>\u51FA<rt>\u3067</rt></ruby>\u308B\u3088\u3002\u3053\u3053\u3067\u306F\u3001<ruby>\u85AC\u54C1<rt>\u3084\u304F\u3072\u3093</rt></ruby>\u3084\u308D\u904E\u306A\u3069\u306E<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3067\u3001\u3051\u3080\u308A\u306B<ruby>\u542B<rt>\u3075\u304F</rt></ruby>\u307E\u308C\u308B\u3088\u3054\u308C\u306A\u3069\u3092<ruby>\u53D6<rt>\u3068</rt></ruby>\u308A\u306E\u305E\u3044\u3066\u3044\u308B\u3093\u3060\u3002"
    },
    {
      id: "ash_out",
      screen: "processing",
      xPct: 78,
      yPct: 55,
      labelHtml: "\u{1FAA8} <ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306E<ruby>\u642C\u51FA\u8A2D\u5099<rt>\u306F\u3093\u3057\u3085\u3064\u305B\u3064\u3073</rt></ruby>",
      factHtml: "\u3082\u3084\u3057\u305F\u3042\u3068\u306B<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u3092\u3001<ruby>\u5916<rt>\u305D\u3068</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3073<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3060\u3088\u3002<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u306F\u3001<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002"
    },
    {
      id: "recycle_press",
      screen: "sorting",
      xPct: 82,
      yPct: 34,
      labelHtml: "\u2699\uFE0F <ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5\u6A5F<rt>\u304B\u3053\u3046\u304D</rt></ruby>",
      factHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B\u308F\u3051\u3001\u3064\u3076\u3057\u3066<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B\u3088\uFF01"
    }
  ];
  var SORT_ITEMS_CATALOG = {
    // ===== PETボトル =====
    pet: {
      id: "pet",
      nameHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB",
      plainName: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB",
      spriteKey: "pet",
      category: "pet",
      isPetBottle: true,
      hintHtml: "\u267B\uFE0F \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F<strong>PET\u30DC\u30C8\u30EB</strong>\u3068\u3057\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3088\uFF01\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3084<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002",
      whyHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u3001\u304D\u308C\u3044\u306B<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3068<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3060\u3088\uFF01",
      prepHtml: "\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066\u3001<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3054\u3046\u3002",
      reasonHtml: "<ruby>\u98F2\u6599\u7528<rt>\u3044\u3093\u308A\u3087\u3046\u3088\u3046</rt></ruby>\u306E\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u3001<ruby>\u8B58\u5225\u8868\u793A<rt>\u3057\u304D\u3079\u3064\u3072\u3087\u3046\u3058</rt></ruby>\u30DE\u30FC\u30AF\u3092<ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>\u3057\u3066\u3001\u304D\u308C\u3044\u306B<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3068\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u308B\u3088\u3002",
      pitfallHtml: "\u30B7\u30E3\u30F3\u30D7\u30FC\u3084<ruby>\u6D17\u5264<rt>\u305B\u3093\u3056\u3044</rt></ruby>\u306E<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306F\u3001\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3068<ruby>\u540C<rt>\u304A\u306A</rt></ruby>\u3058<ruby>\u5F62<rt>\u304B\u305F\u3061</rt></ruby>\u3067\u3082\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3058\u3083\u306A\u3044\u3088\u3002\u30DE\u30FC\u30AF\u3092<ruby>\u898B<rt>\u307F</rt></ruby>\u3066\u307F\u3088\u3046\u3002\u3042\u3076\u3089\u304C\u3064\u3044\u305F\u3082\u306E\u3084\u3001\u3068\u304F\u3079\u3064\u306A<ruby>\u8ABF\u5473\u6599<rt>\u3061\u3087\u3046\u307F\u308A\u3087\u3046</rt></ruby>\u306E<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306B\u306F<ruby>\u4F8B\u5916<rt>\u308C\u3044\u304C\u3044</rt></ruby>\u3082\u3042\u308B\u3088\u3002"
    },
    // ===== プラスチックの容器（PETボトルとまちがえやすいもの） =====
    shampoo_bottle: {
      id: "shampoo_bottle",
      nameHtml: "\u30B7\u30E3\u30F3\u30D7\u30FC\u306E<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>",
      plainName: "\u30B7\u30E3\u30F3\u30D7\u30FC\u306E\u5BB9\u5668",
      spriteKey: "shampoo_bottle",
      category: "plastic",
      hintHtml: "\u{1F9F4} \u30B7\u30E3\u30F3\u30D7\u30FC\u306A\u3069\u306E<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306F\u3001<ruby>\u98F2\u6599\u7528<rt>\u3044\u3093\u308A\u3087\u3046\u3088\u3046</rt></ruby>\u306E\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3068\u306F\u3079\u3064\u306E\u3082\u306E\u3060\u3088\u3002",
      whyHtml: "\u30B7\u30E3\u30F3\u30D7\u30FC\u3084<ruby>\u6D17\u5264<rt>\u305B\u3093\u3056\u3044</rt></ruby>\u306E<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306F\u3001\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u5BB9\u5668\u5305\u88C5<rt>\u3088\u3046\u304D\u307B\u3046\u305D\u3046</rt></ruby>\u306E<ruby>\u4EF2\u9593<rt>\u306A\u304B\u307E</rt></ruby>\u3060\u3088\u3002<ruby>\u98F2\u6599\u7528<rt>\u3044\u3093\u308A\u3087\u3046\u3088\u3046</rt></ruby>\u306E\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3068\u306F<ruby>\u5225<rt>\u3079\u3064</rt></ruby>\u306B<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3093\u3060\u3002",
      prepHtml: "<ruby>\u4E2D\u8EAB<rt>\u306A\u304B\u307F</rt></ruby>\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3044\u304D\u3063\u3066\u3001<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u304B\u308B\u304F\u3059\u3059\u3054\u3046\u3002",
      reasonHtml: "\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306F\u3001\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3068\u306F<ruby>\u7D20\u6750<rt>\u305D\u3056\u3044</rt></ruby>\u3084\u30EA\u30B5\u30A4\u30AF\u30EB\u306E<ruby>\u65B9\u6CD5<rt>\u307B\u3046\u307B\u3046</rt></ruby>\u304C<ruby>\u9055<rt>\u3061\u304C</rt></ruby>\u3046\u3088\u3002",
      pitfallHtml: "<ruby>\u5F62<rt>\u304B\u305F\u3061</rt></ruby>\u306F\u306B\u3066\u3044\u308B\u3051\u308C\u3069\u3001<ruby>\u98F2<rt>\u306E</rt></ruby>\u307F<ruby>\u7269<rt>\u3082\u306E</rt></ruby>\u306E\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3068\u306F<ruby>\u7D20\u6750<rt>\u305D\u3056\u3044</rt></ruby>\u3084<ruby>\u7528\u9014<rt>\u3088\u3046\u3068</rt></ruby>\u304C<ruby>\u9055<rt>\u3061\u304C</rt></ruby>\u3046\u3088\u3002<ruby>\u8B58\u5225<rt>\u3057\u304D\u3079\u3064</rt></ruby>\u30DE\u30FC\u30AF\u3092<ruby>\u898B<rt>\u307F</rt></ruby>\u3066\u307F\u3088\u3046\uFF01"
    },
    // ===== 缶などの金属資源 =====
    can: {
      id: "can",
      nameHtml: "\u3042\u304D\u304B\u3093\uFF08\u30A2\u30EB\u30DF\u304B\u3093\uFF09",
      plainName: "\u3042\u304D\u304B\u3093",
      spriteKey: "can",
      category: "metal",
      hintHtml: "\u267B\uFE0F \u3042\u304D\u304B\u3093\uFF08\u30A2\u30EB\u30DF\u304B\u3093\uFF09\u306F<strong><ruby>\u91D1\u5C5E\u8CC7\u6E90<rt>\u304D\u3093\u305E\u304F\u3057\u3052\u3093</rt></ruby></strong>\u3060\u3088\uFF01\u3068\u304B\u3057\u3066\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u304B\u3093\u306B\u3067\u304D\u308B\u3088\u3002",
      whyHtml: "\u3042\u304D\u304B\u3093\u306F\u3001\u3068\u304B\u3059\u3068\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u304B\u3093\u306B\u3046\u307E\u308C\u304B\u308F\u308B<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3060\u3088\uFF01",
      prepHtml: "<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u304B\u308B\u304F\u3059\u3059\u3044\u3067\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "\u30A2\u30EB\u30DF\u306F\u3001\u3068\u304B\u3059\u3068\u307E\u305F\u304B\u3093\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3088\u3002",
      pitfallHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u3068\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u306F\u3001\u3079\u3064\u306E<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3060\u3088\u3002\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u306F<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u3067\u3067\u304D\u3066\u3044\u3066\u3001\u3058\u3057\u3083\u304F\u306B\u3064\u304F\u3088\u3002"
    },
    steel_can: {
      id: "steel_can",
      nameHtml: "\u30B9\u30C1\u30FC\u30EB\u304B\u3093\uFF08<ruby>\u7F36\u8A70<rt>\u304B\u3093\u3065\u3081</rt></ruby>\u306E\u304B\u3093\uFF09",
      plainName: "\u30B9\u30C1\u30FC\u30EB\u304B\u3093",
      spriteKey: "steel_can",
      category: "metal",
      hintHtml: "\u267B\uFE0F <ruby>\u7F36\u8A70<rt>\u304B\u3093\u3065\u3081</rt></ruby>\u306A\u3069\u306E\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u306F<strong><ruby>\u91D1\u5C5E\u8CC7\u6E90<rt>\u304D\u3093\u305E\u304F\u3057\u3052\u3093</rt></ruby></strong>\u3060\u3088\uFF01<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002",
      whyHtml: "\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u306F\u3001<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3060\u3088\uFF01",
      prepHtml: "<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u304B\u308B\u304F\u3059\u3059\u3044\u3067\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u306F<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u3067\u3067\u304D\u3066\u3044\u308B\u3088\u3002\u3068\u304B\u3059\u3068\u307E\u305F<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3088\u3002",
      pitfallHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u3068\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u306F\u3001\u3079\u3064\u306E<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3060\u3088\u3002\u3058\u3057\u3083\u304F\u306B\u3064\u304F\u307B\u3046\u304C\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u3060\u3088\u3002"
    },
    // ===== びんなどのガラス資源 =====
    glass_bottle: {
      id: "glass_bottle",
      nameHtml: "\u3042\u304D\u3073\u3093\uFF08\u30AC\u30E9\u30B9\u3073\u3093\uFF09",
      plainName: "\u3042\u304D\u3073\u3093",
      spriteKey: "glass_bottle",
      category: "glass",
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u305F\u3042\u304D\u3073\u3093\u306F<strong>\u30AC\u30E9\u30B9<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby></strong>\u3060\u3088\uFF01\u3068\u304B\u3057\u3066\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u3073\u3093\u306B\u306A\u308B\u3088\u3002",
      whyHtml: "\u3042\u304D\u3073\u3093\u306F\u3001\u3068\u304B\u3059\u3068\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u3073\u3093\u306B\u306A\u308B<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3060\u3088\uFF01",
      prepHtml: "<ruby>\u4E2D\u8EAB<rt>\u306A\u304B\u307F</rt></ruby>\u3092<ruby>\u7A7A<rt>\u3042</rt></ruby>\u306B\u3057\u3066\u3001\u304B\u308B\u304F\u3059\u3059\u3054\u3046\u3002",
      reasonHtml: "\u30AC\u30E9\u30B9\u3073\u3093\u306F\u3001\u3068\u304B\u3059\u3068\u307E\u305F\u3073\u3093\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3088\u3002",
      pitfallHtml: "\u308F\u308C\u305F\u30AC\u30E9\u30B9\u3084\u3001\u305B\u3068\u3082\u306E\u3001<ruby>\u8010\u71B1<rt>\u305F\u3044\u306D\u3064</rt></ruby>\u30AC\u30E9\u30B9\u306F\u3001\u3042\u304D\u3073\u3093\u3068\u306F\u3079\u3064\u3060\u3088\u3002\u307E\u305C\u306A\u3044\u3088\u3046\u306B\u3057\u3088\u3046\u3002"
    },
    // ===== 紙の資源 =====
    paper: {
      id: "paper",
      nameHtml: "<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u30FB\u3056\u3063\u3057",
      plainName: "\u65B0\u805E\u30FB\u3056\u3063\u3057",
      spriteKey: "paper",
      category: "paper",
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306A<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u3084\u3056\u3063\u3057\u306F<strong><ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby></strong>\u3060\u3088\uFF01\u30CE\u30FC\u30C8\u3084<ruby>\u518D\u751F\u7D19<rt>\u3055\u3044\u305B\u3044\u3057</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002",
      whyHtml: "<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u3084<ruby>\u96D1\u8A8C<rt>\u3056\u3063\u3057</rt></ruby>\u306F\u3001<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3067\u304D\u308B\u3088\uFF01",
      prepHtml: "<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066\u3001\u3072\u3082\u3067\u3057\u3070\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F\u3001\u307B\u3050\u3057\u3066<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B<ruby>\u623B<rt>\u3082\u3069</rt></ruby>\u3059\u3068\u3001\u307E\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306B\u306A\u308B\u3088\u3002",
      pitfallHtml: "<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3084\u3088\u3054\u308C\u3067<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3044\u304C\u3061\u304C\u3046\u3088\u3002\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F\u3001\u304D\u308C\u3044\u306A<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u3068\u306F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3088\u3046\u3002"
    },
    cardboard: {
      id: "cardboard",
      nameHtml: "\u30C0\u30F3\u30DC\u30FC\u30EB",
      plainName: "\u30C0\u30F3\u30DC\u30FC\u30EB",
      spriteKey: "cardboard_box",
      category: "paper",
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306A\u30C0\u30F3\u30DC\u30FC\u30EB\u306F<strong><ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby></strong>\u3060\u3088\uFF01\u305F\u305F\u3093\u3067\u3072\u3082\u3067\u3057\u3070\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3068\u3001\u307E\u305F\u30C0\u30F3\u30DC\u30FC\u30EB\u306B\u306A\u308B\u3088\u3002",
      whyHtml: "\u30C0\u30F3\u30DC\u30FC\u30EB\u306F\u3001<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066\u307E\u305F\u30C0\u30F3\u30DC\u30FC\u30EB\u3084<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3067\u304D\u308B\u3088\uFF01",
      prepHtml: "\u305F\u305F\u3093\u3067\u3001\u3072\u3082\u3067\u3057\u3070\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "\u30C0\u30F3\u30DC\u30FC\u30EB\u3082<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E\u306A\u304B\u307E\u3060\u3088\u3002\u307B\u3050\u3057\u3066<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B<ruby>\u623B<rt>\u3082\u3069</rt></ruby>\u3059\u3068\u3001\u307E\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306B\u306A\u308B\u3088\u3002",
      pitfallHtml: "\u3042\u3076\u3089\u306A\u3069\u3067\u3088\u3054\u308C\u305F\u30C0\u30F3\u30DC\u30FC\u30EB\u306F\u3001\u304D\u308C\u3044\u306A\u30C0\u30F3\u30DC\u30FC\u30EB\u3068\u306F\u3079\u3064\u306B<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3046\u3053\u3068\u304C\u3042\u308B\u3088\u3002"
    },
    milk_carton: {
      id: "milk_carton",
      nameHtml: "<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF",
      plainName: "\u725B\u4E73\u30D1\u30C3\u30AF",
      spriteKey: "milk_carton",
      category: "paper",
      hintHtml: "\u267B\uFE0F <ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3072\u3089\u3044\u305F<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF\u306F<strong><ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby></strong>\u3060\u3088\uFF01\u30C8\u30A4\u30EC\u30C3\u30C8\u30DA\u30FC\u30D1\u30FC\u306A\u3069\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002",
      whyHtml: "<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF\u306F\u3001<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3072\u3089\u304F\u3068\u30C8\u30A4\u30EC\u30C3\u30C8\u30DA\u30FC\u30D1\u30FC\u306A\u3069\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3088\uFF01",
      prepHtml: "<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3001\u3072\u3089\u3044\u3066\u3001\u304B\u308F\u304B\u3057\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF\u306F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E\u306A\u304B\u307E\u3060\u3088\u3002\u307B\u3050\u3057\u3066<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B<ruby>\u623B<rt>\u3082\u3069</rt></ruby>\u3059\u3068\u3001\u307E\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306B\u306A\u308B\u3088\u3002",
      pitfallHtml: "<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u304C\u304E\u3093<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u306E\u30A2\u30EB\u30DF\u3064\u304D\u306E\u30D1\u30C3\u30AF\u306F\u3001\u3079\u3064\u306B<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002<ruby>\u4F4F<rt>\u3059</rt></ruby>\u3093\u3067\u3044\u308B\u307E\u3061\u306E\u30EB\u30FC\u30EB\u3092<ruby>\u898B<rt>\u307F</rt></ruby>\u3066\u307F\u3088\u3046\u3002"
    },
    // ===== プラスチック資源（地域差あり） =====
    food_tray: {
      id: "food_tray",
      nameHtml: "\u304D\u308C\u3044\u306A<ruby>\u98DF\u54C1<rt>\u3057\u3087\u304F\u3072\u3093</rt></ruby>\u30C8\u30EC\u30A4",
      plainName: "\u98DF\u54C1\u30C8\u30EC\u30A4",
      spriteKey: "food_tray",
      category: "plastic",
      localRule: true,
      localRuleHtml: LOCAL_RULE_HTML,
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u305F<ruby>\u98DF\u54C1<rt>\u3057\u3087\u304F\u3072\u3093</rt></ruby>\u30C8\u30EC\u30A4\u306F\u3001\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u307E\u3061\u3082\u3042\u308B\u3088\u3002",
      whyHtml: "\u304D\u308C\u3044\u306A\u30C8\u30EC\u30A4\u306F\u3001<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3046\u3068\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u30C8\u30EC\u30A4\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3053\u3068\u304C\u3042\u308B\u3088\uFF01",
      prepHtml: "\u3088\u3054\u308C\u3092<ruby>\u843D<rt>\u304A</rt></ruby>\u3068\u3057\u3066\u3001\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u304A\u3046\u3002",
      reasonHtml: "\u3088\u3054\u308C\u3092<ruby>\u843D<rt>\u304A</rt></ruby>\u3068\u3057\u305F\u30C8\u30EC\u30A4\u306F\u3001\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002",
      pitfallHtml: "\u3088\u3054\u308C\u304C<ruby>\u843D<rt>\u304A</rt></ruby>\u3061\u306A\u3044\u30C8\u30EC\u30A4\u3084\u3001\u30C8\u30EC\u30A4\u3092<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066\u3044\u306A\u3044\u307E\u3061\u3082\u3042\u308B\u3088\u3002\u3088\u3054\u308C\u3084\u307E\u3061\u3067<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3044\u304C\u3061\u304C\u3046\u3093\u3060\u3002"
    },
    snack_wrapper: {
      id: "snack_wrapper",
      nameHtml: "\u3088\u3054\u308C\u305F\u304A\u304B\u3057<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>",
      plainName: "\u3088\u3054\u308C\u305F\u304A\u304B\u3057\u888B",
      spriteKey: "snack_wrapper",
      category: "plastic",
      localRule: true,
      localRuleHtml: LOCAL_RULE_HTML,
      hintHtml: "\u26A0\uFE0F \u304A\u304B\u3057\u306E<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306F\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u5BB9\u5668\u5305\u88C5<rt>\u3088\u3046\u304D\u307B\u3046\u305D\u3046</rt></ruby>\u3060\u3051\u3069\u3001\u3088\u3054\u308C\u3066\u3044\u308B\u3068<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3044\u304C\u307E\u3061\u306B\u3088\u3063\u3066\u3061\u304C\u3046\u3088\u3002",
      whyHtml: "\u3088\u3054\u308C\u305F\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306F\u3001\u304D\u308C\u3044\u306A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u306F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002",
      prepHtml: "\u3042\u3076\u3089\u3084\u3053\u306A\u306E\u3088\u3054\u308C\u3092<ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>\u3057\u3088\u3046\u3002",
      reasonHtml: "\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306F\u3001\u304D\u308C\u3044\u306A\u3082\u306E\u306F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u307E\u3061\u304C\u3042\u308B\u3088\u3002",
      pitfallHtml: "\u3042\u3076\u3089\u3067\u3088\u3054\u308C\u305F<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306F\u3001\u304B\u306A\u3089\u305A\u3082\u3084\u3059\u30B4\u30DF\u3068\u306F\u304D\u307E\u3063\u3066\u3044\u306A\u3044\u3088\u3002\u307E\u3061\u306E\u30EB\u30FC\u30EB\u3067<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3044\u304C\u3061\u304C\u3046\u3093\u3060\u3002"
    },
    // ===== もやすゴミ =====
    food: {
      id: "food",
      nameHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\uFF08\u304F\u3060\u3082\u306E\u306E<ruby>\u76AE<rt>\u304B\u308F</rt></ruby>\uFF09",
      plainName: "\u751F\u30B4\u30DF\uFF08\u304F\u3060\u3082\u306E\u306E\u76AE\uFF09",
      spriteKey: "food",
      category: "burnable",
      hintHtml: "\u{1F525} \u304F\u3060\u3082\u306E\u306E<ruby>\u76AE<rt>\u304B\u308F</rt></ruby>\u306A\u3069\u306E<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u304D\u3063\u3066\u3060\u3059\u3068<ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u3057\u3084\u3059\u3044\u3088\u3002",
      whyHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<ruby>\u6C34\u5206<rt>\u3059\u3044\u3076\u3093</rt></ruby>\u304C<ruby>\u591A<rt>\u304A\u304A</rt></ruby>\u3044\u3068<ruby>\u71C3<rt>\u3082</rt></ruby>\u3048\u306B\u304F\u3044\u3088\u3002<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092<ruby>\u5207<rt>\u304D</rt></ruby>\u308B<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3082<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u3060\u306D\uFF01",
      prepHtml: "<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3088\u304F<ruby>\u5207<rt>\u304D</rt></ruby>\u3063\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3082\u3084\u3057\u3066<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088\u3002",
      pitfallHtml: "<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u304C<ruby>\u591A<rt>\u304A\u304A</rt></ruby>\u3044\u307E\u307E\u3060\u3068\u3001<ruby>\u71C3<rt>\u3082</rt></ruby>\u3048\u306B\u304F\u304F\u306A\u308B\u3088\u3002"
    },
    fish_veggie: {
      id: "fish_veggie",
      nameHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\uFF08<ruby>\u9B5A<rt>\u3055\u304B\u306A</rt></ruby>\u306E\u307B\u306D\u30FB<ruby>\u91CE\u83DC<rt>\u3084\u3055\u3044</rt></ruby>\u304F\u305A\uFF09",
      plainName: "\u751F\u30B4\u30DF\uFF08\u9B5A\u306E\u307B\u306D\u30FB\u91CE\u83DC\u304F\u305A\uFF09",
      spriteKey: "fish_veggie",
      category: "burnable",
      hintHtml: "\u{1F525} <ruby>\u9B5A<rt>\u3055\u304B\u306A</rt></ruby>\u306E\u307B\u306D\u3084<ruby>\u91CE\u83DC<rt>\u3084\u3055\u3044</rt></ruby>\u304F\u305A\u306E<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3088\u304F\u304D\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      whyHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<ruby>\u6C34\u5206<rt>\u3059\u3044\u3076\u3093</rt></ruby>\u304C<ruby>\u591A<rt>\u304A\u304A</rt></ruby>\u3044\u3068<ruby>\u71C3<rt>\u3082</rt></ruby>\u3048\u306B\u304F\u3044\u3088\u3002<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3088\u304F<ruby>\u5207<rt>\u304D</rt></ruby>\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\uFF01",
      prepHtml: "<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3088\u304F<ruby>\u5207<rt>\u304D</rt></ruby>\u3063\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3082\u3084\u3057\u3066<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088\u3002",
      pitfallHtml: "\u304A\u304A\u304D\u306A\u307B\u306D\u3084<ruby>\u8C9D<rt>\u304B\u3044</rt></ruby>\u304C\u3089\u306F\u3001\u307E\u3061\u306B\u3088\u3063\u3066<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3044\u304C\u3061\u304C\u3046\u3053\u3068\u304C\u3042\u308B\u3088\u3002"
    },
    fallen_leaves: {
      id: "fallen_leaves",
      nameHtml: "<ruby>\u843D<rt>\u304A</rt></ruby>\u3061<ruby>\u8449<rt>\u3070</rt></ruby>\u30FB\u3048\u3060",
      plainName: "\u843D\u3061\u8449\u30FB\u3048\u3060",
      spriteKey: "fallen_leaves",
      category: "burnable",
      hintHtml: "\u{1F525} \u306B\u308F\u306E<ruby>\u843D<rt>\u304A</rt></ruby>\u3061<ruby>\u8449<rt>\u3070</rt></ruby>\u3084\u5C0F\u3048\u3060\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01\u304B\u308F\u304B\u3057\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3068\u304B\u308B\u304F\u306A\u308B\u3088\u3002",
      whyHtml: "<ruby>\u843D<rt>\u304A</rt></ruby>\u3061<ruby>\u8449<rt>\u3070</rt></ruby>\u3084\u3048\u3060\u306F\u3001\u304B\u308F\u304B\u3059\u3068<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3084\u3059\u304F\u306A\u308B\u3088\uFF01",
      prepHtml: "\u304B\u308F\u304B\u3057\u3066\u3001\u304B\u308B\u304F\u3057\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "<ruby>\u843D<rt>\u304A</rt></ruby>\u3061<ruby>\u8449<rt>\u3070</rt></ruby>\u3084\u3048\u3060\u306F\u3001<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3082\u3084\u3057\u3066<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088\u3002",
      pitfallHtml: "\u304A\u304A\u304D\u306A\u3048\u3060\u306F\u3001<ruby>\u9577<rt>\u306A\u304C</rt></ruby>\u3055\u3092<ruby>\u5207<rt>\u304D</rt></ruby>\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u307E\u3061\u3082\u3042\u308B\u3088\u3002"
    },
    dirty_tissue: {
      id: "dirty_tissue",
      nameHtml: "\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u30FB\u30C6\u30A3\u30C3\u30B7\u30E5",
      plainName: "\u3088\u3054\u308C\u305F\u7D19\u30FB\u30C6\u30A3\u30C3\u30B7\u30E5",
      spriteKey: "dirty_tissue",
      category: "burnable",
      hintHtml: "\u{1F525} \u3064\u304B\u3063\u305F\u30C6\u30A3\u30C3\u30B7\u30E5\u3084\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u306A\u3044\u304B\u3089\u3001<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3088\uFF01",
      whyHtml: "\u3088\u3054\u308C\u304C<ruby>\u5F37<rt>\u3064\u3088</rt></ruby>\u3044<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F\u3001\u304D\u308C\u3044\u306A<ruby>\u53E4\u7D19<rt>\u3053\u3057</rt></ruby>\u3068\u306F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B<ruby>\u5834\u5408<rt>\u3070\u3042\u3044</rt></ruby>\u304C\u3042\u308B\u3088\uFF01",
      prepHtml: "\u3088\u3054\u308C\u3092<ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>\u3057\u3066\u3001\u304D\u308C\u3044\u306A<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u3068\u306F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3088\u3046\u3002",
      reasonHtml: "\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F\u3001\u304D\u308C\u3044\u306A<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B\u306F\u3067\u304D\u306A\u3044\u3088\u3002",
      pitfallHtml: "\u30C6\u30A3\u30C3\u30B7\u30E5\u306F\u3001\u304D\u308C\u3044\u3067\u3082<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u306B\u306F\u306A\u3089\u306A\u3044\u3053\u3068\u304C<ruby>\u591A<rt>\u304A\u304A</rt></ruby>\u3044\u3088\u3002"
    },
    chopsticks: {
      id: "chopsticks",
      nameHtml: "\u308F\u308A\u3070\u3057",
      plainName: "\u308F\u308A\u3070\u3057",
      spriteKey: "chopsticks",
      category: "burnable",
      hintHtml: "\u{1F525} \u3064\u304B\u3044\u304A\u308F\u3063\u305F<ruby>\u6728<rt>\u304D</rt></ruby>\u306E\u308F\u308A\u3070\u3057\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01\u30DE\u30A4\u306F\u3057\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3068\u30B4\u30DF\u3082<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u305B\u308B\u306D\u3002",
      whyHtml: "<ruby>\u6728<rt>\u304D</rt></ruby>\u306E\u308F\u308A\u3070\u3057\u306F\u3001\u3082\u3084\u3057\u3066<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088\u3002\u30DE\u30A4\u306F\u3057\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3068\u30B4\u30DF\u3082<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u305B\u308B\u306D\uFF01",
      prepHtml: "\u3064\u304B\u3044\u304A\u308F\u3063\u305F\u3089\u3001\u307B\u304B\u306E\u30B4\u30DF\u3068<ruby>\u4E00\u7DD2<rt>\u3044\u3063\u3057\u3087</rt></ruby>\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u305B\u308B\u3088\u3002",
      reasonHtml: "<ruby>\u6728<rt>\u304D</rt></ruby>\u306E\u308F\u308A\u3070\u3057\u306F\u3001<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3082\u3084\u3057\u3066<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088\u3002",
      pitfallHtml: "\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E\u306F\u3057\u306F\u3001<ruby>\u6728<rt>\u304D</rt></ruby>\u306E\u308F\u308A\u3070\u3057\u3068\u306F\u3079\u3064\u3060\u3088\u3002"
    },
    old_cloth: {
      id: "old_cloth",
      nameHtml: "<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u30FB<ruby>\u53E4<rt>\u3075\u308B</rt></ruby>\u304E\uFF08\u3088\u3054\u308C\u305F\u305E\u3046\u304D\u3093\uFF09",
      plainName: "\u5E03\u30FB\u53E4\u304E",
      spriteKey: "old_cloth",
      category: "burnable",
      localRule: true,
      localRuleHtml: LOCAL_RULE_HTML,
      hintHtml: "\u26A0\uFE0F \u3088\u3054\u308C\u3066\u30DC\u30ED\u30DC\u30ED\u306B\u306A\u3063\u305F<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u3084\u305E\u3046\u304D\u3093\u306F\u3001\u307E\u3061\u306B\u3088\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C\u3061\u304C\u3046\u3088\u3002",
      whyHtml: "\u307E\u3060\u304D\u308C\u3044\u306A<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306F\u3001\u3086\u305A\u3063\u305F\u308A<ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby>\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057\u305F\u308A\u3067\u304D\u308B\u3053\u3068\u3082\u3042\u308B\u3088\u3002",
      prepHtml: "\u307E\u3060\u304D\u308C\u3044\u306A\u3082\u306E\u306F\u3001<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3086\u305A\u308B\u30FB<ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby>\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3053\u3068\u3082<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u3088\u3046\u3002",
      reasonHtml: "\u3088\u3054\u308C\u3066\u3064\u304B\u3048\u306A\u304F\u306A\u3063\u305F<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u306F\u3001\u3082\u3084\u3059\u30B4\u30DF\u3068\u3057\u3066<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u307E\u3061\u3082\u3042\u308B\u3088\u3002",
      pitfallHtml: "<ruby>\u53E4<rt>\u3075\u308B</rt></ruby>\u304E\u3092\u304B\u306A\u3089\u305A\u3082\u3084\u3059\u30B4\u30DF\u3068\u306F\u304D\u3081\u306A\u3044\u3088\u3002\u304D\u308C\u3044\u306A\u3082\u306E\u306F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u307E\u3061\u3082\u3042\u308B\u3093\u3060\u3002"
    },
    // ===== 危険・有害ごみ（スプライト無し・icon表示） =====
    battery: {
      id: "battery",
      nameHtml: "<ruby>\u4E7E\u96FB\u6C60<rt>\u304B\u3093\u3067\u3093\u3061</rt></ruby>",
      plainName: "\u4E7E\u96FB\u6C60",
      icon: "\u{1F50B}",
      category: "hazardous",
      hintHtml: "\u26A0\uFE0F <ruby>\u4E7E\u96FB\u6C60<rt>\u304B\u3093\u3067\u3093\u3061</rt></ruby>\u306F<strong><ruby>\u5371\u967A<rt>\u304D\u3051\u3093</rt></ruby>\u30FB<ruby>\u6709\u5BB3<rt>\u3086\u3046\u304C\u3044</rt></ruby>\u3054\u307F</strong>\u3060\u3088\uFF01\u307B\u304B\u306E\u30B4\u30DF\u3068\u307E\u305C\u3061\u3083\u30C0\u30E1\u3060\u3088\u3002",
      whyHtml: "<ruby>\u96FB\u6C60<rt>\u3067\u3093\u3061</rt></ruby>\u306F\u3001\u307B\u304B\u306E\u3082\u306E\u3068\u3075\u308C\u308B\u3068<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3092\u3082\u3063\u3066\u3001<ruby>\u706B\u4E8B<rt>\u304B\u3058</rt></ruby>\u306E<ruby>\u539F\u56E0<rt>\u3052\u3093\u3044\u3093</rt></ruby>\u306B\u306A\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002",
      prepHtml: "<ruby>\u96FB\u6975<rt>\u3067\u3093\u304D\u3087\u304F</rt></ruby>\uFF08\uFF0B\u3068\uFF0D\u306E\u3068\u3053\u308D\uFF09\u306B\u30C6\u30FC\u30D7\u3092\u306F\u3063\u3066\u3001\u305C\u3064\u3048\u3093\u3057\u3088\u3046\u3002",
      reasonHtml: "<ruby>\u96FB\u6C60<rt>\u3067\u3093\u3061</rt></ruby>\u306F\u3001<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066\u3042\u3093\u305C\u3093\u306B<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088\u3002\u307E\u3061\u306E<ruby>\u6848\u5185<rt>\u3042\u3093\u306A\u3044</rt></ruby>\u306B\u3057\u305F\u304C\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      pitfallHtml: "\u30DC\u30BF\u30F3<ruby>\u96FB\u6C60<rt>\u3067\u3093\u3061</rt></ruby>\u3084\u3001\u3058\u3085\u3046\u3067\u3093\u3067\u304D\u308B<ruby>\u96FB\u6C60<rt>\u3067\u3093\u3061</rt></ruby>\uFF08\u30E2\u30D0\u30A4\u30EB\u30D0\u30C3\u30C6\u30EA\u30FC\u306A\u3069\uFF09\u306F\u3001\u3082\u3063\u3068<ruby>\u6CE8\u610F<rt>\u3061\u3085\u3046\u3044</rt></ruby>\u304C\u3044\u308B\u3088\u3002\u304A<ruby>\u5E97<rt>\u307F\u305B</rt></ruby>\u306E<ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby>\u30DC\u30C3\u30AF\u30B9\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3053\u3068\u3082\u3042\u308B\u3088\u3002"
    },
    spray_can: {
      id: "spray_can",
      nameHtml: "\u30B9\u30D7\u30EC\u30FC\u304B\u3093",
      plainName: "\u30B9\u30D7\u30EC\u30FC\u7F36",
      icon: "\u{1F9F4}",
      category: "hazardous",
      hintHtml: "\u26A0\uFE0F \u30B9\u30D7\u30EC\u30FC\u304B\u3093\u306F<strong><ruby>\u5371\u967A<rt>\u304D\u3051\u3093</rt></ruby>\u30FB<ruby>\u6709\u5BB3<rt>\u3086\u3046\u304C\u3044</rt></ruby>\u3054\u307F</strong>\u3060\u3088\uFF01<ruby>\u4E2D\u8EAB<rt>\u306A\u304B\u307F</rt></ruby>\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F\u307E\u307E\u3060\u3068<ruby>\u5371<rt>\u3042\u3076</rt></ruby>\u306A\u3044\u3088\u3002",
      whyHtml: "\u30B9\u30D7\u30EC\u30FC\u304B\u3093\u306B\u30AC\u30B9\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u3066\u3044\u308B\u3068\u3001<ruby>\u706B\u4E8B<rt>\u304B\u3058</rt></ruby>\u3084<ruby>\u4E8B\u6545<rt>\u3058\u3053</rt></ruby>\u306B\u3064\u306A\u304C\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002",
      prepHtml: "<ruby>\u4E2D\u8EAB<rt>\u306A\u304B\u307F</rt></ruby>\u3092\u3057\u3063\u304B\u308A\u3064\u304B\u3044<ruby>\u5207<rt>\u304D</rt></ruby>\u308D\u3046\u3002\u3042\u306A\u3092\u3042\u3051\u3066\u306F\u3044\u3051\u306A\u3044\u3088\u3002",
      reasonHtml: "\u30AC\u30B9\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F\u30B9\u30D7\u30EC\u30FC\u304B\u3093\u306F\u3001<ruby>\u706B\u4E8B<rt>\u304B\u3058</rt></ruby>\u306E<ruby>\u539F\u56E0<rt>\u3052\u3093\u3044\u3093</rt></ruby>\u306B\u306A\u308B\u3088\u3002\u307E\u3061\u306E<ruby>\u6848\u5185<rt>\u3042\u3093\u306A\u3044</rt></ruby>\u306B\u3057\u305F\u304C\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      pitfallHtml: "\u3042\u306A\u3092\u3042\u3051\u308B\u306E\u306F<ruby>\u5371<rt>\u3042\u3076</rt></ruby>\u306A\u3044\u3088\u3002\u307E\u3061\u306B\u3088\u3063\u3066\u306F\u300C\u3042\u306A\u3092\u3042\u3051\u306A\u3044\u3067\u300D\u3068\u304D\u307E\u3063\u3066\u3044\u308B\u3088\u3002"
    },
    fluorescent: {
      id: "fluorescent",
      nameHtml: "<ruby>\u86CD\u5149\u706F<rt>\u3051\u3044\u3053\u3046\u3068\u3046</rt></ruby>",
      plainName: "\u86CD\u5149\u706F",
      icon: "\u{1F4A1}",
      category: "hazardous",
      hintHtml: "\u26A0\uFE0F <ruby>\u86CD\u5149\u706F<rt>\u3051\u3044\u3053\u3046\u3068\u3046</rt></ruby>\u306F<strong><ruby>\u5371\u967A<rt>\u304D\u3051\u3093</rt></ruby>\u30FB<ruby>\u6709\u5BB3<rt>\u3086\u3046\u304C\u3044</rt></ruby>\u3054\u307F</strong>\u3060\u3088\uFF01\u308F\u308C\u306A\u3044\u3088\u3046\u306B<ruby>\u6C17<rt>\u304D</rt></ruby>\u3092\u3064\u3051\u3088\u3046\u3002",
      whyHtml: "<ruby>\u86CD\u5149\u706F<rt>\u3051\u3044\u3053\u3046\u3068\u3046</rt></ruby>\u306B\u306F<ruby>\u6C34\u9280<rt>\u3059\u3044\u304E\u3093</rt></ruby>\u304C<ruby>\u542B<rt>\u3075\u304F</rt></ruby>\u307E\u308C\u3066\u3044\u308B\u3082\u306E\u304C\u3042\u308B\u3088\u3002\u308F\u308C\u308B\u3068<ruby>\u5371<rt>\u3042\u3076</rt></ruby>\u306A\u3044\u3093\u3060\u3002",
      prepHtml: "\u308F\u308C\u306A\u3044\u3088\u3046\u306B\u3001<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3063\u305F\u3068\u304D\u306E<ruby>\u7BB1<rt>\u306F\u3053</rt></ruby>\u3084<ruby>\u65B0\u805E\u7D19<rt>\u3057\u3093\u3076\u3093\u3057</rt></ruby>\u3067\u3064\u3064\u3093\u3067<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      reasonHtml: "<ruby>\u86CD\u5149\u706F<rt>\u3051\u3044\u3053\u3046\u3068\u3046</rt></ruby>\u306F\u3001\u307B\u304B\u306E\u30B4\u30DF\u3068<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3001\u3042\u3093\u305C\u3093\u306B<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088\u3002\u307E\u3061\u306E<ruby>\u6848\u5185<rt>\u3042\u3093\u306A\u3044</rt></ruby>\u306B\u3057\u305F\u304C\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002",
      pitfallHtml: "\u308F\u308C\u305F<ruby>\u86CD\u5149\u706F<rt>\u3051\u3044\u3053\u3046\u3068\u3046</rt></ruby>\u306F\u3001\u3059\u624B\u3067\u3055\u308F\u3089\u306A\u3044\u3067\u3001\u304A\u3046\u3061\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u3057\u3089\u305B\u3088\u3046\u3002"
    }
  };
  function shuffleArray(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function buildVariedSortQueue(count, options) {
    const allItems = Object.values(SORT_ITEMS_CATALOG);
    const judged = options?.includeLocalRule ? allItems : allItems.filter((item) => !item.localRule);
    const pool = options?.categories?.length ? judged.filter((item) => options.categories.includes(item.category)) : judged;
    const source = pool.length > 0 ? pool : judged;
    const byCategory = /* @__PURE__ */ new Map();
    for (const item of shuffleArray(source)) {
      const list = byCategory.get(item.category) ?? [];
      list.push(item);
      byCategory.set(item.category, list);
    }
    const categories = [...byCategory.keys()];
    const selected = [];
    let round = 0;
    while (selected.length < count && round < 100) {
      let added = false;
      for (const cat of shuffleArray(categories)) {
        if (selected.length >= count) break;
        const list = byCategory.get(cat);
        const next = list.find((it) => !selected.includes(it));
        if (next) {
          selected.push(next);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }
    while (selected.length < count) {
      const extra = shuffleArray(source);
      for (const item of extra) {
        if (selected.length >= count) break;
        selected.push(item);
      }
    }
    let result = shuffleArray(selected);
    if (options?.includePet && SORT_ITEMS_CATALOG.pet && result.some((it) => it.id === "pet")) {
      const petIdx = result.findIndex((it) => it.id === "pet");
      if (petIdx > 3) {
        const targetIdx = Math.floor(Math.random() * 3) + 1;
        [result[petIdx], result[targetIdx]] = [result[targetIdx], result[petIdx]];
      }
    } else if (options?.includePet && SORT_ITEMS_CATALOG.pet && !result.some((it) => it.id === "pet")) {
      result = [SORT_ITEMS_CATALOG.pet, ...result.slice(0, Math.max(0, count - 1))];
    }
    for (let pass = 0; pass < 8; pass++) {
      let hasIssue = false;
      for (let i = 1; i < result.length; i++) {
        const sameId = result[i].id === result[i - 1].id;
        const longCatRun = i >= 2 && result[i].category === result[i - 1].category && result[i - 1].category === result[i - 2].category;
        if (sameId || longCatRun) {
          hasIssue = true;
          const swapIdx = result.findIndex(
            (cand, idx) => idx !== i && cand.id !== result[i - 1].id && cand.category !== result[i - 1].category && (idx === 0 || result[i].id !== result[idx - 1].id)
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
  var CRAFT_IDEAS = [
    {
      id: "craft_robot_stand",
      titleHtml: "<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u30ED\u30DC\u30C3\u30C8 \u3048\u3093\u3074\u3064\u305F\u3066",
      subtitleHtml: "\u304A\u304B\u3057\u3084\u30C6\u30A3\u30C3\u30B7\u30E5\u306E<ruby>\u7BB1<rt>\u306F\u3053</rt></ruby>\u304C<ruby>\u5927\u5909\u8EAB<rt>\u3060\u3044\u3078\u3093\u3057\u3093</rt></ruby>\uFF01",
      icon: "\u{1F916}",
      spriteKey: "craft_robot",
      cardId: "reuse",
      difficulty: "\u2605\u2606\u2606 \u304B\u3093\u305F\u3093",
      materialsHtml: [
        "\u304A\u304B\u3057\u3084\u30C6\u30A3\u30C3\u30B7\u30E5\u306E<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\uFF081\u301C2\u3053\uFF09",
        "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E\u30AD\u30E3\u30C3\u30D7\uFF082\u3053\uFF1A\u3081\u306B\u306A\u308B\u3088\uFF09",
        "<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u304C\u307F\u30FB\u30DE\u30B9\u30AD\u30F3\u30B0\u30C6\u30FC\u30D7\u30FB\u306E\u308A\u30FB\u30CF\u30B5\u30DF"
      ],
      stepsHtml: [
        "<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u306E<ruby>\u4E0A<rt>\u3046\u3048</rt></ruby>\u3092<ruby>\u958B<rt>\u3042</rt></ruby>\u3051\u3066\u3001\u3048\u3093\u3074\u3064\u304C<ruby>\u5165<rt>\u306F\u3044</rt></ruby>\u308B<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3055\u306B<ruby>\u6574<rt>\u3068\u3068\u306E</rt></ruby>\u3048\u3088\u3046\u3002",
        "<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u306E\u307E\u308F\u308A\u306B<ruby>\u597D<rt>\u3059</rt></ruby>\u304D\u306A<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u304C\u307F\u3084\u30C6\u30FC\u30D7\u3092\u306F\u3063\u3066\u3001\u30ED\u30DC\u30C3\u30C8\u306E\u304B\u3089\u3060\u3092\u3064\u304F\u308D\u3046\u3002",
        "\u30AD\u30E3\u30C3\u30D7\u306B<ruby>\u76EE<rt>\u3081</rt></ruby>\u3092\u304B\u3044\u3066\u306F\u308A\u3064\u3051\u3001\u30DC\u30BF\u30F3\u3084<ruby>\u53E3<rt>\u304F\u3061</rt></ruby>\u3092<ruby>\u98FE<rt>\u304B\u3056</rt></ruby>\u3063\u305F\u3089<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01"
      ],
      safetyTipHtml: "\u30CF\u30B5\u30DF\u3092\u3064\u304B\u3046\u3068\u304D\u306F\u3001\u3086\u3073\u3092\u304D\u3089\u306A\u3044\u3088\u3046\u306B<ruby>\u6C17<rt>\u304D</rt></ruby>\u3092\u3064\u3051\u3066\u306D\u3002",
      ecoPointHtml: "\u307E\u3060\u3058\u3087\u3046\u3076\u306A<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u3092<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u306B\u3044\u304B\u3059\u3001\u3059\u3066\u304D\u306A<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3060\u3088\uFF01"
    },
    {
      id: "craft_jar_vase",
      titleHtml: "\u30AD\u30E9\u30AD\u30E9 \u30B8\u30E3\u30E0\u3073\u3093<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\u3073\u3093",
      subtitleHtml: "<ruby>\u900F\u660E<rt>\u3068\u3046\u3081\u3044</rt></ruby>\u306A\u3073\u3093\u304C<ruby>\u5149<rt>\u3072\u304B</rt></ruby>\u308B\u30A4\u30F3\u30C6\u30EA\u30A2\u306B\uFF01",
      icon: "\u{1F33C}",
      spriteKey: "reused_jar",
      cardId: "reuse",
      difficulty: "\u2605\u2606\u2606 \u304B\u3093\u305F\u3093",
      materialsHtml: [
        "\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u304B\u308F\u304B\u3057\u305F\u30B8\u30E3\u30E0\u306E<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D\u3073\u3093",
        "\u30AB\u30E9\u30FC\u30BB\u30ED\u30CF\u30F3\u30FB\u30B7\u30FC\u30EB\u30FB\u30EA\u30DC\u30F3\u30FB\u30DE\u30B9\u30AD\u30F3\u30B0\u30C6\u30FC\u30D7",
        "\u304A<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3068<ruby>\u597D<rt>\u3059</rt></ruby>\u304D\u306A\u304A<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\uFF08\u304A\u308A\u304C\u307F\u306E<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\u3067\u3082OK\uFF01\uFF09"
      ],
      stepsHtml: [
        "\u30B8\u30E3\u30E0\u3073\u3093\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3068<ruby>\u5916<rt>\u305D\u3068</rt></ruby>\u3092\u30D4\u30AB\u30D4\u30AB\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3001\u3057\u3063\u304B\u308A\u304B\u308F\u304B\u305D\u3046\u3002",
        "\u3073\u3093\u306E\u307E\u308F\u308A\u306B\u30B7\u30FC\u30EB\u3084\u30C6\u30FC\u30D7\u3001\u30AB\u30E9\u30FC\u30BB\u30ED\u30CF\u30F3\u3092\u30DA\u30BF\u30DA\u30BF\u306F\u3063\u3066<ruby>\u98FE<rt>\u304B\u3056</rt></ruby>\u308D\u3046\u3002",
        "\u3073\u3093\u306E\u304F\u3073\u306E\u3068\u3053\u308D\u306B\u30EA\u30DC\u30F3\u3092\u3080\u3059\u3093\u3067\u3001\u304A<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\u3092\u304B\u3056\u3063\u305F\u3089<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01"
      ],
      safetyTipHtml: "\u30AC\u30E9\u30B9\u3073\u3093\u306F<ruby>\u843D<rt>\u304A</rt></ruby>\u3068\u3059\u3068\u308F\u308C\u308B\u306E\u3067\u3001<ruby>\u673A<rt>\u3064\u304F\u3048</rt></ruby>\u306E<ruby>\u4E0A<rt>\u3046\u3048</rt></ruby>\u3067\u305D\u3063\u3068\u3064\u304F\u308D\u3046\u306D\u3002",
      ecoPointHtml: "\u304A\u3046\u3061\u306B\u3042\u308B<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D\u3073\u3093\u3092<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u306E\u30A2\u30A4\u30C7\u30A2\u3060\u3088\uFF01"
    },
    {
      id: "craft_pet_windchime",
      titleHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u6DBC<rt>\u3059\u305A</rt></ruby>\u3057\u3044<ruby>\u98A8\u9234<rt>\u3075\u3046\u308A\u3093</rt></ruby>",
      subtitleHtml: "<ruby>\u98A8<rt>\u304B\u305C</rt></ruby>\u306B\u3086\u308C\u3066\u30AD\u30E9\u30AD\u30E9<ruby>\u5149<rt>\u3072\u304B</rt></ruby>\u308B\u3088\uFF01",
      icon: "\u{1F390}",
      spriteKey: "pet",
      cardId: "reuse",
      difficulty: "\u2605\u2605\u2606 \u3075\u3064\u3046",
      materialsHtml: [
        "500mL\u306E<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\uFF08<ruby>\u4E0A<rt>\u3046\u3048</rt></ruby>\u306F\u3093\u3076\u3093\uFF09",
        "\u305F\u3053<ruby>\u7CF8<rt>\u3044\u3068</rt></ruby>\u30FB\u3059\u305A\u30FB<ruby>\u753B\u7528\u7D19<rt>\u304C\u3088\u3046\u3057</rt></ruby>\uFF08\u305F\u3093\u3056\u304F\u7528\uFF09",
        "\u6CB9\u6027\u30DA\u30F3\u30FB\u30D3\u30CB\u30FC\u30EB\u30C6\u30FC\u30D7\u30FB\u30B7\u30FC\u30EB"
      ],
      stepsHtml: [
        "\u304A\u3046\u3061\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3068<ruby>\u4E00\u7DD2<rt>\u3044\u3063\u3057\u3087</rt></ruby>\u306B\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u4E0A<rt>\u3046\u3048</rt></ruby>\u306F\u3093\u3076\u3093\u3092\u30AB\u30C3\u30C8\u3057\u3001<ruby>\u5207<rt>\u304D</rt></ruby>\u308A<ruby>\u53E3<rt>\u304F\u3061</rt></ruby>\u306B\u30C6\u30FC\u30D7\u3092\u306F\u308D\u3046\u3002",
        "\u30DC\u30C8\u30EB\u306E<ruby>\u5916\u5074<rt>\u305D\u3068\u304C\u308F</rt></ruby>\u306B\u30DA\u30F3\u3084\u30B7\u30FC\u30EB\u3067<ruby>\u590F<rt>\u306A\u3064</rt></ruby>\u306E<ruby>\u7D75<rt>\u3048</rt></ruby>\u3084<ruby>\u661F<rt>\u307B\u3057</rt></ruby>\u3092\u304B\u3053\u3046\u3002",
        "\u305F\u3053<ruby>\u7CF8<rt>\u3044\u3068</rt></ruby>\u306B\u3059\u305A\u3068<ruby>\u753B\u7528\u7D19<rt>\u304C\u3088\u3046\u3057</rt></ruby>\u306E\u305F\u3093\u3056\u304F\u3092\u3080\u3059\u3073\u3001\u30AD\u30E3\u30C3\u30D7\u306E<ruby>\u7A74<rt>\u3042\u306A</rt></ruby>\u306B<ruby>\u901A<rt>\u3068\u304A</rt></ruby>\u3057\u3066<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01"
      ],
      safetyTipHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u5207<rt>\u304D</rt></ruby>\u308A<ruby>\u53E3<rt>\u304F\u3061</rt></ruby>\u306F<ruby>\u5371<rt>\u3042\u3076</rt></ruby>\u306A\u3044\u306E\u3067\u3001\u304B\u306A\u3089\u305A\u30C6\u30FC\u30D7\u3067\u30AC\u30FC\u30C9\u3057\u3066\u304A\u3046\u3061\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3068\u3064\u304F\u308D\u3046\uFF01",
      ecoPointHtml: "\u3064\u304B\u3044\u304A\u308F\u3063\u305F\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092\u3059\u3066\u305A\u306B<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u306B\u3044\u304B\u3059\u3001\u3059\u3066\u304D\u306A<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3060\u3088\uFF01"
    },
    {
      id: "craft_pet_watering",
      titleHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u7C21\u5358<rt>\u304B\u3093\u305F\u3093</rt></ruby>\u3058\u3087\u3046\u308D",
      subtitleHtml: "\u304A<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\u3084<ruby>\u91CE\u83DC<rt>\u3084\u3055\u3044</rt></ruby>\u306B\u3084\u3055\u3057\u304F<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3084\u308A\uFF01",
      icon: "\u{1F6BF}",
      spriteKey: "refill",
      cardId: "reuse",
      difficulty: "\u2605\u2606\u2606 \u304B\u3093\u305F\u3093",
      materialsHtml: [
        "\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u305F\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3068\u30AD\u30E3\u30C3\u30D7",
        "\u304D\u308A \u3084 <ruby>\u753B<rt>\u304C</rt></ruby>\u3073\u3087\u3046\uFF08\u304A\u3046\u3061\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u3042\u306A\u3092\u3042\u3051\u3066\u3082\u3089\u304A\u3046\uFF09",
        "\u9632\u6C34\u30B7\u30FC\u30EB\u30FB\u6CB9\u6027\u30DA\u30F3"
      ],
      stepsHtml: [
        "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306B\u30B7\u30FC\u30EB\u3084\u30DA\u30F3\u3067<ruby>\u5143\u6C17<rt>\u3052\u3093\u304D</rt></ruby>\u306A\u30A4\u30E9\u30B9\u30C8\u3092\u304B\u3053\u3046\u3002",
        "\u304A\u3046\u3061\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u30AD\u30E3\u30C3\u30D7\u306B<ruby>\u5C0F<rt>\u3061\u3044</rt></ruby>\u3055\u306A<ruby>\u7A74<rt>\u3042\u306A</rt></ruby>\u30925\u301C8\u3053\u3042\u3051\u3066\u3082\u3089\u304A\u3046\u3002",
        "\u30DC\u30C8\u30EB\u306B<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3092<ruby>\u5165<rt>\u3044</rt></ruby>\u308C\u3066\u30AD\u30E3\u30C3\u30D7\u3092\u3057\u3081\u305F\u3089\u3001\u3084\u3055\u3057\u3044\u30B7\u30E3\u30EF\u30FC\u3058\u3087\u3046\u308D\u306E<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01"
      ],
      safetyTipHtml: "\u30AD\u30E3\u30C3\u30D7\u306B<ruby>\u7A74<rt>\u3042\u306A</rt></ruby>\u3092\u3042\u3051\u308B\u3068\u304D\u306F\u3001\u304B\u306A\u3089\u305A\u304A\u3046\u3061\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u3084\u3063\u3066\u3082\u3089\u304A\u3046\u306D\uFF01",
      ecoPointHtml: "\u3064\u304B\u3044\u304A\u308F\u3063\u305F\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092\u3058\u3087\u3046\u308D\u306B\u3046\u307E\u308C\u304B\u308F\u3089\u305B\u308B\u3001\u3059\u3066\u304D\u306A<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3060\u3088\uFF01<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u3058\u3087\u3046\u308D\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u308F\u305A\u306B\u3059\u3080\u306D\uFF01"
    },
    {
      id: "craft_paper_organizer",
      titleHtml: "<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u30D1\u30C3\u30AF\u306E\u3072\u307F\u3064<ruby>\u5C0F\u7269\u5165<rt>\u3053\u3082\u306E\u3044</rt></ruby>\u308C",
      subtitleHtml: "\u3051\u3057\u30B4\u30E0\u3084\u30AF\u30EA\u30C3\u30D7\u3092\u3059\u3063\u304D\u308A<ruby>\u6574\u7406<rt>\u305B\u3044\u308A</rt></ruby>\uFF01",
      icon: "\u{1F4E6}",
      spriteKey: "paper",
      cardId: "reuse",
      difficulty: "\u2605\u2605\u2606 \u3075\u3064\u3046",
      materialsHtml: [
        "<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u304B\u308F\u304B\u3057\u305F<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF\uFF081\u3053\uFF09",
        "\u304A\u308A\u304C\u307F\u30FB\u30DE\u30B9\u30AD\u30F3\u30B0\u30C6\u30FC\u30D7\u30FB\u30DB\u30C3\u30C1\u30AD\u30B9\u307E\u305F\u306F\u306E\u308A",
        "\u30CF\u30B5\u30DF\u30FB\u3058\u3087\u3046\u304E"
      ],
      stepsHtml: [
        "<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF\u3092<ruby>\u5E95<rt>\u305D\u3053</rt></ruby>\u304B\u30898cm\u304F\u3089\u3044\u306E<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3055\u3067\u3050\u308B\u3063\u3068<ruby>\u5207<rt>\u304D</rt></ruby>\u308D\u3046\u3002",
        "<ruby>\u5916\u5074<rt>\u305D\u3068\u304C\u308F</rt></ruby>\u306B<ruby>\u597D<rt>\u3059</rt></ruby>\u304D\u306A\u304A\u308A\u304C\u307F\u3084<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u30C6\u30FC\u30D7\u3092\u304D\u308C\u3044\u306B\u306F\u308A\u3064\u3051\u3088\u3046\u3002",
        "\u306E\u3053\u3063\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u3067<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u306B\u3057\u304D\u308A\u3092\u3064\u304F\u3063\u305F\u3089\u3001<ruby>\u6574\u7406<rt>\u305B\u3044\u308A</rt></ruby>\u3058\u3087\u3046\u305A\u306A<ruby>\u5C0F\u7269\u5165<rt>\u3053\u3082\u306E\u3044</rt></ruby>\u308C\u306E<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01"
      ],
      safetyTipHtml: "\u30D1\u30C3\u30AF\u306F\u304B\u305F\u3044\u306E\u3067\u3001\u30CF\u30B5\u30DF\u3092\u3086\u3063\u304F\u308A\u3046\u3054\u304B\u3057\u3066<ruby>\u5207<rt>\u304D</rt></ruby>\u308D\u3046\u306D\u3002",
      ecoPointHtml: "<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u30D1\u30C3\u30AF\u306F\u3058\u3087\u3046\u3076\u3067<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u306B\u3082\u3064\u3088\u3044\uFF01<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u3084<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u56DE\u53CE\u306B\u3074\u3063\u305F\u308A\u3060\u3088\u3002"
    },
    {
      id: "craft_shirt_bag",
      titleHtml: "<ruby>\u53E4<rt>\u3075\u308B</rt></ruby>\u3044T\u30B7\u30E3\u30C4\u306E\u30A8\u30B3\u30DE\u30A4\u30D0\u30C3\u30B0",
      subtitleHtml: "\u306C\u308F\u305A\u306B\u3080\u3059\u3076\u3060\u3051\uFF01\u304A<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3044<ruby>\u7269<rt>\u3082\u306E</rt></ruby>\u306B\u3064\u304B\u304A\u3046\uFF01",
      icon: "\u{1F6CD}\uFE0F",
      spriteKey: "mybag",
      cardId: "reuse",
      difficulty: "\u2605\u2605\u2606 \u3075\u3064\u3046",
      materialsHtml: [
        "<ruby>\u5C0F<rt>\u3061\u3044</rt></ruby>\u3055\u304F\u306A\u3063\u3066<ruby>\u7740<rt>\u304D</rt></ruby>\u306A\u304F\u306A\u3063\u305FT\u30B7\u30E3\u30C4\uFF081\u307E\u3044\uFF09",
        "<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u304C\u3088\u304F\u304D\u308C\u308B\u30CF\u30B5\u30DF",
        "\u30C1\u30E3\u30B3\u30DA\u30F3\uFF08\u307E\u305F\u306F\u3048\u3093\u3074\u3064\uFF09"
      ],
      stepsHtml: [
        "T\u30B7\u30E3\u30C4\u306E\u305D\u3067\u3068<ruby>\u9996<rt>\u304F\u3073</rt></ruby>\u306E\u3068\u3053\u308D\u3092\u307E\u308B\u304F<ruby>\u5207<rt>\u304D</rt></ruby>\u3063\u3066\u3001\u30D0\u30C3\u30B0\u306E\u3082\u3061<ruby>\u624B<rt>\u3066</rt></ruby>\u3092\u3064\u304F\u308D\u3046\u3002",
        "\u3059\u305D\u306E<ruby>\u90E8\u5206<rt>\u3076\u3076\u3093</rt></ruby>\u306B\u3001\u305F\u30662cm\u306F\u3070\u306E\u304D\u308A\u3053\u307F\u3092\u306A\u3089\u3079\u3066<ruby>\u5165<rt>\u3044</rt></ruby>\u308C\u3088\u3046\u3002",
        "<ruby>\u524D<rt>\u307E\u3048</rt></ruby>\u3068<ruby>\u5F8C<rt>\u3046\u3057</rt></ruby>\u308D\u306E\u304D\u308A\u3053\u307F\u3092\u304E\u3085\u3063\u3068\u304B\u305F\u304F\u3080\u3059\u3073<ruby>\u5408<rt>\u3042</rt></ruby>\u308F\u305B\u305F\u3089\u3001\u30AA\u30EA\u30B8\u30CA\u30EB\u30DE\u30A4\u30D0\u30C3\u30B0\u306E<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01"
      ],
      safetyTipHtml: "<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u3092<ruby>\u5207<rt>\u304D</rt></ruby>\u308B\u3068\u304D\u306F\u3001\u304A\u3046\u3061\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B<ruby>\u898B\u5B88<rt>\u307F\u307E\u3082</rt></ruby>\u3063\u3066\u3082\u3089\u3044\u306A\u304C\u3089\u3084\u308D\u3046\u306D\uFF01",
      ecoPointHtml: "<ruby>\u53E4<rt>\u3075\u308B</rt></ruby>\u3044T\u30B7\u30E3\u30C4\u3092\u30D0\u30C3\u30B0\u306B\u3064\u304F\u308A\u304B\u3048\u308B\u306E\u306F<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3002\u3064\u304F\u3063\u305F\u30D0\u30C3\u30B0\u3067\u304A<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3044<ruby>\u7269<rt>\u3082\u306E</rt></ruby>\u3057\u3066\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\u306E\u306F<strong>\u30EA\u30D5\u30E5\u30FC\u30BA</strong>\u3060\u3088\uFF01"
    }
  ];
  var M4_WHY_QUESTIONS = [
    {
      id: "why_pet_rinse",
      questionHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3050\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u304D\u308C\u3044\u306A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u3084\u3059\u304F\u3059\u308B\u305F\u3081", isCorrect: true },
        { id: "b", labelHtml: "\u30DC\u30C8\u30EB\u3092<ruby>\u91CD<rt>\u304A\u3082</rt></ruby>\u304F\u3059\u308B\u305F\u3081", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u3092<ruby>\u5909<rt>\u304B</rt></ruby>\u3048\u308B\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3050\u3068\u3001\u304D\u308C\u3044\u306A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u3084\u3059\u304F\u306A\u308B\u3088\uFF01\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3082<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\uFF01"
    },
    {
      id: "why_food_drain",
      questionHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306E<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092<ruby>\u5207<rt>\u304D</rt></ruby>\u308B\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u71C3<rt>\u3082</rt></ruby>\u3048\u306B\u304F\u304F\u3059\u308B\u305F\u3081", isCorrect: false },
        { id: "b", labelHtml: "<ruby>\u6C34\u5206<rt>\u3059\u3044\u3076\u3093</rt></ruby>\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057\u3066<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3084\u3059\u304F\u3059\u308B\u305F\u3081", isCorrect: true },
        { id: "c", labelHtml: "<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u3092\u304D\u308C\u3044\u306B\u3059\u308B\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092<ruby>\u5207<rt>\u304D</rt></ruby>\u308B\u3068\u3001\u30B4\u30DF\u304C\u304B\u308B\u304F\u306A\u3063\u3066<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3082\u3084\u3057\u3084\u3059\u304F\u306A\u308B\u3088\uFF01"
    },
    {
      id: "why_sort_by_type",
      questionHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u9069<rt>\u3066\u304D</rt></ruby>\u3057\u305F<ruby>\u65B9\u6CD5<rt>\u307B\u3046\u307B\u3046</rt></ruby>\u3067<ruby>\u518D\u751F\u5229\u7528<rt>\u3055\u3044\u305B\u3044\u308A\u3088\u3046</rt></ruby>\u3059\u308B\u305F\u3081", isCorrect: true },
        { id: "b", labelHtml: "\u305C\u3093\u3076<ruby>\u540C<rt>\u304A\u306A</rt></ruby>\u3058\u3082\u306E\u306B\u3059\u308B\u305F\u3081", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3059<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092<ruby>\u5897<rt>\u3075</rt></ruby>\u3084\u3059\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3068\u3001\u305D\u308C\u305E\u308C\u306B<ruby>\u5408<rt>\u3042</rt></ruby>\u3063\u305F<ruby>\u65B9\u6CD5<rt>\u307B\u3046\u307B\u3046</rt></ruby>\u3067<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3067\u304D\u308B\u3088\uFF01"
    },
    {
      id: "why_tray_wash",
      questionHtml: "<ruby>\u98DF\u54C1<rt>\u3057\u3087\u304F\u3072\u3093</rt></ruby>\u30C8\u30EC\u30A4\u306E\u3088\u3054\u308C\u3092<ruby>\u843D<rt>\u304A</rt></ruby>\u3068\u3059\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3088\u3054\u308C\u304C\u3064\u3044\u305F\u307E\u307E\u3060\u3068\u3001\u304D\u308C\u3044\u306A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u306B\u304F\u3044\u304B\u3089", isCorrect: true },
        { id: "b", labelHtml: "\u30C8\u30EC\u30A4\u3092<ruby>\u91CD<rt>\u304A\u3082</rt></ruby>\u304F\u3059\u308B\u305F\u3081", isCorrect: false },
        { id: "c", labelHtml: "\u30C8\u30EC\u30A4\u306E<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u3092<ruby>\u5909<rt>\u304B</rt></ruby>\u3048\u308B\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "\u3088\u3054\u308C\u304C\u3064\u3044\u305F\u307E\u307E\u3060\u3068\u3001<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u3084\u30EA\u30B5\u30A4\u30AF\u30EB\u306E\u3058\u3083\u307E\u306B\u306A\u308B\u3088\u3002\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3046\u3068\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066\u3064\u304B\u3044\u3084\u3059\u304F\u306A\u308B\u3093\u3060\u3002"
    },
    {
      id: "why_remove_foreign",
      questionHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u304B\u3089\u3001\u3061\u304C\u3046\u3082\u306E\u3092<ruby>\u53D6<rt>\u3068</rt></ruby>\u308A\u306E\u305E\u304F\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3061\u304C\u3046\u3082\u306E\u304C\u307E\u3056\u308B\u3068\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u306A\u304F\u306A\u3063\u305F\u308A\u3001<ruby>\u6A5F\u68B0<rt>\u304D\u304B\u3044</rt></ruby>\u304C\u3053\u308F\u308C\u305F\u308A\u3059\u308B\u304B\u3089", isCorrect: true },
        { id: "b", labelHtml: "\u30B4\u30DF\u306E<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092<ruby>\u5897<rt>\u3075</rt></ruby>\u3084\u3059\u305F\u3081", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u3092\u305D\u308D\u3048\u308B\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "\u3061\u304C\u3046\u3082\u306E\u304C\u307E\u3056\u308B\u3068\u3001\u304D\u308C\u3044\u306A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u306A\u304F\u306A\u3063\u305F\u308A\u3001<ruby>\u6A5F\u68B0<rt>\u304D\u304B\u3044</rt></ruby>\u304C\u3053\u308F\u308C\u305F\u308A\u3001<ruby>\u706B\u4E8B<rt>\u304B\u3058</rt></ruby>\u306E<ruby>\u539F\u56E0<rt>\u3052\u3093\u3044\u3093</rt></ruby>\u306B\u306A\u3063\u305F\u308A\u3059\u308B\u3088\u3002\u3060\u304B\u3089<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A\u3093\u3060\u3002"
    },
    {
      id: "why_compress",
      questionHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092\u304E\u3085\u3063\u3068<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3059\u308B\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u304A\u3082\u304F\u3059\u308B\u305F\u3081", isCorrect: false },
        { id: "b", labelHtml: "\u304B\u3055\u3092<ruby>\u5C0F<rt>\u3061\u3044</rt></ruby>\u3055\u304F\u3057\u3066\u3001<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3073\u3084\u3059\u304F\u3059\u308B\u305F\u3081", isCorrect: true },
        { id: "c", labelHtml: "<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u3092<ruby>\u5909<rt>\u304B</rt></ruby>\u3048\u308B\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "\u304E\u3085\u3063\u3068<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3059\u308B\u3068\u3001\u304B\u3055\u304C<ruby>\u5C0F<rt>\u3061\u3044</rt></ruby>\u3055\u304F\u306A\u3063\u3066\u3001\u30C8\u30E9\u30C3\u30AF\u306B\u305F\u304F\u3055\u3093\u3064\u3081\u3066<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3079\u308B\u3088\u3002\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3057\u3066\u30D9\u30FC\u30EB\uFF08\u304B\u305F\u307E\u308A\uFF09\u306B\u3059\u308B\u3093\u3060\u3002"
    },
    {
      id: "why_can_metal",
      questionHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u3068\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u3092<ruby>\u533A\u5225<rt>\u304F\u3079\u3064</rt></ruby>\u3059\u308B\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30A2\u30EB\u30DF\u3068<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u3067\u306F\u3001\u3068\u304B\u3059<ruby>\u6E29\u5EA6<rt>\u304A\u3093\u3069</rt></ruby>\u3084<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3044<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C\u3061\u304C\u3046\u304B\u3089", isCorrect: true },
        { id: "b", labelHtml: "<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u304C\u3061\u304C\u3046\u304B\u3089", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u91CD<rt>\u304A\u3082</rt></ruby>\u3055\u3092\u305D\u308D\u3048\u308B\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "\u30A2\u30EB\u30DF\u306F\u30A2\u30EB\u30DF\u3001\u30B9\u30C1\u30FC\u30EB\u306F<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u306E\u306A\u304B\u307E\u3060\u3088\u3002\u3079\u3064\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3068\u3001\u305D\u308C\u305E\u308C\u306B<ruby>\u5408<rt>\u3042</rt></ruby>\u3063\u305F<ruby>\u65B9\u6CD5<rt>\u307B\u3046\u307B\u3046</rt></ruby>\u3067\u3068\u304B\u3057\u3066\u3001\u307E\u305F\u304B\u3093\u306A\u3069\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3067\u304D\u308B\u3093\u3060\u3002\u3058\u3057\u3083\u304F\u306B\u3064\u304F\u307B\u3046\u304C\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u3060\u3088\u3002"
    },
    {
      id: "why_paper_types",
      questionHtml: "<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u3092<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u306E\u306F\u306A\u305C\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B\u3001\u307B\u3050\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3084<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3044<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C\u3061\u304C\u3046\u304B\u3089", isCorrect: true },
        { id: "b", labelHtml: "\u305C\u3093\u3076<ruby>\u540C<rt>\u304A\u306A</rt></ruby>\u3058<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306B\u3059\u308B\u305F\u3081", isCorrect: false },
        { id: "c", labelHtml: "\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u3092<ruby>\u5897<rt>\u3075</rt></ruby>\u3084\u3059\u305F\u3081", isCorrect: false }
      ],
      explainHtml: "<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u30FB\u30C0\u30F3\u30DC\u30FC\u30EB\u30FB<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF\u306F\u3001\u305D\u308C\u305E\u308C\u307B\u3050\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3084<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3044<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C\u3061\u304C\u3046\u3088\u3002<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3068\u3001\u304D\u308C\u3044\u306A<ruby>\u518D\u751F\u7D19<rt>\u3055\u3044\u305B\u3044\u3057</rt></ruby>\u306B\u306A\u308A\u3084\u3059\u3044\u3093\u3060\u3002\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F\u3079\u3064\u306B\u3057\u3088\u3046\u3002"
    }
  ];
  var ECO_QUIZ_QUESTIONS = [
    {
      id: "q_pet_prep",
      badge: "\u{1F9F4} \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E\u3072\u307F\u3064",
      badgeColor: "#639eb5",
      spriteKey: "pet",
      field: "PET\u6E96\u5099",
      questionHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092\u30EA\u30B5\u30A4\u30AF\u30EB\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u307E\u3048\u306B\u3001\u3069\u3093\u306A<ruby>\u6E96\u5099<rt>\u3058\u3085\u3093\u3073</rt></ruby>\u3092\u3059\u308B\u3068\u3044\u3044\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3001<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3050", isCorrect: true },
        { id: "b", labelHtml: "<ruby>\u98F2<rt>\u306E</rt></ruby>\u307F<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3057\u3092<ruby>\u5165<rt>\u3044</rt></ruby>\u308C\u305F\u307E\u307E\u30AD\u30E3\u30C3\u30D7\u3092\u3057\u3081\u308B", isCorrect: false },
        { id: "c", labelHtml: "\u30E9\u30D9\u30EB\u3092\u3064\u3051\u305F\u307E\u307E\u3082\u3084\u3059\u30B4\u30DF\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u3060\u3044\u305B\u3044\u304B\u3044\uFF01</strong> \u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3050\u3068\u3001\u304D\u308C\u3044\u306A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u3084\u3059\u304F\u306A\u308B\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u304A\u3057\u3044\uFF01\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u672C\u4F53<rt>\u307B\u3093\u305F\u3044</rt></ruby>\u3068\u3001\u30AD\u30E3\u30C3\u30D7\u3084\u30E9\u30D9\u30EB\u306F<ruby>\u7D20\u6750<rt>\u305D\u3056\u3044</rt></ruby>\u304C\u3061\u304C\u3046\u3053\u3068\u304C\u591A\u3044\u3088\u3002<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3046\u307B\u3046\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01"
    },
    {
      id: "q_refuse",
      badge: "\u{1F6CD}\uFE0F 4R\uFF1A\u30EA\u30D5\u30E5\u30FC\u30BA",
      badgeColor: "#c98454",
      spriteKey: "mybag",
      field: "4R",
      questionHtml: "4R\u306E\u3046\u3061\u3001\u3044\u3089\u306A\u3044\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092\u300C\u3044\u308A\u307E\u305B\u3093\uFF01\u300D\u3068<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\u3053\u3068\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB\uFF08<ruby>\u518D\u751F\u5229\u7528<rt>\u3055\u3044\u305B\u3044\u308A\u3088\u3046</rt></ruby>\u3059\u308B\uFF09", isCorrect: false },
        { id: "b", labelHtml: "\u30EA\u30D5\u30E5\u30FC\u30BA\uFF08<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\uFF09", isCorrect: true },
        { id: "c", labelHtml: "\u30EA\u30E6\u30FC\u30B9\uFF08<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\uFF09", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> \u30DE\u30A4\u30D0\u30C3\u30B0\u3092<ruby>\u6301<rt>\u3082</rt></ruby>\u3063\u3066\u3044\u3063\u3066\u3001\u3044\u3089\u306A\u3044\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\u306E\u304C<strong>\u30EA\u30D5\u30E5\u30FC\u30BA\uFF08REFUSE\uFF09</strong>\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u300C<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\u300D\u3068\u3044\u3046\u610F\u5473\u306E4R\u3092\u3055\u304C\u3057\u3066\u307F\u3088\u3046\uFF01"
    },
    {
      id: "q_reduce",
      badge: "\u{1F9F4} 4R\uFF1A\u30EA\u30C7\u30E5\u30FC\u30B9",
      badgeColor: "#b5943c",
      spriteKey: "refill",
      field: "4R",
      questionHtml: "\u30B7\u30E3\u30F3\u30D7\u30FC\u306A\u3069\u306E\u300C\u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby>\u300D\u3092\u3048\u3089\u3093\u3067\u3001\u30B4\u30DF\u305D\u306E\u3082\u306E\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u306E\u306F4R\u306E\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30EA\u30E6\u30FC\u30B9\uFF08<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\uFF09", isCorrect: false },
        { id: "b", labelHtml: "\u30EA\u30D5\u30E5\u30FC\u30BA\uFF08<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\uFF09", isCorrect: false },
        { id: "c", labelHtml: "\u30EA\u30C7\u30E5\u30FC\u30B9\uFF08<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\uFF09", isCorrect: true }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u30CA\u30A4\u30B9\uFF01</strong> \u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby>\u3092\u3048\u3089\u3093\u3060\u308A\u3001<ruby>\u98DF<rt>\u305F</rt></ruby>\u3079<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3057\u3092\u306A\u304F\u3057\u305F\u308A\u3057\u3066\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u306E\u304C<strong>\u30EA\u30C7\u30E5\u30FC\u30B9\uFF08REDUCE\uFF09</strong>\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u300C\u30B4\u30DF\u305D\u306E\u3082\u306E\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u300D\u3068\u3044\u3046\u610F\u5473\u306E4R\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01"
    },
    {
      id: "q_reuse",
      badge: "\u2728 4R\uFF1A\u30EA\u30E6\u30FC\u30B9",
      badgeColor: "#639eb5",
      spriteKey: "reused_jar",
      field: "4R",
      questionHtml: "\u30B8\u30E3\u30E0\u306E<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D\u3073\u3093\u3092\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3001<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\u3073\u3093\u3084<ruby>\u5C0F\u7269\u5165<rt>\u3053\u3082\u306E\u3044</rt></ruby>\u308C\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u306E\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30EA\u30E6\u30FC\u30B9\uFF08<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\uFF09", isCorrect: true },
        { id: "b", labelHtml: "\u30EA\u30C7\u30E5\u30FC\u30B9\uFF08<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\uFF09", isCorrect: false },
        { id: "c", labelHtml: "\u30EA\u30D5\u30E5\u30FC\u30BA\uFF08<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\uFF09", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u3070\u3063\u3061\u308A\uFF01</strong> \u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u305A\u306B<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3057\u3066<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u306E\u304C<strong>\u30EA\u30E6\u30FC\u30B9\uFF08REUSE\uFF09</strong>\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u300C\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u300D\u3068\u3044\u3046\u610F\u5473\u306E4R\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01"
    },
    {
      id: "q_reuse_craft",
      badge: "\u{1F916} \u5DE5\u4F5C\uFF06\u30EA\u30E6\u30FC\u30B9",
      badgeColor: "#588ea3",
      spriteKey: "craft_robot",
      field: "4R",
      questionHtml: "\u307E\u3060\u3058\u3087\u3046\u3076\u306A<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u3084\u3001<ruby>\u5C0F<rt>\u3061\u3044</rt></ruby>\u3055\u304F\u306A\u3063\u305F\u3051\u3069\u304D\u308C\u3044\u306A<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306F\u3001\u3069\u3046\u3059\u308B\u3068\u30A8\u30B3\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u307E\u3060\u304D\u308C\u3044\u3060\u3051\u3069\u3059\u3050\u30B4\u30DF\u3070\u3053\u3078<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u308B", isCorrect: false },
        { id: "b", labelHtml: "<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u305F\u308A\u3001<ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306A<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u3086\u305A\u3063\u305F\u308A\u3059\u308B", isCorrect: true },
        { id: "c", labelHtml: "<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3092\u304B\u3051\u3066\u3050\u3057\u3083\u3050\u3057\u3083\u306B\u3059\u308B", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u5927\u305B\u3044\u304B\u3044\uFF01</strong> \u3048\u3093\u3074\u3064\u305F\u3066\u306B<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u3057\u305F\u308A\u3001<ruby>\u5F1F<rt>\u304A\u3068\u3046\u3068</rt></ruby>\u3084<ruby>\u59B9<rt>\u3044\u3082\u3046\u3068</rt></ruby>\u306B\u3086\u305A\u3063\u305F\u308A\u3059\u308B\u306E\u3082\u3059\u3066\u304D\u306A<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3044\u304B\u3059<ruby>\u65B9\u6CD5<rt>\u307B\u3046\u307B\u3046</rt></ruby>\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01"
    },
    {
      id: "q_4r_principle",
      badge: "\u{1F308} 4R\u306E\u3072\u307F\u3064",
      badgeColor: "#5b9a6b",
      spriteKey: "guide",
      field: "4R",
      questionHtml: "\u300C\u30EA\u30D5\u30E5\u30FC\u30BA\u30FB\u30EA\u30C7\u30E5\u30FC\u30B9\u30FB\u30EA\u30E6\u30FC\u30B9\u30FB\u30EA\u30B5\u30A4\u30AF\u30EB\u300D\u306E4R\u306B\u3064\u3044\u3066\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044\u306E\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB\u3060\u3051\u3059\u308C\u3070\u3001\u30EA\u30C7\u30E5\u30FC\u30B9\u3084\u30EA\u30E6\u30FC\u30B9\u306F\u3057\u306A\u304F\u3066\u3044\u3044", isCorrect: false },
        { id: "b", labelHtml: "\u304A\u3068\u306A\u3057\u304B\u3067\u304D\u306A\u3044\u3080\u305A\u304B\u3057\u3044\u30EB\u30FC\u30EB", isCorrect: false },
        { id: "c", labelHtml: "\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3059\u308B4\u3064\u306E<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>", isCorrect: true }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305D\u306E\u3068\u304A\u308A\uFF01</strong> 4R\u306F\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u305F\u3081\u306E4\u3064\u306E<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3060\u3088\u30023R\u3067\u306F\u3001\u30EA\u30C7\u30E5\u30FC\u30B9\u3001\u30EA\u30E6\u30FC\u30B9\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u306E<ruby>\u9806<rt>\u3058\u3085\u3093</rt></ruby>\u306B<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u308B\u3053\u3068\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF014R\u306F<ruby>\u5C0F\u5B66\u751F<rt>\u3057\u3087\u3046\u304C\u304F\u305B\u3044</rt></ruby>\u306B\u3082\u3067\u304D\u308B\u3001\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3059\u308B<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3060\u3088\uFF01"
    },
    {
      id: "q_sort_can",
      badge: "\u{1F96B} \u5206\u5225\uFF1A\u304B\u3093",
      badgeColor: "#5b9a6b",
      spriteKey: "can",
      field: "\u5206\u5225",
      questionHtml: "<ruby>\u98F2<rt>\u306E</rt></ruby>\u307F<ruby>\u7D42<rt>\u304A</rt></ruby>\u308F\u3063\u305F\u30A2\u30EB\u30DF\u304B\u3093\u306F\u3001<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u304B\u308B\u304F\u3059\u3059\u3044\u3060\u3042\u3068\u3001\u304A\u3082\u306B\u3069\u306E\u30B4\u30DF\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u{1F525} \u3082\u3084\u3059\u30B4\u30DF", isCorrect: false },
        { id: "b", labelHtml: "\u267B\uFE0F <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF", isCorrect: true },
        { id: "c", labelHtml: "\u{1F5D1}\uFE0F <ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u3068\u307E\u305C\u3066\u3059\u3066\u308B", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> \u30A2\u30EB\u30DF\u304B\u3093\u306F\u3068\u304B\u3057\u3066\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u304B\u3093\u306B\u3046\u307E\u308C\u304B\u308F\u308B<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30A2\u30EB\u30DF\u304B\u3093\u306F\u3001\u3068\u304B\u3057\u3066\u3042\u305F\u3089\u3057\u3044\u304B\u3093\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01"
    },
    {
      id: "q_sort_paper",
      badge: "\u{1F4F0} \u5206\u5225\uFF1A\u7D19\u985E",
      badgeColor: "#669e74",
      spriteKey: "paper",
      field: "\u5206\u5225",
      questionHtml: "\u304D\u308C\u3044\u306A<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u3084\u30C0\u30F3\u30DC\u30FC\u30EB\u3092<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3068\u3001\u3069\u3093\u306A\u3082\u306E\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3042\u305F\u3089\u3057\u3044\u30CE\u30FC\u30C8\u3084\u30C0\u30F3\u30DC\u30FC\u30EB\u3001\u30C8\u30A4\u30EC\u30C3\u30C8\u30DA\u30FC\u30D1\u30FC", isCorrect: true },
        { id: "b", labelHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u3084\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB", isCorrect: false },
        { id: "c", labelHtml: "\u30AC\u30E9\u30B9\u306E\u3073\u3093\u3084\u30B3\u30C3\u30D7", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u3059\u3054\u3044\uFF01</strong> <ruby>\u7D19\u985E<rt>\u304B\u307F\u308B\u3044</rt></ruby>\u306F<ruby>\u518D\u751F\u7D19<rt>\u3055\u3044\u305B\u3044\u3057</rt></ruby>\u306B\u306A\u3063\u3066\u3001\u30CE\u30FC\u30C8\u3084\u30C0\u30F3\u30DC\u30FC\u30EB\u3001\u30C8\u30A4\u30EC\u30C3\u30C8\u30DA\u30FC\u30D1\u30FC\u306A\u3069\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3093\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u304B\u3089\u3067\u304D\u308B\u3042\u305F\u3089\u3057\u3044<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306E<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01"
    },
    {
      id: "q_food_waste",
      badge: "\u{1F34C} \u5206\u5225\uFF1A\u751F\u30B4\u30DF",
      badgeColor: "#c97e57",
      spriteKey: "food",
      field: "\u5206\u5225",
      questionHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u3092\u3082\u3084\u3059\u30B4\u30DF\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3068\u304D\u3001<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3082\u3084\u3057\u3084\u3059\u304F\u3059\u308B<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u304A<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3092\u305F\u3063\u3077\u308A\u304B\u3051\u3066<ruby>\u91CD<rt>\u304A\u3082</rt></ruby>\u304F\u3059\u308B", isCorrect: false },
        { id: "b", labelHtml: "<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3088\u304F<ruby>\u5207<rt>\u304D</rt></ruby>\u3063\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059", isCorrect: true },
        { id: "c", labelHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u3068<ruby>\u4E00\u7DD2<rt>\u3044\u3063\u3057\u3087</rt></ruby>\u306B<ruby>\u888B<rt>\u3075\u304F\u308D</rt></ruby>\u3078<ruby>\u5165<rt>\u3044</rt></ruby>\u308C\u308B", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u30D1\u30FC\u30D5\u30A7\u30AF\u30C8\uFF01</strong> <ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306E<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3088\u304F<ruby>\u5207<rt>\u304D</rt></ruby>\u308B\u3068\u3001\u30B4\u30DF\u304C\u304B\u308B\u304F\u306A\u3063\u3066<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3082\u3084\u3059\u30A8\u30CD\u30EB\u30AE\u30FC\u3082<ruby>\u7BC0\u7D04<rt>\u305B\u3064\u3084\u304F</rt></ruby>\u3067\u304D\u308B\u3093\u3060\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u304C\u305F\u304F\u3055\u3093\u3064\u3044\u3066\u3044\u308B\u3068\u3082\u3048\u306B\u304F\u3044\u3088\u3002<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3069\u3046\u3059\u308B\u3068\u3044\u3044\u304B\u306A\uFF1F"
    },
    {
      id: "q_recycle_goods",
      badge: "\u267B\uFE0F \u30EA\u30B5\u30A4\u30AF\u30EB\u306E\u3072\u307F\u3064",
      badgeColor: "#5b9a6b",
      spriteKey: "recycled_goods",
      field: "\u30EA\u30B5\u30A4\u30AF\u30EB",
      questionHtml: "\u304D\u308C\u3044\u306B<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u305F\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092\u30EA\u30B5\u30A4\u30AF\u30EB\u3059\u308B\u3068\u3001\u3069\u3093\u306A\u3082\u306E\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3053\u3068\u304C\u3042\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3042\u305F\u3089\u3057\u3044\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3084<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\uFF08\u30D5\u30EA\u30FC\u30B9\u306A\u3069\uFF09", isCorrect: true },
        { id: "b", labelHtml: "\u30AC\u30E9\u30B9\u306E\u30B3\u30C3\u30D7\u3084\u304A\u3055\u3089", isCorrect: false },
        { id: "c", labelHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u3084<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u306E\u306A\u3079", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u3059\u3054\u3044\uFF01\u305B\u3044\u304B\u3044\uFF01</strong> \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u3053\u307E\u304B\u304F\u304F\u3060\u3044\u3066\u3001\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3084\u30D5\u30EA\u30FC\u30B9\u3001\u305F\u307E\u3054\u30D1\u30C3\u30AF\u306A\u3069\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3093\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E\u306A\u304B\u307E\u3060\u3088\u3002\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3084\u3042\u305F\u305F\u304B\u3044<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306B\u306A\u308B\u3053\u3068\u304C\u3042\u308B\u3093\u3060\uFF01"
    },
    {
      id: "q_facility_burn",
      badge: "\u{1F525} \u51E6\u7406\u5834\uFF1A\u713C\u5374\u65BD\u8A2D",
      badgeColor: "#c2744a",
      spriteKey: "plastic_bag",
      field: "\u713C\u5374",
      questionHtml: "\u30B4\u30DF<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u306E\u300C<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u300D\u3067\u306F\u3001\u3082\u3084\u3059\u30B4\u30DF\u3092\u3069\u3046\u3057\u3066\u3044\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3044<ruby>\u6E29\u5EA6<rt>\u304A\u3093\u3069</rt></ruby>\u3067\u3082\u3084\u3057\u3066\u3001\u30B4\u30DF\u306E<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092\u3050\u3093\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059", isCorrect: true },
        { id: "b", labelHtml: "\u304A<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u306B\u3064\u3051\u3066\u5927\u304D\u304F\u3075\u304F\u3089\u307E\u305B\u308B", isCorrect: false },
        { id: "c", labelHtml: "\u305D\u306E\u307E\u307E<ruby>\u5C71<rt>\u3084\u307E</rt></ruby>\u306B\u3064\u3093\u3067\u304A\u304F", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u3088\u304F\u3057\u3063\u3066\u308B\u306D\uFF01</strong> <ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u306F\u3068\u3066\u3082<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3044<ruby>\u6E29\u5EA6<rt>\u304A\u3093\u3069</rt></ruby>\u3067\u3082\u3084\u3057\u3066\u30B4\u30DF\u306E<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057\u3001\u3051\u3080\u308A\u3082\u30D5\u30A3\u30EB\u30BF\u30FC\u3067\u304D\u308C\u3044\u306B\u3057\u3066\u304B\u3089<ruby>\u7A7A<rt>\u305D\u3089</rt></ruby>\u3078\u3060\u3057\u3066\u3044\u308B\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\uFF08\u3057\u3087\u3046\u304D\u3083\u304F\u308D\uFF09\u306F\u3001\u30B4\u30DF\u3092\u3082\u3084\u3057\u3066<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3060\u3088\uFF01"
    },
    {
      id: "q_facility_recycle",
      badge: "\u2699\uFE0F \u51E6\u7406\u5834\uFF1A\u30EA\u30B5\u30A4\u30AF\u30EB\u65BD\u8A2D",
      badgeColor: "#8c76a8",
      spriteKey: "cardboard_box",
      field: "\u30EA\u30B5\u30A4\u30AF\u30EB",
      questionHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306B\u306F\u3053\u3070\u308C\u305F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306F\u3001\u3069\u3046\u3084\u3063\u3066\u3046\u307E\u308C\u304B\u308F\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u305C\u3093\u3076\u3082\u3084\u3057\u3066<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306B\u3057\u3066\u3057\u307E\u3046", isCorrect: false },
        { id: "b", labelHtml: "\u305D\u306E\u307E\u307E<ruby>\u571F<rt>\u3064\u3061</rt></ruby>\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u306B\u3046\u3081\u3066\u3057\u307E\u3046", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5<rt>\u304B\u3053\u3046</rt></ruby>\u3057\u3066\u3001<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B", isCorrect: true }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u30AB\u30F3\u30DA\u30AD\uFF01</strong> \u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5<rt>\u304B\u3053\u3046</rt></ruby>\u3055\u308C\u305F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u304C\u3001\u307C\u304F\u305F\u3061\u306E\u304F\u3089\u3057\u3092\u3055\u3055\u3048\u308B<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3093\u3060\u306D\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067\u306F\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092\u308F\u3051\u3066<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u3082\u306E\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B\u3088\uFF01"
    },
    {
      id: "q_heat_use",
      badge: "\u2668\uFE0F \u51E6\u7406\u5834\uFF1A\u71B1\u306E\u5229\u7528",
      badgeColor: "#c2744a",
      spriteKey: "guide",
      field: "\u713C\u5374",
      questionHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F\u3068\u304D\u306E<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u306F\u3001\u3069\u3046\u3084\u3063\u3066\u3064\u304B\u308F\u308C\u308B\u3053\u3068\u304C\u3042\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3067<ruby>\u84B8\u6C17<rt>\u3058\u3087\u3046\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u3066\u3001<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u305F\u308A\u304A\u3086\u3092\u308F\u304B\u3057\u305F\u308A\u3059\u308B", isCorrect: true },
        { id: "b", labelHtml: "<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u306F\u3001\u305C\u3093\u3076\u3059\u3066\u3066\u3057\u307E\u3046", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3067\u30B4\u30DF\u3092\u3075\u3084\u3059", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> <ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306B\u3088\u3063\u3066\u306F\u3001\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3067<ruby>\u84B8\u6C17<rt>\u3058\u3087\u3046\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u3066\u3001<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u305F\u308A\u304A\u3086\u3092\u308F\u304B\u3057\u305F\u308A\u3059\u308B\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u306F\u3001\u3080\u3060\u306B\u305B\u305A\u306B\u3064\u304B\u3046<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u304C\u3042\u308B\u3088\u3002"
    },
    {
      id: "q_smoke",
      badge: "\u{1F32B}\uFE0F \u51E6\u7406\u5834\uFF1A\u7159\u306E\u51E6\u7406",
      badgeColor: "#8c76a8",
      spriteKey: "guide",
      field: "\u7159\u30FB\u7070",
      questionHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3059\u3068<ruby>\u51FA<rt>\u3067</rt></ruby>\u308B\u3051\u3080\u308A\u306F\u3001\u3069\u3046\u3057\u3066\u3044\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u305D\u306E\u307E\u307E<ruby>\u7A7A<rt>\u305D\u3089</rt></ruby>\u3078<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059", isCorrect: false },
        { id: "b", labelHtml: "<ruby>\u85AC\u54C1<rt>\u3084\u304F\u3072\u3093</rt></ruby>\u3084\u308D\u904E\u306A\u3069\u306E<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3067\u3001\u3051\u3080\u308A\u306E\u3088\u3054\u308C\u3092<ruby>\u53D6<rt>\u3068</rt></ruby>\u308A\u306E\u305E\u3044\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059", isCorrect: true },
        { id: "c", labelHtml: "\u3051\u3080\u308A\u3092<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u306B\u3059\u3066\u3066\u3057\u307E\u3046", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305D\u306E\u3068\u304A\u308A\uFF01</strong> <ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067\u306F\u3001<ruby>\u85AC\u54C1<rt>\u3084\u304F\u3072\u3093</rt></ruby>\u3084\u308D\u904E\u306A\u3069\u306E<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3067\u3001\u3051\u3080\u308A\u306B<ruby>\u542B<rt>\u3075\u304F</rt></ruby>\u307E\u308C\u308B\u3088\u3054\u308C\u306A\u3069\u3092<ruby>\u53D6<rt>\u3068</rt></ruby>\u308A\u306E\u305E\u3044\u3066\u3044\u308B\u3093\u3060\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u3051\u3080\u308A\u306F\u3001\u304D\u308C\u3044\u306B\u3057\u3066\u304B\u3089<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057\u3066\u3044\u308B\u3088\u3002"
    },
    {
      id: "q_ash",
      badge: "\u{1FAA8} \u51E6\u7406\u5834\uFF1A\u7070\u306E\u3086\u304F\u3048",
      badgeColor: "#8a8a8a",
      spriteKey: "guide",
      field: "\u7159\u30FB\u7070",
      questionHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F\u3042\u3068\u306B<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u306F\u3001\u3069\u3046\u306A\u308B\u3053\u3068\u304C\u3042\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u308B\u3053\u3068\u304C\u3042\u308B", isCorrect: true },
        { id: "b", labelHtml: "\u305C\u3093\u3076\u306A\u304F\u306A\u3063\u3066\u3001\u306A\u306B\u3082<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3089\u306A\u3044", isCorrect: false },
        { id: "c", labelHtml: "\u305D\u306E\u307E\u307E<ruby>\u5DDD<rt>\u304B\u308F</rt></ruby>\u306B\u306A\u304C\u3059", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> \u3082\u3084\u3057\u3066\u3082\u3001<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308B\u3088\u3002<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F\u3082\u306E\u306F\u3001<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u308B\u3053\u3068\u304C\u3042\u308B\u3093\u3060\u3002",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3066\u3082\u3001<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u306F<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3051\u3069\u3001\u306A\u306B\u3082<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3089\u306A\u3044\u308F\u3051\u3058\u3083\u306A\u3044\u3088\u3002"
    },
    {
      id: "q_landfill",
      badge: "\u26F0\uFE0F \u6700\u7D42\u51E6\u5206\u5834",
      badgeColor: "#7186a0",
      spriteKey: "guide",
      field: "\u6700\u7D42\u51E6\u5206\u5834",
      questionHtml: "<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u306B\u3064\u3044\u3066\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044\u306E\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3069\u3093\u306A\u3082\u306E\u3067\u3082\u3001\u3080\u3052\u3093\u306B\u3059\u3066\u3089\u308C\u308B\u5834\u6240", isCorrect: false },
        { id: "b", labelHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u305A\u306B<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F\u3082\u306E\u3092\u3001\u3042\u3093\u305C\u3093\u306B<ruby>\u7BA1\u7406<rt>\u304B\u3093\u308A</rt></ruby>\u3057\u3066\u3046\u3081\u308B\u5834\u6240", isCorrect: true },
        { id: "c", labelHtml: "\u30B4\u30DF\u3092<ruby>\u5897<rt>\u3075</rt></ruby>\u3084\u3059\u305F\u3081\u306E\u5834\u6240", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u3070\u3063\u3061\u308A\uFF01</strong> <ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u306F\u3001<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F\u3082\u306E\u3092\u3042\u3093\u305C\u3093\u306B<ruby>\u7BA1\u7406<rt>\u304B\u3093\u308A</rt></ruby>\u3057\u3066\u3046\u3081\u308B\u5834\u6240\u3060\u3088\u3002\u3046\u3081\u3089\u308C\u308B\u5834\u6240\u306B\u306F\u3001\u304B\u304E\u308A\u304C\u3042\u308B\u3093\u3060\u3002",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u306F\u3001\u306A\u3093\u3067\u3082\u3059\u3066\u3089\u308C\u308B\u5834\u6240\u3058\u3083\u306A\u3044\u3088\u3002"
    },
    {
      id: "q_cooperation",
      badge: "\u{1F91D} \u307F\u3093\u306A\u306E\u5354\u529B",
      badgeColor: "#5b9a6b",
      spriteKey: "guide",
      field: "\u5354\u529B",
      questionHtml: "\u30B4\u30DF\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3092\u3055\u3055\u3048\u3066\u3044\u308B\u306E\u306F\u3001\u3060\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u4F4F\u6C11<rt>\u3058\u3085\u3046\u307F\u3093</rt></ruby>\u30FB<ruby>\u81EA\u6CBB\u4F53<rt>\u3058\u3061\u305F\u3044</rt></ruby>\u30FB<ruby>\u53CE\u96C6<rt>\u3057\u3085\u3046\u3057\u3085\u3046</rt></ruby>\u3059\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u30FB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u30FB\u30EA\u30B5\u30A4\u30AF\u30EB\u3059\u308B<ruby>\u4F1A\u793E<rt>\u304B\u3044\u3057\u3083</rt></ruby>\u306A\u3069\u3001\u305F\u304F\u3055\u3093\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>", isCorrect: true },
        { id: "b", labelHtml: "\u5B50\u3069\u3082\u3060\u3051", isCorrect: false },
        { id: "c", labelHtml: "\u3060\u308C\u3082\u3055\u3055\u3048\u3066\u3044\u306A\u3044", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305D\u306E\u3068\u304A\u308A\uFF01</strong> \u30B4\u30DF\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u306F\u3001\u305F\u304F\u3055\u3093\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306E<ruby>\u4ED5\u4E8B<rt>\u3057\u3054\u3068</rt></ruby>\u3067\u3055\u3055\u3048\u3089\u308C\u3066\u3044\u308B\u3088\u3002\u307F\u3093\u306A\u304C<ruby>\u5354\u529B<rt>\u304D\u3087\u3046\u308A\u3087\u304F</rt></ruby>\u3057\u3066\u3044\u308B\u3093\u3060\u306D\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30B4\u30DF\u3092<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3001<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3001<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u3059\u308B<ruby>\u4F1A\u793E<rt>\u304B\u3044\u3057\u3083</rt></ruby>\u2026\u307F\u3093\u306A\u3067\u3055\u3055\u3048\u3066\u3044\u308B\u3088\u3002"
    },
    {
      id: "q_hazard",
      badge: "\u26A0\uFE0F \u5371\u967A\u3054\u307F",
      badgeColor: "#c2744a",
      spriteKey: "guide",
      field: "\u5206\u5225",
      questionHtml: "<ruby>\u4E7E\u96FB\u6C60<rt>\u304B\u3093\u3067\u3093\u3061</rt></ruby>\u3084\u30B9\u30D7\u30EC\u30FC\u304B\u3093\u3001<ruby>\u86CD\u5149\u706F<rt>\u3051\u3044\u3053\u3046\u3068\u3046</rt></ruby>\u306F\u3001\u3069\u3046\u3057\u3066\u307B\u304B\u306E\u30B4\u30DF\u3068<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u306E\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u706B\u4E8B<rt>\u304B\u3058</rt></ruby>\u3084<ruby>\u4E8B\u6545<rt>\u3058\u3053</rt></ruby>\u306E<ruby>\u539F\u56E0<rt>\u3052\u3093\u3044\u3093</rt></ruby>\u306B\u306A\u308B\u3053\u3068\u304C\u3042\u308B\u304B\u3089", isCorrect: true },
        { id: "b", labelHtml: "<ruby>\u8272<rt>\u3044\u308D</rt></ruby>\u304C\u304D\u308C\u3044\u3060\u304B\u3089", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u91CD<rt>\u304A\u3082</rt></ruby>\u3044\u304B\u3089", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> <ruby>\u96FB\u6C60<rt>\u3067\u3093\u3061</rt></ruby>\u3084\u30B9\u30D7\u30EC\u30FC\u304B\u3093\u306F\u3001<ruby>\u706B\u4E8B<rt>\u304B\u3058</rt></ruby>\u306E<ruby>\u539F\u56E0<rt>\u3052\u3093\u3044\u3093</rt></ruby>\u306B\u306A\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002<ruby>\u86CD\u5149\u706F<rt>\u3051\u3044\u3053\u3046\u3068\u3046</rt></ruby>\u306B\u306F<ruby>\u6C34\u9280<rt>\u3059\u3044\u304E\u3093</rt></ruby>\u304C<ruby>\u542B<rt>\u3075\u304F</rt></ruby>\u307E\u308C\u3066\u3044\u308B\u3082\u306E\u3082\u3042\u308B\u3088\u3002\u307E\u3061\u306E<ruby>\u6848\u5185<rt>\u3042\u3093\u306A\u3044</rt></ruby>\u306B\u3057\u305F\u304C\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01<ruby>\u96FB\u6C60<rt>\u3067\u3093\u3061</rt></ruby>\u3084\u30B9\u30D7\u30EC\u30FC\u304B\u3093\u306F\u3001\u307B\u304B\u306E\u30B4\u30DF\u3068\u307E\u3056\u308B\u3068<ruby>\u5371<rt>\u3042\u3076</rt></ruby>\u306A\u3044\u3088\u3002"
    },
    {
      id: "q_plastic_local",
      badge: "\u{1F6CD}\uFE0F \u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E\u5730\u57DF\u5DEE",
      badgeColor: "#639eb5",
      spriteKey: "plastic_bag",
      field: "\u5206\u5225",
      questionHtml: "\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3084\u30C8\u30EC\u30A4\u306E<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u306B\u3064\u3044\u3066\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044\u306E\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3069\u306E\u307E\u3061\u3067\u3082\u3001\u305C\u3093\u3076\u304A\u306A\u3058<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>", isCorrect: false },
        { id: "b", labelHtml: "\u3088\u3054\u308C\u3084\u3001<ruby>\u4F4F<rt>\u3059</rt></ruby>\u3093\u3067\u3044\u308B\u307E\u3061\u3067\u3001<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3044\u304C\u3061\u304C\u3046\u3053\u3068\u304C\u3042\u308B", isCorrect: true },
        { id: "c", labelHtml: "\u3088\u3054\u308C\u3066\u3044\u3066\u3082\u3001\u304B\u306A\u3089\u305A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306B<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305D\u306E\u3068\u304A\u308A\uFF01</strong> \u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u306E<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3084\u30C8\u30EC\u30A4\u306F\u3001\u3088\u3054\u308C\u3084\u307E\u3061\u3067<ruby>\u6271<rt>\u3042\u3064\u304B</rt></ruby>\u3044\u304C\u3061\u304C\u3046\u3088\u3002<ruby>\u5E02\u5F79\u6240<rt>\u3057\u3084\u304F\u3057\u3087</rt></ruby>\u306E\u30B4\u30DF<ruby>\u5206\u5225\u8868<rt>\u3076\u3093\u3079\u3064\u3072\u3087\u3046</rt></ruby>\u3092<ruby>\u8ABF<rt>\u3057\u3089</rt></ruby>\u3079\u3066\u307F\u3088\u3046\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30B4\u30DF\u306E<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u306F\u3001<ruby>\u4F4F<rt>\u3059</rt></ruby>\u3093\u3067\u3044\u308B\u307E\u3061\u306B\u3088\u3063\u3066\u3061\u304C\u3046\u3053\u3068\u304C\u3042\u308B\u3088\u3002"
    },
    {
      id: "q_recycle_pet_flow",
      badge: "\u267B\uFE0F PET\u30DC\u30C8\u30EB\u306E\u3086\u304F\u3048",
      badgeColor: "#639eb5",
      spriteKey: "pet",
      field: "\u30EA\u30B5\u30A4\u30AF\u30EB",
      questionHtml: "<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3089\u308C\u305F\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u3001\u3069\u3093\u306A<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>\u3067\u3046\u307E\u308C\u304B\u308F\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby> \u2192 <ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby> \u2192 <ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby> \u2192 <ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3067<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u304F\u3060\u304F \u2192 <ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>", isCorrect: true },
        { id: "b", labelHtml: "<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby> \u2192 <ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby> \u2192 <ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby>", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby> \u2192 <ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby> \u2192 \u305D\u306E\u307E\u307E<ruby>\u571F<rt>\u3064\u3061</rt></ruby>\u306B\u3046\u3081\u308B", isCorrect: false }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u30AB\u30F3\u30DA\u30AD\uFF01</strong> \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u3001<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby>\u30FB<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3092\u3078\u3066\u3001<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3067<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u304F\u3060\u304B\u308C\u3001\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3084<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u3001<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u3057\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3001\u304E\u3085\u3063\u3068<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3057\u3066\u304B\u3089<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u308B\u3088\u3002"
    }
  ];
  var M1_QUESTIONS = [
    {
      id: "m1_shopping",
      questionHtml: "\u304A<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3044<ruby>\u7269<rt>\u3082\u306E</rt></ruby>\u306B\u3044\u304F\u3068\u304D\u3001\u30B4\u30DF\u3092\u3075\u3084\u3055\u306A\u3044<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30DE\u30A4\u30D0\u30C3\u30B0\u3092<ruby>\u6301<rt>\u3082</rt></ruby>\u3063\u3066\u3044\u3063\u3066\u3001\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092\u300C\u3044\u308A\u307E\u305B\u3093\u300D\u3068<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B", isCorrect: true },
        { id: "b", labelHtml: "\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092\u305F\u304F\u3055\u3093\u3082\u3089\u3046", isCorrect: false },
        { id: "c", labelHtml: "\u3044\u3089\u306A\u3044\u3082\u306E\u3082\u3001\u3068\u308A\u3042\u3048\u305A<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3046", isCorrect: false }
      ],
      category: "refuse",
      reasonHtml: "\u3044\u3089\u306A\u3044\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\u306E\u306F\u3001\u30B4\u30DF\u3092<ruby>\u751F<rt>\u3046</rt></ruby>\u307E\u306A\u3044<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u300C\u30EA\u30D5\u30E5\u30FC\u30BA\u300D\u3060\u3088\uFF01",
      reducesHtml: "\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u305D\u306E\u3082\u306E\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\u3002<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092\u3064\u304F\u308B\u305F\u3081\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u3082\u3001\u3059\u304F\u306A\u304F\u3067\u304D\u308B\u306D\u3002"
    },
    {
      id: "m1_refill",
      questionHtml: "\u30B7\u30E3\u30F3\u30D7\u30FC\u304C\u306A\u304F\u306A\u3063\u305F\u3088\u3002\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3048\u3089\u3073<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3046", isCorrect: false },
        { id: "b", labelHtml: "\u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby>\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3063\u3066\u3001\u30DC\u30C8\u30EB\u3092<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046", isCorrect: true },
        { id: "c", labelHtml: "\u30DC\u30C8\u30EB\u3054\u3068\u3059\u3066\u3066\u3001\u3079\u3064\u306E\u3082\u306E\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3046", isCorrect: false }
      ],
      category: "reduce",
      reasonHtml: "\u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby>\u3092\u3048\u3089\u3076\u3068\u3001\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u308F\u305A\u306B\u3059\u3080\u3088\u3002\u3053\u308C\u304C\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u300C\u30EA\u30C7\u30E5\u30FC\u30B9\u300D\u3060\u3088\uFF01",
      reducesHtml: "\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\u3002\u30DC\u30C8\u30EB\u3092\u3064\u304F\u308B\u305F\u3081\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u3082\u3001\u3059\u304F\u306A\u304F\u3067\u304D\u308B\u306D\u3002"
    },
    {
      id: "m1_leftovers",
      questionHtml: "\u3054\u306F\u3093\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308A\u305D\u3046\u3060\u3088\u3002\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u306E\u3053\u3055\u306A\u3044\u3088\u3046\u306B\u3001\u305F\u3079\u3089\u308C\u308B<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3060\u3051\u3088\u305D\u308B", isCorrect: true },
        { id: "b", labelHtml: "\u305F\u304F\u3055\u3093\u3088\u305D\u3063\u3066\u3001\u306E\u3053\u3057\u305F\u3089\u3059\u3066\u308B", isCorrect: false },
        { id: "c", labelHtml: "\u305F\u3079\u308B\u307E\u3048\u306B\u3001\u3059\u3066\u3066\u3057\u307E\u3046", isCorrect: false }
      ],
      category: "reduce",
      reasonHtml: "\u305F\u3079\u3089\u308C\u308B<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3060\u3051\u3088\u305D\u308B\u3068\u3001\u305F\u3079<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3057\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\u3002\u3053\u308C\u3082\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u300C\u30EA\u30C7\u30E5\u30FC\u30B9\u300D\u3060\u3088\uFF01",
      reducesHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\u3002\u305F\u3079\u3082\u306E\u3092<ruby>\u4F5C<rt>\u3064\u304F</rt></ruby>\u308B\u305F\u3081\u306E<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3084\u30A8\u30CD\u30EB\u30AE\u30FC\u3082\u3001\u3080\u3060\u306B\u3057\u306A\u3044\u306D\u3002"
    },
    {
      id: "m1_packaging",
      questionHtml: "\u30D7\u30EC\u30BC\u30F3\u30C8\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3046\u3088\u3002\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3048\u3089\u3073<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u7BB1<rt>\u306F\u3053</rt></ruby>\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u306B<ruby>\u7BB1<rt>\u306F\u3053</rt></ruby>\u3001\u3055\u3089\u306B\u30EA\u30DC\u30F3\u3092\u305F\u304F\u3055\u3093\u3064\u3051\u308B", isCorrect: false },
        { id: "b", labelHtml: "\u304A\u304A\u304D\u3059\u304E\u308B<ruby>\u7BB1<rt>\u306F\u3053</rt></ruby>\u3092\u3048\u3089\u3076", isCorrect: false },
        { id: "c", labelHtml: "\u30B7\u30F3\u30D7\u30EB\u306A<ruby>\u5305\u88C5<rt>\u307B\u3046\u305D\u3046</rt></ruby>\u3092\u3048\u3089\u3076", isCorrect: true }
      ],
      category: "reduce",
      reasonHtml: "\u30B7\u30F3\u30D7\u30EB\u306A<ruby>\u5305\u88C5<rt>\u307B\u3046\u305D\u3046</rt></ruby>\u3092\u3048\u3089\u3076\u3068\u3001\u3059\u3066\u3089\u308C\u308B<ruby>\u5305\u88C5<rt>\u307B\u3046\u305D\u3046</rt></ruby>\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\u3002\u3053\u308C\u3082\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u300C\u30EA\u30C7\u30E5\u30FC\u30B9\u300D\u3060\u3088\uFF01",
      reducesHtml: "<ruby>\u5305\u88C5<rt>\u307B\u3046\u305D\u3046</rt></ruby>\u306E<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u3084\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\u3002\u3064\u304F\u308B\u305F\u3081\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u3082\u3001\u3059\u304F\u306A\u304F\u3067\u304D\u308B\u306D\u3002"
    },
    {
      id: "m1_bottle",
      questionHtml: "\u306E\u3069\u304C\u304B\u308F\u3044\u305F\u3088\u3002\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3063\u3066\u3001\u305D\u306E\u5834\u3067\u3059\u3066\u308B", isCorrect: false },
        { id: "b", labelHtml: "\u304A\u3046\u3061\u304B\u3089<ruby>\u6C34\u7B52<rt>\u3059\u3044\u3068\u3046</rt></ruby>\u3092<ruby>\u6301<rt>\u3082</rt></ruby>\u3063\u3066\u3044\u304F", isCorrect: true },
        { id: "c", labelHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3063\u3066\u3001<ruby>\u4E2D\u8EAB<rt>\u306A\u304B\u307F</rt></ruby>\u3092\u306E\u3053\u3059", isCorrect: false }
      ],
      category: "reduce",
      reasonHtml: "<ruby>\u6C34\u7B52<rt>\u3059\u3044\u3068\u3046</rt></ruby>\u3092<ruby>\u6301<rt>\u3082</rt></ruby>\u3063\u3066\u3044\u304F\u3068\u3001\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u308F\u305A\u306B\u3059\u3080\u3088\u3002\u30B4\u30DF\u305D\u306E\u3082\u306E\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u300C\u30EA\u30C7\u30E5\u30FC\u30B9\u300D\u3060\u306D\uFF01",
      reducesHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\u3002\u30DC\u30C8\u30EB\u3092\u3064\u304F\u308B\u305F\u3081\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u3084\u3001\u306F\u3053\u3076\u305F\u3081\u306E\u30A8\u30CD\u30EB\u30AE\u30FC\u3082\u3001\u3059\u304F\u306A\u304F\u3067\u304D\u308B\u306D\u3002"
    }
  ];
  var M2_REUSE_EXAMPLES = [
    { id: "repair", textHtml: "\u3053\u308F\u308C\u305F\u304A\u3082\u3061\u3083\u3092\u3001<ruby>\u76F4<rt>\u306A\u304A</rt></ruby>\u3057\u3066<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3002" },
    { id: "give", textHtml: "\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092\u3001<ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306A<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u3086\u305A\u308B\u3002" },
    { id: "secondhand", textHtml: "<ruby>\u4E2D\u53E4\u54C1<rt>\u3061\u3085\u3046\u3053\u3072\u3093</rt></ruby>\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3063\u3066\u3001<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3002" },
    { id: "reusable", textHtml: "<ruby>\u6C34\u7B52<rt>\u3059\u3044\u3068\u3046</rt></ruby>\u3084\u30DE\u30A4\u30D0\u30C3\u30B0\u306A\u3069\u3001<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3002" },
    { id: "longuse", textHtml: "\u3082\u306E\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3042\u3064\u304B\u3063\u3066\u3001\u306A\u304C\u304F<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3002" }
  ];
  var M2_JUDGE_QUESTIONS = [
    {
      id: "m2_toy_give",
      questionHtml: "\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u304A\u3082\u3061\u3083\u304C\u3001\u3044\u3089\u306A\u304F\u306A\u3063\u305F\u3088\u3002\u3069\u3046\u3059\u308B\u306E\u304C\u30EA\u30E6\u30FC\u30B9\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u3053\u308F\u308C\u3066\u3044\u306A\u3044\u3051\u3069\u3001\u3059\u3050\u3059\u3066\u308B", isCorrect: false },
        { id: "b", labelHtml: "<ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306A<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u3086\u305A\u308B", isCorrect: true },
        { id: "c", labelHtml: "<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u306B\u3064\u3051\u3066\u3001\u3064\u304B\u3048\u306A\u304F\u3059\u308B", isCorrect: false }
      ],
      explainHtml: "\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092\u3001<ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306A<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u3066\u3082\u3089\u3046\u306E\u3082\u30EA\u30E6\u30FC\u30B9\u3060\u3088\uFF01"
    },
    {
      id: "m2_toy_repair",
      questionHtml: "\u304A\u3082\u3061\u3083\u306E\u30BF\u30A4\u30E4\u304C\u306F\u305A\u308C\u3061\u3083\u3063\u305F\u3088\u3002\u3069\u3046\u3059\u308B\u306E\u304C\u30EA\u30E6\u30FC\u30B9\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u306F\u305A\u308C\u305F\u3089\u3001\u3059\u3050\u3059\u3066\u308B", isCorrect: false },
        { id: "b", labelHtml: "\u3042\u305F\u3089\u3057\u3044\u306E\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3063\u3066\u3001\u3053\u308F\u308C\u305F\u306E\u306F\u304B\u3056\u308B", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u76F4<rt>\u306A\u304A</rt></ruby>\u3057\u3066\u3001\u307E\u305F<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046", isCorrect: true }
      ],
      explainHtml: "\u3053\u308F\u308C\u305F\u3082\u306E\u3092<ruby>\u76F4<rt>\u306A\u304A</rt></ruby>\u3057\u3066<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u306E\u3082\u3001\u3059\u3066\u304D\u306A\u30EA\u30E6\u30FC\u30B9\u3060\u3088\uFF01"
    },
    {
      id: "m2_bottle_reuse",
      questionHtml: "<ruby>\u6C34\u7B52<rt>\u3059\u3044\u3068\u3046</rt></ruby>\u3092<ruby>\u6BCE\u65E5<rt>\u307E\u3044\u306B\u3061</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u3066\u3044\u308B\u3088\u3002\u3053\u308C\u306F4R\u306E\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30EA\u30E6\u30FC\u30B9\uFF08<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\uFF09", isCorrect: true },
        { id: "b", labelHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB\uFF08<ruby>\u518D\u751F\u5229\u7528<rt>\u3055\u3044\u305B\u3044\u308A\u3088\u3046</rt></ruby>\u3059\u308B\uFF09", isCorrect: false },
        { id: "c", labelHtml: "\u30EA\u30D5\u30E5\u30FC\u30BA\uFF08<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\uFF09", isCorrect: false }
      ],
      explainHtml: "<ruby>\u6C34\u7B52<rt>\u3059\u3044\u3068\u3046</rt></ruby>\u3092<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u306E\u306F\u30EA\u30E6\u30FC\u30B9\u3060\u3088\u3002\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u308F\u305A\u306B\u3059\u3080\u304B\u3089\u3001\u30EA\u30C7\u30E5\u30FC\u30B9\u306B\u3082\u306A\u308B\u306D\uFF01"
    }
  ];
  var M2_CRAFT_NOTE = "<ruby>\u5DE5\u4F5C\u56F3\u9451<rt>\u3053\u3046\u3055\u304F\u305A\u304B\u3093</rt></ruby>\u306F\u3001\u30EA\u30E6\u30FC\u30B9\u306E\u300C\u306F\u3063\u3066\u3093\u300D\u3060\u3088\u3002\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092\u3001\u3079\u3064\u306E\u3082\u306E\u306B\u3046\u307E\u308C\u304B\u308F\u3089\u305B\u308B<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3060\u306D\u3002\u30EA\u30E6\u30FC\u30B9\u305D\u306E\u3082\u306E\u306F\u3001\u3082\u306E\u3092<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u3068\u3057\u3066\u305D\u306E\u307E\u307E\u3001\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3053\u3068\u3060\u3088\u3002";
  var M5_INCINERATION_STEPS = [
    { id: "collect", titleHtml: "<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u3067<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u3066\u304F\u308B", descHtml: "\u307E\u3061\u3067<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u305F\u30B4\u30DF\u304C\u3001<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u3067<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u306B<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u3066\u304F\u308B\u3088\u3002", icon: "\u{1F69B}" },
    { id: "pit", titleHtml: "\u3054\u307F\u30D4\u30C3\u30C8\u306B\u305F\u3081\u308B", descHtml: "<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u3066\u304D\u305F\u30B4\u30DF\u3092\u3001\u304A\u304A\u304D\u306A<ruby>\u7A74<rt>\u3042\u306A</rt></ruby>\uFF08\u30D4\u30C3\u30C8\uFF09\u306B\u305F\u3081\u308B\u3088\u3002", icon: "\u{1F573}\uFE0F" },
    { id: "crane", titleHtml: "\u30AF\u30EC\u30FC\u30F3\u3067\u307E\u305C\u308B\u30FB<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078", descHtml: "\u30AF\u30EC\u30FC\u30F3\u3067\u30B4\u30DF\u3092\u3064\u304B\u3093\u3067\u307E\u305C\u3066\u3001<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308B\u3088\u3002", icon: "\u{1F3D7}\uFE0F" },
    { id: "burn", titleHtml: "<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3059", descHtml: "\u3068\u3066\u3082<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3044<ruby>\u6E29\u5EA6<rt>\u304A\u3093\u3069</rt></ruby>\u3067\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3066\u3001<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092\u3050\u3093\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3088\u3002", icon: "\u{1F525}" },
    { id: "heat", titleHtml: "<ruby>\u71B1\u56DE\u53CE<rt>\u306D\u3064\u304B\u3044\u3057\u3085\u3046</rt></ruby>", descHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F\u3068\u304D\u306E<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3092<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3088\u3002<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306B\u3088\u3063\u3066\u306F\u3001<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u305F\u308A\u3001\u304A\u3086\u3092\u308F\u304B\u3057\u305F\u308A\u3059\u308B\u3088\u3002", icon: "\u2668\uFE0F" },
    { id: "exhaust", titleHtml: "<ruby>\u6392<rt>\u306F\u3044</rt></ruby>\u30AC\u30B9<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>", descHtml: "\u3051\u3080\u308A\u3084\u30AC\u30B9\u306F\u3001<ruby>\u85AC\u54C1<rt>\u3084\u304F\u3072\u3093</rt></ruby>\u3084\u308D\u904E\u306A\u3069\u306E<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3067\u304D\u308C\u3044\u306B\u3059\u308B\u3088\u3002", icon: "\u{1F32B}\uFE0F" },
    { id: "chimney", titleHtml: "<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059", descHtml: "\u304D\u308C\u3044\u306B\u3057\u305F\u3051\u3080\u308A\u3092\u3001<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>\u304B\u3089<ruby>\u7A7A<rt>\u305D\u3089</rt></ruby>\u3078<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3088\u3002", icon: "\u2601\uFE0F" },
    { id: "ash", titleHtml: "<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>", descHtml: "\u3082\u3084\u3057\u305F\u3042\u3068\u306B<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u306F\u3001<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002", icon: "\u{1FAA8}" }
  ];
  var M5_HEAT_FLOW = [
    { id: "heat_burn", titleHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3059", descHtml: "<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3059\u3068\u3001<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u304C<ruby>\u51FA<rt>\u3067</rt></ruby>\u308B\u3088\u3002", icon: "\u{1F525}" },
    { id: "heat_collect", titleHtml: "<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3092<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B", descHtml: "<ruby>\u51FA<rt>\u3067</rt></ruby>\u305F<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3092\u3001<ruby>\u71B1\u56DE\u53CE\u8A2D\u5099<rt>\u306D\u3064\u304B\u3044\u3057\u3085\u3046\u305B\u3064\u3073</rt></ruby>\u3067<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3088\u3002", icon: "\u2668\uFE0F" },
    { id: "heat_steam", titleHtml: "<ruby>\u84B8\u6C17<rt>\u3058\u3087\u3046\u304D</rt></ruby>\u3092\u3064\u304F\u308B", descHtml: "<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u305F<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3067<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3092\u308F\u304B\u3057\u3066\u3001<ruby>\u84B8\u6C17<rt>\u3058\u3087\u3046\u304D</rt></ruby>\u3092\u3064\u304F\u308B\u3088\u3002", icon: "\u{1F4A8}" },
    { id: "heat_turbine", titleHtml: "\u30BF\u30FC\u30D3\u30F3\u3092<ruby>\u56DE<rt>\u307E\u308F</rt></ruby>\u3059", descHtml: "<ruby>\u84B8\u6C17<rt>\u3058\u3087\u3046\u304D</rt></ruby>\u306E\u3061\u304B\u3089\u3067\u3001\u30BF\u30FC\u30D3\u30F3\uFF08\u304A\u304A\u304D\u306A\u306F\u306D\uFF09\u3092<ruby>\u56DE<rt>\u307E\u308F</rt></ruby>\u3059\u3088\u3002", icon: "\u{1F300}" },
    { id: "heat_power", titleHtml: "<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u308B", descHtml: "\u30BF\u30FC\u30D3\u30F3\u304C<ruby>\u56DE<rt>\u307E\u308F</rt></ruby>\u308B\u3068\u3001<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u304C\u3064\u304F\u308C\u308B\u3088\u3002", icon: "\u{1F4A1}" }
  ];
  var M5_HEAT_NOTE_HTML = "<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306B\u3088\u3063\u3066\u306F\u3001\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u3067<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u305F\u308A\u3001\u304A\u3086\u3092\u308F\u304B\u3057\u305F\u308A\u3059\u308B\u3088\u3002\u3059\u3079\u3066\u306E<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067\u304A\u306A\u3058\u3067\u306F\u306A\u3044\u3088\u3002";
  var M5_EXHAUST_HTML = "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3059\u3068\u3001\u3051\u3080\u308A\u3084\u30AC\u30B9\u304C<ruby>\u767A\u751F<rt>\u306F\u3063\u305B\u3044</rt></ruby>\u3059\u308B\u3088\u3002<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067\u306F\u3001<ruby>\u85AC\u54C1<rt>\u3084\u304F\u3072\u3093</rt></ruby>\u3084\u308D\u904E\u306A\u3069\u3092\u4F7F\u3063\u305F<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3067\u3001\u3051\u3080\u308A\u306B<ruby>\u542B<rt>\u3075\u304F</rt></ruby>\u307E\u308C\u308B\u3088\u3054\u308C\u306A\u3069\u3092<ruby>\u53D6<rt>\u3068</rt></ruby>\u308A\u306E\u305E\u3044\u3066\u3044\u308B\u3093\u3060\u3002";
  var M5_PET_FLOW = [
    { id: "pet_sort", titleHtml: "<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u3059\u308B", descHtml: "\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066\u3001<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3044\u3067<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3088\u3002", icon: "\u{1F9F4}", placeHtml: "\u{1F3E0} <ruby>\u5BB6\u5EAD<rt>\u304B\u3066\u3044</rt></ruby>", whoHtml: "\u308F\u305F\u3057\u305F\u3061" },
    { id: "pet_collect", titleHtml: "<ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby>\u3059\u308B", descHtml: "<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u304C\u3001\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076\u3088\u3002", icon: "\u{1F69B}", placeHtml: "\u307E\u3061 \u2192 <ruby>\u56DE\u53CE\u65BD\u8A2D<rt>\u304B\u3044\u3057\u3085\u3046\u3057\u305B\u3064</rt></ruby>", whoHtml: "<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>" },
    { id: "pet_remove", titleHtml: "<ruby>\u7570\u7269<rt>\u3044\u3076\u3064</rt></ruby>\u3092<ruby>\u53D6<rt>\u3068</rt></ruby>\u308A\u306E\u305E\u304F", descHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3058\u3083\u306A\u3044\u3082\u306E\u3084\u3001\u3088\u3054\u308C\u305F\u3082\u306E\u3092<ruby>\u53D6<rt>\u3068</rt></ruby>\u308A\u306E\u305E\u304F\u3088\u3002", icon: "\u{1F50D}", placeHtml: "<ruby>\u56DE\u53CE\u65BD\u8A2D<rt>\u304B\u3044\u3057\u3085\u3046\u3057\u305B\u3064</rt></ruby>", whoHtml: "<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>" },
    { id: "pet_press", titleHtml: "<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3059\u308B", descHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092\u304E\u3085\u3063\u3068<ruby>\u5727\u7E2E<rt>\u3042\u3063\u3057\u3085\u304F</rt></ruby>\u3057\u3066\u3001\u30D9\u30FC\u30EB\uFF08\u304B\u305F\u307E\u308A\uFF09\u306B\u3059\u308B\u3088\u3002", icon: "\u{1F5DC}\uFE0F", placeHtml: "<ruby>\u56DE\u53CE\u65BD\u8A2D<rt>\u304B\u3044\u3057\u3085\u3046\u3057\u305B\u3064</rt></ruby>", whoHtml: "<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>" },
    { id: "pet_factory", titleHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3078", descHtml: "\u30D9\u30FC\u30EB\u3092\u3001\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076\u3088\u3002", icon: "\u{1F3ED}", placeHtml: "<ruby>\u56DE\u53CE\u65BD\u8A2D<rt>\u304B\u3044\u3057\u3085\u3046\u3057\u305B\u3064</rt></ruby> \u2192 \u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>", whoHtml: "<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>" },
    { id: "pet_wash", titleHtml: "<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u6D17\u6D44<rt>\u305B\u3093\u3058\u3087\u3046</rt></ruby>", descHtml: "<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3067\u3001\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby>\u3048\u3089\u3093\u3067\u3001\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3046\u3088\u3002", icon: "\u{1FAE7}", placeHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>", whoHtml: "<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>" },
    { id: "pet_flake", titleHtml: "\u3053\u307E\u304B\u304F\u304F\u3060\u3044\u3066\u30D5\u30EC\u30FC\u30AF\u306A\u3069\u306E<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B", descHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3092\u3053\u307E\u304B\u304F\u304F\u3060\u3044\u3066\u3001\u30D5\u30EC\u30FC\u30AF\u306A\u3069\u306E<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B\u3088\u3002", icon: "\u2728", placeHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>", whoHtml: "<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>" },
    { id: "pet_new", titleHtml: "<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B", descHtml: "<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u304B\u3089\u3001\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3084<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306A\u3069\u304C\u3064\u304F\u3089\u308C\u308B\u3088\u3002", icon: "\u{1F455}", placeHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>", whoHtml: "<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>" }
  ];
  var M5_PET_TRANSPORT_NOTE_HTML = "\u{1F69B} \u300C<ruby>\u56DE\u53CE<rt>\u304B\u3044\u3057\u3085\u3046</rt></ruby>\u3059\u308B\u300D\u306F<ruby>\u5BB6\u5EAD<rt>\u304B\u3066\u3044</rt></ruby>\u2192<ruby>\u56DE\u53CE\u65BD\u8A2D<rt>\u304B\u3044\u3057\u3085\u3046\u3057\u305B\u3064</rt></ruby>\u3078\u3001\u300C\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3078\u300D\u306F<ruby>\u56DE\u53CE\u65BD\u8A2D<rt>\u304B\u3044\u3057\u3085\u3046\u3057\u305B\u3064</rt></ruby>\u2192<ruby>\u5DE5\u5834<rt>\u3053\u3046\u3058\u3087\u3046</rt></ruby>\u3078\u3002<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076\u3082\u306E\u3068<ruby>\u884C<rt>\u3044</rt></ruby>\u304D<ruby>\u5148<rt>\u3055\u304D</rt></ruby>\u304C\u3061\u304C\u3046\u3088\u3002";
  var M5_BURN_LINK_HTML = "\u{1F525}\u2192\u2668\uFE0F\u2192\u{1F32B}\uFE0F\u2192\u26F0\uFE0F <ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F<ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u306F\u3001<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306B\u3088\u3063\u3066\u306F<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3084\u304A\u3086\u306B\u3001\u3051\u3080\u308A\u306F\u304D\u308C\u3044\u306B\u3057\u3066\u304B\u3089<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>\u3078\u3001<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306F<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u3078\u3002<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3066\u3082\u3001\u3059\u3079\u3066\u306A\u304F\u306A\u308B\u308F\u3051\u3067\u306F\u306A\u3044\u3088\u3002";
  var M5_RECYCLE_OTHERS = [
    { id: "recycle_can", titleHtml: "\u304B\u3093\uFF08<ruby>\u91D1\u5C5E<rt>\u304D\u3093\u305E\u304F</rt></ruby>\uFF09", descHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u3068\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u3092<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u3057\u3066\u3001\u3068\u304B\u3059\u306A\u3069\u3057\u3066<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B\u3088\u3002", icon: "\u{1F96B}" },
    { id: "recycle_paper", titleHtml: "<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>", descHtml: "<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u3092\u307B\u3050\u3057\u3066<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B<ruby>\u623B<rt>\u3082\u3069</rt></ruby>\u3057\u3001<ruby>\u518D\u751F\u7D19<rt>\u3055\u3044\u305B\u3044\u3057</rt></ruby>\u306A\u3069\u306B\u3059\u308B\u3088\u3002", icon: "\u{1F4F0}" },
    { id: "recycle_glass", titleHtml: "\u3073\u3093\uFF08\u30AC\u30E9\u30B9\uFF09", descHtml: "\u3073\u3093\u3092<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u3057\u3066\u3001\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u305F\u308A\u3001\u304F\u3060\u3044\u3066\u30AC\u30E9\u30B9\u306E<ruby>\u539F\u6599<rt>\u3052\u3093\u308A\u3087\u3046</rt></ruby>\u306B\u3057\u305F\u308A\u3059\u308B\u3088\u3002", icon: "\u{1F37E}" }
  ];
  var M5_LANDFILL_POINTS = [
    "<ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u3057\u305F\u3042\u3068\u306E<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u305A\u306B<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F\u3082\u306E\u3092\u3046\u3081\u308B\u5834\u6240\u3060\u3088\u3002",
    "\u3042\u3093\u305C\u3093\u306B<ruby>\u7BA1\u7406<rt>\u304B\u3093\u308A</rt></ruby>\u3055\u308C\u3066\u3044\u308B\u5834\u6240\u3060\u3088\u3002",
    "\u3069\u3093\u306A\u3082\u306E\u3067\u3082\u3001\u3080\u3052\u3093\u306B\u3059\u3066\u3089\u308C\u308B\u308F\u3051\u3058\u3083\u306A\u3044\u3088\u3002",
    "\u3046\u3081\u308B\u3053\u3068\u304C\u3067\u304D\u308B\u5834\u6240\u306B\u306F\u3001\u304B\u304E\u308A\u304C\u3042\u308B\u3088\u3002",
    "\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057\u3066\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092\u3086\u3046\u3053\u3046\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3053\u3068\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u3060\u3088\u3002"
  ];
  var M5_LANDFILL_CLOSING_HTML = "\u3054\u307F\u304C<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3063\u3066\u3082\u3001<ruby>\u6700\u5F8C<rt>\u3055\u3044\u3054</rt></ruby>\u306B<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308B\u3082\u306E\u304C\u3042\u308B\u3093\u3060\u306D\u3002\u3060\u304B\u3089\u3001\u3054\u307F\u305D\u306E\u3082\u306E\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057\u305F\u308A\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092<ruby>\u6709\u52B9<rt>\u3086\u3046\u3053\u3046</rt></ruby>\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u305F\u308A\u3059\u308B\u3053\u3068\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A\u3093\u3060\u3002";
  var CRANE_PIT_STEPS = [
    { id: "crane_collect", titleHtml: "<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u304B\u3089\u3082\u3084\u3059\u30B4\u30DF\u304C<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3073\u3053\u307E\u308C\u308B", descHtml: "\u307E\u3061\u3067<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u305F\u3082\u3084\u3059\u30B4\u30DF\u304C\u3001<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u3067<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u306B\u3084\u3063\u3066\u304F\u308B\u3088\u3002", icon: "\u{1F69B}" },
    { id: "crane_pit", titleHtml: "\u30D4\u30C3\u30C8\u306B\u305F\u3081\u308B", descHtml: "\u30B4\u30DF\u306F\u3001\u304A\u304A\u304D\u306A<ruby>\u7A74<rt>\u3042\u306A</rt></ruby>\uFF08\u30D4\u30C3\u30C8\uFF09\u306B\u305F\u3081\u3089\u308C\u308B\u3088\u3002", icon: "\u{1F573}\uFE0F" },
    { id: "crane_grab", titleHtml: "\u30AF\u30EC\u30FC\u30F3\u3067\u3064\u304B\u3080", descHtml: "\u304A\u304A\u304D\u306A\u30AF\u30EC\u30FC\u30F3\u304C\u3001\u30B4\u30DF\u3092\u304C\u3063\u3057\u308A\u3064\u304B\u3080\u3088\u3002", icon: "\u{1F3D7}\uFE0F" },
    { id: "crane_mix", titleHtml: "\u307E\u305C\u308B", descHtml: "\u3064\u304B\u3093\u3060\u30B4\u30DF\u3092\u3001\u30D4\u30C3\u30C8\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3067\u307E\u305C\u308B\u3088\u3002", icon: "\u{1F300}" },
    { id: "crane_furnace", titleHtml: "<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308B", descHtml: "\u307E\u305C\u305F\u30B4\u30DF\u3092\u3001\u30AF\u30EC\u30FC\u30F3\u3067<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076\u3088\u3002", icon: "\u{1F525}" }
  ];
  var CRANE_MIX_REASON_HTML = "\u3044\u308D\u3044\u308D\u306A<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3084<ruby>\u6C34\u5206<rt>\u3059\u3044\u3076\u3093</rt></ruby>\u306E\u30B4\u30DF\u3092\u307E\u305C\u308B\u3068\u3001<ruby>\u71C3<rt>\u3082</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C<ruby>\u5B89\u5B9A<rt>\u3042\u3093\u3066\u3044</rt></ruby>\u3059\u308B\u3088\u3002<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3067\u3001\u305A\u3063\u3068<ruby>\u540C<rt>\u304A\u306A</rt></ruby>\u3058\u3088\u3046\u306B<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u305B\u308B\u3088\u3046\u306B\u3059\u308B<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u306A\u3093\u3060\u3002";
  var TOWN_ROLES = [
    { id: "resident", nameHtml: "<ruby>\u4F4F\u6C11<rt>\u3058\u3085\u3046\u307F\u3093</rt></ruby>", roleHtml: "\u30B4\u30DF\u3092<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057\u305F\u308A\u3001\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3092\u3057\u305F\u308A\u3059\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u305F\u3061\u3060\u3088\u3002" },
    { id: "city", nameHtml: "<ruby>\u5E02\u5F79\u6240<rt>\u3057\u3084\u304F\u3057\u3087</rt></ruby>\u30FB<ruby>\u81EA\u6CBB\u4F53<rt>\u3058\u3061\u305F\u3044</rt></ruby>", roleHtml: "\u30B4\u30DF\u306E<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3084<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3092\u304D\u3081\u3066\u3001\u307F\u3093\u306A\u306B\u3057\u3089\u305B\u308B<ruby>\u4ED5\u4E8B<rt>\u3057\u3054\u3068</rt></ruby>\u3060\u3088\u3002" },
    { id: "collector", nameHtml: "<ruby>\u53CE\u96C6\u696D\u8005<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u304E\u3087\u3046\u3057\u3083</rt></ruby>", roleHtml: "\u3054\u307F<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u3067\u3001\u307E\u3061\u306E\u30B4\u30DF\u3092<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u305F\u3061\u3060\u3088\u3002" },
    { id: "facility", nameHtml: "<ruby>\u51E6\u7406\u65BD\u8A2D<rt>\u3057\u3087\u308A\u3057\u305B\u3064</rt></ruby>\u306E<ruby>\u8077\u54E1<rt>\u3057\u3087\u304F\u3044\u3093</rt></ruby>", roleHtml: "<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3084<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u306E<ruby>\u8A2D\u5099<rt>\u305B\u3064\u3073</rt></ruby>\u3092\u3046\u3054\u304B\u3057\u3066\u3001\u30B4\u30DF\u3092<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u305F\u3061\u3060\u3088\u3002" },
    { id: "recycler", nameHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u4E8B\u696D\u8005<rt>\u3058\u304E\u3087\u3046\u3057\u3083</rt></ruby>", roleHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u3089\u305B\u308B<ruby>\u4F1A\u793E<rt>\u304B\u3044\u3057\u3083</rt></ruby>\u3060\u3088\u3002" },
    { id: "maker", nameHtml: "<ruby>\u88FD\u9020\u696D\u8005<rt>\u305B\u3044\u305E\u3046\u304E\u3087\u3046\u3057\u3083</rt></ruby>", roleHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB\u3055\u308C\u305F<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u3092\u3064\u304B\u3063\u3066\u3001\u3042\u305F\u3089\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u3092\u3064\u304F\u308B<ruby>\u4F1A\u793E<rt>\u304B\u3044\u3057\u3083</rt></ruby>\u3060\u3088\u3002" }
  ];
  var TOWN_SCENES = [
    {
      id: "town_more_waste",
      titleHtml: "\u3054\u307F\u304C<ruby>\u5897<rt>\u3075</rt></ruby>\u3048\u3066\u304D\u305F\uFF01",
      naviQuestionHtml: "\u307E\u3061\u306E\u30B4\u30DF\u304C\u3069\u3093\u3069\u3093<ruby>\u5897<rt>\u3075</rt></ruby>\u3048\u3066\u304D\u305F\u3088\u3002\u3069\u3046\u3057\u305F\u3089\u3044\u3044\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306E\u306A\u3044\u3082\u306E\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u308F\u306A\u3044<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3092\u3059\u308B", isCorrect: true },
        { id: "b", labelHtml: "\u30B4\u30DF\u3092\u304B\u304F\u3059", isCorrect: false },
        { id: "c", labelHtml: "\u30B4\u30DF\u3092\u3069\u3093\u3069\u3093<ruby>\u5897<rt>\u3075</rt></ruby>\u3084\u3059", isCorrect: false }
      ],
      explainHtml: "\u305D\u3082\u305D\u3082\u30B4\u30DF\u3092<ruby>\u51FA<rt>\u3060</rt></ruby>\u3055\u306A\u3044<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u3060\u306D\uFF01"
    },
    {
      id: "town_mixed",
      titleHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306B\u3001\u3061\u304C\u3046\u3082\u306E\u304C\u307E\u3056\u3063\u3066\u3044\u308B\uFF01",
      naviQuestionHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306B\u3001\u3061\u304C\u3046\u3082\u306E\u304C\u307E\u3056\u3063\u3066\u3044\u308B\u3088\u3002\u3069\u3046\u3057\u305F\u3089\u3044\u3044\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u5206\u5225\u65B9\u6CD5<rt>\u3076\u3093\u3079\u3064\u307B\u3046\u307B\u3046</rt></ruby>\u3092\u3001\u308F\u304B\u308A\u3084\u3059\u304F\u3057\u3089\u305B\u308B", isCorrect: true },
        { id: "b", labelHtml: "\u307E\u3056\u3063\u305F\u307E\u307E\u3067\u3044\u3044\u3084\u3001\u3068\u305D\u306E\u307E\u307E\u306B\u3059\u308B", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092\u3001\u305C\u3093\u3076\u3082\u3084\u3059\u30B4\u30DF\u306B\u3059\u308B", isCorrect: false }
      ],
      explainHtml: "<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C\u308F\u304B\u308A\u3084\u3059\u304F<ruby>\u4F1D<rt>\u3064\u305F</rt></ruby>\u308F\u308B\u3068\u3001\u307F\u3093\u306A\u304C<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u304F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3089\u308C\u308B\u3088\u3046\u306B\u306A\u308B\u306D\uFF01"
    },
    {
      id: "town_truck",
      titleHtml: "<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u306E<ruby>\u4ED5\u4E8B<rt>\u3057\u3054\u3068</rt></ruby>",
      naviQuestionHtml: "\u3054\u307F<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u306F\u3001\u3069\u3093\u306A<ruby>\u4ED5\u4E8B<rt>\u3057\u3054\u3068</rt></ruby>\u3092\u3057\u3066\u3044\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u304C<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076", isCorrect: true },
        { id: "b", labelHtml: "\u30B4\u30DF\u3092\u305D\u306E\u5834\u3067\u3082\u3084\u3059", isCorrect: false },
        { id: "c", labelHtml: "\u30B4\u30DF\u3092<ruby>\u5BB6<rt>\u3044\u3048</rt></ruby>\u306B<ruby>\u6301<rt>\u3082</rt></ruby>\u3063\u3066\u304B\u3048\u308B", isCorrect: false }
      ],
      explainHtml: "\u3054\u307F<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u306F\u3001\u307E\u3061\u306E\u30B4\u30DF\u3092<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3066\u3001<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u307E\u3067<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3076<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A<ruby>\u4ED5\u4E8B<rt>\u3057\u3054\u3068</rt></ruby>\u3092\u3057\u3066\u3044\u308B\u3088\uFF01"
    }
  ];
  var TOWN_SUMMARY_HTML = "\u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u306F\u3001<ruby>\u4E00\u4EBA<rt>\u3072\u3068\u308A</rt></ruby>\u3060\u3051\u3067\u306F\u3067\u304D\u306A\u3044\u3093\u3060\u3002<ruby>\u4F4F\u6C11<rt>\u3058\u3085\u3046\u307F\u3093</rt></ruby>\u3001<ruby>\u81EA\u6CBB\u4F53<rt>\u3058\u3061\u305F\u3044</rt></ruby>\u3001<ruby>\u53CE\u96C6<rt>\u3057\u3085\u3046\u3057\u3085\u3046</rt></ruby>\u3059\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3001<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u50CD<rt>\u306F\u305F\u3089</rt></ruby>\u304F<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u3059\u308B<ruby>\u4F1A\u793E<rt>\u304B\u3044\u3057\u3083</rt></ruby>\u306A\u3069\u3001\u305F\u304F\u3055\u3093\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u304C<ruby>\u5354\u529B<rt>\u304D\u3087\u3046\u308A\u3087\u304F</rt></ruby>\u3057\u3066\u3044\u308B\u3093\u3060\u306D\uFF01";
  var FINAL_REVIEW_QUESTIONS = [
    {
      id: "final_flow",
      questionHtml: "\u30B4\u30DF\u306E\u3086\u304F\u3048\u3068\u3057\u3066\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u53CE\u96C6<rt>\u3057\u3085\u3046\u3057\u3085\u3046</rt></ruby> \u2192 <ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby> \u2192 <ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u3057\u305F\u3042\u3068\u306E<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>", isCorrect: true },
        { id: "b", labelHtml: "<ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby> \u2192 <ruby>\u53CE\u96C6<rt>\u3057\u3085\u3046\u3057\u3085\u3046</rt></ruby> \u2192 <ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby> \u2192 <ruby>\u53CE\u96C6<rt>\u3057\u3085\u3046\u3057\u3085\u3046</rt></ruby> \u2192 <ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>", isCorrect: false }
      ],
      explainHtml: "\u30B4\u30DF\u306F<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u3067<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3089\u308C\u3066\u3001<ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3055\u308C\u308B\u3088\u3002<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3063\u305F<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u306F\u3001<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u3078<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3070\u308C\u308B\u3053\u3068\u304C\u3042\u308B\u3088\u3002"
    },
    {
      id: "final_why_sort",
      questionHtml: "\u3069\u3046\u3057\u3066\u30B4\u30DF\u3092<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u306E\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u3084\u3059\u304F\u3057\u3066\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3064\u304B\u3046\u305F\u3081", isCorrect: true },
        { id: "b", labelHtml: "\u30B4\u30DF\u3092<ruby>\u5897<rt>\u3075</rt></ruby>\u3084\u3059\u305F\u3081", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u306A\u304F\u3066\u3082\u3001\u305C\u3093\u3076\u304A\u306A\u3058\u306B\u306A\u308B\u304B\u3089", isCorrect: false }
      ],
      explainHtml: "\u30B4\u30DF\u3092<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3068\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u306B\u306A\u308B\u3082\u306E\u306F\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u3066\u3001\u3082\u3084\u3059\u30B4\u30DF\u3082\u3042\u3093\u305C\u3093\u306B<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3067\u304D\u308B\u3088\u3002"
    },
    {
      id: "final_who",
      questionHtml: "\u308F\u305F\u3057\u305F\u3061\u306E\u304F\u3089\u3057\u3092\u3001\u30B4\u30DF\u306E<ruby>\u9762<rt>\u3081\u3093</rt></ruby>\u304B\u3089\u3055\u3055\u3048\u3066\u3044\u308B\u306E\u306F\u3060\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30B4\u30DF\u3092<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3060\u3051", isCorrect: false },
        { id: "b", labelHtml: "<ruby>\u4F4F\u6C11<rt>\u3058\u3085\u3046\u307F\u3093</rt></ruby>\u30FB<ruby>\u81EA\u6CBB\u4F53<rt>\u3058\u3061\u305F\u3044</rt></ruby>\u30FB<ruby>\u53CE\u96C6<rt>\u3057\u3085\u3046\u3057\u3085\u3046</rt></ruby>\u3059\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u30FB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u30FB\u30EA\u30B5\u30A4\u30AF\u30EB\u3059\u308B<ruby>\u4F1A\u793E<rt>\u304B\u3044\u3057\u3083</rt></ruby>\u306A\u3069\u3001\u305F\u304F\u3055\u3093\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>", isCorrect: true },
        { id: "c", labelHtml: "\u3060\u308C\u3082\u3055\u3055\u3048\u3066\u3044\u306A\u3044", isCorrect: false }
      ],
      explainHtml: "\u30B4\u30DF\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u306F\u3001\u305F\u304F\u3055\u3093\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306E<ruby>\u4ED5\u4E8B<rt>\u3057\u3054\u3068</rt></ruby>\u3067\u3055\u3055\u3048\u3089\u308C\u3066\u3044\u308B\u3088\u3002\u307F\u3093\u306A\u304C<ruby>\u5354\u529B<rt>\u304D\u3087\u3046\u308A\u3087\u304F</rt></ruby>\u3057\u3066\u3044\u308B\u3093\u3060\u306D\uFF01"
    },
    {
      id: "final_myself",
      questionHtml: "\u3058\u3076\u3093\u306B\u3067\u304D\u308B\u3053\u3068\u3068\u3057\u3066\u3001\u3044\u3061\u3070\u3093\u3044\u3044\u306E\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u30DE\u30A4\u30D0\u30C3\u30B0\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u30FB\u3064\u3081\u304B\u3048\u3092\u3048\u3089\u3076\u30FB\u305F\u3079<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3057\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u30FB\u3082\u306E\u3092\u306A\u304C\u304F<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046", isCorrect: true },
        { id: "b", labelHtml: "\u3044\u3089\u306A\u3044\u3082\u306E\u3092\u3001\u305F\u304F\u3055\u3093<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3046", isCorrect: false },
        { id: "c", labelHtml: "\u30B4\u30DF\u3092<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u305A\u306B\u3001\u305C\u3093\u3076\u304A\u306A\u3058<ruby>\u888B<rt>\u3075\u304F\u308D</rt></ruby>\u306B<ruby>\u5165<rt>\u3044</rt></ruby>\u308C\u308B", isCorrect: false }
      ],
      explainHtml: "\u30DE\u30A4\u30D0\u30C3\u30B0\u3084\u3064\u3081\u304B\u3048\u3001\u305F\u3079<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3057\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3053\u3068\u3001\u3082\u306E\u3092\u306A\u304C\u304F<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3053\u3068\u306F\u3001\u304D\u3087\u3046\u304B\u3089\u3067\u304D\u308B<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3060\u3088\u3002"
    },
    {
      id: "final_ash",
      questionHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u305F\u3042\u3068\u306B\u3082<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308B\u306E\u306F\u306A\u305C\uFF1F \u3060\u304B\u3089\u3001\u308F\u305F\u3057\u305F\u3061\u306B\u306F\u3069\u3093\u306A<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u304C\u3067\u304D\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3066\u3082<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308B\u304B\u3089\u3001\u30B4\u30DF\u305D\u306E\u3082\u306E\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\uFF08\u30EA\u30C7\u30E5\u30FC\u30B9\u30FB\u30EA\u30D5\u30E5\u30FC\u30BA\uFF09\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u3060\u3088", isCorrect: true },
        { id: "b", labelHtml: "<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u305B\u3070<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u3082\u306A\u304F\u306A\u308B\u304B\u3089\u3001\u305F\u304F\u3055\u3093<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u305B\u3070\u3044\u3044", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308B\u306E\u306F\u3001<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u304C<ruby>\u60AA<rt>\u308F\u308B</rt></ruby>\u3044\u304B\u3089", isCorrect: false }
      ],
      explainHtml: "\u30B4\u30DF\u3092<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3066\u3082\u3001<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308B\u3088\u3002\u3060\u304B\u3089\u3001\u306F\u3058\u3081\u304B\u3089\u30B4\u30DF\u3092<ruby>\u51FA<rt>\u3060</rt></ruby>\u3055\u306A\u3044<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\uFF08\u30DE\u30A4\u30D0\u30C3\u30B0\u30FB\u3064\u3081\u304B\u3048\u30FB\u305F\u3079<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u3057\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u30FB\u3082\u306E\u3092\u306A\u304C\u304F<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\uFF09\u304C<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A\u3093\u3060\u30024R\u306E\u306F\u3058\u3081\u306E<ruby>\u4E00\u6B69<rt>\u3044\u3063\u307D</rt></ruby>\u3068\u3001<ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>\u306E<ruby>\u5B66\u7FD2<rt>\u304C\u304F\u3057\u3085\u3046</rt></ruby>\u304C\u3064\u306A\u304C\u3063\u3066\u3044\u308B\u306D\uFF01"
    }
  ];
  var FINAL_MESSAGE_HTML = "\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u3092\u3057\u3066\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u304F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3053\u3068\u3002\u305D\u3057\u3066\u3001<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3001<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092\u3046\u307E\u308C\u304B\u308F\u3089\u305B\u308B<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u305F\u3061\u304C<ruby>\u5354\u529B<rt>\u304D\u3087\u3046\u308A\u3087\u304F</rt></ruby>\u3059\u308B\u3053\u3068\u3002\u307F\u3093\u306A\u306E<ruby>\u66AE<rt>\u304F</rt></ruby>\u3089\u3057\u306F\u3001\u305F\u304F\u3055\u3093\u306E<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306E<ruby>\u4ED5\u4E8B<rt>\u3057\u3054\u3068</rt></ruby>\u306B\u3088\u3063\u3066<ruby>\u652F<rt>\u3055\u3055</rt></ruby>\u3048\u3089\u308C\u3066\u3044\u308B\u3093\u3060\u306D\uFF01";
  var M3_STAGES = [
    {
      id: "m3_stage1",
      titleHtml: "\u30B9\u30C6\u30FC\u30B81\uFF1A\u304D\u307B\u3093\u306E<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>",
      descHtml: "\u307E\u305A\u306F\u3001\u304A\u304A\u307E\u304B\u306B3\u3064\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3088\u3046\u3002\u300C<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3082\u306E\u300D\u300C\u3082\u3084\u3059\u30B4\u30DF\u300D\u300C\u305D\u306E\u307B\u304B\u306E<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u304C<ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306A\u3082\u306E\u300D\u3060\u3088\u3002",
      bins: [
        { labelHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u308B\u3082\u306E", categories: ["plastic", "pet", "metal", "glass", "paper"] },
        { labelHtml: "\u3082\u3084\u3059\u30B4\u30DF", categories: ["burnable"] },
        { labelHtml: "\u305D\u306E\u307B\u304B\u306E<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u304C<ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306A\u3082\u306E", categories: ["nonburnable", "hazardous", "bulky", "local_rule"] }
      ],
      itemCategories: ["plastic", "pet", "metal", "glass", "paper", "burnable", "hazardous"]
    },
    {
      id: "m3_stage2",
      titleHtml: "\u30B9\u30C6\u30FC\u30B82\uFF1A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u306E<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>",
      descHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092\u3001\u3082\u3063\u3068\u304F\u308F\u3057\u304F4\u3064\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3088\u3046\u3002PET\u30DC\u30C8\u30EB\u30FB\u304B\u3093\u30FB\u3073\u3093\u30FB<ruby>\u53E4\u7D19<rt>\u3053\u3057</rt></ruby>\u3060\u3088\u3002",
      bins: [
        { labelHtml: "PET\u30DC\u30C8\u30EB", categories: ["pet"] },
        { labelHtml: "\u304B\u3093\u30FB<ruby>\u91D1\u5C5E<rt>\u304D\u3093\u305E\u304F</rt></ruby>", categories: ["metal"] },
        { labelHtml: "\u30AC\u30E9\u30B9\u3073\u3093", categories: ["glass"] },
        { labelHtml: "<ruby>\u53E4\u7D19<rt>\u3053\u3057</rt></ruby>", categories: ["paper"] }
      ],
      itemCategories: ["pet", "metal", "glass", "paper"]
    },
    {
      id: "m3_stage3",
      titleHtml: "\u30B9\u30C6\u30FC\u30B83\uFF1A<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u307E\u3048\u306E<ruby>\u6E96\u5099<rt>\u3058\u3085\u3093\u3073</rt></ruby>",
      descHtml: "<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u307E\u3048\u306E<ruby>\u6E96\u5099<rt>\u3058\u3085\u3093\u3073</rt></ruby>\u3092<ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>\u3057\u3088\u3046\u3002PET\u30DC\u30C8\u30EB\u306F\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3050\u3001\u304B\u3093\u30FB\u3073\u3093\u306F<ruby>\u4E2D\u8EAB<rt>\u306A\u304B\u307F</rt></ruby>\u3092<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D\u306B\u3059\u308B\u3001<ruby>\u53E4\u7D19<rt>\u3053\u3057</rt></ruby>\u306F<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066\u3088\u3054\u308C\u3092<ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>\u3059\u308B\u3088\u3002",
      bins: [
        { labelHtml: "<ruby>\u6E96\u5099<rt>\u3058\u3085\u3093\u3073</rt></ruby>\u3070\u3063\u3061\u308A\uFF01", categories: ["pet", "metal", "glass", "paper"] },
        { labelHtml: "\u3082\u3046\u3044\u3061\u3069<ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>", categories: ["pet", "metal", "glass", "paper"] }
      ],
      itemCategories: ["pet", "metal", "glass", "paper"]
    }
  ];
  var M4_SORT_BINS = [
    { id: "bin_pet", labelHtml: "PET\u30DC\u30C8\u30EB", color: "#639eb5", category: "pet", exampleHtml: "\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066\u3001<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3044\u3060\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB" },
    { id: "bin_metal", labelHtml: "\u304B\u3093\u30FB<ruby>\u91D1\u5C5E<rt>\u304D\u3093\u305E\u304F</rt></ruby>", color: "#bfa048", category: "metal", exampleHtml: "\u30A2\u30EB\u30DF\u304B\u3093\u30FB\u30B9\u30C1\u30FC\u30EB\u304B\u3093" },
    { id: "bin_glass", labelHtml: "\u30AC\u30E9\u30B9\u3073\u3093", color: "#588ea3", category: "glass", exampleHtml: "\u304D\u308C\u3044\u306A\u3042\u304D\u3073\u3093" },
    { id: "bin_paper", labelHtml: "<ruby>\u7D19\u985E<rt>\u304B\u307F\u308B\u3044</rt></ruby>", color: "#5b9a6b", category: "paper", exampleHtml: "<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u30FB\u30C0\u30F3\u30DC\u30FC\u30EB\u30FB<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF" },
    { id: "bin_other", labelHtml: "<ruby>\u7570\u7269<rt>\u3044\u3076\u3064</rt></ruby>\u30FB<ruby>\u5BFE\u8C61\u5916<rt>\u305F\u3044\u3057\u3087\u3046\u304C\u3044</rt></ruby>", color: "#8a8a8a", category: null, exampleHtml: "\u3088\u3054\u308C\u305F\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF<ruby>\u5305\u88C5<rt>\u307B\u3046\u305D\u3046</rt></ruby>\u3084<ruby>\u4E7E\u96FB\u6C60<rt>\u304B\u3093\u3067\u3093\u3061</rt></ruby>\u306A\u3069\u3001\u307B\u304B\u306E\u30D3\u30F3\u306B<ruby>\u5165<rt>\u306F\u3044</rt></ruby>\u3089\u306A\u3044\u3082\u306E" }
  ];

  // src/canvasRenderer.ts
  var RAINBOW_COLORS = ["#d4837d", "#dda06e", "#dfc474", "#7db389", "#79aec4", "#a38cb8"];
  var CanvasRenderer = class {
    canvas;
    ctx;
    images = /* @__PURE__ */ new Map();
    width = 1280;
    height = 720;
    bgRect = { ox: 0, oy: 0, drawW: 1280, drawH: 720 };
    time = 0;
    beltOffset = 0;
    screen = "title";
    particles = [];
    rings = [];
    flyingItems = [];
    floatingTexts = [];
    clouds = [
      { x: 0.14, y: 0.13, scale: 0.95, speed: 0.012, phase: 0.4 },
      { x: 0.52, y: 0.09, scale: 1.15, speed: 9e-3, phase: 2.1 },
      { x: 0.86, y: 0.17, scale: 0.82, speed: 0.015, phase: 4 }
    ];
    chimneyTimer = 0;
    furnaceEmberTimer = 0;
    feverStarTimer = 0;
    confettiTimer = 0;
    celebrateConfetti = false;
    paused = false;
    // Lively reactive timers
    armSwingLeft = 0;
    armSwingRight = 0;
    reuseMagicTimer = 0;
    hotspotFlash = null;
    onStopperBounce;
    conveyor = {
      active: false,
      mode: "sort",
      currentSpriteKey: null,
      nextSpriteKey: null,
      itemX: 0.18,
      itemState: "riding",
      stopPauseTimer: 0,
      stopperBounce: 0,
      itemEnterProgress: 1,
      shakeTimer: 0,
      combo: 0,
      resourcesCollected: 0,
      cleanedSparkle: false,
      processEffect: null
    };
    petPrep = {
      active: false,
      bottleIndex: 0,
      step: 0,
      capTaps: 0,
      capMaxTaps: 3,
      capSpinVisual: 0,
      capFlyProgress: 0,
      labelTaps: 0,
      labelMaxTaps: 3,
      labelPeelVisual: 0,
      labelFlyProgress: 0,
      waterPoured: false,
      waterLevel: 0,
      waterPourTimer: 0,
      cleanMeter: 0,
      cleanVisual: 0,
      shakeImpulse: 0,
      shakeDir: 1,
      squashTaps: 0,
      squashMaxTaps: 2,
      squashVisual: 0,
      wiggleTimer: 0,
      enterProgress: 1,
      exitProgress: 0
    };
    crane = {
      active: false,
      phase: "aim",
      trolleyX: 0.5,
      trolleyDir: 1,
      dropDepth: 0,
      clawOpen: 0.75,
      heldItem: null,
      targetChute: null,
      wobbleTimer: 0,
      pitItems: []
    };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = ctx;
      this.preloadImages();
      this.resize();
      window.addEventListener("resize", this.resize);
    }
    preloadImages() {
      const loadMap = (entries, prefix) => {
        for (const [key, src] of Object.entries(entries)) {
          if (this.images.has(`${prefix}:${key}`)) continue;
          const img = new Image();
          img.src = src;
          this.images.set(`${prefix}:${key}`, img);
        }
      };
      const firstBg = new Image();
      firstBg.src = BG_PATHS.facility;
      this.images.set("bg:facility", firstBg);
      const firstGuide = new Image();
      firstGuide.src = SPRITE_PATHS.guide;
      this.images.set("sprite:guide", firstGuide);
      setTimeout(() => {
        loadMap(BG_PATHS, "bg");
        loadMap(SPRITE_PATHS, "sprite");
      }, 60);
    }
    resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setScreen(screen) {
      this.screen = screen;
      this.floatingTexts = [];
      this.celebrateConfetti = screen === "goal";
      if (screen !== "mission3" && screen !== "mission4" && screen !== "mission5") {
        this.conveyor.active = false;
        this.conveyor.currentSpriteKey = null;
        this.conveyor.processEffect = null;
      }
      if (screen !== "minigame_pet") {
        this.petPrep.active = false;
      }
      if (screen !== "minigame_crane") {
        this.crane.active = false;
      }
    }
    setPaused(paused) {
      this.paused = paused;
    }
    spawnRing(nx, ny, color = "#dfc474", maxRadius = 85) {
      this.rings.push({
        x: nx * this.width,
        y: ny * this.height,
        radius: 12,
        maxRadius,
        color,
        life: 0,
        maxLife: 0.48
      });
    }
    spawnTapBurst(clientX, clientY) {
      const nx = clientX / Math.max(1, this.width);
      const ny = clientY / Math.max(1, this.height);
      this.spawnRing(nx, ny, "#e5cf8e", 44);
      for (let i = 0; i < 6; i++) {
        const angle = Math.PI * 2 * i / 6 + Math.random() * 0.4;
        const speed = 55 + Math.random() * 75;
        this.particles.push({
          x: clientX,
          y: clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          size: 5 + Math.random() * 5,
          color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
          life: 0,
          maxLife: 0.36 + Math.random() * 0.18,
          shape: "star",
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9
        });
      }
    }
    spawnStars(nx, ny, count = 18, rainbow = false) {
      const cx = nx * this.width;
      const cy = ny * this.height;
      this.spawnRing(nx, ny, rainbow ? "#74b082" : "#dfc474", rainbow ? 96 : 68);
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 95 + Math.random() * 200;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 48,
          size: 8 + Math.random() * 10,
          color: rainbow ? RAINBOW_COLORS[i % RAINBOW_COLORS.length] : i % 2 === 0 ? "#e5cf8e" : "#7db389",
          life: 0,
          maxLife: 0.65 + Math.random() * 0.4,
          shape: "star",
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 8
        });
      }
    }
    spawnBubbles(nx, ny, count = 16) {
      const cx = nx * this.width;
      const cy = ny * this.height;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 70,
          vy: -70 - Math.random() * 110,
          size: 7 + Math.random() * 11,
          color: i % 2 === 0 ? "#a8d1df" : "#faf7f0",
          life: 0,
          maxLife: 0.7 + Math.random() * 0.45,
          shape: "bubble",
          rot: 0,
          vrot: 0
        });
      }
    }
    triggerHotspotEffect(hotspotId, nx, ny) {
      const colorMap = {
        solar: "#dfc474",
        chimney: "#9ec4d4",
        entrance: "#7db389",
        air_pipe: "#79aec4",
        furnace_window: "#d88c56",
        recycle_press: "#5b9a6b"
      };
      const col = colorMap[hotspotId] ?? "#dfc474";
      this.hotspotFlash = {
        x: nx * this.width,
        y: ny * this.height,
        color: col,
        timer: 0.75
      };
      this.spawnRing(nx, ny, col, 105);
      this.spawnStars(nx, ny, 16, true);
      if (hotspotId === "chimney" || hotspotId === "air_pipe") {
        this.spawnBubbles(nx, ny, 10);
      }
    }
    triggerReuseMagic() {
      this.reuseMagicTimer = 1.4;
      this.spawnRing(0.5, 0.5, "#dfc474", 150);
      this.spawnRing(0.5, 0.5, "#7db389", 110);
      this.spawnStars(0.5, 0.5, 24, true);
    }
    triggerSortingArm(side) {
      if (side === "left") {
        this.armSwingLeft = 1;
      } else {
        this.armSwingRight = 1;
      }
    }
    spawnConfettiBurst(count = 45) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: -10 - Math.random() * 80,
          vx: (Math.random() - 0.5) * 120,
          vy: 110 + Math.random() * 160,
          size: 7 + Math.random() * 7,
          color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
          life: 0,
          maxLife: 2.2 + Math.random() * 1.4,
          shape: "confetti",
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9
        });
      }
    }
    spawnFloatingText(nx, ny, text, color = "#c47842", scale = 1) {
      this.floatingTexts.push({
        x: nx * this.width,
        y: ny * this.height,
        vy: -56,
        text,
        color,
        scale,
        life: 0,
        maxLife: 0.95
      });
    }
    launchFlyingItem(spriteKey, targetNx, targetNy, onArrive, startNx = 0.5, startNy = 0.46) {
      this.triggerSortingArm(targetNx < 0.5 ? "left" : "right");
      this.flyingItems.push({
        spriteKey,
        startX: this.width * startNx,
        startY: this.height * startNy,
        targetX: this.width * targetNx,
        targetY: this.height * targetNy,
        progress: 0,
        duration: 0.44,
        rainbowTrail: this.conveyor.combo >= 2,
        trailAccum: 0,
        onArrive
      });
    }
    triggerProcessEffect(kind) {
      this.conveyor.processEffect = {
        kind,
        timer: 0,
        duration: 1.8
      };
      if (kind === "incinerate") {
        this.spawnRing(0.22, 0.48, "#d88c56", 110);
        this.spawnStars(0.22, 0.48, 16, false);
      } else {
        this.spawnRing(0.78, 0.48, "#7db389", 120);
        this.spawnStars(0.78, 0.48, 20, true);
      }
    }
    step(dt) {
      if (this.paused) return;
      const clamped = Math.min(dt, 0.05);
      this.time += clamped;
      for (const c of this.clouds) {
        c.x += c.speed * clamped;
        if (c.x > 1.2) c.x = -0.2;
      }
      if (this.armSwingLeft > 0) this.armSwingLeft = Math.max(0, this.armSwingLeft - clamped * 2.2);
      if (this.armSwingRight > 0) this.armSwingRight = Math.max(0, this.armSwingRight - clamped * 2.2);
      if (this.reuseMagicTimer > 0) this.reuseMagicTimer = Math.max(0, this.reuseMagicTimer - clamped);
      if (this.hotspotFlash) {
        this.hotspotFlash.timer -= clamped;
        if (this.hotspotFlash.timer <= 0) this.hotspotFlash = null;
      }
      const bgKey = this.getBgKeyForScreen();
      if (bgKey === "facility") {
        this.chimneyTimer += clamped;
        if (this.chimneyTimer > 0.55) {
          this.chimneyTimer = 0;
          const p = this.bgToScreen(0.642, 0.21);
          this.particles.push({
            x: p.x + (Math.random() - 0.5) * 10,
            y: p.y,
            vx: 14 + Math.random() * 16,
            vy: -26 - Math.random() * 14,
            size: 14 + Math.random() * 10,
            color: "rgba(250, 247, 240, 0.78)",
            life: 0,
            maxLife: 2.6,
            shape: "smoke",
            rot: 0,
            vrot: 0
          });
        }
      } else if (bgKey === "processing") {
        this.furnaceEmberTimer += clamped;
        if (this.furnaceEmberTimer > 0.34) {
          this.furnaceEmberTimer = 0;
          const f = this.bgToScreen(0.16 + Math.random() * 0.1, 0.55);
          this.particles.push({
            x: f.x,
            y: f.y,
            vx: (Math.random() - 0.5) * 18,
            vy: -36 - Math.random() * 28,
            size: 4 + Math.random() * 4,
            color: Math.random() > 0.4 ? "#e5cf8e" : "#d8925e",
            life: 0,
            maxLife: 0.9 + Math.random() * 0.4,
            shape: "spark",
            rot: 0,
            vrot: 0
          });
        }
      }
      if (this.conveyor.active) {
        const isFever = this.conveyor.combo >= 3;
        const beltPxSpeed = isFever ? 165 : this.conveyor.combo >= 2 ? 128 : 96;
        const isStopped = this.conveyor.mode === "sort" && this.conveyor.itemState === "stopped";
        if (!isStopped) {
          this.beltOffset = (this.beltOffset + beltPxSpeed * clamped) % 48;
        }
        if (this.conveyor.stopperBounce > 0) {
          this.conveyor.stopperBounce = Math.max(0, this.conveyor.stopperBounce - clamped * 2.4);
        }
        if (this.conveyor.mode === "sort" && this.conveyor.currentSpriteKey) {
          const beltSpan = Math.max(300, this.width * 0.88);
          const normSpeed = beltPxSpeed * 0.82 / beltSpan;
          if (this.conveyor.itemState === "riding") {
            this.conveyor.itemX += normSpeed * clamped;
            if (this.conveyor.itemX >= 0.77) {
              this.conveyor.itemX = 0.77;
              this.conveyor.itemState = "stopped";
              this.conveyor.stopPauseTimer = 1.25;
              this.conveyor.stopperBounce = 1;
              this.onStopperBounce?.();
              this.spawnFloatingText(0.77, 0.37, "\u307D\u3088\u3093\uFF01", "#c47842", 0.95);
            }
          } else if (this.conveyor.itemState === "stopped") {
            this.conveyor.stopPauseTimer -= clamped;
            if (this.conveyor.stopPauseTimer <= 0) {
              this.conveyor.itemState = "looping";
            }
          } else if (this.conveyor.itemState === "looping") {
            this.conveyor.itemX -= clamped * 0.72;
            if (this.conveyor.itemX <= 0.16) {
              this.conveyor.itemX = 0.16;
              this.conveyor.itemState = "riding";
            }
          }
        } else if (this.conveyor.itemEnterProgress < 1) {
          this.conveyor.itemEnterProgress = Math.min(1, this.conveyor.itemEnterProgress + clamped * 2.9);
        }
        if (isFever && this.conveyor.mode === "sort") {
          this.feverStarTimer += clamped;
          if (this.feverStarTimer > 0.22) {
            this.feverStarTimer = 0;
            const rx = this.width * (0.12 + Math.random() * 0.76);
            const ry = this.height * 0.49 + (Math.random() - 0.5) * 32;
            this.particles.push({
              x: rx,
              y: ry,
              vx: (Math.random() - 0.5) * 35,
              vy: -75 - Math.random() * 65,
              size: 6 + Math.random() * 6,
              color: RAINBOW_COLORS[Math.floor(Math.random() * RAINBOW_COLORS.length)],
              life: 0,
              maxLife: 0.75 + Math.random() * 0.3,
              shape: "star",
              rot: Math.random() * Math.PI * 2,
              vrot: (Math.random() - 0.5) * 8
            });
          }
        }
        if (this.conveyor.shakeTimer > 0) {
          this.conveyor.shakeTimer = Math.max(0, this.conveyor.shakeTimer - clamped);
        }
        if (this.conveyor.processEffect) {
          this.conveyor.processEffect.timer += clamped;
          if (this.conveyor.processEffect.timer >= this.conveyor.processEffect.duration) {
            this.conveyor.processEffect = null;
          }
        }
      }
      if (this.petPrep.active) {
        const pp = this.petPrep;
        if (pp.enterProgress < 1) {
          pp.enterProgress = Math.min(1, pp.enterProgress + clamped * 3);
        }
        const targetCapSpin = pp.capTaps / Math.max(1, pp.capMaxTaps);
        pp.capSpinVisual += (targetCapSpin - pp.capSpinVisual) * Math.min(1, clamped * 14);
        if (pp.step >= 1 && pp.capFlyProgress < 1) {
          pp.capFlyProgress = Math.min(1, pp.capFlyProgress + clamped * 2.2);
        }
        const targetLabelPeel = pp.labelTaps / Math.max(1, pp.labelMaxTaps);
        pp.labelPeelVisual += (targetLabelPeel - pp.labelPeelVisual) * Math.min(1, clamped * 12);
        if (pp.step >= 2 && pp.labelFlyProgress < 1) {
          pp.labelFlyProgress = Math.min(1, pp.labelFlyProgress + clamped * 2.1);
        }
        const targetWater = pp.waterPoured && pp.step === 2 ? 0.58 : 0;
        pp.waterLevel += (targetWater - pp.waterLevel) * Math.min(1, clamped * 6.5);
        if (pp.waterPourTimer > 0) {
          pp.waterPourTimer = Math.max(0, pp.waterPourTimer - clamped);
        }
        pp.cleanVisual += (pp.cleanMeter - pp.cleanVisual) * Math.min(1, clamped * 10);
        if (pp.shakeImpulse > 0) {
          pp.shakeImpulse = Math.max(0, pp.shakeImpulse - clamped * 3.2);
        }
        const targetSquash = pp.squashTaps / Math.max(1, pp.squashMaxTaps);
        pp.squashVisual += (targetSquash - pp.squashVisual) * Math.min(1, clamped * 12);
        if (pp.wiggleTimer > 0) {
          pp.wiggleTimer = Math.max(0, pp.wiggleTimer - clamped);
        }
        if (pp.step === 4 && pp.exitProgress > 0 && pp.exitProgress < 1) {
          pp.exitProgress = Math.min(1, pp.exitProgress + clamped * 2.6);
        }
      }
      if (this.crane.active) {
        if (this.crane.wobbleTimer > 0) {
          this.crane.wobbleTimer = Math.max(0, this.crane.wobbleTimer - clamped);
        }
        if (this.crane.phase === "aim") {
          this.crane.trolleyX += this.crane.trolleyDir * 0.24 * clamped;
          if (this.crane.trolleyX >= 0.78) {
            this.crane.trolleyX = 0.78;
            this.crane.trolleyDir = -1;
          } else if (this.crane.trolleyX <= 0.22) {
            this.crane.trolleyX = 0.22;
            this.crane.trolleyDir = 1;
          }
          this.crane.clawOpen += (0.78 - this.crane.clawOpen) * Math.min(1, clamped * 8);
        }
      }
      if (this.celebrateConfetti) {
        this.confettiTimer += clamped;
        if (this.confettiTimer > 0.35) {
          this.confettiTimer = 0;
          this.spawnConfettiBurst(8);
        }
      }
      for (let i = this.flyingItems.length - 1; i >= 0; i--) {
        const f = this.flyingItems[i];
        f.progress += clamped / f.duration;
        f.trailAccum += clamped;
        if (f.trailAccum >= 0.028 && f.progress < 0.95) {
          f.trailAccum = 0;
          const t = Math.min(1, f.progress);
          const x = f.startX + (f.targetX - f.startX) * t;
          const arc = Math.sin(t * Math.PI) * 120;
          const y = f.startY + (f.targetY - f.startY) * t - arc;
          this.particles.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 28 - 10,
            size: f.rainbowTrail ? 10 : 6,
            color: f.rainbowTrail ? RAINBOW_COLORS[Math.floor(t * 14) % RAINBOW_COLORS.length] : "#e5cf8e",
            life: 0,
            maxLife: 0.42,
            shape: "star",
            rot: Math.random() * Math.PI,
            vrot: 5
          });
        }
        if (f.progress >= 1) {
          this.flyingItems.splice(i, 1);
          f.onArrive?.();
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += clamped;
        if (r.life >= r.maxLife) {
          this.rings.splice(i, 1);
        } else {
          const p = r.life / r.maxLife;
          r.radius = 12 + (r.maxRadius - 12) * (1 - Math.pow(1 - p, 3));
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clamped;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.rot += p.vrot * clamped;
        if (p.shape === "star") {
          p.vy += 220 * clamped;
        } else if (p.shape === "confetti") {
          p.x += Math.sin(this.time * 4 + i) * 28 * clamped;
        } else if (p.shape === "smoke") {
          p.size += 11 * clamped;
          p.x += Math.sin(this.time * 2 + i) * 8 * clamped;
        } else if (p.shape === "bubble") {
          p.x += Math.sin(this.time * 5 + i) * 22 * clamped;
        }
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life += clamped;
        if (ft.life >= ft.maxLife) {
          this.floatingTexts.splice(i, 1);
          continue;
        }
        ft.y += ft.vy * clamped;
        ft.vy *= Math.pow(0.25, clamped);
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      const bgKey = this.getBgKeyForScreen();
      const bgImg = this.images.get(`bg:${bgKey}`);
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        this.drawCoverImage(bgImg);
      } else {
        this.bgRect = { ox: 0, oy: 0, drawW: this.width, drawH: this.height };
        const grad = ctx.createLinearGradient(0, 0, 0, this.height);
        grad.addColorStop(0, "#c8dde6");
        grad.addColorStop(1, "#dce8d3");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      this.drawSceneAmbient(bgKey);
      this.drawAmbientSparkles();
      if (this.reuseMagicTimer > 0 && this.screen === "mission2") {
        this.drawReuseMagicAura();
      }
      if (this.conveyor.active) {
        this.drawConveyorBelt();
        if (this.screen === "mission3" || this.screen === "mission4") {
          this.drawSortingArms();
        }
        this.drawConveyorItem();
        this.drawProcessEffect();
      }
      if (this.petPrep.active) {
        this.drawPetPrepStage();
      }
      if (this.crane.active) {
        this.drawCraneStage();
      }
      this.drawFlyingItems();
      this.drawRings();
      this.drawParticles();
      this.drawFloatingTexts();
    }
    getBgKeyForScreen() {
      switch (this.screen) {
        case "title":
        case "hub":
        case "eco_quiz":
        case "goal":
          return "facility";
        case "mission1":
          return "shop";
        case "mission2":
          return "home";
        case "mission3":
        case "mission4":
        case "minigame_pet":
          return "sorting";
        case "mission5":
        case "minigame_crane":
          return "processing";
        case "town_challenge":
        case "final_review":
          return "facility";
      }
    }
    drawCoverImage(img) {
      const ctx = this.ctx;
      const scale = Math.max(this.width / img.naturalWidth, this.height / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const ox = (this.width - drawW) * 0.5;
      const oy = (this.height - drawH) * 0.5;
      this.bgRect = { ox, oy, drawW, drawH };
      ctx.save();
      ctx.filter = "saturate(0.64) contrast(0.94) brightness(0.98)";
      ctx.drawImage(img, ox, oy, drawW, drawH);
      ctx.restore();
      ctx.save();
      ctx.fillStyle = "rgba(248, 244, 234, 0.24)";
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
    bgToScreen(u, v) {
      return {
        x: this.bgRect.ox + this.bgRect.drawW * u,
        y: this.bgRect.oy + this.bgRect.drawH * v
      };
    }
    // ---------- SCENE-SPECIFIC LIVELY FACILITY ANIMATIONS ----------
    drawSceneAmbient(bgKey) {
      const ctx = this.ctx;
      ctx.save();
      if (bgKey === "facility") {
        for (const c of this.clouds) {
          const cx = c.x * this.width;
          const cy = c.y * this.height + Math.sin(this.time * 1.1 + c.phase) * 5;
          this.drawCartoonCloud(ctx, cx, cy, 42 * c.scale);
        }
        const spLeft = this.bgToScreen(0.455, 0.43);
        const spRight = this.bgToScreen(0.62, 0.43);
        const spW = spRight.x - spLeft.x;
        const sweepPhase = this.time * 0.45 % 1;
        const glintX = spLeft.x + spW * sweepPhase;
        ctx.save();
        ctx.globalAlpha = Math.sin(sweepPhase * Math.PI) * 0.42;
        ctx.strokeStyle = "#f8f2d8";
        ctx.lineWidth = Math.max(6, this.bgRect.drawW * 8e-3);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(glintX - 10, spLeft.y + 16);
        ctx.lineTo(glintX + 12, spLeft.y - 16);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 3; i++) {
          const p = (this.time * 0.55 + i * 0.33) % 1;
          const sx = spLeft.x + spW * (0.2 + i * 0.3);
          const sy = spLeft.y - p * 36;
          ctx.save();
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.65;
          ctx.fillStyle = "#e5cf8e";
          this.drawStar(ctx, sx, sy, 4, 6.5, 2.6);
          ctx.fill();
          ctx.restore();
        }
        const bf1Base = this.bgToScreen(0.14, 0.67);
        const bf2Base = this.bgToScreen(0.86, 0.68);
        this.drawButterfly(
          ctx,
          bf1Base.x + Math.sin(this.time * 1.4) * 32,
          bf1Base.y + Math.cos(this.time * 2.2) * 14,
          "#dfc474",
          this.time * 12
        );
        this.drawButterfly(
          ctx,
          bf2Base.x + Math.cos(this.time * 1.2 + 1) * 30,
          bf2Base.y + Math.sin(this.time * 2 + 1) * 14,
          "#7db389",
          this.time * 11 + 2
        );
      } else if (bgKey === "shop") {
        const win = this.bgToScreen(0.24, 0.36);
        ctx.save();
        const sway = Math.sin(this.time * 0.9) * 14;
        const grad = ctx.createLinearGradient(win.x, win.y - 80, win.x + 120, win.y + 220);
        grad.addColorStop(0, "rgba(248, 242, 214, 0.22)");
        grad.addColorStop(1, "rgba(248, 242, 214, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(win.x - 70, win.y - 70);
        ctx.lineTo(win.x + 60, win.y - 70);
        ctx.lineTo(win.x + 160 + sway, win.y + 240);
        ctx.lineTo(win.x - 10 + sway, win.y + 240);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        const shelfPoints = [
          [0.18, 0.56],
          [0.74, 0.48],
          [0.83, 0.62],
          [0.48, 0.45]
        ];
        shelfPoints.forEach(([u, v], idx) => {
          const pt = this.bgToScreen(u, v);
          const pulse = Math.max(0, Math.sin(this.time * 3.1 + idx * 1.7));
          if (pulse > 0.15) {
            ctx.save();
            ctx.globalAlpha = pulse * 0.58;
            ctx.fillStyle = "#f6efd4";
            this.drawStar(ctx, pt.x, pt.y, 4, 7 * pulse, 2.5 * pulse);
            ctx.fill();
            ctx.restore();
          }
        });
      } else if (bgKey === "home") {
        const win = this.bgToScreen(0.67, 0.34);
        const sway = Math.sin(this.time * 0.8) * 12;
        const grad = ctx.createLinearGradient(win.x, win.y - 90, win.x - 80, win.y + 250);
        grad.addColorStop(0, "rgba(248, 243, 218, 0.24)");
        grad.addColorStop(1, "rgba(248, 243, 218, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(win.x - 95, win.y - 80);
        ctx.lineTo(win.x + 95, win.y - 80);
        ctx.lineTo(win.x + 40 + sway, win.y + 260);
        ctx.lineTo(win.x - 160 + sway, win.y + 260);
        ctx.closePath();
        ctx.fill();
        const plantPts = [
          [0.24, 0.22],
          [0.34, 0.31],
          [0.23, 0.4]
        ];
        plantPts.forEach(([u, v], idx) => {
          const pt = this.bgToScreen(u, v);
          const pulse = Math.max(0, Math.sin(this.time * 2.6 + idx * 2.1));
          if (pulse > 0.2) {
            ctx.globalAlpha = pulse * 0.55;
            ctx.fillStyle = "#efe5b8";
            this.drawStar(ctx, pt.x, pt.y, 4, 6 * pulse, 2.2 * pulse);
            ctx.fill();
          }
        });
      } else if (bgKey === "sorting") {
        for (let i = 0; i < 4; i++) {
          const p = (this.time * 0.42 + i * 0.25) % 1;
          const lx = this.bgRect.ox + this.bgRect.drawW * (0.04 + p * 0.26);
          const ly = this.bgRect.oy + this.bgRect.drawH * (0.14 + p * 0.22);
          const rx = this.bgRect.ox + this.bgRect.drawW * (0.96 - p * 0.26);
          const ry = this.bgRect.oy + this.bgRect.drawH * (0.14 + p * 0.22);
          ctx.fillStyle = "rgba(248, 244, 224, 0.65)";
          ctx.beginPath();
          ctx.arc(lx, ly, 5, 0, Math.PI * 2);
          ctx.arc(rx, ry, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        const g1 = this.bgToScreen(0.26, 0.26);
        const g2 = this.bgToScreen(0.74, 0.26);
        this.drawCartoonGear(ctx, g1.x, g1.y, 18, 7, this.time * 1.8, "#7db389");
        this.drawCartoonGear(ctx, g2.x, g2.y, 18, 7, -this.time * 1.8, "#dda06e");
      } else if (bgKey === "processing") {
        const lamps = [
          [0.295, 0.09],
          [0.36, 0.19],
          [0.64, 0.19],
          [0.705, 0.09]
        ];
        lamps.forEach(([u, v], idx) => {
          const lp = this.bgToScreen(u, v);
          const glowR = 46 + Math.sin(this.time * 2.4 + idx) * 6;
          const g = ctx.createRadialGradient(lp.x, lp.y + 12, 4, lp.x, lp.y + 12, glowR);
          g.addColorStop(0, "rgba(248, 242, 210, 0.34)");
          g.addColorStop(1, "rgba(248, 242, 210, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lp.x, lp.y + 12, glowR, 0, Math.PI * 2);
          ctx.fill();
        });
        const fw = this.bgToScreen(0.21, 0.51);
        const flameBoost = this.conveyor.processEffect?.kind === "incinerate" ? 1.45 : 1;
        const flickerR = (52 + Math.sin(this.time * 9) * 8) * flameBoost;
        const fg = ctx.createRadialGradient(fw.x, fw.y, 6, fw.x, fw.y, flickerR);
        fg.addColorStop(0, "rgba(244, 224, 158, 0.65)");
        fg.addColorStop(0.55, "rgba(218, 146, 90, 0.36)");
        fg.addColorStop(1, "rgba(218, 146, 90, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, flickerR, 0, Math.PI * 2);
        ctx.fill();
        for (let i = -1; i <= 1; i++) {
          const fx = fw.x + i * 20;
          const fy = fw.y + 22;
          const fh = (26 + Math.sin(this.time * 10 + i * 2.1) * 8) * flameBoost;
          ctx.fillStyle = i === 0 ? "#e8d089" : "#d8935c";
          ctx.beginPath();
          ctx.moveTo(fx - 10, fy);
          ctx.quadraticCurveTo(fx - 8 + Math.sin(this.time * 8 + i) * 5, fy - fh * 0.7, fx, fy - fh);
          ctx.quadraticCurveTo(fx + 8 + Math.sin(this.time * 8 + i) * 5, fy - fh * 0.7, fx + 10, fy);
          ctx.closePath();
          ctx.fill();
        }
        const speedMult = this.conveyor.processEffect?.kind === "recycle" ? 3.2 : 1;
        const rg1 = this.bgToScreen(0.8, 0.56);
        const rg2 = this.bgToScreen(0.85, 0.5);
        this.drawCartoonGear(ctx, rg1.x, rg1.y, 20, 8, this.time * 2.2 * speedMult, "#7db389");
        this.drawCartoonGear(ctx, rg2.x, rg2.y, 13, 6, -this.time * 3.1 * speedMult, "#dfc474");
        for (let i = 0; i < 3; i++) {
          const p = (this.time * 0.5 * speedMult + i * 0.33) % 1;
          const pt = this.bgToScreen(0.58 + p * 0.11, 0.57 - p * 0.08);
          ctx.fillStyle = RAINBOW_COLORS[i * 2 % RAINBOW_COLORS.length];
          ctx.strokeStyle = "#6b5b4e";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      if (this.hotspotFlash) {
        const p = this.hotspotFlash.timer / 0.75;
        ctx.save();
        ctx.globalAlpha = p * 0.48;
        const gr = ctx.createRadialGradient(
          this.hotspotFlash.x,
          this.hotspotFlash.y,
          6,
          this.hotspotFlash.x,
          this.hotspotFlash.y,
          75 * (1.2 - p * 0.4)
        );
        gr.addColorStop(0, "#faf7ef");
        gr.addColorStop(0.5, this.hotspotFlash.color);
        gr.addColorStop(1, "rgba(250,247,239,0)");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(this.hotspotFlash.x, this.hotspotFlash.y, 80, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawCartoonCloud(ctx, cx, cy, r) {
      ctx.save();
      ctx.fillStyle = "rgba(250, 248, 242, 0.78)";
      const puffs = [
        { x: cx, y: cy, rad: r * 0.55 },
        { x: cx - r * 0.45, y: cy + r * 0.12, rad: r * 0.4 },
        { x: cx + r * 0.48, y: cy + r * 0.12, rad: r * 0.42 }
      ];
      for (const p of puffs) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    drawButterfly(ctx, x, y, color, flapPhase) {
      const flap = Math.abs(Math.sin(flapPhase));
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-5 * flap - 2, -2, 6 * flap + 2, 5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(5 * flap + 2, -2, 6 * flap + 2, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#6b5b4e";
      ctx.beginPath();
      ctx.ellipse(0, 0, 2, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawCartoonGear(ctx, cx, cy, radius, teeth, angle, fillColor) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const r = i % 2 === 0 ? radius : radius * 0.76;
        const a = i * Math.PI / teeth;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8f4e3";
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawReuseMagicAura() {
      const ctx = this.ctx;
      const p = this.reuseMagicTimer / 1.4;
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 1.4);
      ctx.globalAlpha = Math.min(0.36, p * 0.45);
      for (let i = 0; i < 12; i++) {
        const a = Math.PI * 2 * i / 12;
        ctx.fillStyle = RAINBOW_COLORS[i % RAINBOW_COLORS.length];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, Math.min(this.width, this.height) * 0.42, a, a + 0.16);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    drawAmbientSparkles() {
      const ctx = this.ctx;
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const x = (i * 197 + this.time * 18) % (this.width + 60) - 30;
        const y = 60 + Math.sin(this.time * 1.4 + i * 1.3) * 35 + i % 3 * 70;
        const alpha = 0.16 + 0.12 * Math.sin(this.time * 2.5 + i);
        ctx.fillStyle = `rgba(248, 242, 212, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x, y, 4 + i % 3 * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // ---------- CONVEYOR BELT, SORTING ARMS & BOUNCY ITEMS ----------
    drawConveyorBelt() {
      const ctx = this.ctx;
      const beltY = this.height * 0.51;
      const beltH = Math.max(46, Math.min(68, this.height * 0.092));
      const beltX = this.width * 0.06;
      const beltW = this.width * 0.88;
      const radius = beltH * 0.48;
      const isFever = this.conveyor.combo >= 3;
      ctx.save();
      if (this.conveyor.combo >= 2) {
        const streakRatio = Math.min(1, (this.conveyor.combo - 1) / 4);
        const trailW = isFever ? beltW : beltW * (0.4 + 0.6 * streakRatio);
        const trailX = beltX + (beltW - trailW) * 0.5;
        const pulse = Math.sin(this.time * (isFever ? 8 : 6)) * (isFever ? 6 : 4);
        const rainbowGrad = ctx.createLinearGradient(trailX, beltY, trailX + trailW, beltY);
        RAINBOW_COLORS.forEach((c, idx) => {
          const shifted = (idx / (RAINBOW_COLORS.length - 1) + (isFever ? this.time * 0.3 % 1 : 0)) % 1;
          rainbowGrad.addColorStop(shifted, c);
        });
        ctx.globalAlpha = isFever ? 0.42 + 0.1 * Math.sin(this.time * 6) : 0.32 + 0.1 * Math.sin(this.time * 5);
        ctx.fillStyle = rainbowGrad;
        this.roundRect(ctx, trailX - 14, beltY - 22 - pulse * 0.4, trailW + 28, beltH + 44 + pulse * 0.8, radius + 16);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = "#6b5b4e";
      const legW = 18;
      const legH = 54;
      const leg1X = beltX + beltW * 0.16;
      const leg2X = beltX + beltW * 0.82;
      ctx.fillRect(leg1X, beltY + beltH - 4, legW, legH);
      ctx.fillRect(leg2X, beltY + beltH - 4, legW, legH);
      const gearSpeed = isFever ? 5.8 : 3.4;
      this.drawCartoonGear(ctx, leg1X + legW * 0.5, beltY + beltH + 20, 16, 7, this.time * gearSpeed, "#dda06e");
      this.drawCartoonGear(ctx, leg2X + legW * 0.5, beltY + beltH + 20, 16, 7, -this.time * gearSpeed, "#7db389");
      ctx.fillStyle = isFever ? "#e8d494" : "#dec476";
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 4;
      this.roundRect(ctx, beltX, beltY, beltW, beltH, radius);
      ctx.fill();
      ctx.stroke();
      const pad = 8;
      ctx.save();
      this.roundRect(ctx, beltX + pad, beltY + pad, beltW - pad * 2, beltH - pad * 2, radius - 6);
      ctx.clip();
      ctx.fillStyle = this.conveyor.cleanedSparkle ? "#6ea87f" : "#5f6b75";
      ctx.fillRect(beltX + pad, beltY + pad, beltW - pad * 2, beltH - pad * 2);
      for (let x = beltX - 48 + this.beltOffset; x < beltX + beltW + 48; x += 48) {
        ctx.fillStyle = this.conveyor.cleanedSparkle ? "#8bc29a" : "#707d88";
        ctx.fillRect(x, beltY + pad, 18, beltH - pad * 2);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(x, beltY + pad, 5, beltH - pad * 2);
      }
      if (this.conveyor.mode === "sort" && !this.conveyor.cleanedSparkle) {
        const nzLeft = this.width * 0.36;
        const nzRight = this.width * 0.64;
        const inNice = this.conveyor.currentSpriteKey !== null && this.conveyor.itemX >= 0.36 && this.conveyor.itemX <= 0.64;
        ctx.fillStyle = inNice ? "rgba(232, 212, 148, 0.36)" : "rgba(232, 212, 148, 0.14)";
        ctx.fillRect(nzLeft, beltY + pad, nzRight - nzLeft, beltH - pad * 2);
        ctx.strokeStyle = inNice ? "#e8d494" : "rgba(232, 212, 148, 0.5)";
        ctx.lineWidth = inNice ? 3 : 2;
        ctx.setLineDash([7, 5]);
        ctx.strokeRect(nzLeft, beltY + pad + 2, nzRight - nzLeft, beltH - pad * 2 - 4);
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = isFever ? "rgba(250, 247, 239, 0.85)" : "rgba(244, 234, 186, 0.72)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let x = beltX - 48 + this.beltOffset; x < beltX + beltW + 48; x += 96) {
        const cy = beltY + beltH * 0.5;
        ctx.beginPath();
        ctx.moveTo(x - 6, cy - 8);
        ctx.lineTo(x + 6, cy);
        ctx.lineTo(x - 6, cy + 8);
        ctx.stroke();
      }
      ctx.restore();
      if (this.conveyor.mode === "sort" && !this.conveyor.cleanedSparkle) {
        const inNice = this.conveyor.currentSpriteKey !== null && this.conveyor.itemX >= 0.36 && this.conveyor.itemX <= 0.64;
        const badgeW = 132;
        const badgeH = 24;
        const bx = this.width * 0.5 - badgeW * 0.5;
        const by = beltY + beltH + 6;
        ctx.fillStyle = inNice ? "#edd896" : "rgba(249, 246, 238, 0.92)";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 2.5;
        this.roundRect(ctx, bx, by, badgeW, badgeH, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#3e332a";
        ctx.font = '900 12px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(inNice ? "\u2728 \u30CA\u30A4\u30B9\u30BE\u30FC\u30F3\uFF01" : "\u2B50 \u30CA\u30A4\u30B9\u30BE\u30FC\u30F3", this.width * 0.5, by + badgeH * 0.5 + 1);
      }
      if (this.conveyor.mode === "sort") {
        const bump = Math.sin(this.conveyor.stopperBounce * Math.PI * 2) * 8 * this.conveyor.stopperBounce;
        const stopX = this.width * 0.84 + bump;
        const stopY = beltY - 46;
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(stopX + 16, stopY + 22);
        ctx.lineTo(stopX + 26 - bump * 0.4, stopY + 14);
        ctx.lineTo(stopX + 34 - bump * 0.6, stopY + 30);
        ctx.lineTo(stopX + 42, stopY + 22);
        ctx.stroke();
        ctx.fillStyle = this.conveyor.itemState === "stopped" ? "#dec476" : "#dda06e";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3;
        this.roundRect(ctx, stopX, stopY, 18, 46, 8);
        ctx.fill();
        ctx.stroke();
      }
      const rollerR = beltH * 0.29;
      const rollerSpin = this.time * (isFever ? 7.2 : 4.5);
      const drawRoller = (cx, cy) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rollerSpin);
        ctx.fillStyle = "#f5eed8";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, rollerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-rollerR * 0.65, 0);
        ctx.lineTo(rollerR * 0.65, 0);
        ctx.moveTo(0, -rollerR * 0.65);
        ctx.lineTo(0, rollerR * 0.65);
        ctx.stroke();
        ctx.fillStyle = "#d88c56";
        ctx.beginPath();
        ctx.arc(0, 0, rollerR * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawRoller(beltX + radius, beltY + beltH * 0.5);
      drawRoller(beltX + beltW - radius, beltY + beltH * 0.5);
      if (this.conveyor.resourcesCollected > 0 && this.screen === "mission4") {
        const count = Math.min(10, this.conveyor.resourcesCollected);
        for (let i = 0; i < count; i++) {
          const gx = beltX + beltW - 28 - i * 24;
          const gy = beltY - 16 + Math.sin(this.time * 4.5 + i * 0.6) * 4;
          ctx.fillStyle = RAINBOW_COLORS[i % RAINBOW_COLORS.length];
          ctx.strokeStyle = "#6b5b4e";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(gx, gy, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    drawSortingArms() {
      const ctx = this.ctx;
      const beltY = this.height * 0.51;
      const drawArm = (side, swing) => {
        const isLeft = side === "left";
        const baseX = isLeft ? this.width * 0.13 : this.width * 0.87;
        const baseY = beltY - 62;
        const idleWave = Math.sin(this.time * 2.8 + (isLeft ? 0 : Math.PI)) * 0.12;
        const reach = Math.sin(swing * Math.PI) * 0.68;
        const angle = (isLeft ? 0.35 : -0.35) + idleWave + (isLeft ? reach : -reach);
        ctx.save();
        ctx.translate(baseX, baseY);
        ctx.fillStyle = "#f5eed8";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.rotate(angle);
        ctx.fillStyle = isLeft ? "#7db389" : "#dda06e";
        this.roundRect(ctx, -6, 0, 12, 42, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isLeft ? "#edf5ee" : "#f7ede2";
        ctx.beginPath();
        ctx.arc(0, 44, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawArm("left", this.armSwingLeft);
      drawArm("right", this.armSwingRight);
    }
    drawConveyorItem() {
      const ctx = this.ctx;
      const beltY = this.height * 0.51;
      if (this.conveyor.mode === "sort" && this.conveyor.nextSpriteKey && this.conveyor.itemX > 0.28) {
        const nextImg = this.images.get(`sprite:${this.conveyor.nextSpriteKey}`);
        if (nextImg && nextImg.complete && nextImg.naturalWidth > 0) {
          const previewAlpha = Math.min(0.72, (this.conveyor.itemX - 0.28) * 2.4);
          const px = this.width * 0.13;
          const pSize = Math.max(58, Math.min(92, this.height * 0.125));
          const pScale = pSize / Math.max(nextImg.naturalWidth, nextImg.naturalHeight);
          const pdw = nextImg.naturalWidth * pScale;
          const pdh = nextImg.naturalHeight * pScale;
          const pbob = Math.sin(this.time * 5.2 + 1.2) * 3;
          ctx.save();
          ctx.globalAlpha = previewAlpha;
          ctx.translate(px, beltY - pdh * 0.42 + pbob);
          ctx.rotate(Math.sin(this.time * 3.5) * 0.05);
          ctx.drawImage(nextImg, -pdw * 0.5, -pdh * 0.5, pdw, pdh);
          ctx.restore();
        }
      }
      const key = this.conveyor.currentSpriteKey;
      if (!key) return;
      const img = this.images.get(`sprite:${key}`);
      if (!img || !img.complete || img.naturalWidth === 0) return;
      let x;
      let rot = Math.sin(this.time * 5.5) * 0.075;
      let sx = 1 + Math.sin(this.time * 6) * 0.04;
      let sy = 1 - Math.sin(this.time * 6) * 0.04;
      let extraHop = 0;
      if (this.conveyor.mode === "sort") {
        x = this.width * this.conveyor.itemX;
        if (this.conveyor.itemState === "riding") {
          extraHop = Math.abs(Math.sin(this.time * 7.5)) * 10;
          rot = Math.sin(this.time * 7.5) * 0.09;
        } else if (this.conveyor.itemState === "stopped") {
          const b = this.conveyor.stopperBounce;
          sx = 1 - b * 0.14;
          sy = 1 + b * 0.14;
          rot = Math.sin(this.time * 4) * 0.04;
        } else if (this.conveyor.itemState === "looping") {
          const loopNorm = Math.max(0, Math.min(1, (this.conveyor.itemX - 0.16) / (0.77 - 0.16)));
          extraHop = Math.sin(loopNorm * Math.PI) * 56;
          rot = -0.18;
        }
      } else {
        const p = this.conveyor.itemEnterProgress;
        const t = this.easeOutBack(p);
        const startX = this.width * 0.15;
        const centerX = this.width * 0.5;
        x = startX + (centerX - startX) * t;
        if (p < 1) {
          const hop = Math.sin(p * Math.PI);
          sx = 1 - hop * 0.12;
          sy = 1 + hop * 0.15;
          rot += (1 - p) * -0.18;
          extraHop = hop * 24;
        }
      }
      if (this.conveyor.shakeTimer > 0) {
        const s = this.conveyor.shakeTimer * 38;
        x += Math.sin(s) * 15;
        rot = Math.sin(s) * 0.17;
        sx = 1.08;
        sy = 0.92;
      }
      const itemSize = Math.max(92, Math.min(156, this.height * 0.215));
      const scale = itemSize / Math.max(img.naturalWidth, img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const bob = Math.sin(this.time * 4.5) * 4 - extraHop;
      const y = beltY - dh * 0.44 + bob;
      ctx.save();
      const shadowScale = Math.max(0.55, 1 - Math.max(0, -bob) * 0.011);
      ctx.fillStyle = "rgba(40, 30, 20, 0.2)";
      ctx.beginPath();
      ctx.ellipse(x, beltY + 10, dw * 0.36 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      if (this.conveyor.mode === "sort" && this.conveyor.itemX >= 0.36 && this.conveyor.itemX <= 0.64) {
        const glowR = itemSize * 0.56;
        const g = ctx.createRadialGradient(x, y, 8, x, y, glowR);
        g.addColorStop(0, "rgba(238, 224, 158, 0.4)");
        g.addColorStop(1, "rgba(238, 224, 158, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(sx, sy);
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    }
    drawProcessEffect() {
      const eff = this.conveyor.processEffect;
      if (!eff) return;
      const p = eff.timer / eff.duration;
      const ctx = this.ctx;
      ctx.save();
      if (eff.kind === "incinerate") {
        const cx = this.width * 0.22;
        const cy = this.height * 0.46;
        const r = 68 + Math.sin(p * Math.PI) * 38;
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
        grad.addColorStop(0, "rgba(244, 228, 166, 0.85)");
        grad.addColorStop(0.55, "rgba(216, 140, 86, 0.52)");
        grad.addColorStop(1, "rgba(216, 140, 86, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        const shrink = Math.max(0.18, 1 - p * 0.78);
        const barW = 94 * shrink;
        ctx.fillStyle = "#f8f4e3";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3;
        this.roundRect(ctx, cx - barW * 0.5, cy - 16, barW, 32, 10);
        ctx.fill();
        ctx.stroke();
      } else {
        const cx = this.width * 0.78;
        const cy = this.height * 0.44;
        const r = 78 + Math.sin(p * Math.PI) * 40;
        const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, r);
        grad.addColorStop(0, "rgba(218, 240, 222, 0.88)");
        grad.addColorStop(0.6, "rgba(91, 154, 107, 0.45)");
        grad.addColorStop(1, "rgba(91, 154, 107, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        const goodsImg = this.images.get("sprite:recycled_goods");
        if (goodsImg && goodsImg.complete && goodsImg.naturalWidth > 0) {
          const popScale = this.easeOutBack(Math.min(1, p * 1.8));
          const size = 134 * popScale;
          const bob = Math.sin(this.time * 8) * 4;
          ctx.save();
          ctx.translate(cx, cy + bob);
          ctx.rotate(Math.sin(this.time * 5) * 0.08);
          ctx.drawImage(goodsImg, -size * 0.5, -size * 0.5, size, size);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    // ---------- MINI-GAME A: PET BOTTLE PREP STAGE ----------
    drawPetPrepStage() {
      const ctx = this.ctx;
      const pp = this.petPrep;
      const cx = this.width * 0.5;
      const cy = this.height * 0.52;
      const s = Math.max(145, Math.min(230, this.height * 0.32));
      const themes = [
        {
          name: "\u304A\u3061\u3083",
          capColor: "#5b9a6b",
          capStripe: "#3d704b",
          labelMain: "#7db389",
          labelAccent: "#f5ecc8",
          stainColor: "rgba(136, 166, 82, 0.45)"
        },
        {
          name: "\u30B8\u30E5\u30FC\u30B9",
          capColor: "#d88c56",
          capStripe: "#a86030",
          labelMain: "#e0a274",
          labelAccent: "#f7eed2",
          stainColor: "rgba(216, 148, 80, 0.45)"
        },
        {
          name: "\u30B5\u30A4\u30C0\u30FC",
          capColor: "#639eb5",
          capStripe: "#44758a",
          labelMain: "#80b4c9",
          labelAccent: "#e6f0f5",
          stainColor: "rgba(99, 158, 181, 0.38)"
        }
      ];
      const theme = themes[pp.bottleIndex % themes.length];
      ctx.save();
      ctx.fillStyle = "rgba(249, 246, 238, 0.94)";
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 4;
      this.roundRect(ctx, cx - s * 1.12, cy + s * 0.42, s * 2.24, 34, 17);
      ctx.fill();
      ctx.stroke();
      if (pp.cleanVisual >= 95 || pp.step >= 3) {
        const r = s * (0.82 + Math.sin(this.time * 6) * 0.06);
        const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, r);
        grad.addColorStop(0, "rgba(216, 238, 244, 0.8)");
        grad.addColorStop(0.55, "rgba(125, 179, 137, 0.32)");
        grad.addColorStop(1, "rgba(125, 179, 137, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (pp.step === 2 && (!pp.waterPoured || pp.waterPourTimer > 0)) {
        const fY = cy - s * 0.68;
        ctx.save();
        ctx.fillStyle = "#dce8ee";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3.5;
        this.roundRect(ctx, cx - 14, fY - 38, 28, 34, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#80b4c9";
        this.roundRect(ctx, cx - 22, fY - 10, 44, 14, 7);
        ctx.fill();
        ctx.stroke();
        if (pp.waterPourTimer > 0) {
          const streamW = 10 + Math.sin(this.time * 28) * 2.5;
          const grad = ctx.createLinearGradient(cx, fY + 4, cx, cy + s * 0.25);
          grad.addColorStop(0, "rgba(148, 200, 218, 0.9)");
          grad.addColorStop(1, "rgba(99, 158, 181, 0.6)");
          ctx.fillStyle = grad;
          ctx.fillRect(cx - streamW * 0.5, fY + 4, streamW, s * 0.85);
          ctx.fillStyle = "rgba(250, 248, 242, 0.72)";
          ctx.fillRect(cx - streamW * 0.2, fY + 10 + this.time * 180 % 40, 3, 18);
        } else {
          const dropY = fY + 12 + Math.sin(this.time * 6) * 4;
          ctx.fillStyle = "#79aec4";
          ctx.strokeStyle = "#6b5b4e";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx, dropY - 9);
          ctx.quadraticCurveTo(cx + 9, dropY + 3, cx, dropY + 9);
          ctx.quadraticCurveTo(cx - 9, dropY + 3, cx, dropY - 9);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
      const enterT = this.easeOutBack(pp.enterProgress);
      const exitX = pp.exitProgress * this.width * 0.45;
      const shakeShiftX = Math.sin(pp.shakeImpulse * Math.PI * 3) * 18 * pp.shakeImpulse * pp.shakeDir;
      const shakeRot = Math.sin(pp.shakeImpulse * Math.PI * 3) * 0.22 * pp.shakeImpulse * pp.shakeDir;
      const wiggle = pp.wiggleTimer > 0 ? Math.sin(pp.wiggleTimer * 36) * 0.1 : 0;
      const bob = pp.step === 3 || pp.step === 4 ? 0 : Math.sin(this.time * 3.8) * 4;
      const sq = pp.squashVisual;
      const scaleX = enterT * (1 + sq * 0.3);
      const scaleY = enterT * (1 - sq * 0.22);
      const squashOffsetY = sq * s * 0.09;
      const bw = s * 0.46;
      const bh = s * 0.66;
      const neckW = bw * 0.34;
      const neckH = s * 0.14;
      const bodyTop = -bh * 0.35;
      const bodyBot = bh * 0.65;
      ctx.save();
      ctx.translate(cx + exitX + shakeShiftX, cy + bob + squashOffsetY);
      ctx.globalAlpha = Math.max(0, 1 - pp.exitProgress * 0.9);
      ctx.rotate(wiggle + shakeRot);
      ctx.scale(scaleX, scaleY);
      const traceBottlePath = () => {
        ctx.beginPath();
        ctx.moveTo(-neckW * 0.5, bodyTop - neckH);
        ctx.lineTo(neckW * 0.5, bodyTop - neckH);
        ctx.lineTo(neckW * 0.5, bodyTop - neckH * 0.35);
        ctx.quadraticCurveTo(bw * 0.48, bodyTop - neckH * 0.1, bw * 0.5, bodyTop + bh * 0.14);
        ctx.lineTo(bw * 0.5, bodyBot - 16);
        ctx.quadraticCurveTo(bw * 0.5, bodyBot, bw * 0.34, bodyBot);
        ctx.lineTo(-bw * 0.34, bodyBot);
        ctx.quadraticCurveTo(-bw * 0.5, bodyBot, -bw * 0.5, bodyBot - 16);
        ctx.lineTo(-bw * 0.5, bodyTop + bh * 0.14);
        ctx.quadraticCurveTo(-bw * 0.48, bodyTop - neckH * 0.1, -neckW * 0.5, bodyTop - neckH * 0.35);
        ctx.closePath();
      };
      traceBottlePath();
      const bottleGrad = ctx.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
      bottleGrad.addColorStop(0, "rgba(224, 238, 244, 0.92)");
      bottleGrad.addColorStop(0.32, "rgba(250, 249, 245, 0.96)");
      bottleGrad.addColorStop(0.75, "rgba(216, 234, 242, 0.88)");
      bottleGrad.addColorStop(1, "rgba(194, 220, 232, 0.92)");
      ctx.fillStyle = bottleGrad;
      ctx.fill();
      ctx.save();
      traceBottlePath();
      ctx.clip();
      const dirtAlpha = Math.max(0, 1 - pp.cleanVisual / 100);
      if (dirtAlpha > 0.02) {
        ctx.fillStyle = theme.stainColor;
        ctx.globalAlpha = dirtAlpha;
        const spots = [
          [-bw * 0.22, bodyBot - 22, 13],
          [bw * 0.18, bodyBot - 36, 11],
          [-bw * 0.08, bodyBot - 52, 9],
          [bw * 0.24, bodyBot - 14, 10],
          [-bw * 0.26, bodyBot - 44, 8]
        ];
        for (const [sx, sy, sr] of spots) {
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (pp.waterLevel > 0.02) {
        const waterH = bh * pp.waterLevel;
        const waterTopY = bodyBot - waterH;
        const sloshTilt = Math.sin(this.time * 12 + pp.shakeImpulse * 8) * (7 + pp.shakeImpulse * 22) * pp.shakeDir;
        const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, bodyBot);
        waterGrad.addColorStop(0, "rgba(148, 200, 218, 0.76)");
        waterGrad.addColorStop(1, "rgba(99, 158, 181, 0.84)");
        ctx.fillStyle = waterGrad;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.6, bodyBot + 10);
        ctx.lineTo(-bw * 0.6, waterTopY - sloshTilt);
        ctx.quadraticCurveTo(0, waterTopY + Math.sin(this.time * 16) * (6 + pp.shakeImpulse * 10), bw * 0.6, waterTopY + sloshTilt);
        ctx.lineTo(bw * 0.6, bodyBot + 10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(250, 248, 242, 0.82)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.55, waterTopY - sloshTilt);
        ctx.quadraticCurveTo(0, waterTopY + Math.sin(this.time * 16) * (6 + pp.shakeImpulse * 10), bw * 0.55, waterTopY + sloshTilt);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const bx = Math.sin(this.time * 3.2 + i * 1.9) * bw * 0.32;
          const by = bodyBot - 12 - (this.time * 42 + i * 23) % Math.max(20, waterH - 8);
          ctx.fillStyle = "rgba(250, 248, 242, 0.78)";
          ctx.beginPath();
          ctx.arc(bx, by, 3.5 + i % 3 * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = "rgba(130, 170, 190, 0.42)";
      ctx.lineWidth = 2.5;
      for (let r = 0; r < 3; r++) {
        const ry = bodyTop + bh * (0.28 + r * 0.22);
        ctx.beginPath();
        ctx.moveTo(-bw * 0.42, ry);
        ctx.lineTo(bw * 0.42, ry);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(255, 253, 248, 0.6)";
      this.roundRect(ctx, -bw * 0.36, bodyTop + bh * 0.16, bw * 0.14, bh * 0.72, 6);
      ctx.fill();
      if (sq > 0.15) {
        ctx.strokeStyle = "rgba(107, 91, 78, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.38, bodyTop + bh * 0.38);
        ctx.lineTo(-bw * 0.12, bodyTop + bh * 0.52);
        ctx.lineTo(bw * 0.14, bodyTop + bh * 0.36);
        ctx.lineTo(bw * 0.36, bodyTop + bh * 0.54);
        ctx.stroke();
      }
      ctx.restore();
      traceBottlePath();
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 3.8;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.strokeStyle = "#8aa4b2";
      ctx.lineWidth = 2.5;
      for (let t = 0; t < 2; t++) {
        const ty = bodyTop - neckH + 6 + t * 7;
        ctx.beginPath();
        ctx.moveTo(-neckW * 0.48, ty);
        ctx.lineTo(neckW * 0.48, ty + 2);
        ctx.stroke();
      }
      if (pp.labelFlyProgress < 0.99) {
        const peel = pp.labelPeelVisual;
        const fly = pp.labelFlyProgress;
        const labelY = bodyTop + bh * 0.28;
        const labelH = bh * 0.36;
        const fullW = bw + 4;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - fly);
        const remainRatio = Math.max(0, 1 - peel);
        if (remainRatio > 0.04) {
          const remainW = fullW * remainRatio;
          ctx.fillStyle = theme.labelMain;
          ctx.strokeStyle = "#6b5b4e";
          ctx.lineWidth = 3;
          this.roundRect(ctx, -fullW * 0.5, labelY, remainW, labelH, 6);
          ctx.fill();
          ctx.stroke();
          ctx.save();
          this.roundRect(ctx, -fullW * 0.5, labelY, remainW, labelH, 6);
          ctx.clip();
          ctx.fillStyle = theme.labelAccent;
          ctx.fillRect(-fullW * 0.5, labelY + labelH * 0.25, fullW, labelH * 0.5);
          ctx.fillStyle = "#3e332a";
          ctx.font = `900 ${Math.round(s * 0.095)}px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(theme.name, 0, labelY + labelH * 0.52);
          ctx.restore();
          if (pp.step === 1) {
            const tearX = -fullW * 0.5 + remainW;
            ctx.strokeStyle = "#f2e6b8";
            ctx.lineWidth = 3;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(tearX, labelY + 2);
            ctx.lineTo(tearX, labelY + labelH - 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
        if (peel > 0.05) {
          const curlStartX = -fullW * 0.5 + fullW * remainRatio + fly * s * 0.65;
          const curlW = Math.min(fullW * 0.55, fullW * peel * 0.65);
          ctx.save();
          ctx.translate(curlStartX, labelY + labelH * 0.5 - fly * 28);
          ctx.rotate(0.18 + peel * 0.35 + fly * 1.1);
          ctx.fillStyle = "#f9f6ee";
          ctx.strokeStyle = "#6b5b4e";
          ctx.lineWidth = 2.8;
          this.roundRect(ctx, 0, -labelH * 0.48, curlW, labelH * 0.96, 6);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
      if (pp.capFlyProgress < 0.99) {
        const spin = pp.capSpinVisual;
        const fly = pp.capFlyProgress;
        ctx.save();
        const capW = neckW * 1.32;
        const capH = 22;
        const liftY = -spin * 12;
        const flyX = fly * s * 0.68;
        const flyY = -Math.sin(fly * Math.PI) * 85 - fly * 35;
        ctx.translate(flyX, bodyTop - neckH - 4 + liftY + flyY);
        ctx.rotate(fly > 0 ? fly * Math.PI * 4 : Math.sin(spin * Math.PI * 3) * 0.14);
        ctx.globalAlpha = Math.max(0, 1 - fly * 0.85);
        ctx.fillStyle = theme.capColor;
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3;
        this.roundRect(ctx, -capW * 0.5, -capH * 0.5, capW, capH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = theme.capStripe;
        ctx.lineWidth = 2.2;
        const ridgeShift = spin * 18 % 8;
        for (let rx = -capW * 0.35 + ridgeShift; rx <= capW * 0.35; rx += 8) {
          ctx.beginPath();
          ctx.moveTo(rx, -capH * 0.32);
          ctx.lineTo(rx, capH * 0.32);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (pp.cleanVisual >= 95 || pp.step >= 3) {
        for (let i = 0; i < 4; i++) {
          const a = this.time * 2.8 + Math.PI * 2 * i / 4;
          const sx = Math.cos(a) * bw * 0.85;
          const sy = Math.sin(a) * bh * 0.55;
          ctx.fillStyle = i % 2 === 0 ? "#e8d494" : "#faf7ef";
          this.drawStar(ctx, sx, sy, 4, 10, 3.8);
          ctx.fill();
        }
      }
      ctx.restore();
      if (pp.step === 2 && pp.waterPoured) {
        const meterX = cx + s * 0.64;
        const meterTop = cy - s * 0.34;
        const meterH = s * 0.68;
        const meterW = 28;
        const fillRatio = Math.max(0, Math.min(1, pp.cleanVisual / 100));
        ctx.save();
        ctx.fillStyle = "rgba(249, 246, 238, 0.95)";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3;
        this.roundRect(ctx, meterX, meterTop, meterW, meterH, 14);
        ctx.fill();
        ctx.stroke();
        if (fillRatio > 0.02) {
          const fh = (meterH - 8) * fillRatio;
          const mg = ctx.createLinearGradient(0, meterTop + meterH, 0, meterTop);
          mg.addColorStop(0, "#79aec4");
          mg.addColorStop(0.6, "#7db389");
          mg.addColorStop(1, "#e5cf8e");
          ctx.fillStyle = mg;
          this.roundRect(ctx, meterX + 4, meterTop + meterH - 4 - fh, meterW - 8, fh, 10);
          ctx.fill();
        }
        ctx.font = '900 13px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif';
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#faf7ef";
        ctx.strokeText("\u30D4\u30AB\u30D4\u30AB", meterX + meterW * 0.5, meterTop - 10);
        ctx.strokeText(`${Math.round(pp.cleanVisual)}%`, meterX + meterW * 0.5, meterTop + meterH + 16);
        ctx.fillStyle = "#3e332a";
        ctx.fillText("\u30D4\u30AB\u30D4\u30AB", meterX + meterW * 0.5, meterTop - 10);
        ctx.fillText(`${Math.round(pp.cleanVisual)}%`, meterX + meterW * 0.5, meterTop + meterH + 16);
        ctx.restore();
      }
      if (pp.step < 4) {
        const pulse = 1 + Math.sin(this.time * 7) * 0.14;
        const arrowBob = Math.sin(this.time * 7.5) * 6;
        const targetX = pp.step === 0 ? cx : pp.step === 1 ? cx + bw * 0.45 : pp.step === 2 && !pp.waterPoured ? cx : cx;
        const targetY = pp.step === 0 ? cy - bh * 0.52 : pp.step === 1 ? cy + bh * 0.06 : pp.step === 2 && !pp.waterPoured ? cy - s * 0.68 : cy + bh * 0.05;
        ctx.save();
        ctx.strokeStyle = "#d88c56";
        ctx.lineWidth = 3.5;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 22 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#d88c56";
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (pp.step === 0 || pp.step === 3 || pp.step === 2 && !pp.waterPoured) {
          const ay = targetY - 34 + arrowBob;
          ctx.moveTo(targetX, ay + 12);
          ctx.lineTo(targetX - 12, ay - 6);
          ctx.lineTo(targetX + 12, ay - 6);
        } else {
          const ax = targetX + 34 + arrowBob;
          ctx.moveTo(ax - 12, targetY);
          ctx.lineTo(ax + 8, targetY - 11);
          ctx.lineTo(ax + 8, targetY + 11);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    // ---------- MINI-GAME B: CRANE CATCH STAGE ----------
    drawCraneStage() {
      const ctx = this.ctx;
      const railY = this.height * 0.28;
      const pitY = this.height * 0.63;
      const trolleyPx = this.crane.trolleyX * this.width;
      const cableLen = 36 + this.crane.dropDepth * (pitY - railY - 76);
      const clawY = railY + cableLen;
      ctx.save();
      ctx.fillStyle = "#dec476";
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 3.8;
      this.roundRect(ctx, this.width * 0.08, railY - 10, this.width * 0.84, 18, 9);
      ctx.fill();
      ctx.stroke();
      for (const item of this.crane.pitItems) {
        if (item.collected) continue;
        const img = this.images.get(`sprite:${item.spriteKey}`);
        if (!img || !img.complete || img.naturalWidth === 0) continue;
        const ix = item.nx * this.width;
        const iy = pitY + Math.sin(this.time * 3.2 + item.phase) * 4;
        const itemSize = Math.max(66, Math.min(104, this.height * 0.145));
        const scale = itemSize / Math.max(img.naturalWidth, img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.fillStyle = "rgba(40, 30, 20, 0.18)";
        ctx.beginPath();
        ctx.ellipse(ix, pitY + dh * 0.44, dw * 0.34, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(img, ix - dw * 0.5, iy - dh * 0.5, dw, dh);
      }
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(trolleyPx, railY + 8);
      ctx.lineTo(trolleyPx, clawY);
      ctx.stroke();
      ctx.fillStyle = "#d88c56";
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 3.2;
      this.roundRect(ctx, trolleyPx - 28, railY - 18, 56, 30, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f5eed8";
      ctx.beginPath();
      ctx.arc(trolleyPx - 14, railY - 2, 6, 0, Math.PI * 2);
      ctx.arc(trolleyPx + 14, railY - 2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const wobble = this.crane.wobbleTimer > 0 ? Math.sin(this.crane.wobbleTimer * 36) * 0.22 : Math.sin(this.time * 3.5) * 0.04;
      ctx.save();
      ctx.translate(trolleyPx, clawY);
      ctx.rotate(wobble);
      if (this.crane.heldItem) {
        const img = this.images.get(`sprite:${this.crane.heldItem.spriteKey}`);
        if (img && img.complete && img.naturalWidth > 0) {
          const size = Math.max(76, Math.min(118, this.height * 0.165));
          const sc = size / Math.max(img.naturalWidth, img.naturalHeight);
          const dw = img.naturalWidth * sc;
          const dh = img.naturalHeight * sc;
          ctx.drawImage(img, -dw * 0.5, 16, dw, dh);
        }
      }
      ctx.fillStyle = "#dec476";
      ctx.strokeStyle = "#6b5b4e";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const spread = 0.22 + this.crane.clawOpen * 0.58;
      const drawProng = (dir) => {
        ctx.save();
        ctx.rotate(dir * spread);
        ctx.strokeStyle = "#6b5b4e";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.lineTo(dir * 20, 26);
        ctx.lineTo(dir * 10, 46);
        ctx.stroke();
        ctx.strokeStyle = "#e8d494";
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      };
      drawProng(-1);
      drawProng(1);
      ctx.restore();
      ctx.restore();
    }
    drawFlyingItems() {
      const ctx = this.ctx;
      for (const f of this.flyingItems) {
        const img = this.images.get(`sprite:${f.spriteKey}`);
        if (!img || !img.complete || img.naturalWidth === 0) continue;
        const t = Math.min(1, f.progress);
        const x = f.startX + (f.targetX - f.startX) * t;
        const arc = Math.sin(t * Math.PI) * 115;
        const y = f.startY + (f.targetY - f.startY) * t - arc;
        const s = 1 - t * 0.42;
        const size = 118 * s;
        const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * Math.PI * 1.35);
        const stretch = 1 + Math.sin(t * Math.PI) * 0.14;
        ctx.scale(stretch, 1 / stretch);
        ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      }
    }
    drawRings() {
      const ctx = this.ctx;
      for (const r of this.rings) {
        const alpha = Math.max(0, 1 - r.life / r.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha * 0.62;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4.5 * alpha + 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawParticles() {
      const ctx = this.ctx;
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = p.shape === "smoke" ? alpha * 0.55 : alpha * 0.86;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "star") {
          this.drawStar(ctx, 0, 0, 5, p.size, p.size * 0.46);
          ctx.fill();
          ctx.strokeStyle = "#6b5b4e";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else if (p.shape === "confetti") {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else if (p.shape === "bubble") {
          ctx.fillStyle = "rgba(216, 236, 244, 0.55)";
          ctx.strokeStyle = "#79aec4";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#faf8f2";
          ctx.beginPath();
          ctx.arc(-p.size * 0.16, -p.size * 0.16, p.size * 0.14, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "smoke") {
          ctx.fillStyle = "#faf8f2";
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    drawFloatingTexts() {
      const ctx = this.ctx;
      for (const ft of this.floatingTexts) {
        const p = ft.life / ft.maxLife;
        const alpha = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3);
        const pop = p < 0.18 ? 0.65 + p / 0.18 * 0.5 : 1.15 - Math.min(0.15, (p - 0.18) * 0.5);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(ft.x, ft.y);
        ctx.scale(ft.scale * pop, ft.scale * pop);
        ctx.font = '900 26px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 6;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#faf7ef";
        ctx.strokeText(ft.text, 0, 0);
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = "#6b5b4e";
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }
    }
    drawStar(ctx, cx, cy, spikes, outerR, innerR) {
      let rot = Math.PI / 2 * 3;
      const step = Math.PI / spikes;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerR);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
        rot += step;
      }
      ctx.closePath();
    }
    roundRect(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
    easeOutBack(x) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
  };

  // src/types.ts
  var SAVE_KEY = "gomishorijyo_save_v2";

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    stamps: [],
    cards: [],
    discoveries: [],
    favoriteCrafts: [],
    petPrepCleared: false,
    craneCleared: false,
    ecoQuizCleared: false,
    ecoQuizBestScore: 0,
    muted: false,
    townCleared: false,
    finalCleared: false,
    ecoQuizFieldScores: {},
    m5PetOrderCleared: false
  };
  function parseProgress(raw) {
    if (!raw) {
      return {
        ...DEFAULT_SAVE,
        stamps: [],
        cards: [],
        discoveries: [],
        favoriteCrafts: [],
        ecoQuizFieldScores: {}
      };
    }
    const parsed = JSON.parse(raw);
    return {
      stamps: Array.isArray(parsed.stamps) ? parsed.stamps : [],
      cards: Array.isArray(parsed.cards) ? parsed.cards : [],
      discoveries: Array.isArray(parsed.discoveries) ? parsed.discoveries : [],
      favoriteCrafts: Array.isArray(parsed.favoriteCrafts) ? parsed.favoriteCrafts : [],
      petPrepCleared: Boolean(parsed.petPrepCleared),
      craneCleared: Boolean(parsed.craneCleared),
      ecoQuizCleared: Boolean(parsed.ecoQuizCleared),
      ecoQuizBestScore: typeof parsed.ecoQuizBestScore === "number" ? parsed.ecoQuizBestScore : 0,
      muted: Boolean(parsed.muted),
      townCleared: Boolean(parsed.townCleared),
      finalCleared: Boolean(parsed.finalCleared),
      ecoQuizFieldScores: parsed.ecoQuizFieldScores && typeof parsed.ecoQuizFieldScores === "object" ? parsed.ecoQuizFieldScores : {},
      m5PetOrderCleared: Boolean(parsed.m5PetOrderCleared)
    };
  }
  async function loadProgress() {
    try {
      let raw = null;
      let timedOut = false;
      if (window.pillowfort?.storage?.getItem) {
        for (let attempt = 0; attempt < 3; attempt++) {
          const res = window.pillowfort.storage.getItem(SAVE_KEY);
          raw = await Promise.race([
            Promise.resolve(res),
            new Promise((resolve) => setTimeout(() => resolve(null), 350))
          ]);
          if (raw !== null) break;
          if (attempt === 2) timedOut = true;
        }
        if (timedOut) {
          try {
            raw = window.localStorage.getItem(SAVE_KEY);
            if (raw !== null) timedOut = false;
          } catch {
            raw = memoryFallback.get(SAVE_KEY) ?? null;
            if (raw !== null) timedOut = false;
          }
        }
      } else {
        try {
          raw = window.localStorage.getItem(SAVE_KEY);
        } catch {
          raw = memoryFallback.get(SAVE_KEY) ?? null;
        }
      }
      return { progress: parseProgress(raw), timedOut };
    } catch {
      return {
        progress: {
          ...DEFAULT_SAVE,
          stamps: [],
          cards: [],
          discoveries: [],
          favoriteCrafts: [],
          ecoQuizFieldScores: {}
        },
        timedOut: false
      };
    }
  }
  function saveProgress(progress) {
    const serialized = JSON.stringify(progress);
    memoryFallback.set(SAVE_KEY, serialized);
    try {
      if (window.pillowfort?.storage?.setItem) {
        void window.pillowfort.storage.setItem(SAVE_KEY, serialized);
      } else {
        window.localStorage.setItem(SAVE_KEY, serialized);
      }
    } catch {
    }
  }

  // src/main.ts
  var EcoAdventureGame = class {
    uiLayer;
    modalLayer;
    renderer;
    audio = new AudioManager();
    screen = "title";
    stamps = /* @__PURE__ */ new Set();
    cards = /* @__PURE__ */ new Set();
    discoveries = /* @__PURE__ */ new Set();
    favoriteCrafts = /* @__PURE__ */ new Set();
    petPrepCleared = false;
    craneCleared = false;
    ecoQuizCleared = false;
    ecoQuizBestScore = 0;
    townCleared = false;
    finalCleared = false;
    ecoQuizFieldScores = {};
    // こんかいのプレイでの分野ごとの正解数（クリアモーダルに表示する用。累計とは別）
    quizFieldScoresThisRun = {};
    m5PetOrderCleared = false;
    // Active mission state
    // Mission 1: M1_QUESTIONS からランダムに 3〜4問（3択クイズ）
    m1Questions = [];
    m1Index = 0;
    m1Feedback = "";
    m1Resolved = false;
    m1Cards = /* @__PURE__ */ new Set();
    m1TriedWrong = /* @__PURE__ */ new Set();
    // Mission 2: 3場面 → リユースの例 → 判断問題3問
    m2Phase = "scene";
    m2Step = 0;
    // 0: glass jar, 1: cardboard box, 2: usable shirt
    m2Transformed = false;
    m2Feedback = "";
    m2JudgeQuestions = [];
    m2JudgeIndex = 0;
    m2JudgeResolved = false;
    m2JudgeFeedback = "";
    m2JudgeTriedWrong = /* @__PURE__ */ new Set();
    sortQueue = [];
    sortIndex = 0;
    sortLocked = false;
    combo = 0;
    maxCombo = 0;
    sortedTotal = 0;
    score = 0;
    hintHtml = "";
    petTipShown = false;
    processMessage = "";
    activeDiscoveryHtml = "";
    all4RCelebrated = false;
    // Mini-game A: PET bottle prep
    petPrepTotal = 3;
    petPrepLocked = false;
    petPrepMsg = "";
    petPrepStars = 0;
    petPrepSparkleScore = 0;
    // Mission 3: 段階学習（M3_STAGES の3段階）
    m3StageIndex = 0;
    m3StageIntro = "";
    // Mission 4: 「どうして？」ミニ問題（シャッフル済み・重複なし）
    m4WhyPool = [];
    m4WhyIndex = 0;
    blockingModalOpen = false;
    // Mission 5: 'sorting' = 6品目の仕分け / 'after' = 処理のその先の学習画面
    m5Phase = "sorting";
    m5AfterTab = "burn";
    m5BurnRevealed = 1;
    m5HeatRevealed = 1;
    m5VisitedTabs = /* @__PURE__ */ new Set(["burn"]);
    // PET並べ替え：シャッフル済みのカード id と、正しい順に置けた id
    m5PetOrder = [];
    m5PetPlaced = [];
    m5PetWrongId = null;
    // Mini-game B: クレーン体験（ごみピット）
    // 1ラウンド＝つかむ→まぜる→焼却炉へ送る。3ラウンドでクリア。
    craneRoundsTotal = 3;
    craneRound = 0;
    craneMixed = false;
    craneDelivered = 0;
    craneMsg = "";
    craneHint = "";
    // Mini-game C: Eco Quiz（20問から分野バランスよく10問）
    quizQuestions = [];
    quizTotal = 0;
    quizIndex = 0;
    quizResolved = false;
    quizFeedback = "";
    quizFirstTryCorrect = 0;
    quizHadWrongOnCurrent = false;
    quizStreak = 0;
    quizTriedWrong = /* @__PURE__ */ new Set();
    // まちチャレンジ / 最終まとめ
    townPhase = "roles";
    townIndex = 0;
    townResolved = false;
    townFeedback = "";
    townTriedWrong = /* @__PURE__ */ new Set();
    finalQuestions = [];
    finalIndex = 0;
    finalResolved = false;
    finalFeedback = "";
    finalTriedWrong = /* @__PURE__ */ new Set();
    finalPhase = "questions";
    // Save loading guard: persist() stays off until the save has loaded
    // (so a timed-out Pillowfort read can never overwrite a real save
    // with the initial empty state).
    saveReady = false;
    lastFrameTime = 0;
    paused = false;
    constructor() {
      const canvas = document.getElementById("scene-canvas");
      const uiLayer = document.getElementById("ui-layer");
      const modalLayer = document.getElementById("modal-layer");
      if (!canvas || !uiLayer || !modalLayer) {
        throw new Error("Required DOM containers missing");
      }
      this.uiLayer = uiLayer;
      this.modalLayer = modalLayer;
      this.renderer = new CanvasRenderer(canvas);
      this.renderer.onStopperBounce = () => {
        this.audio.playStopperBoing();
      };
      this.registerWindowHandle();
      this.renderCurrentScreen();
      this.hydrateSave();
      const unlockOnce = () => {
        this.audio.unlock();
        window.removeEventListener("pointerdown", unlockOnce);
        window.removeEventListener("keydown", unlockOnce);
      };
      window.addEventListener("pointerdown", unlockOnce);
      window.addEventListener("keydown", unlockOnce);
      window.addEventListener("pointerdown", (e) => {
        this.renderer.spawnTapBurst(e.clientX, e.clientY);
      });
      canvas.addEventListener("pointerdown", () => {
        this.audio.unlock();
        if (this.modalLayer.innerHTML !== "") return;
        if (this.screen === "minigame_pet") {
          this.handlePetPrepAction();
        } else if (this.screen === "minigame_crane" && this.renderer.crane.phase === "aim") {
          this.triggerCraneDrop();
        }
      });
      window.addEventListener("keydown", this.handleKeyDown);
      this.lastFrameTime = performance.now();
      requestAnimationFrame(this.loop);
    }
    applySave(saved) {
      saved.stamps.forEach((s) => this.stamps.add(s));
      saved.cards.forEach((c) => this.cards.add(c));
      saved.discoveries.forEach((d) => this.discoveries.add(d));
      saved.favoriteCrafts.forEach((f) => this.favoriteCrafts.add(f));
      this.petPrepCleared = saved.petPrepCleared;
      this.craneCleared = saved.craneCleared;
      this.ecoQuizCleared = saved.ecoQuizCleared;
      this.ecoQuizBestScore = saved.ecoQuizBestScore ?? 0;
      this.townCleared = saved.townCleared;
      this.finalCleared = saved.finalCleared;
      this.ecoQuizFieldScores = { ...saved.ecoQuizFieldScores ?? {} };
      this.m5PetOrderCleared = saved.m5PetOrderCleared ?? false;
      this.audio.setMuted(saved.muted);
      if (this.cards.size === 4) {
        this.all4RCelebrated = true;
      }
    }
    async hydrateSave() {
      const { progress: saved, timedOut } = await loadProgress();
      this.applySave(saved);
      if (timedOut) {
        setTimeout(async () => {
          const retry = await loadProgress();
          if (!retry.timedOut) {
            this.applySave(retry.progress);
            this.saveReady = true;
            this.syncWindowState();
            if (this.screen !== "title") {
              this.renderCurrentScreen();
            }
          } else {
            this.saveReady = true;
          }
        }, 2e3);
      } else {
        this.saveReady = true;
      }
      this.syncWindowState();
      if (this.screen !== "title") {
        this.renderCurrentScreen();
      }
    }
    persist() {
      if (!this.saveReady) return;
      saveProgress({
        stamps: Array.from(this.stamps),
        cards: Array.from(this.cards),
        discoveries: Array.from(this.discoveries),
        favoriteCrafts: Array.from(this.favoriteCrafts),
        petPrepCleared: this.petPrepCleared,
        craneCleared: this.craneCleared,
        ecoQuizCleared: this.ecoQuizCleared,
        ecoQuizBestScore: this.ecoQuizBestScore,
        muted: this.audio.isMuted(),
        townCleared: this.townCleared,
        finalCleared: this.finalCleared,
        ecoQuizFieldScores: { ...this.ecoQuizFieldScores },
        m5PetOrderCleared: this.m5PetOrderCleared
      });
      this.syncWindowState();
    }
    getSnapshot() {
      const mappedScreen = this.screen === "title" ? "title" : this.screen === "goal" ? "gameover" : "playing";
      const missionNum = this.screen.startsWith("mission") ? Number(this.screen.replace("mission", "")) : 0;
      return {
        screen: mappedScreen,
        score: this.score,
        lives: 99,
        mission: missionNum,
        stampsCount: this.stamps.size,
        cardsCount: this.cards.size,
        discoveriesCount: this.discoveries.size,
        combo: this.combo,
        maxCombo: this.maxCombo,
        sortedCount: this.sortedTotal,
        ecoQuizCleared: this.ecoQuizCleared,
        quizIndex: this.quizIndex,
        quizTotal: this.quizTotal || ECO_QUIZ_QUESTIONS.length,
        player: { x: 0.5, y: 0.5 }
      };
    }
    registerWindowHandle() {
      window.game = {
        state: this.getSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.updateCrane(dt);
            this.renderer.step(dt);
          }
          this.renderer.render();
          this.syncWindowState();
        },
        pause: () => {
          this.paused = true;
          this.renderer.setPaused(true);
        },
        resume: () => {
          this.paused = false;
          this.renderer.setPaused(false);
        },
        goToScreen: (screen) => {
          this.goToScreen(screen);
        }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.getSnapshot();
      }
    }
    loop = (now) => {
      const dt = Math.min((now - this.lastFrameTime) / 1e3, 0.05);
      this.lastFrameTime = now;
      if (!this.paused) {
        this.updateCrane(dt);
        this.renderer.step(dt);
      }
      this.renderer.render();
      requestAnimationFrame(this.loop);
    };
    /** 現在の画面の担当ナビの顔画像（ハブでは次に進むミッションの担当ナビ） */
    guideImg() {
      if (this.screen === "hub") {
        const next = MISSIONS.find((m) => !this.stamps.has(m.id))?.id ?? 5;
        return NAVI_PATHS[NAVI_GUIDES[`mission${next}`]];
      }
      const navi = NAVI_GUIDES[this.screen];
      return navi ? NAVI_PATHS[navi] : SPRITE_PATHS.guide;
    }
    triggerGuideJump() {
      const el = this.uiLayer.querySelector(".guide-mini");
      if (!el) return;
      el.classList.remove("guide-jump");
      void el.offsetWidth;
      el.classList.add("guide-jump");
    }
    triggerBinCelebrate(selector) {
      const el = this.uiLayer.querySelector(selector);
      if (!el) return;
      el.classList.remove("bin-celebrate");
      void el.offsetWidth;
      el.classList.add("bin-celebrate");
    }
    handleKeyDown = (e) => {
      if (this.blockingModalOpen) return;
      if (this.modalLayer.innerHTML !== "") {
        if (e.key === "Escape") {
          this.closeModal();
        }
        return;
      }
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.audio.unlock();
        this.audio.playClick();
        this.goToScreen("hub");
      } else if (this.screen === "mission3" || this.screen === "mission4") {
        const binBtns = Array.from(this.uiLayer.querySelectorAll("[data-sort]"));
        const num = Number(e.key);
        if (num >= 1 && num <= binBtns.length) {
          this.handleSortChoice(num - 1);
        } else if (e.key === "ArrowLeft") {
          this.handleSortChoice(0);
        } else if (e.key === "ArrowRight") {
          this.handleSortChoice(binBtns.length - 1);
        }
      } else if (this.screen === "mission5") {
        if (e.key === "ArrowLeft" || e.key === "1") {
          this.handleProcessChoice("burnable");
        } else if (e.key === "ArrowRight" || e.key === "2") {
          this.handleProcessChoice("resource");
        }
      } else if (this.screen === "mission1") {
        const keyMap = { "1": "a", a: "a", A: "a", "2": "b", b: "b", B: "b", "3": "c", c: "c", C: "c" };
        const choiceId = keyMap[e.key];
        if (choiceId && !this.m1Resolved) {
          const btn = this.uiLayer.querySelector(`[data-m1-choice="${choiceId}"]`);
          if (btn) this.handleMission1Choice(choiceId, btn);
        } else if (this.m1Resolved && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceMission1();
        }
      } else if (this.screen === "mission2") {
        if (this.m2Phase === "judge") {
          const keyMap = { "1": "a", a: "a", A: "a", "2": "b", b: "b", B: "b", "3": "c", c: "c", C: "c" };
          const choiceId = keyMap[e.key];
          if (choiceId && !this.m2JudgeResolved) {
            const btn = this.uiLayer.querySelector(`[data-m2-judge="${choiceId}"]`);
            if (btn) this.handleM2JudgeChoice(choiceId, btn);
          } else if (this.m2JudgeResolved && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            this.advanceM2Judge();
          }
        }
      } else if (this.screen === "minigame_pet" && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        this.handlePetPrepAction();
      } else if (this.screen === "minigame_crane") {
        if (this.renderer.crane.phase === "aim" && (e.key === " " || e.key === "Enter" || e.key === "ArrowDown")) {
          e.preventDefault();
          this.triggerCraneDrop();
        } else if (this.renderer.crane.phase === "choose") {
          if (e.key === "1") {
            this.handleCraneAction("mix");
          } else if (e.key === "2") {
            this.handleCraneAction("furnace");
          }
        }
      } else if (this.screen === "eco_quiz") {
        if (this.quizResolved && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceEcoQuiz();
        } else if (!this.quizResolved) {
          const keyMap = { "1": "a", a: "a", A: "a", "2": "b", b: "b", B: "b", "3": "c", c: "c", C: "c" };
          const choiceId = keyMap[e.key];
          if (choiceId) {
            const btn = this.uiLayer.querySelector(`[data-quiz-choice="${choiceId}"]`);
            if (btn) {
              this.handleEcoQuizChoice(choiceId, btn);
            }
          }
        }
      } else if (this.screen === "town_challenge") {
        if (this.townPhase === "scenes") {
          const keyMap = { "1": "a", a: "a", A: "a", "2": "b", b: "b", B: "b", "3": "c", c: "c", C: "c" };
          const choiceId = keyMap[e.key];
          if (choiceId && !this.townResolved) {
            const btn = this.uiLayer.querySelector(`[data-town-choice="${choiceId}"]`);
            if (btn) this.handleTownChoice(choiceId, btn);
          } else if (this.townResolved && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            this.advanceTownScene();
          }
        }
      } else if (this.screen === "final_review") {
        if (this.finalPhase === "questions") {
          const keyMap = { "1": "a", a: "a", A: "a", "2": "b", b: "b", B: "b", "3": "c", c: "c", C: "c" };
          const choiceId = keyMap[e.key];
          if (choiceId && !this.finalResolved) {
            const btn = this.uiLayer.querySelector(`[data-final-choice="${choiceId}"]`);
            if (btn) this.handleFinalChoice(choiceId, btn);
          } else if (this.finalResolved && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            this.advanceFinalReview();
          }
        }
      }
    };
    goToScreen(next) {
      this.screen = next;
      this.activeDiscoveryHtml = "";
      this.hintHtml = "";
      this.processMessage = "";
      this.closeModal();
      this.renderer.setScreen(next);
      if (next === "mission1") {
        const count = 3 + Math.floor(Math.random() * 2);
        this.m1Questions = this.shuffleCopy(M1_QUESTIONS).slice(0, count);
        this.m1Index = 0;
        this.m1Resolved = false;
        this.m1Feedback = "";
        this.m1Cards.clear();
        this.m1TriedWrong.clear();
      } else if (next === "mission2") {
        this.m2Phase = "scene";
        this.m2Step = 0;
        this.m2Transformed = false;
        this.m2Feedback = "";
        this.m2JudgeQuestions = [];
        this.m2JudgeIndex = 0;
        this.m2JudgeResolved = false;
        this.m2JudgeFeedback = "";
        this.m2JudgeTriedWrong.clear();
      } else if (next === "mission3") {
        this.m3StageIndex = 0;
        this.m3StageIntro = "\u307E\u305A\u306F\u3001\u304A\u304A\u307E\u304B\u306B3\u3064\u306B\u5206\u3051\u3088\u3046\uFF01";
        this.setupM3Stage(0);
      } else if (next === "mission4") {
        this.m4WhyPool = this.shuffleCopy(M4_WHY_QUESTIONS);
        this.m4WhyIndex = 0;
        this.setupM4();
      } else if (next === "mission5") {
        this.m5Phase = "sorting";
        this.m5AfterTab = "burn";
        this.m5BurnRevealed = 1;
        this.m5HeatRevealed = 1;
        this.m5VisitedTabs = /* @__PURE__ */ new Set(["burn"]);
        this.m5PetOrder = [];
        this.m5PetPlaced = [];
        this.m5PetWrongId = null;
        this.setupSortingMission(
          buildVariedSortQueue(6, { categories: ["burnable", "pet", "metal", "glass", "paper"] }),
          "process"
        );
      } else if (next === "minigame_pet") {
        this.setupPetPrepMiniGame();
      } else if (next === "minigame_crane") {
        this.setupCraneMiniGame();
      } else if (next === "eco_quiz") {
        this.setupEcoQuiz();
      } else if (next === "town_challenge") {
        this.townPhase = "roles";
        this.townIndex = 0;
        this.townResolved = false;
        this.townFeedback = "";
        this.townTriedWrong.clear();
      } else if (next === "final_review") {
        this.finalQuestions = this.shuffleCopy(FINAL_REVIEW_QUESTIONS);
        this.finalIndex = 0;
        this.finalResolved = false;
        this.finalFeedback = "";
        this.finalTriedWrong.clear();
        this.finalPhase = "questions";
      } else if (next === "goal") {
        this.audio.playFanfare();
        this.renderer.spawnConfettiBurst(60);
      }
      this.syncWindowState();
      this.renderCurrentScreen();
    }
    setupSortingMission(queue, mode) {
      this.sortQueue = [...queue];
      this.sortIndex = 0;
      this.sortLocked = false;
      this.combo = 0;
      this.hintHtml = "";
      this.renderer.conveyor.active = true;
      this.renderer.conveyor.mode = mode;
      this.renderer.conveyor.combo = 0;
      this.renderer.conveyor.resourcesCollected = 0;
      this.renderer.conveyor.cleanedSparkle = false;
      this.renderer.conveyor.processEffect = null;
      this.renderer.conveyor.currentSpriteKey = this.sortQueue[0]?.spriteKey ?? null;
      this.renderer.conveyor.nextSpriteKey = this.sortQueue[1]?.spriteKey ?? null;
      this.renderer.conveyor.itemX = 0.16;
      this.renderer.conveyor.itemState = "riding";
      this.renderer.conveyor.stopPauseTimer = 0;
      this.renderer.conveyor.stopperBounce = 0;
      this.renderer.conveyor.itemEnterProgress = 0;
    }
    /** ミッション3：M3_STAGES の段階ごとにキューを作る */
    setupM3Stage(stageIndex) {
      const stage = M3_STAGES[stageIndex];
      if (!stage) return;
      const includeLocalRule = stageIndex === 0;
      const queue = buildVariedSortQueue(6, {
        includePet: true,
        categories: stage.itemCategories,
        includeLocalRule
      });
      this.setupSortingMission(queue, "sort");
    }
    /** ミッション4：前半5品目は PET・缶・紙の3ビン、後半から5ビン */
    setupM4() {
      const firstHalf = buildVariedSortQueue(5, { categories: ["pet", "metal", "paper"] });
      const secondHalf = [
        ...buildVariedSortQueue(4, {
          categories: ["pet", "metal", "glass", "paper", "hazardous"]
        }),
        // PETボトルとまちがえやすいシャンプーの容器は、必ず出す（「なぜ違うのか」を学ぶため）
        SORT_ITEMS_CATALOG.shampoo_bottle
      ];
      const localItems = this.shuffleCopy([
        SORT_ITEMS_CATALOG.food_tray,
        SORT_ITEMS_CATALOG.snack_wrapper,
        SORT_ITEMS_CATALOG.old_cloth
      ]).slice(0, 2);
      const queue = [...firstHalf, ...this.shuffleCopy([...secondHalf, ...localItems])];
      this.setupSortingMission(queue, "sort");
    }
    // ---------- TOP HUD ----------
    renderTopHud(titleHtml, showBackToHub = true) {
      const muteIcon = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      return `
      <div class="top-hud">
        <div class="hud-group">
          ${showBackToHub ? `<button class="btn btn-sm btn-yellow" data-action="go-hub">\u{1F5FA}\uFE0F \u30DE\u30C3\u30D7\u3078</button>` : ""}
          <div class="hud-title-badge">${titleHtml}</div>
        </div>
        <div class="hud-group">
          <button class="btn btn-sm" data-action="open-stamps">
            \u{1F4AE} \u30B9\u30BF\u30F3\u30D7 ${this.stamps.size}/5
          </button>
          <button class="btn btn-sm btn-green" data-action="open-cards">
            \u{1F0CF} 4R\u30AB\u30FC\u30C9 ${this.cards.size}/4
          </button>
          <button class="btn btn-sm btn-orange" data-action="open-crafts">
            \u2702\uFE0F <ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u305A\u304B\u3093
          </button>
          <button class="btn btn-sm btn-yellow" data-action="toggle-mute" aria-label="\u304A\u3068\u306E\u304D\u308A\u304B\u3048">
            ${muteIcon}
          </button>
        </div>
      </div>
    `;
    }
    renderHotspots(screenKey) {
      const spots = FACILITY_HOTSPOTS.filter((h) => h.screen === screenKey);
      return `
      <div class="hotspot-layer">
        ${spots.map((h) => {
        const found = this.discoveries.has(h.id);
        return `
              <button
                class="hotspot-pin ${found ? "found" : ""}"
                style="left:${h.xPct}%; top:${h.yPct}%;"
                data-hotspot="${h.id}"
              >
                ${found ? "\u2728" : "\u{1F50D}"} ${h.labelHtml}
              </button>
            `;
      }).join("")}
      </div>
    `;
    }
    renderCurrentScreen() {
      switch (this.screen) {
        case "title":
          this.renderTitle();
          break;
        case "hub":
          this.renderHub();
          break;
        case "mission1":
          this.renderMission1();
          break;
        case "mission2":
          this.renderMission2();
          break;
        case "mission3":
          this.renderSortingScreen(3);
          break;
        case "mission4":
          this.renderSortingScreen(4);
          break;
        case "mission5":
          this.renderMission5();
          break;
        case "minigame_pet":
          this.renderPetPrepMiniGame();
          break;
        case "minigame_crane":
          this.renderCraneMiniGame();
          break;
        case "eco_quiz":
          this.renderEcoQuiz();
          break;
        case "town_challenge":
          this.renderTownChallenge();
          break;
        case "final_review":
          this.renderFinalReview();
          break;
        case "goal":
          this.renderGoal();
          break;
      }
      this.bindUiEvents();
    }
    // ---------- TITLE SCREEN ----------
    renderTitle() {
      this.uiLayer.innerHTML = `
      <div class="top-hud" style="justify-content:flex-end;">
        <button class="btn btn-sm btn-yellow" data-action="toggle-mute">
          ${this.audio.isMuted() ? "\u{1F507} \u304A\u3068OFF" : "\u{1F50A} \u304A\u3068ON"}
        </button>
      </div>
      <div class="title-screen">
        <div class="title-banner">
          <div class="title-tag"><ruby>\u5C0F\u5B66<rt>\u3057\u3087\u3046\u304C\u304F</rt></ruby>4<ruby>\u5E74\u751F<rt>\u306D\u3093\u305B\u3044</rt></ruby> <ruby>\u793E\u4F1A\u79D1<rt>\u3057\u3083\u304B\u3044\u304B</rt></ruby> \u307C\u3046\u3051\u3093\u30B2\u30FC\u30E0</div>
          <h1 class="title-main">\u30B4\u30DF<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u305F\u3093\u3051\u3093</h1>
          <p class="title-sub">\uFF5E\u30B4\u30DF\u306E\u3086\u304F\u3048\u3092<ruby>\u8FFD<rt>\u304A</rt></ruby>\u3044\u304B\u3051\u3088\u3046\uFF01\uFF5E</p>
        </div>
        <img class="title-group-img" src="${NAVI_PATHS.groupStart}" alt="6\u4EBA\u306E\u30CA\u30D3">
        <div class="title-navi-line">6<ruby>\u4EBA<rt>\u306B\u3093</rt></ruby>\u306E\u30CA\u30D3\u3068\u3044\u3063\u3057\u3087\u306B\u3001\u305F\u3093\u3051\u3093\u3057\u3088\u3046\uFF01</div>
        <div class="title-hero-row">
          <div class="title-cta-box">
            <button class="btn btn-green btn-lg" data-action="start-game">
              \u{1F680} \u305F\u3093\u3051\u3093\u3092\u306F\u3058\u3081\u308B
            </button>
            <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          </div>
        </div>
      </div>
      <div></div>
    `;
    }
    // ---------- HUB / FACILITY MAP ----------
    renderHub() {
      const nextMission = MISSIONS.find((m) => !this.stamps.has(m.id))?.id ?? 5;
      const allCleared = this.stamps.size >= 5;
      const guideMsg = this.activeDiscoveryHtml ? `\u{1F4A1} <strong>\u306F\u3063\u3051\u3093\uFF01</strong> ${this.activeDiscoveryHtml}` : allCleared ? "\u{1F389} 5\u3064\u306E\u30B9\u30BF\u30F3\u30D7\u304C\u305C\u3093\u3076\u305D\u308D\u3063\u305F\u3088\uFF01\u300C\u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u30DE\u30B9\u30BF\u30FC\u300D\u306E\u30B4\u30FC\u30EB\u3078\u3044\u3053\u3046\uFF01" : "\u3088\u3046\u3053\u305D\u30B4\u30DF<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u3078\uFF015\u3064\u306E\u30DF\u30C3\u30B7\u30E7\u30F3\u3084\u30DF\u30CB\u30B2\u30FC\u30E0\u3001\u30A8\u30B3\u30AF\u30A4\u30BA\u3092\u697D\u3057\u3082\u3046\uFF01<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306E\u{1F50D}\u30DE\u30FC\u30AF\u3082\u30BF\u30C3\u30D7\u3057\u3066\u307F\u3066\u306D\uFF01";
      this.uiLayer.innerHTML = `
      ${this.renderTopHud("\u{1F3ED} \u30B4\u30DF<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u30DE\u30C3\u30D7", false)}
      <div class="hub-layout">
        ${this.renderHotspots("hub")}
        <div class="guide-bar" style="z-index:12; margin-top:6px;">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">${guideMsg}</div>
          ${allCleared ? `<button class="btn btn-orange btn-sm" data-action="go-goal">\u{1F451} \u30B4\u30FC\u30EB\u3078\uFF01</button>` : ""}
        </div>
        <div class="hub-bottom-deck">
          <div class="mission-grid">
            ${MISSIONS.map((m) => {
        const cleared = this.stamps.has(m.id);
        const isNext = !allCleared && m.id === nextMission;
        return `
                <button class="mission-card ${cleared ? "cleared" : ""} ${isNext ? "next-mission" : ""}" data-mission="${m.id}">
                  ${cleared ? `<span class="stamp-badge" title="\u30AF\u30EA\u30A2">\u{1F4AE}</span>` : ""}
                  <span class="mission-num">\u30DF\u30C3\u30B7\u30E7\u30F3 ${m.id}</span>
                  <span class="mission-icon">${m.icon}</span>
                  <span class="mission-name">${m.titleHtml}</span>
                  <span class="mission-sub">${m.subtitleHtml}</span>
                </button>
              `;
      }).join("")}
          </div>
          <div class="extra-bar">
            <span class="extra-bar-label">\u{1F3AE} \u304A\u305F\u306E\u3057\u307F\uFF1A</span>
            <button class="extra-chip-btn ${this.petPrepCleared ? "cleared-chip" : ""}" data-action="go-pet-prep">
              \u{1F9F4} \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3074\u304B\u3074\u304B${this.petPrepCleared ? " \u2B50" : ""}
            </button>
            <button class="extra-chip-btn ${this.craneCleared ? "cleared-chip" : ""}" data-action="go-crane">
              \u{1FA9D} \u3054\u307F\u30AF\u30EC\u30FC\u30F3 \u30AD\u30E3\u30C3\u30C1${this.craneCleared ? " \u2B50" : ""}
            </button>
            <button class="extra-chip-btn quiz-chip ${this.ecoQuizCleared ? "cleared-chip" : "featured-quiz-chip"}" data-action="go-eco-quiz">
              \u2753 \u30A8\u30B3\u30AF\u30A4\u30BA <span class="quiz-chip-tag">${this.ecoQuizCleared ? "\u{1F4AE} \u30DE\u30B9\u30BF\u30FC" : "10\u3082\u3093\u306B\u3061\u3087\u3046\u305B\u3093"}</span>
            </button>
            <button class="extra-chip-btn ${this.townCleared ? "cleared-chip" : ""}" data-action="go-town">
              \u{1F3D8}\uFE0F \u307F\u3093\u306A\u3067\u5B88\u308B \u307E\u3061\u306E\u3054\u307F\u51E6\u7406${this.townCleared ? " \u2B50" : ""}
            </button>
            <button class="extra-chip-btn ${this.finalCleared ? "cleared-chip" : ""}" data-action="go-final">
              \u{1F31F} \u30CA\u30D3\u304B\u3089\u306E\u6700\u5F8C\u306E\u305F\u3057\u304B\u3081\uFF01${this.finalCleared ? " \u2B50" : ""}
            </button>
            <button class="extra-chip-btn craft-chip" data-action="open-crafts">
              \u2702\uFE0F \u304A\u3046\u3061<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u305A\u304B\u3093\uFF08${CRAFT_IDEAS.length}\u3053\uFF09
            </button>
          </div>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
    }
    // ---------- MISSION 1: REFUSE & REDUCE ----------
    renderMission1() {
      const q = this.m1Questions[this.m1Index];
      const total = this.m1Questions.length;
      if (!q) return;
      const guideMsg = this.m1Feedback || "\u30B4\u30DF\u3092\u3078\u3089\u3059\u5DE5\u592B\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01 \u3069\u3046\u3057\u3066\u3060\u3068\u601D\u3046\uFF1F";
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1F6CD}\uFE0F \u30DF\u30C3\u30B7\u30E7\u30F31\uFF1A\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u305D\u3046\uFF08${Math.min(this.m1Index + 1, total)}/${total}\uFF09`)}
      <div class="quiz-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">${guideMsg}</div>
        </div>
        <div class="quiz-card">
          <div class="quiz-q-col">
            <div class="quiz-question">${q.questionHtml}</div>
          </div>
          <div class="quiz-choices-col">
            ${q.choices.map((c, idx) => {
        const letters = ["A", "B", "C"];
        const pickedCorrect = this.m1Resolved && c.isCorrect;
        const triedWrong = this.m1TriedWrong.has(c.id);
        const stateCls = pickedCorrect ? "correct-picked" : triedWrong ? "wrong-tried" : "";
        const disabledAttr = this.m1Resolved && !c.isCorrect ? 'disabled style="opacity:0.52;"' : "";
        return `
                  <button class="quiz-choice-btn ${stateCls}" data-m1-choice="${c.id}" ${disabledAttr}>
                    <span class="quiz-choice-letter">${pickedCorrect ? "\u2713" : letters[idx] ?? idx + 1}</span>
                    <span class="quiz-choice-label">${c.labelHtml}</span>
                  </button>
                `;
      }).join("")}
          </div>
          ${this.m1Resolved ? `<button class="btn btn-green btn-lg" data-action="m1-next">
                  ${this.m1Index < total - 1 ? "\u3064\u304E\u306E\u3082\u3093\u3060\u3044\u3078 \u2794" : "\u30AB\u30FC\u30C9\u3068\u30B9\u30BF\u30F3\u30D7\u3092\u3082\u3089\u3046\uFF01 \u2728"}
                 </button>` : ""}
        </div>
        <div class="municipality-note">${FOUR_R_PRINCIPLE_HTML}</div>
      </div>
      <div></div>
    `;
    }
    handleMission1Choice(choiceId, btn) {
      if (this.m1Resolved) return;
      const q = this.m1Questions[this.m1Index];
      if (!q) return;
      const picked = q.choices.find((c) => c.id === choiceId);
      if (!picked) return;
      if (picked.isCorrect) {
        this.audio.playPop();
        this.score += 100;
        this.m1Resolved = true;
        this.m1Cards.add(q.category);
        this.renderer.spawnStars(0.5, 0.44, 22, true);
        this.m1Feedback = `\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> ${q.reasonHtml}<br>\u{1F4C9} <strong>\u4F55\u304C\u6E1B\u308B\u304B\u306A\uFF1F</strong> ${q.reducesHtml}`;
        this.renderMission1();
        this.bindUiEvents();
        this.triggerGuideJump();
      } else {
        this.m1TriedWrong.add(choiceId);
        this.audio.playGentleShake();
        btn.classList.add("wrong-tried");
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("shake");
        this.m1Feedback = "\u{1F4A1} \u304A\u3057\u3044\uFF01\u3082\u3046\u3044\u3061\u3069\u3001\u3069\u308C\u304C\u30B4\u30DF\u3092\u3078\u3089\u3059<ruby>\u5DE5\u592B<rt>\u304F\u3075\u3046</rt></ruby>\u304B<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u3066\u307F\u3088\u3046\uFF01";
        const guideEl = this.uiLayer.querySelector(".guide-text");
        if (guideEl) guideEl.innerHTML = this.m1Feedback;
      }
      this.syncWindowState();
    }
    advanceMission1() {
      this.audio.playClick();
      if (this.m1Index < this.m1Questions.length - 1) {
        this.m1Index += 1;
        this.m1Resolved = false;
        this.m1Feedback = "";
        this.m1TriedWrong.clear();
        this.renderMission1();
        this.bindUiEvents();
      } else {
        this.completeMission(
          1,
          Array.from(this.m1Cards),
          "\u3044\u3089\u306A\u3044\u3082\u306E\u3092<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\u300C\u30EA\u30D5\u30E5\u30FC\u30BA\u300D\u3068\u3001\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u300C\u30EA\u30C7\u30E5\u30FC\u30B9\u300D\u3092\u307E\u306A\u3093\u3060\u3088\uFF01"
        );
      }
    }
    // ---------- MISSION 2: REUSE ----------
    renderMission2() {
      if (this.m2Phase === "examples") {
        this.renderM2Examples();
        return;
      }
      if (this.m2Phase === "judge") {
        this.renderM2Judge();
        return;
      }
      const scenes = [
        {
          title: "\u30B8\u30E3\u30E0\u306E<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D\u3073\u3093\u304C\u3042\u308B\u3088\uFF01",
          beforeSprite: SPRITE_PATHS.glass_jar,
          afterSprite: SPRITE_PATHS.reused_jar,
          afterText: "\u2728 \u30D4\u30AB\u30D4\u30AB\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3001\u3059\u3066\u304D\u306A<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\u3073\u3093\u306B\u3046\u307E\u308C\u304B\u308F\u3063\u305F\u3088\uFF01",
          correctLabel: "\u{1F4A7} \u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046",
          wrongLabel: "\u{1F5D1}\uFE0F \u305D\u306E\u307E\u307E\u30B4\u30DF\u3070\u3053\u306B<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u308B",
          wrongHint: "\u{1F4A1} \u307E\u3060\u3058\u3087\u3046\u3076\u306A\u3073\u3093\u3060\u3088\uFF01\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3001\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u3066\u307F\u3088\u3046\uFF01"
        },
        {
          title: "\u304A\u304B\u3057\u3084<ruby>\u8377\u7269<rt>\u306B\u3082\u3064</rt></ruby>\u306E<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u304C\u3042\u308B\u3088\uFF01",
          beforeSprite: SPRITE_PATHS.cardboard_box,
          afterSprite: SPRITE_PATHS.craft_robot,
          afterText: "\u{1F916} \u304B\u3063\u3053\u3044\u3044\u30ED\u30DC\u30C3\u30C8\u306E\u3048\u3093\u3074\u3064\u305F\u3066\u306B<ruby>\u5927\u5909\u8EAB<rt>\u3060\u3044\u3078\u3093\u3057\u3093</rt></ruby>\uFF01",
          correctLabel: "\u2702\uFE0F <ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u3066<ruby>\u9053\u5177\u5165<rt>\u3069\u3046\u3050\u3044</rt></ruby>\u308C\u306B\u3059\u308B",
          wrongLabel: "\u{1F5D1}\uFE0F \u3059\u3050\u306B<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u3066\u3057\u307E\u3046",
          wrongHint: "\u{1F4A1} \u3058\u3087\u3046\u3076\u306A<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u306F<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u306B\u3074\u3063\u305F\u308A\uFF01<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u305A\u306B<ruby>\u6D3B\u7528<rt>\u304B\u3064\u3088\u3046</rt></ruby>\u3057\u3066\u307F\u3088\u3046\uFF01"
        },
        {
          title: "\u5C0F\u3055\u304F\u306A\u3063\u305F\u3051\u3069\u3001\u307E\u3060\u304D\u308C\u3044\u306A<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u304C\u3042\u308B\u3088\uFF01",
          beforeSprite: SPRITE_PATHS.shirt,
          afterSprite: SPRITE_PATHS.mybag,
          afterText: "\u{1F33F} \u3086\u305A\u3063\u305F\u308A\u30EA\u30E1\u30A4\u30AF\u3057\u305F\u308A\u3057\u3066\u3001\u307E\u3060\u307E\u3060<ruby>\u6D3B\u8E8D<rt>\u304B\u3064\u3084\u304F</rt></ruby>\u3067\u304D\u308B\u306D\uFF01",
          correctLabel: "\u{1F91D} <ruby>\u5FC5\u8981<rt>\u3072\u3064\u3088\u3046</rt></ruby>\u306A<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u306B\u3086\u305A\u308B\u30FB\u30EA\u30E1\u30A4\u30AF\u3059\u308B",
          wrongLabel: "\u{1F5D1}\uFE0F \u307E\u3060\u304D\u308C\u3044\u3060\u3051\u3069<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u308B",
          wrongHint: "\u{1F4A1} \u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u306F\u3001\u3059\u3050\u306B<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u305A\u306B<ruby>\u6D3B\u7528<rt>\u304B\u3064\u3088\u3046</rt></ruby>\u3059\u308B\u306E\u304C<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3060\u3088\uFF01"
        }
      ];
      const sc = scenes[this.m2Step];
      const spriteSrc = this.m2Transformed ? sc.afterSprite : sc.beforeSprite;
      this.uiLayer.innerHTML = `
      ${this.renderTopHud("\u2728 \u30DF\u30C3\u30B7\u30E7\u30F32\uFF1A\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u304A\u3046\uFF08" + (this.m2Step + 1) + "/3\uFF09")}
      <div class="choice-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">${this.m2Feedback || sc.title + " \u3069\u3046\u3057\u3088\u3046\u304B\u306A\uFF1F"}</div>
        </div>
        <div class="reuse-hero-card">
          <img class="reuse-hero-sprite ${this.m2Transformed ? "pop" : ""}" src="${spriteSrc}" alt="">
          ${this.m2Transformed ? `<div class="choice-label" style="color:var(--green-dark);">${sc.afterText}</div>` : `<div style="display:flex; flex-direction:column; gap:12px;">
                   <button class="btn btn-green" data-m2="correct">${sc.correctLabel}</button>
                   <button class="btn btn-yellow" data-m2="wrong">${sc.wrongLabel}</button>
                 </div>`}
        </div>
        ${this.m2Transformed ? `<button class="btn btn-orange btn-lg" data-action="m2-next">
                ${this.m2Step < 2 ? "\u3064\u304E\u306E\u30A2\u30A4\u30C6\u30E0\u3078 \u2794" : "\u30EA\u30E6\u30FC\u30B9\u30AB\u30FC\u30C9\u3092\u3082\u3089\u3046\uFF01 \u2728"}
               </button>` : ""}
      </div>
      <div></div>
    `;
    }
    /** ミッション2：リユースの例を短く紹介する画面 */
    renderM2Examples() {
      this.uiLayer.innerHTML = `
      ${this.renderTopHud("\u2728 \u30DF\u30C3\u30B7\u30E7\u30F32\uFF1A\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u304A\u3046")}
      <div class="quiz-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">\u30EA\u30E6\u30FC\u30B9\u3063\u3066\u3001\u307B\u304B\u306B\u3082\u3044\u308D\u3044\u308D\u3042\u308B\u3088\uFF01 \u3069\u308C\u304B\u3084\u3063\u3066\u307F\u305F\u3053\u3068\u3042\u308B\u304B\u306A\uFF1F</div>
        </div>
        <div class="quiz-card">
          <div class="reuse-examples-list">
            ${M2_REUSE_EXAMPLES.map((ex) => `<div class="reuse-example-row">\u2705 ${ex.textHtml}</div>`).join("")}
          </div>
          <div class="municipality-note" style="text-align:left;">${M2_CRAFT_NOTE}</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button class="btn btn-orange" data-action="open-crafts">\u2702\uFE0F <ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u305A\u304B\u3093\u3092\u307F\u308B</button>
            <button class="btn btn-green btn-lg" data-action="m2-examples-next">\u306F\u3093\u3060\u3093\u3082\u3093\u3060\u3044\u3078 \u2794</button>
          </div>
        </div>
      </div>
      <div></div>
    `;
    }
    /** ミッション2：判断型問題（3問・正解・不正解どちらも短い解説） */
    renderM2Judge() {
      const q = this.m2JudgeQuestions[this.m2JudgeIndex];
      const total = this.m2JudgeQuestions.length;
      if (!q) return;
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u2728 \u30DF\u30C3\u30B7\u30E7\u30F32\uFF1A\u306F\u3093\u3060\u3093\u3082\u3093\u3060\u3044\uFF08${Math.min(this.m2JudgeIndex + 1, total)}/${total}\uFF09`)}
      <div class="quiz-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">${this.m2JudgeFeedback || "\u3069\u308C\u304C\u30EA\u30E6\u30FC\u30B9\u304B\u306A\uFF1F \u3069\u3046\u3057\u3066\u3060\u3068\u601D\u3046\uFF1F"}</div>
        </div>
        <div class="quiz-card">
          <div class="quiz-q-col">
            <div class="quiz-question">${q.questionHtml}</div>
          </div>
          <div class="quiz-choices-col">
            ${q.choices.map((c, idx) => {
        const letters = ["A", "B", "C"];
        const pickedCorrect = this.m2JudgeResolved && c.isCorrect;
        const triedWrong = this.m2JudgeTriedWrong.has(c.id);
        const stateCls = pickedCorrect ? "correct-picked" : triedWrong ? "wrong-tried" : "";
        const disabledAttr = this.m2JudgeResolved && !c.isCorrect ? 'disabled style="opacity:0.52;"' : "";
        return `
                  <button class="quiz-choice-btn ${stateCls}" data-m2-judge="${c.id}" ${disabledAttr}>
                    <span class="quiz-choice-letter">${pickedCorrect ? "\u2713" : letters[idx] ?? idx + 1}</span>
                    <span class="quiz-choice-label">${c.labelHtml}</span>
                  </button>
                `;
      }).join("")}
          </div>
          ${this.m2JudgeResolved ? `<button class="btn btn-green btn-lg" data-action="m2-judge-next">
                  ${this.m2JudgeIndex < total - 1 ? "\u3064\u304E\u306E\u3082\u3093\u3060\u3044\u3078 \u2794" : "\u30EA\u30E6\u30FC\u30B9\u30AB\u30FC\u30C9\u3092\u3082\u3089\u3046\uFF01 \u2728"}
                 </button>` : ""}
        </div>
      </div>
      <div></div>
    `;
    }
    handleM2JudgeChoice(choiceId, btn) {
      if (this.m2JudgeResolved) return;
      const q = this.m2JudgeQuestions[this.m2JudgeIndex];
      if (!q) return;
      const picked = q.choices.find((c) => c.id === choiceId);
      if (!picked) return;
      if (picked.isCorrect) {
        this.audio.playPop();
        this.score += 100;
        this.m2JudgeResolved = true;
        this.renderer.spawnStars(0.5, 0.44, 22, true);
        this.m2JudgeFeedback = `\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> ${q.explainHtml}`;
        this.renderMission2();
        this.bindUiEvents();
        this.triggerGuideJump();
      } else {
        this.m2JudgeTriedWrong.add(choiceId);
        this.audio.playGentleShake();
        btn.classList.add("wrong-tried");
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("shake");
        this.m2JudgeFeedback = "\u{1F4A1} \u304A\u3057\u3044\uFF01\u3082\u3046\u3044\u3061\u3069\u3001\u3069\u308C\u304C\u30EA\u30E6\u30FC\u30B9\u304B<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u3066\u307F\u3088\u3046\uFF01";
        const guideEl = this.uiLayer.querySelector(".guide-text");
        if (guideEl) guideEl.innerHTML = this.m2JudgeFeedback;
      }
      this.syncWindowState();
    }
    advanceM2Judge() {
      this.audio.playClick();
      if (this.m2JudgeIndex < this.m2JudgeQuestions.length - 1) {
        this.m2JudgeIndex += 1;
        this.m2JudgeResolved = false;
        this.m2JudgeFeedback = "";
        this.m2JudgeTriedWrong.clear();
        this.renderMission2();
        this.bindUiEvents();
      } else {
        this.completeMission(
          2,
          ["reuse"],
          "\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u6D3B\u7528<rt>\u304B\u3064\u3088\u3046</rt></ruby>\u3059\u308B\u300C\u30EA\u30E6\u30FC\u30B9\u300D\u3092\u307E\u306A\u3093\u3060\u3088\uFF01"
        );
      }
    }
    handleMission2Choice(choice, btn) {
      if (this.m2Transformed) return;
      const wrongHints = [
        "\u{1F4A1} \u307E\u3060\u3058\u3087\u3046\u3076\u306A\u3073\u3093\u3060\u3088\uFF01\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3001\u3082\u3046<ruby>\u4E00\u5EA6<rt>\u3044\u3061\u3069</rt></ruby><ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3063\u3066\u307F\u3088\u3046\uFF01",
        "\u{1F4A1} \u3058\u3087\u3046\u3076\u306A<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u7BB1<rt>\u3070\u3053</rt></ruby>\u306F<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u306B\u3074\u3063\u305F\u308A\uFF01<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u305A\u306B<ruby>\u6D3B\u7528<rt>\u304B\u3064\u3088\u3046</rt></ruby>\u3057\u3066\u307F\u3088\u3046\uFF01",
        "\u{1F4A1} \u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u306F\u3001\u3059\u3050\u306B<ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u305A\u306B<ruby>\u6D3B\u7528<rt>\u304B\u3064\u3088\u3046</rt></ruby>\u3059\u308B\u306E\u304C<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3060\u3088\uFF01"
      ];
      if (choice === "correct") {
        this.audio.playMachine();
        this.audio.playPop();
        this.score += 100;
        this.m2Transformed = true;
        this.renderer.triggerReuseMagic();
        this.m2Feedback = "\u{1F31F} <strong>\u30CA\u30A4\u30B9 \u30EA\u30E6\u30FC\u30B9\uFF01</strong> <ruby>\u6368<rt>\u3059</rt></ruby>\u3066\u305A\u306B<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3044<ruby>\u7D9A<rt>\u3064\u3065</rt></ruby>\u3051\u308B\u3053\u3068\u304C<strong>\u30EA\u30E6\u30FC\u30B9</strong>\u3060\u3088\uFF01\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3068\u3001\u30B4\u30DF\u304C\u3050\u3063\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u306D\uFF01";
        this.renderMission2();
        this.bindUiEvents();
        this.triggerGuideJump();
      } else {
        this.audio.playGentleShake();
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("shake");
        this.m2Feedback = wrongHints[this.m2Step];
        const guideEl = this.uiLayer.querySelector(".guide-text");
        if (guideEl) guideEl.innerHTML = this.m2Feedback;
      }
    }
    // ---------- MISSIONS 3 & 4: CONVEYOR SORTING ----------
    renderSortingScreen(missionNum) {
      const item = this.sortQueue[this.sortIndex];
      const total = this.sortQueue.length;
      const done = this.sortIndex;
      const isChallenge = missionNum === 4;
      const isFever = this.combo >= 3;
      const gaugePct = Math.min(100, Math.round(this.combo / 3 * 100));
      const m3Stage = missionNum === 3 ? M3_STAGES[this.m3StageIndex] : void 0;
      const m4Phase2 = isChallenge && this.sortIndex >= 5;
      const m4Bins = isChallenge ? m4Phase2 ? M4_SORT_BINS : [M4_SORT_BINS[0], M4_SORT_BINS[1], M4_SORT_BINS[3]] : [];
      const headerTitle = missionNum === 3 && m3Stage ? `\u267B\uFE0F \u30DF\u30C3\u30B7\u30E7\u30F33\uFF1A${m3Stage.titleHtml}\uFF08${Math.min(done + 1, total)}/${total}\uFF09` : `\u{1F308} \u30DF\u30C3\u30B7\u30E7\u30F34\uFF1A<ruby>\u4ED5\u5206<rt>\u3057\u308F</rt></ruby>\u3051\u30C1\u30E3\u30EC\u30F3\u30B8\uFF08${Math.min(done + 1, total)}/${total}\uFF09`;
      const guideMsg = this.activeDiscoveryHtml ? `\u{1F4A1} <strong>\u306F\u3063\u3051\u3093\uFF01</strong> ${this.activeDiscoveryHtml}` : this.m3StageIntro && missionNum === 3 && done === 0 ? this.m3StageIntro : item ? isFever ? "\u{1F308} <strong>\u30D5\u30A3\u30FC\u30D0\u30FC\u4E2D\uFF01</strong> \u30D9\u30EB\u30C8\u304C\u306B\u3058\u3044\u308D\u306B\u304B\u304C\u3084\u3044\u3066\u3044\u308B\u3088\uFF01\u305D\u306E\u3061\u3087\u3046\u3057\u3067\u3069\u3093\u3069\u3093<ruby>\u4ED5\u5206<rt>\u3057\u308F</rt></ruby>\u3051\u3088\u3046\uFF01" : isChallenge ? m4Phase2 ? "\u30D3\u30F3\u304C5\u3064\u306B\u306A\u3063\u305F\u3088\uFF01<ruby>\u9078\u5225\u65BD\u8A2D<rt>\u305B\u3093\u3079\u3064\u3057\u305B\u3064</rt></ruby>\u306E<ruby>\u4ED5\u5206<rt>\u3057\u308F</rt></ruby>\u3051\u3060\u3088\u3002\u3061\u304C\u3046\u3082\u306E\u304C\u307E\u3056\u308B\u3068\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u306B\u304F\u304F\u306A\u308B\u3093\u3060\u3002" : "\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u306E\u30B4\u30DF\u3092<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044\u30DC\u30C3\u30AF\u30B9\u3078\uFF01\u2B50<strong>\u30CA\u30A4\u30B9\u30BE\u30FC\u30F3</strong>\u3067\u308F\u3051\u308B\u3068\u30DC\u30FC\u30CA\u30B9\u3060\u3088\uFF01" : this.m3StageIndex === 2 ? "\u3053\u306E\u30B4\u30DF\u3001<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u307E\u3048\u306E<ruby>\u6E96\u5099<rt>\u3058\u3085\u3093\u3073</rt></ruby>\u306F\u3070\u3063\u3061\u308A\u304B\u306A\uFF1F <ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>\u3057\u3066\u307F\u3088\u3046\uFF01" : "\u3046\u3054\u304F\u30D9\u30EB\u30C8\u306E\u30B4\u30DF\u3092\u307F\u3066\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044\u30DC\u30C3\u30AF\u30B9\u3092\u30BF\u30C3\u30D7\u3057\u3088\u3046\uFF01\u3069\u3046\u3057\u3066\u3060\u3068\u601D\u3046\uFF1F" : "\u2728 \u30B3\u30F3\u30D9\u30A2\u304C\u30D4\u30AB\u30D4\u30AB\u306B\u306A\u3063\u305F\u3088\uFF01";
      const m3BinSubs = [
        ["\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u30FB\u304B\u3093\u30FB\u3073\u3093\u30FB<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306A\u3069", "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u30FB\u304A\u3061\u3070\u30FB\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306A\u3069", "<ruby>\u4E7E\u96FB\u6C60<rt>\u304B\u3093\u3067\u3093\u3061</rt></ruby>\u30FB\u30B9\u30D7\u30EC\u30FC\u304B\u3093\u306A\u3069"],
        ["<ruby>\u98F2\u6599\u7528<rt>\u3044\u3093\u308A\u3087\u3046\u3088\u3046</rt></ruby>\u306E\u30DC\u30C8\u30EB", "\u30A2\u30EB\u30DF\u304B\u3093\u30FB\u30B9\u30C1\u30FC\u30EB\u304B\u3093", "\u304D\u308C\u3044\u306A\u3042\u304D\u3073\u3093", "<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u30FB\u30C0\u30F3\u30DC\u30FC\u30EB\u30FB<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF"],
        ["\u3059\u3059\u3044\u3060\u30FB<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u305F\u30FB<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u305F\u3088", "<ruby>\u6E96\u5099<rt>\u3058\u3085\u3093\u3073</rt></ruby>\u3092\u3082\u3046\u3044\u3061\u3069<ruby>\u898B<rt>\u307F</rt></ruby>\u308B"]
      ];
      const m3BinColors = ["#5b9a6b", "#c2744a", "#639eb5", "#bfa048"];
      let bins = [];
      if (missionNum === 3 && m3Stage) {
        bins = m3Stage.bins.map((b, i) => ({
          labelHtml: b.labelHtml,
          subHtml: m3BinSubs[this.m3StageIndex]?.[i] ?? "",
          color: m3BinColors[i % m3BinColors.length]
        }));
      } else {
        bins = m4Bins.map((b) => ({ labelHtml: b.labelHtml, subHtml: b.exampleHtml, color: b.color }));
      }
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(headerTitle)}
      ${done === 0 ? "" : this.renderHotspots("sorting")}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:5px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
            <div class="guide-text">${guideMsg}</div>
            ${isChallenge ? `<div class="hud-pill" style="background:#edf5ee;">\u267B\uFE0F <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby> ${this.renderer.conveyor.resourcesCollected}</div>` : ""}
          </div>
          ${missionNum === 3 && m3Stage ? `<div class="m3-stage-banner">${m3Stage.descHtml}</div>` : ""}
          ${done === 0 ? `<div class="local-first-banner">\u{1F30F} ${LOCAL_FIRST_HTML}</div>` : ""}
          <div class="sort-status-strip">
            ${item ? `<div class="sort-item-tag">${item.icon ? item.icon + " " : ""}${item.nameHtml}</div>` : ""}
            <div class="combo-gauge-wrap ${isFever ? "fever" : ""}">
              <span class="combo-gauge-label">
                ${isFever ? `\u{1F308} \u30D5\u30A3\u30FC\u30D0\u30FC\uFF01 ${this.combo}\u308C\u3093\u305E\u304F\uFF01` : `\u26A1 \u30B3\u30F3\u30DC ${this.combo}/3`}
              </span>
              <div class="combo-gauge-track">
                <div class="combo-gauge-fill" style="width:${gaugePct}%;"></div>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          ${this.hintHtml ? `<div class="hint-bubble">${this.hintHtml}</div>` : ""}
          <div class="bins-row ${bins.length > 2 ? "bins-row-multi" : ""}">
            ${bins.map(
        (b, idx) => `
              <button class="sort-bin-btn" data-sort="${idx}" style="border-color:${b.color};">
                <div class="bin-icon-circle" style="background:${b.color}22; border-color:${b.color};">${["\u267B\uFE0F", "\u{1F525}", "\u26A0\uFE0F", "\u{1F4F0}", "\u{1F5D1}\uFE0F"][idx] ?? "\u{1F4E6}"}</div>
                <div class="bin-text-col">
                  <div class="bin-title">${b.labelHtml}</div>
                  <div class="bin-sub">${b.subHtml}</div>
                </div>
              </button>
            `
      ).join("")}
          </div>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
    }
    /** ミッション4で今表示しているビン（前半は PET・缶・紙の3つ） */
    visibleM4Bins() {
      return this.sortIndex >= 5 ? M4_SORT_BINS : [M4_SORT_BINS[0], M4_SORT_BINS[1], M4_SORT_BINS[3]];
    }
    /** 今の品目が入るべきビンの番号（表示中のビンの中での番号。-1 は該当なし） */
    correctBinIndex(item) {
      if (this.screen === "mission3") {
        const stage = M3_STAGES[this.m3StageIndex];
        if (!stage) return -1;
        if (this.m3StageIndex === 2) return 0;
        return stage.bins.findIndex((b) => b.categories.includes(item.category));
      }
      const visible = this.visibleM4Bins();
      if (item.localRule || item.category === "hazardous" || item.category === "plastic") {
        return visible.findIndex((b) => b.id === "bin_other");
      }
      return visible.findIndex((b) => b.category === item.category);
    }
    /** ビンの表示名（フィードバック用） */
    binLabelFor(missionNum, binIdx) {
      if (missionNum === 3) {
        const stage = M3_STAGES[this.m3StageIndex];
        return stage?.bins[binIdx]?.labelHtml ?? "";
      }
      return this.visibleM4Bins()[binIdx]?.labelHtml ?? "";
    }
    /** スプライトが無い品目でも飛ぶ演出を安全に進める */
    flySortItem(item, targetNx, targetNy, onArrive) {
      if (item.spriteKey) {
        this.renderer.launchFlyingItem(
          item.spriteKey,
          targetNx,
          targetNy,
          onArrive,
          this.renderer.conveyor.itemX,
          0.47
        );
      } else {
        setTimeout(onArrive, 380);
      }
    }
    handleSortChoice(binIdx) {
      if (this.sortLocked) return;
      const item = this.sortQueue[this.sortIndex];
      if (!item) return;
      const missionNum = this.screen === "mission3" ? 3 : 4;
      if (item.localRule && this.screen === "mission3") {
        this.showLocalRuleModal(() => {
          this.sortIndex += 1;
          this.advanceSortingOrComplete();
        });
        return;
      }
      if (this.screen === "mission3" && this.m3StageIndex === 2 && binIdx === 1) {
        this.audio.playClick();
        this.hintHtml = `\u{1F4CB} ${item.prepHtml ?? ""}${item.pitfallHtml ? `<br>\u26A0\uFE0F ${item.pitfallHtml}` : ""}`;
        this.renderCurrentScreen();
        return;
      }
      const correctBin = this.correctBinIndex(item);
      const binsCount = this.screen === "mission3" ? M3_STAGES[this.m3StageIndex].bins.length : this.visibleM4Bins().length;
      if (binIdx === correctBin) {
        this.sortLocked = true;
        this.hintHtml = "";
        const currentX = this.renderer.conveyor.itemX;
        const inNiceZone = currentX >= 0.36 && currentX <= 0.64;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.sortedTotal += 1;
        const bonus = inNiceZone ? 50 : 0;
        this.score += 100 + bonus + Math.min(50, this.combo * 10);
        this.renderer.conveyor.combo = this.combo;
        if (this.screen === "mission4" && !item.localRule && item.category !== "hazardous") {
          this.renderer.conveyor.resourcesCollected += 1;
        }
        if (this.combo === 3) {
          this.audio.playFever();
          this.renderer.spawnFloatingText(0.5, 0.34, "\u{1F308} \u30D5\u30A3\u30FC\u30D0\u30FC\uFF01", "#c86d68", 1.25);
        } else if (this.combo >= 2) {
          this.audio.playCombo(this.combo);
        } else {
          this.audio.playPop();
        }
        if (inNiceZone) {
          this.renderer.spawnFloatingText(currentX, 0.39, "\u2728 \u30CA\u30A4\u30B9\uFF01+50", "#c47842", 1.1);
        } else {
          this.renderer.spawnFloatingText(currentX, 0.39, "\u305B\u3044\u304B\u3044\uFF01\u2728", "#4a8a5b", 1);
        }
        const targetNx = binsCount <= 1 ? 0.5 : 0.25 + binIdx / (binsCount - 1) * 0.5;
        this.renderer.conveyor.currentSpriteKey = null;
        this.renderer.spawnStars(currentX, 0.46, inNiceZone || this.combo >= 2 ? 24 : 15, this.combo >= 2 || inNiceZone);
        const wasPet = Boolean(item.isPetBottle && !this.petTipShown && this.screen === "mission3");
        if (wasPet) this.petTipShown = true;
        this.flySortItem(item, targetNx, 0.84, () => {
          this.renderer.spawnStars(targetNx, 0.82, 14, this.combo >= 2);
          this.triggerBinCelebrate(`[data-sort="${binIdx}"]`);
          this.triggerGuideJump();
          this.sortIndex += 1;
          this.sortLocked = false;
          if (wasPet) {
            this.showPetBottleTip(() => this.advanceSortingOrComplete());
          } else if (this.screen === "mission4" && (this.sortIndex === 3 || this.sortIndex === 6 || this.sortIndex === 9) && this.sortIndex < this.sortQueue.length) {
            this.showM4WhyModal(() => this.advanceSortingOrComplete());
          } else {
            const parts = [];
            if (item.whyHtml) parts.push(`\u{1F4A1} ${item.whyHtml}`);
            if (item.prepHtml) parts.push(`\u{1F4CB} ${item.prepHtml}`);
            if (parts.length > 0) {
              this.hintHtml = parts.join("<br>");
            }
            this.advanceSortingOrComplete();
          }
        });
      } else {
        this.audio.playGentleShake();
        this.combo = 0;
        this.renderer.conveyor.combo = 0;
        this.renderer.conveyor.shakeTimer = 0.45;
        const correctLabel = correctBin >= 0 ? this.binLabelFor(missionNum, correctBin) : "";
        const whyNot = item.pitfallHtml ? `<br>\u26A0\uFE0F \u306A\u305C\u3061\u304C\u3046\u306E\uFF1F ${item.pitfallHtml}` : "";
        this.hintHtml = correctLabel ? `\u{1F4A1} \u304A\u3057\u3044\uFF01\u3053\u308C\u306F\u300C${correctLabel}\u300D\u3060\u3088\u3002${item.whyHtml ?? item.hintHtml}${whyNot}` : `\u{1F4A1} ${item.hintHtml}${whyNot}`;
        this.renderCurrentScreen();
      }
      this.syncWindowState();
    }
    /** localRule 品目：「調べよう」として学習を成立させる（判定しない） */
    showLocalRuleModal(onClose) {
      this.audio.playDiscover();
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel" style="max-width:560px;">
          <h2 class="modal-title">\u{1F50D} \u3057\u3089\u3079\u3088\u3046\uFF01</h2>
          <p class="guide-text" style="margin:0;">${LOCAL_RULE_HTML}</p>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          <button class="btn btn-green btn-lg" id="local-rule-ok">\u3057\u3089\u3079\u3088\u3046\uFF01\u3064\u304E\u3078 \u2794</button>
        </div>
      </div>
    `;
      document.getElementById("local-rule-ok")?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeModal();
        onClose();
      });
    }
    advanceSortingOrComplete() {
      if (this.sortIndex >= this.sortQueue.length) {
        if (this.screen === "mission3" && this.m3StageIndex < M3_STAGES.length - 1) {
          this.m3StageIndex += 1;
          const intros = [
            "",
            "\u30B9\u30C6\u30FC\u30B82\u3060\u3088\uFF01<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092\u3082\u3063\u3068\u304F\u308F\u3057\u304F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3088\u3046\uFF01",
            "\u30B9\u30C6\u30FC\u30B83\u3060\u3088\uFF01<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u307E\u3048\u306E<ruby>\u6E96\u5099<rt>\u3058\u3085\u3093\u3073</rt></ruby>\u3092<ruby>\u78BA\u8A8D<rt>\u304B\u304F\u306B\u3093</rt></ruby>\u3057\u3088\u3046\uFF01"
          ];
          this.m3StageIntro = intros[this.m3StageIndex] ?? "";
          this.hintHtml = "";
          this.setupM3Stage(this.m3StageIndex);
          this.renderCurrentScreen();
          this.triggerGuideJump();
          return;
        }
        this.renderer.conveyor.currentSpriteKey = null;
        this.renderer.conveyor.nextSpriteKey = null;
        this.renderer.conveyor.cleanedSparkle = true;
        this.renderer.spawnStars(0.3, 0.54, 16, true);
        this.renderer.spawnStars(0.7, 0.54, 16, true);
        const mId = this.screen === "mission3" ? 3 : 4;
        this.completeMission(
          mId,
          [],
          mId === 3 ? "<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u304F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3053\u3068\u3067\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3068\u3057\u3066<ruby>\u518D\u5229\u7528<rt>\u3055\u3044\u308A\u3088\u3046</rt></ruby>\u3057\u3084\u3059\u304F\u306A\u308B\u3088\uFF01" : `\u30B3\u30F3\u30D9\u30A2\u304C\u30D4\u30AB\u30D4\u30AB\u306B\u306A\u3063\u305F\u3088\uFF01<ruby>\u6700\u9AD8<rt>\u3055\u3044\u3053\u3046</rt></ruby>\u30B3\u30F3\u30DC\u306F ${this.maxCombo} <ruby>\u9023\u7D9A<rt>\u308C\u3093\u305E\u304F</rt></ruby>\uFF01<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092\u305F\u304F\u3055\u3093<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u3089\u308C\u305F\u306D\uFF01`
        );
      } else {
        this.renderer.conveyor.currentSpriteKey = this.sortQueue[this.sortIndex].spriteKey;
        this.renderer.conveyor.nextSpriteKey = this.sortQueue[this.sortIndex + 1]?.spriteKey ?? null;
        this.renderer.conveyor.itemX = 0.16;
        this.renderer.conveyor.itemState = "riding";
        this.renderer.conveyor.stopPauseTimer = 0;
        this.renderer.conveyor.stopperBounce = 0;
        this.renderer.conveyor.itemEnterProgress = 0;
        this.renderCurrentScreen();
      }
    }
    showPetBottleTip(onClose) {
      this.audio.playDiscover();
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel" style="max-width:560px;">
          <h2 class="modal-title">\u{1F4A1} \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u30DD\u30A4\u30F3\u30C8\uFF01</h2>
          <img class="choice-sprite" src="${SPRITE_PATHS.pet}" alt="\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB">
          <p class="guide-text" style="margin:0;">
            \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F\u3001<strong>\u30AD\u30E3\u30C3\u30D7\u3084\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3001<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u3092\u3059\u3059\u3044\u3067</strong><ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3053\u3068\u304C<ruby>\u591A<rt>\u304A\u304A</rt></ruby>\u3044\u3088\uFF01<br>
            \u304D\u308C\u3044\u306B\u3059\u308B\u3068\u3001\u30EA\u30B5\u30A4\u30AF\u30EB\u3057\u3084\u3059\u304F\u306A\u308B\u3093\u3060\uFF01
          </p>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          <button class="btn btn-green btn-lg" id="pet-tip-ok">\u308F\u304B\u3063\u305F\uFF01\u3064\u304E\u3078 \u2794</button>
        </div>
      </div>
    `;
      const btn = document.getElementById("pet-tip-ok");
      btn?.addEventListener("click", () => {
        this.audio.playClick();
        this.closeModal();
        onClose();
      });
    }
    shuffleCopy(items) {
      const arr = [...items];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }
    /** ミッション4の「どうして？」ミニ問題モーダル（正解・不正解どちらでも解説を表示） */
    showM4WhyModal(onDone) {
      const q = this.m4WhyPool[this.m4WhyIndex];
      this.m4WhyIndex += 1;
      if (!q) {
        onDone();
        return;
      }
      this.blockingModalOpen = true;
      this.audio.playDiscover();
      const navi = NAVI_GUIDES.mission4;
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel" style="max-width:600px;">
          <div class="title-tag" style="background:var(--sky-main);">\u{1F4A1} \u3069\u3046\u3057\u3066\uFF1F</div>
          <div class="navi-clear-row">
            <img class="navi-clear-face" src="${NAVI_PATHS[navi]}" alt="${NAVI_NAMES[navi]}">
            <div class="guide-text" style="text-align:left;">${q.questionHtml}</div>
          </div>
          <div class="quiz-choices-col">
            ${q.choices.map(
        (c, idx) => `
                <button class="quiz-choice-btn" data-m4why="${c.id}">
                  <span class="quiz-choice-letter">${["A", "B", "C"][idx] ?? idx + 1}</span>
                  <span class="quiz-choice-label">${c.labelHtml}</span>
                </button>
              `
      ).join("")}
          </div>
          <div class="m4why-explain guide-text" style="display:none; text-align:left;"></div>
          <button class="btn btn-green btn-lg" id="m4why-next" style="display:none;">\u308F\u304B\u3063\u305F\uFF01\u3064\u304E\u3078 \u2794</button>
        </div>
      </div>
    `;
      this.modalLayer.querySelectorAll("[data-m4why]").forEach((el) => {
        el.addEventListener("click", () => {
          if (el.classList.contains("answered")) return;
          const picked = q.choices.find((c) => c.id === el.dataset.m4why);
          if (!picked) return;
          const correct = q.choices.find((c) => c.isCorrect);
          this.modalLayer.querySelectorAll("[data-m4why]").forEach((b) => {
            b.classList.add("answered");
            const bc = q.choices.find((c) => c.id === b.dataset.m4why);
            if (bc?.isCorrect) {
              b.classList.add("correct-picked");
            } else if (b === el) {
              b.classList.add("wrong-tried");
              b.classList.remove("shake");
              void b.offsetWidth;
              b.classList.add("shake");
            } else {
              b.setAttribute("disabled", "");
            }
          });
          if (picked.isCorrect) {
            this.audio.playPop();
            this.score += 50;
          } else {
            this.audio.playGentleShake();
          }
          const ex = this.modalLayer.querySelector(".m4why-explain");
          if (ex) {
            ex.style.display = "block";
            ex.innerHTML = `${picked.isCorrect ? "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> " : `\u{1F4A1} \u304A\u3057\u3044\uFF01\u305B\u3044\u304B\u3044\u306F\u300C${correct.labelHtml}\u300D\u3060\u3088\u3002`} ${q.explainHtml}`;
          }
          const next = document.getElementById("m4why-next");
          if (next) next.style.display = "";
          this.syncWindowState();
        });
      });
      document.getElementById("m4why-next")?.addEventListener("click", () => {
        this.audio.playClick();
        this.blockingModalOpen = false;
        this.closeModal();
        onDone();
      });
    }
    // ---------- MISSION 5: INCINERATION & RECYCLING ----------
    renderMission5() {
      if (this.m5Phase === "after") {
        this.renderMission5After();
        return;
      }
      const item = this.sortQueue[this.sortIndex];
      const total = this.sortQueue.length;
      const guideMsg = this.activeDiscoveryHtml ? `\u{1F4A1} <strong>\u306F\u3063\u3051\u3093\uFF01</strong> ${this.activeDiscoveryHtml}` : this.processMessage || "\u308F\u304B\u308C\u305F\u30B4\u30DF\u3092\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044<ruby>\u51E6\u7406\u65BD\u8A2D<rt>\u3057\u3087\u308A\u3057\u305B\u3064</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308D\u3046\uFF01\u3069\u3061\u3089\u306E<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3078\u3044\u304F\u304B\u306A\uFF1F";
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1F3ED} \u30DF\u30C3\u30B7\u30E7\u30F35\uFF1A\u30B4\u30DF\u306E\u3086\u304F\u3048\uFF08${Math.min(this.sortIndex + 1, total)}/${total}\uFF09`)}
      ${this.sortIndex === 0 ? "" : this.renderHotspots("processing")}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
            <div class="guide-text">${guideMsg}</div>
          </div>
          ${this.sortIndex === 0 ? `<div class="local-first-banner">\u{1F30F} ${LOCAL_FIRST_HTML}</div>` : ""}
          ${item ? `<div class="sort-item-tag">${item.nameHtml}</div>` : ""}
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">
          ${this.hintHtml ? `<div class="hint-bubble">${this.hintHtml}</div>` : ""}
          <div class="bins-row">
            <button class="sort-bin-btn bin-burnable" data-process="burnable">
              <div class="bin-icon-circle">\u{1F525}</div>
              <div class="bin-text-col">
                <div class="bin-title"><ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308B</div>
                <div class="bin-sub">\u3082\u3084\u3059\u30B4\u30DF\u3092<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3059\u308B\u3088</div>
              </div>
            </button>
            <button class="sort-bin-btn bin-resource" data-process="resource">
              <div class="bin-icon-circle">\u267B\uFE0F</div>
              <div class="bin-text-col">
                <div class="bin-title">\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308B</div>
                <div class="bin-sub"><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092<ruby>\u518D\u751F\u5229\u7528<rt>\u3055\u3044\u305B\u3044\u308A\u3088\u3046</rt></ruby>\u3059\u308B\u3088</div>
              </div>
            </button>
          </div>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
    }
    handleProcessChoice(dest) {
      if (this.sortLocked) return;
      const item = this.sortQueue[this.sortIndex];
      if (!item) return;
      const isCorrect = dest === "burnable" ? item.category === "burnable" : item.category !== "burnable";
      if (isCorrect) {
        this.sortLocked = true;
        this.hintHtml = "";
        this.score += 120;
        this.audio.playMachine();
        this.audio.playPop();
        const targetNx = dest === "burnable" ? 0.22 : 0.78;
        this.renderer.conveyor.currentSpriteKey = null;
        this.flySortItem(item, targetNx, 0.45, () => {
          if (dest === "burnable") {
            this.renderer.triggerProcessEffect("incinerate");
            this.processMessage = "\u{1F525} <strong><ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u51E6\u7406\u4E2D<rt>\u3057\u3087\u308A\u3061\u3085\u3046</rt></ruby>\uFF01</strong> <ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>\u3067\u306F\u3001\u30B4\u30DF\u3092<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3044<ruby>\u6E29\u5EA6<rt>\u304A\u3093\u3069</rt></ruby>\u3067<ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3066\u3001<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092<ruby>\u5927<rt>\u304A\u304A</rt></ruby>\u304D\u304F<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3088\uFF01";
          } else {
            this.renderer.triggerProcessEffect("recycle");
            this.processMessage = "\u267B\uFE0F <strong>\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u52A0\u5DE5\u4E2D<rt>\u304B\u3053\u3046\u3061\u3085\u3046</rt></ruby>\uFF01</strong> <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306F<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5<rt>\u304B\u3053\u3046</rt></ruby>\u3055\u308C\u3001<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3088\uFF01";
          }
          this.renderMission5();
          this.bindUiEvents();
          setTimeout(() => {
            this.sortIndex += 1;
            this.sortLocked = false;
            if (this.sortIndex >= this.sortQueue.length) {
              this.m5Phase = "after";
              this.processMessage = "";
              this.renderMission5();
              this.bindUiEvents();
            } else {
              this.renderer.conveyor.currentSpriteKey = this.sortQueue[this.sortIndex].spriteKey;
              this.renderer.conveyor.itemEnterProgress = 0;
              this.renderMission5();
              this.bindUiEvents();
            }
          }, 1250);
        });
      } else {
        this.audio.playGentleShake();
        this.renderer.conveyor.shakeTimer = 0.45;
        this.hintHtml = item.category === "burnable" ? "\u{1F525} \u3082\u3084\u3059\u30B4\u30DF\u306F\u3001\u3072\u3060\u308A\u306E<strong><ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby></strong>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u3063\u3066\u307F\u3088\u3046\uFF01" : "\u267B\uFE0F <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306F\u3001\u307F\u304E\u306E<strong>\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby></strong>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u3063\u3066\u307F\u3088\u3046\uFF01";
        this.renderMission5();
        this.bindUiEvents();
      }
      this.syncWindowState();
    }
    /** ミッション5の後半：処理のその先（タブで段階的に学ぶ） */
    renderMission5After() {
      const tabs = [
        { id: "burn", labelHtml: "\u{1F525} <ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u306E<ruby>\u6D41<rt>\u306A\u304C</rt></ruby>\u308C" },
        { id: "heat", labelHtml: "\u2668\uFE0F <ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u306E<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3044<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>" },
        { id: "exhaust", labelHtml: "\u{1F32B}\uFE0F \u3051\u3080\u308A\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>" },
        { id: "pet", labelHtml: "\u267B\uFE0F PET\u306E<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>" },
        { id: "others", labelHtml: "\u{1F96B} \u307B\u304B\u306E<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>" },
        { id: "landfill", labelHtml: "\u26F0\uFE0F <ruby>\u6700\u7D42\u51E6\u5206\u5834<rt>\u3055\u3044\u3057\u3085\u3046\u3057\u3087\u3076\u3093\u3058\u3087\u3046</rt></ruby>" }
      ];
      this.uiLayer.innerHTML = `
      ${this.renderTopHud("\u{1F3ED} \u30DF\u30C3\u30B7\u30E7\u30F35\uFF1A\u30B4\u30DF\u306E\u3086\u304F\u3048")}
      <div class="after-screen">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">\u30B4\u30DF\u306F\u3001\u305D\u306E\u3042\u3068\u3069\u3046\u306A\u308B\u306E\uFF1F \u30BF\u30D6\u3092\u30BF\u30C3\u30D7\u3057\u3066\u3001\u3058\u3085\u3093\u3070\u3093\u306B<ruby>\u898B<rt>\u307F</rt></ruby>\u3066\u307F\u3088\u3046\uFF01</div>
        </div>
        <div class="m5-tabs">
          ${tabs.map(
        (t) => `
              <button class="m5-tab-btn ${this.m5AfterTab === t.id ? "active" : ""}" data-m5-tab="${t.id}">
                ${this.m5VisitedTabs.has(t.id) ? "\u2705 " : ""}${t.labelHtml}
              </button>
            `
      ).join("")}
        </div>
        <div class="m5-tab-body">
          ${this.renderM5TabContent()}
        </div>
        <button class="btn btn-green btn-lg" data-action="m5-finish">\u{1F440} \u898B\u5B66\u5B8C\u4E86\uFF01</button>
      </div>
    `;
    }
    renderM5TabContent() {
      if (this.m5AfterTab === "burn") {
        const steps = M5_INCINERATION_STEPS;
        return `
        <div class="m5-flow-list">
          ${steps.slice(0, this.m5BurnRevealed).map(
          (s, i) => `
              <div class="m5-flow-step">
                <span class="m5-flow-num">${i + 1}</span>
                <span class="m5-flow-icon">${s.icon}</span>
                <div class="m5-flow-text-col">
                  <div class="m5-flow-title">${s.titleHtml}</div>
                  <div class="m5-flow-desc">${s.descHtml}</div>
                </div>
              </div>
            `
        ).join("")}
        </div>
        <div class="flow-note">\u{1F525} <ruby>\u71C3<rt>\u3082</rt></ruby>\u3084\u3057\u3066\u3082\u3001\u3059\u3079\u3066\u306A\u304F\u306A\u308B\u308F\u3051\u3067\u306F\u306A\u3044\u3088\u3002<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306A\u3069\u304C<ruby>\u6B8B<rt>\u306E\u3053</rt></ruby>\u308A\u3001<ruby>\u9069\u5207<rt>\u3066\u304D\u305B\u3064</rt></ruby>\u306B<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3055\u308C\u3001<ruby>\u4E00\u90E8<rt>\u3044\u3061\u3076</rt></ruby>\u3092<ruby>\u518D\u5229\u7528<rt>\u3055\u3044\u308A\u3088\u3046</rt></ruby>\u3059\u308B<ruby>\u5834\u5408<rt>\u3070\u3042\u3044</rt></ruby>\u3082\u3042\u308B\u3088\u3002</div>
        <div class="flow-note">${M5_BURN_LINK_HTML}</div>
        ${this.m5BurnRevealed < steps.length ? `<button class="btn btn-orange btn-lg" data-action="m5-next-step">\u3064\u304E\u306E<ruby>\u5DE5\u7A0B<rt>\u3053\u3046\u3066\u3044</rt></ruby>\u3078 \u2794\uFF08${this.m5BurnRevealed}/${steps.length}\uFF09</button>` : `<div class="combo-banner">\u2728 <ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u306E<ruby>\u6D41<rt>\u306A\u304C</rt></ruby>\u308C\u3001\u305C\u3093\u3076<ruby>\u898B<rt>\u307F</rt></ruby>\u3089\u308C\u305F\u306D\uFF01 \u2728</div>`}
      `;
      }
      if (this.m5AfterTab === "heat") {
        const steps = M5_HEAT_FLOW;
        return `
        <div class="m5-flow-list">
          ${steps.slice(0, this.m5HeatRevealed).map(
          (s, i) => `
              <div class="m5-flow-step">
                <span class="m5-flow-num">${i + 1}</span>
                <span class="m5-flow-icon">${s.icon}</span>
                <div class="m5-flow-text-col">
                  <div class="m5-flow-title">${s.titleHtml}</div>
                  <div class="m5-flow-desc">${s.descHtml}</div>
                </div>
              </div>
            `
        ).join("")}
        </div>
        <div class="flow-note">\u2668\uFE0F ${M5_HEAT_NOTE_HTML}</div>
        ${this.m5HeatRevealed < steps.length ? `<button class="btn btn-orange btn-lg" data-action="m5-next-step">\u3064\u304E\u3078 \u2794\uFF08${this.m5HeatRevealed}/${steps.length}\uFF09</button>` : `<div class="combo-banner">\u2728 <ruby>\u71B1<rt>\u306D\u3064</rt></ruby>\u306E<ruby>\u6D41<rt>\u306A\u304C</rt></ruby>\u308C\u3001\u305C\u3093\u3076<ruby>\u898B<rt>\u307F</rt></ruby>\u3089\u308C\u305F\u306D\uFF01 \u2728</div>`}
      `;
      }
      if (this.m5AfterTab === "exhaust") {
        return `
        <p class="guide-text" style="margin:0; text-align:left;">${M5_EXHAUST_HTML}</p>
        <div class="exhaust-flow" aria-label="\u6392\u30AC\u30B9\u51E6\u7406\u306E\u6D41\u308C">
          <div class="exhaust-node">\u{1F525}<br><ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby></div>
          <div class="exhaust-track"><span class="exhaust-dot">\u{1F4A8}</span><span class="exhaust-dot d2">\u{1F4A8}</span><span class="exhaust-dot d3">\u{1F4A8}</span></div>
          <div class="exhaust-node">\u{1F32B}\uFE0F<br><ruby>\u6392<rt>\u306F\u3044</rt></ruby>\u30AC\u30B9<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby></div>
          <div class="exhaust-track"><span class="exhaust-dot">\u2601\uFE0F</span><span class="exhaust-dot d2">\u2601\uFE0F</span><span class="exhaust-dot d3">\u2601\uFE0F</span></div>
          <div class="exhaust-node">\u2601\uFE0F<br><ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby></div>
        </div>
        <div class="flow-note">\u3051\u3080\u308A\u306F\u3001\u304D\u308C\u3044\u306B\u3057\u3066\u304B\u3089<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3088\u3002</div>
      `;
      }
      if (this.m5AfterTab === "pet") {
        const placed = this.m5PetPlaced;
        const done = placed.length >= M5_PET_FLOW.length;
        return `
        <p class="guide-text" style="margin:0;">\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u304C\u3046\u307E\u308C\u304B\u308F\u308B\u307E\u3067\u306E<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>\u3092\u3001\u30BF\u30C3\u30D7\u3057\u3066\u306A\u3089\u3079\u3088\u3046\uFF01 ${done ? "" : `\u3064\u304E\u306F\u300C${M5_PET_FLOW[placed.length].titleHtml}\u300D\u3060\u3088\u3002`}</p>
        <div class="flow-note">${M5_PET_TRANSPORT_NOTE_HTML}</div>
        <div class="pet-order-placed">
          ${M5_PET_FLOW.map((s, i) => {
          const isPlaced = i < placed.length;
          return `<div class="pet-order-slot ${isPlaced ? "filled" : ""}">${isPlaced ? `<span class="pet-order-num">${i + 1}</span>${s.icon} ${s.titleHtml}<span class="pet-order-meta">\u{1F4CD}${s.placeHtml}</span>` : `${i + 1}\u3070\u3093\u3081`}</div>`;
        }).join("")}
        </div>
        ${done ? `<div class="combo-banner">\u2728 \u304B\u3093\u307A\u304D\u306A<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>\uFF01\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E\u3086\u304F\u3048\u304C\u308F\u304B\u3063\u305F\u306D\uFF01 \u2728</div>
               <button class="btn btn-yellow" data-action="pet-order-reset">\u{1F504} \u3082\u3046\u3044\u3061\u3069\u306A\u3089\u3079\u308B</button>` : `<div class="pet-order-grid">
                ${this.m5PetOrder.map((id) => {
          const s = M5_PET_FLOW.find((f) => f.id === id);
          const isPlaced = placed.includes(id);
          const isWrong = this.m5PetWrongId === id;
          return `
                      <button class="pet-order-card ${isPlaced ? "placed" : ""} ${isWrong ? "wrong-pick" : ""}" data-pet-order="${id}" ${isPlaced ? "disabled" : ""}>
                        <span class="pet-order-icon">${s.icon}</span>
                        <span class="pet-order-title">${s.titleHtml}</span>
                        <span class="pet-order-desc">${s.descHtml}</span>
                        <span class="pet-order-meta">\u{1F4CD}${s.placeHtml} \u{1F464}${s.whoHtml}</span>
                      </button>
                    `;
        }).join("")}
              </div>`}
      `;
      }
      if (this.m5AfterTab === "others") {
        return `
        <div class="m5-flow-list">
          ${M5_RECYCLE_OTHERS.map(
          (s) => `
            <div class="m5-flow-step">
              <span class="m5-flow-icon">${s.icon}</span>
              <div class="m5-flow-text-col">
                <div class="m5-flow-title">${s.titleHtml}</div>
                <div class="m5-flow-desc">${s.descHtml}</div>
              </div>
            </div>
          `
        ).join("")}
        </div>
        <div class="flow-note">\u267B\uFE0F <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3054\u3068\u306B\u3001<ruby>\u5DE5\u7A0B<rt>\u3053\u3046\u3066\u3044</rt></ruby>\u304C\u3061\u304C\u3046\u3088\u3002\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u30FB\u304B\u3093\u30FB<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u30FB\u3073\u3093\u3001\u305D\u308C\u305E\u308C\u306B<ruby>\u5408<rt>\u3042</rt></ruby>\u3063\u305F<ruby>\u65B9\u6CD5<rt>\u307B\u3046\u307B\u3046</rt></ruby>\u3067\u3046\u307E\u308C\u304B\u308F\u308B\u3093\u3060\u306D\uFF01</div>
      `;
      }
      return `
      <div class="m5-flow-list">
        ${M5_LANDFILL_POINTS.map(
        (p) => `
          <div class="m5-flow-step">
            <span class="m5-flow-icon">\u26F0\uFE0F</span>
            <div class="m5-flow-text-col">
              <div class="m5-flow-desc">${p}</div>
            </div>
          </div>
        `
      ).join("")}
      </div>
      <p class="guide-text" style="margin:0; text-align:left;">${M5_LANDFILL_CLOSING_HTML}</p>
    `;
    }
    /** M5後半タブの切り替え（PETタブ初回はカードをシャッフル） */
    switchM5Tab(tab) {
      this.audio.playClick();
      this.m5AfterTab = tab;
      this.m5VisitedTabs.add(tab);
      if (tab === "pet" && this.m5PetOrder.length === 0) {
        this.m5PetOrder = this.shuffleCopy(M5_PET_FLOW.map((s) => s.id));
        this.m5PetPlaced = [];
        this.m5PetWrongId = null;
      }
      this.renderMission5();
      this.bindUiEvents();
    }
    advanceM5Step() {
      this.audio.playClick();
      if (this.m5AfterTab === "burn") {
        this.m5BurnRevealed = Math.min(M5_INCINERATION_STEPS.length, this.m5BurnRevealed + 1);
      } else if (this.m5AfterTab === "heat") {
        this.m5HeatRevealed = Math.min(M5_HEAT_FLOW.length, this.m5HeatRevealed + 1);
      }
      this.renderMission5();
      this.bindUiEvents();
    }
    /** PET並べ替え：正しい順番のカードだけ置ける */
    handlePetOrderPick(id) {
      const expected = M5_PET_FLOW[this.m5PetPlaced.length];
      if (!expected || this.m5PetPlaced.includes(id)) return;
      if (id === expected.id) {
        this.audio.playPop();
        this.score += 50;
        this.m5PetPlaced = [...this.m5PetPlaced, id];
        this.m5PetWrongId = null;
        this.renderer.spawnStars(0.5, 0.44, 14, false);
        if (this.m5PetPlaced.length >= M5_PET_FLOW.length && !this.m5PetOrderCleared) {
          this.m5PetOrderCleared = true;
          this.audio.playFanfare();
          this.renderer.spawnConfettiBurst(30);
          this.persist();
        }
        this.renderMission5();
        this.bindUiEvents();
      } else {
        this.audio.playGentleShake();
        this.m5PetWrongId = id;
        this.renderMission5();
        this.bindUiEvents();
      }
      this.syncWindowState();
    }
    // ---------- MISSION COMPLETE & REWARDS ----------
    completeMission(missionId, newCards, summaryHtml) {
      this.stamps.add(missionId);
      const unlockedCards = [];
      newCards.forEach((c) => {
        if (!this.cards.has(c)) {
          this.cards.add(c);
          unlockedCards.push(c);
        }
      });
      this.persist();
      this.audio.playStamp();
      this.renderer.spawnConfettiBurst(35);
      const cardHtml = newCards.length ? `
        <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
          ${newCards.map((cid) => {
        const card = CARDS_4R.find((c) => c.id === cid);
        return `
                <div class="card-4r" style="width:190px;">
                  <img class="card-4r-img" src="${SPRITE_PATHS[card.spriteKey]}" alt="">
                  <span class="card-4r-en" style="background:${card.color};">${card.en}</span>
                  <div class="card-4r-ja">${card.kana}\uFF1A${card.actionHtml}</div>
                  <div class="card-4r-desc">${card.descHtml}</div>
                </div>
              `;
      }).join("")}
        </div>
      ` : "";
      const all4RJustCompleted = this.cards.size === 4 && !this.all4RCelebrated;
      if (all4RJustCompleted) {
        this.all4RCelebrated = true;
      }
      const all5Done = this.stamps.size >= 5;
      const nextMissionId = MISSIONS.find((m) => !this.stamps.has(m.id))?.id;
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel">
          <div class="title-tag" style="background:var(--orange-main);">\u{1F4AE} \u30DF\u30C3\u30B7\u30E7\u30F3${missionId} \u30AF\u30EA\u30A2\uFF01</div>
          <h2 class="modal-title">\u30B9\u30BF\u30F3\u30D7\u3092\u30B2\u30C3\u30C8\u3057\u305F\u3088\uFF01</h2>
          <p class="guide-text" style="margin:0;">${summaryHtml}</p>
          ${NAVI_CLEAR_LINES[missionId] ? `
            <div class="navi-clear-row">
              <img class="navi-clear-face" src="${NAVI_PATHS[NAVI_GUIDES[`mission${missionId}`]]}" alt="${NAVI_NAMES[NAVI_GUIDES[`mission${missionId}`]]}">
              <div class="guide-text" style="text-align:left;"><strong>${NAVI_NAMES[NAVI_GUIDES[`mission${missionId}`]]}\uFF1A</strong>${NAVI_CLEAR_LINES[missionId]}</div>
            </div>` : ""}
          ${cardHtml}
          ${all4RJustCompleted ? `<div class="hint-bubble" style="border-color:var(--green-main); background:var(--green-light);">
                   \u{1F38A} <strong>4R\u30AB\u30FC\u30C9\u304C4\u307E\u3044\u305C\u3093\u3076\u305D\u308D\u3063\u305F\u3088\uFF01</strong> ${FOUR_R_PRINCIPLE_HTML}
                 </div>` : ""}
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            ${all5Done ? `<button class="btn btn-orange btn-lg" id="mc-goal">\u{1F451} \u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u30DE\u30B9\u30BF\u30FC\u306E\u30B4\u30FC\u30EB\u3078\uFF01</button>` : nextMissionId ? `<button class="btn btn-green btn-lg" id="mc-next">\u30DF\u30C3\u30B7\u30E7\u30F3${nextMissionId}\u3078\u3059\u3059\u3080 \u2794</button>` : ""}
            <button class="btn btn-yellow" id="mc-hub">\u{1F5FA}\uFE0F \u30DE\u30C3\u30D7\u3078\u3082\u3069\u308B</button>
          </div>
        </div>
      </div>
    `;
      document.getElementById("mc-goal")?.addEventListener("click", () => {
        this.audio.playClick();
        this.goToScreen("goal");
      });
      document.getElementById("mc-next")?.addEventListener("click", () => {
        this.audio.playClick();
        if (nextMissionId) {
          this.goToScreen(`mission${nextMissionId}`);
        }
      });
      document.getElementById("mc-hub")?.addEventListener("click", () => {
        this.audio.playClick();
        this.goToScreen("hub");
      });
    }
    // ---------- まちチャレンジ「みんなで守る まちのごみ処理」（担当：なみ） ----------
    renderTownChallenge() {
      if (this.townPhase === "roles") {
        this.uiLayer.innerHTML = `
        ${this.renderTopHud("\u{1F3D8}\uFE0F \u307F\u3093\u306A\u3067\u5B88\u308B \u307E\u3061\u306E\u3054\u307F\u51E6\u7406")}
        <div class="quiz-stage">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
            <div class="guide-text">\u30B4\u30DF\u306E<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u306F\u3001\u3072\u3068\u308A\u3060\u3051\u3067\u306F\u3067\u304D\u306A\u3044\u3093\u3060\u3002\u3069\u3093\u306A<ruby>\u4EBA<rt>\u3072\u3068</rt></ruby>\u305F\u3061\u304C\u304B\u304B\u308F\u3063\u3066\u3044\u308B\u304B\u306A\uFF1F</div>
          </div>
          <div class="quiz-card">
            <div class="town-roles-grid">
              ${TOWN_ROLES.map(
          (r) => `
                <div class="town-role-card">
                  <div class="town-role-name">${r.nameHtml}</div>
                  <div class="town-role-desc">${r.roleHtml}</div>
                </div>
              `
        ).join("")}
            </div>
            <button class="btn btn-green btn-lg" data-action="town-start">\u307E\u3061\u306E\u5834\u9762\u3078\u3059\u3059\u3080 \u2794</button>
          </div>
        </div>
        <div></div>
      `;
        return;
      }
      if (this.townPhase === "summary" || this.townPhase === "done") {
        const done = this.townPhase === "done";
        this.uiLayer.innerHTML = `
        ${this.renderTopHud("\u{1F3D8}\uFE0F \u307F\u3093\u306A\u3067\u5B88\u308B \u307E\u3061\u306E\u3054\u307F\u51E6\u7406")}
        <div class="quiz-stage">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
            <div class="guide-text">${done ? "\u{1F31F} \u307E\u3061\u30C1\u30E3\u30EC\u30F3\u30B8 \u30AF\u30EA\u30A2\uFF01\u307F\u3093\u306A\u3067\u5B88\u308B\u3063\u3066\u3001\u3059\u3054\u3044\u306D\uFF01" : "3\u3064\u306E\u5834\u9762\u3001\u3088\u304F<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u305F\u306D\uFF01\u307E\u3068\u3081\u3092<ruby>\u898B<rt>\u307F</rt></ruby>\u3066\u307F\u3088\u3046\uFF01"}</div>
          </div>
          <div class="quiz-card">
            <div class="town-roles-grid">
              ${TOWN_ROLES.map(
          (r) => `
                <div class="town-role-card">
                  <div class="town-role-name">${r.nameHtml}</div>
                  <div class="town-role-desc">${r.roleHtml}</div>
                </div>
              `
        ).join("")}
            </div>
            <p class="guide-text" style="margin:0; text-align:left;">${TOWN_SUMMARY_HTML}</p>
            ${done ? `<button class="btn btn-yellow btn-lg" data-action="go-hub">\u{1F5FA}\uFE0F \u30DE\u30C3\u30D7\u3078\u3082\u3069\u308B</button>` : `<button class="btn btn-green btn-lg" data-action="town-finish">\u2728 \u30C1\u30E3\u30EC\u30F3\u30B8\u5B8C\u4E86\uFF01</button>`}
          </div>
        </div>
        <div></div>
      `;
        return;
      }
      const scene = TOWN_SCENES[this.townIndex];
      const total = TOWN_SCENES.length;
      if (!scene) return;
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1F3D8}\uFE0F \u307F\u3093\u306A\u3067\u5B88\u308B \u307E\u3061\u306E\u3054\u307F\u51E6\u7406\uFF08${Math.min(this.townIndex + 1, total)}/${total}\uFF09`)}
      <div class="quiz-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">${this.townFeedback || scene.naviQuestionHtml}</div>
        </div>
        <div class="quiz-card">
          <div class="quiz-q-col">
            <div class="quiz-question">${scene.titleHtml}</div>
          </div>
          <div class="quiz-choices-col">
            ${scene.choices.map((c, idx) => {
        const letters = ["A", "B", "C"];
        const pickedCorrect = this.townResolved && c.isCorrect;
        const triedWrong = this.townTriedWrong.has(c.id);
        const stateCls = pickedCorrect ? "correct-picked" : triedWrong ? "wrong-tried" : "";
        const disabledAttr = this.townResolved && !c.isCorrect ? 'disabled style="opacity:0.52;"' : "";
        return `
                  <button class="quiz-choice-btn ${stateCls}" data-town-choice="${c.id}" ${disabledAttr}>
                    <span class="quiz-choice-letter">${pickedCorrect ? "\u2713" : letters[idx] ?? idx + 1}</span>
                    <span class="quiz-choice-label">${c.labelHtml}</span>
                  </button>
                `;
      }).join("")}
          </div>
          ${this.townResolved ? `<button class="btn btn-green btn-lg" data-action="town-next">
                  ${this.townIndex < total - 1 ? "\u3064\u304E\u306E\u5834\u9762\u3078 \u2794" : "\u307E\u3068\u3081\u3092\u307F\u308B \u2794"}
                 </button>` : ""}
        </div>
      </div>
      <div></div>
    `;
    }
    handleTownChoice(choiceId, btn) {
      if (this.townResolved) return;
      const scene = TOWN_SCENES[this.townIndex];
      if (!scene) return;
      const picked = scene.choices.find((c) => c.id === choiceId);
      if (!picked) return;
      if (picked.isCorrect) {
        this.audio.playPop();
        this.score += 100;
        this.townResolved = true;
        this.renderer.spawnStars(0.5, 0.44, 22, true);
        this.townFeedback = `\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> ${scene.explainHtml}`;
        this.renderTownChallenge();
        this.bindUiEvents();
        this.triggerGuideJump();
      } else {
        this.townTriedWrong.add(choiceId);
        this.audio.playGentleShake();
        btn.classList.add("wrong-tried");
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("shake");
        this.townFeedback = "\u{1F4A1} \u304A\u3057\u3044\uFF01\u3082\u3046\u3044\u3061\u3069\u3001\u3069\u3046\u3057\u305F\u3089\u3044\u3044\u304B<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u3066\u307F\u3088\u3046\uFF01";
        const guideEl = this.uiLayer.querySelector(".guide-text");
        if (guideEl) guideEl.innerHTML = this.townFeedback;
      }
      this.syncWindowState();
    }
    advanceTownScene() {
      this.audio.playClick();
      if (this.townIndex < TOWN_SCENES.length - 1) {
        this.townIndex += 1;
        this.townResolved = false;
        this.townFeedback = "";
        this.townTriedWrong.clear();
        this.renderTownChallenge();
        this.bindUiEvents();
      } else {
        this.townPhase = "summary";
        this.renderTownChallenge();
        this.bindUiEvents();
      }
    }
    finishTownChallenge() {
      this.audio.playFanfare();
      this.townCleared = true;
      this.persist();
      this.renderer.spawnConfettiBurst(40);
      this.townPhase = "done";
      this.renderTownChallenge();
      this.bindUiEvents();
    }
    // ---------- 最終まとめ「ナビからの最後のたしかめ！」（担当：そら） ----------
    renderFinalReview() {
      if (this.finalPhase === "message" || this.finalPhase === "done") {
        const done = this.finalPhase === "done";
        this.uiLayer.innerHTML = `
        ${this.renderTopHud("\u{1F31F} \u30CA\u30D3\u304B\u3089\u306E\u6700\u5F8C\u306E\u305F\u3057\u304B\u3081\uFF01")}
        <div class="quiz-stage">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
            <div class="guide-text">${done ? "\u{1F31F} \u3055\u3044\u3054\u307E\u3067\u3088\u304F\u304C\u3093\u3070\u3063\u305F\u306D\uFF01\u30B4\u30DF\u306E\u3086\u304F\u3048\u3001\u3070\u3063\u3061\u308A\u3060\u3088\uFF01" : `${this.finalQuestions.length}\u3082\u3093\u3001\u3088\u304F<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u305F\u306D\uFF01\u3055\u3044\u3054\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u3092<ruby>\u898B<rt>\u307F</rt></ruby>\u3066\u307F\u3088\u3046\uFF01`}</div>
          </div>
          <div class="quiz-card">
            <p class="guide-text" style="margin:0; text-align:left; font-size:clamp(16px,2vw,20px);">${FINAL_MESSAGE_HTML}</p>
            ${done ? `<button class="btn btn-yellow btn-lg" data-action="go-hub">\u{1F5FA}\uFE0F \u30DE\u30C3\u30D7\u3078\u3082\u3069\u308B</button>` : `<button class="btn btn-green btn-lg" data-action="final-finish">\u2728 \u305F\u3057\u304B\u3081\u5B8C\u4E86\uFF01</button>`}
          </div>
        </div>
        <div></div>
      `;
        return;
      }
      const q = this.finalQuestions[this.finalIndex];
      const total = this.finalQuestions.length;
      if (!q) return;
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1F31F} \u30CA\u30D3\u304B\u3089\u306E\u6700\u5F8C\u306E\u305F\u3057\u304B\u3081\uFF01\uFF08${Math.min(this.finalIndex + 1, total)}/${total}\uFF09`)}
      <div class="quiz-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">${this.finalFeedback || "\u3055\u3044\u3054\u306E\u305F\u3057\u304B\u3081\u3060\u3088\uFF01\u3069\u3046\u3057\u3066\u3060\u3068\u601D\u3046\uFF1F"}</div>
        </div>
        <div class="quiz-card">
          <div class="quiz-q-col">
            <div class="quiz-question">${q.questionHtml}</div>
          </div>
          <div class="quiz-choices-col">
            ${q.choices.map((c, idx) => {
        const letters = ["A", "B", "C"];
        const pickedCorrect = this.finalResolved && c.isCorrect;
        const triedWrong = this.finalTriedWrong.has(c.id);
        const stateCls = pickedCorrect ? "correct-picked" : triedWrong ? "wrong-tried" : "";
        const disabledAttr = this.finalResolved && !c.isCorrect ? 'disabled style="opacity:0.52;"' : "";
        return `
                  <button class="quiz-choice-btn ${stateCls}" data-final-choice="${c.id}" ${disabledAttr}>
                    <span class="quiz-choice-letter">${pickedCorrect ? "\u2713" : letters[idx] ?? idx + 1}</span>
                    <span class="quiz-choice-label">${c.labelHtml}</span>
                  </button>
                `;
      }).join("")}
          </div>
          ${this.finalResolved ? `<button class="btn btn-green btn-lg" data-action="final-next">
                  ${this.finalIndex < total - 1 ? "\u3064\u304E\u306E\u3082\u3093\u3060\u3044\u3078 \u2794" : "\u3055\u3044\u3054\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u3078 \u2794"}
                 </button>` : ""}
        </div>
      </div>
      <div></div>
    `;
    }
    handleFinalChoice(choiceId, btn) {
      if (this.finalResolved) return;
      const q = this.finalQuestions[this.finalIndex];
      if (!q) return;
      const picked = q.choices.find((c) => c.id === choiceId);
      if (!picked) return;
      if (picked.isCorrect) {
        this.audio.playPop();
        this.score += 100;
        this.finalResolved = true;
        this.renderer.spawnStars(0.5, 0.44, 22, true);
        this.finalFeedback = `\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01</strong> ${q.explainHtml}`;
        this.renderFinalReview();
        this.bindUiEvents();
        this.triggerGuideJump();
      } else {
        this.finalTriedWrong.add(choiceId);
        this.audio.playGentleShake();
        btn.classList.add("wrong-tried");
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("shake");
        this.finalFeedback = "\u{1F4A1} \u304A\u3057\u3044\uFF01\u3082\u3046\u3044\u3061\u3069<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048\u3066\u307F\u3088\u3046\uFF01";
        const guideEl = this.uiLayer.querySelector(".guide-text");
        if (guideEl) guideEl.innerHTML = this.finalFeedback;
      }
      this.syncWindowState();
    }
    advanceFinalReview() {
      this.audio.playClick();
      if (this.finalIndex < this.finalQuestions.length - 1) {
        this.finalIndex += 1;
        this.finalResolved = false;
        this.finalFeedback = "";
        this.finalTriedWrong.clear();
        this.renderFinalReview();
        this.bindUiEvents();
      } else {
        this.finalPhase = "message";
        this.renderFinalReview();
        this.bindUiEvents();
      }
    }
    finishFinalReview() {
      this.audio.playFanfare();
      this.finalCleared = true;
      this.persist();
      this.renderer.spawnConfettiBurst(40);
      this.finalPhase = "done";
      this.renderFinalReview();
      this.bindUiEvents();
    }
    // ---------- GOAL SCREEN ----------
    renderGoal() {
      this.uiLayer.innerHTML = `
      ${this.renderTopHud("\u{1F451} \u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u30DE\u30B9\u30BF\u30FC", true)}
      <div class="goal-panel">
        <div class="master-crown">\u{1F451} <ruby>\u79F0\u53F7<rt>\u3057\u3087\u3046\u3054\u3046</rt></ruby>\uFF1A\u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u30DE\u30B9\u30BF\u30FC \u{1F451}</div>
        <img class="goal-group-img" src="${NAVI_PATHS.groupCelebration}" alt="6\u4EBA\u306E\u30CA\u30D3\u306E\u304A\u795D\u3044">
        <p class="goal-message">
          \u3084\u3063\u305F\u306D\uFF01 \u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u304F<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u3066\u3001\u307E\u3061\u3092\u304D\u308C\u3044\u306B\u3059\u308B\u3053\u3068\u304C\u3067\u304D\u305F\u3088\uFF01
        </p>

        <div style="display:flex; align-items:center; justify-content:center; gap:16px; flex-wrap:wrap;">
          <img class="choice-sprite" style="height:104px;" src="${SPRITE_PATHS.guide}" alt="\u30DE\u30B9\u30BF\u30FC">
          <img class="choice-sprite" style="height:104px;" src="${SPRITE_PATHS.recycled_goods}" alt="\u518D\u751F\u3055\u308C\u305F\u88FD\u54C1">
          <div style="text-align:left; max-width:340px;">
            <div class="choice-label" style="font-size:17px; color:var(--green-dark);">\u2728 <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u304C\u3046\u307E\u308C\u304B\u308F\u3063\u305F\u3088\uFF01</div>
            <div class="choice-desc">
              <ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u304F<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u3055\u308C\u305F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u304C\u3001\u30CE\u30FC\u30C8\u3084\u30D5\u30EA\u30FC\u30B9\u3001\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u306B\u306A\u3063\u3066<ruby>\u6D3B\u8E8D<rt>\u304B\u3064\u3084\u304F</rt></ruby>\u3057\u3066\u3044\u308B\u3088\uFF01
            </div>
          </div>
        </div>

        <div class="stamps-row">
          ${MISSIONS.map(
        (m) => `
            <div class="stamp-slot earned">
              <div class="stamp-circle">\u{1F4AE}</div>
              <div style="font-size:12px; font-weight:900;">M${m.id}: ${m.stampLabelHtml}</div>
            </div>
          `
      ).join("")}
          ${this.ecoQuizCleared ? `<div class="stamp-slot special-stamp earned">
                   <div class="stamp-circle">\u{1F3C5}</div>
                   <div style="font-size:12px; font-weight:900;">\u30A8\u30B3\u30AF\u30A4\u30BA</div>
                 </div>` : ""}
        </div>

        <div class="cards-4r-grid">
          ${CARDS_4R.map(
        (card) => `
            <div class="card-4r">
              <img class="card-4r-img" style="height:64px;" src="${SPRITE_PATHS[card.spriteKey]}" alt="">
              <span class="card-4r-en" style="background:${card.color};">${card.en}</span>
              <div class="card-4r-ja">${card.kana}\uFF1A${card.actionHtml}</div>
            </div>
          `
      ).join("")}
        </div>

        <div class="municipality-note">${FOUR_R_PRINCIPLE_HTML}</div>
        <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>

        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn btn-orange" data-action="open-crafts">\u2702\uFE0F \u304A\u3046\u3061<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u305A\u304B\u3093\u3092\u307F\u308B</button>
          <button class="btn btn-green" data-action="go-hub">\u{1F5FA}\uFE0F \u3082\u3046\u3044\u3061\u3069<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3092\u305F\u3093\u3051\u3093\u3059\u308B</button>
          <button class="btn btn-yellow" data-action="reset-all">\u{1F504} \u306F\u3058\u3081\u304B\u3089\u3042\u305D\u3076</button>
        </div>
      </div>
    `;
    }
    // ---------- MINI-GAME A: PET BOTTLE PREP ----------
    setupPetPrepMiniGame() {
      this.petPrepLocked = false;
      this.petPrepMsg = "";
      this.petPrepStars = 0;
      this.petPrepSparkleScore = 0;
      this.resetPetBottleState(0);
    }
    resetPetBottleState(bottleIndex) {
      this.renderer.petPrep = {
        active: true,
        bottleIndex,
        step: 0,
        capTaps: 0,
        capMaxTaps: 3,
        capSpinVisual: 0,
        capFlyProgress: 0,
        labelTaps: 0,
        labelMaxTaps: 3,
        labelPeelVisual: 0,
        labelFlyProgress: 0,
        waterPoured: false,
        waterLevel: 0,
        waterPourTimer: 0,
        cleanMeter: 0,
        cleanVisual: 0,
        shakeImpulse: 0,
        shakeDir: 1,
        squashTaps: 0,
        squashMaxTaps: 2,
        squashVisual: 0,
        wiggleTimer: 0,
        enterProgress: 0,
        exitProgress: 0
      };
    }
    renderPetPrepMiniGame() {
      const pp = this.renderer.petPrep;
      const bottleNames = ["\u{1F375} \u304A\u3061\u3083\u30DC\u30C8\u30EB", "\u{1F34A} \u30AA\u30EC\u30F3\u30B8\u30B8\u30E5\u30FC\u30B9", "\u{1FAE7} \u30B5\u30A4\u30C0\u30FC\u30DC\u30C8\u30EB"];
      const bottleLabel = bottleNames[pp.bottleIndex % bottleNames.length];
      const stepLabels = [
        { idx: 0, icon: "\u{1F534}", text: "1. \u30AD\u30E3\u30C3\u30D7" },
        { idx: 1, icon: "\u{1F3F7}\uFE0F", text: "2. \u30E9\u30D9\u30EB" },
        { idx: 2, icon: "\u{1F4A7}", text: "3. \u3059\u3059\u3050" },
        { idx: 3, icon: "\u2194\uFE0F", text: "4. \u3088\u3053\u304B\u3089\u3064\u3076\u3059" }
      ];
      let btnLabel = "";
      let btnCls = "btn-orange";
      if (pp.step === 0) {
        const rem = pp.capMaxTaps - pp.capTaps;
        btnLabel = `\u{1F534} \u304F\u308B\u304F\u308B\u56DE\u3057\u3066\u306F\u305A\u3059\uFF01\uFF08\u3042\u3068${rem}\u304B\u3044\uFF09`;
        btnCls = "btn-orange";
      } else if (pp.step === 1) {
        const rem = pp.labelMaxTaps - pp.labelTaps;
        btnLabel = `\u{1F3F7}\uFE0F \u30DA\u30EA\u30DA\u30EA\u306F\u304C\u3059\uFF01\uFF08\u3042\u3068${rem}\u304B\u3044\uFF09`;
        btnCls = "btn-sky";
      } else if (pp.step === 2) {
        if (!pp.waterPoured) {
          btnLabel = "\u{1F6B0} \u304A\u6C34\u3092\u3044\u308C\u308B\uFF01";
          btnCls = "btn-sky";
        } else {
          btnLabel = `\u{1FAE7} \u30B7\u30E3\u30AB\u30B7\u30E3\u30AB\u3075\u308B\uFF01\uFF08\u30D4\u30AB\u30D4\u30AB ${pp.cleanMeter}%\uFF09`;
          btnCls = "btn-green";
        }
      } else if (pp.step === 3) {
        const rem = pp.squashMaxTaps - pp.squashTaps;
        btnLabel = `\u2194\uFE0F \u3088\u3053\u304B\u3089\u8EFD\u304F\u3064\u3076\u3059\uFF01\uFF08\u3042\u3068${rem}\u304B\u3044\uFF09`;
        btnCls = "btn-yellow";
      }
      const defaultGuide = pp.step === 0 ? `${bottleLabel}\u3092\u30D4\u30AB\u30D4\u30AB\u306B\u3057\u3088\u3046\uFF01\u307E\u305A\u306F<strong>\u30AD\u30E3\u30C3\u30D7</strong>\u3092\u306A\u3093\u304B\u3044\u3082\u30BF\u30C3\u30D7\u3057\u3066\u304F\u308B\u304F\u308B\u306F\u305A\u305D\u3046\uFF01` : pp.step === 1 ? "\u30DD\u30F3\u30C3\uFF01\u30AD\u30E3\u30C3\u30D7\u304C\u306F\u305A\u308C\u305F\u3088\uFF01\u3064\u304E\u306F<strong>\u30E9\u30D9\u30EB</strong>\u3092\u30BF\u30C3\u30D7\u3057\u3066\u30DA\u30EA\u30DA\u30EA\u306F\u304C\u305D\u3046\uFF01" : pp.step === 2 && !pp.waterPoured ? "\u30B9\u30C3\u30AD\u30EA\uFF01\u3064\u304E\u306F<strong>\u3058\u3083\u3050\u3061</strong>\u304B\u3089\u304A<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3092\u3044\u308C\u3066\u3059\u3059\u3054\u3046\uFF01" : pp.step === 2 ? "\u30DC\u30C8\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066<strong>\u30B7\u30E3\u30AB\u30B7\u30E3\u30AB</strong>\u3075\u308D\u3046\uFF01\u30D4\u30AB\u30D4\u30AB100%\u3092\u3081\u3056\u3057\u3066\u306D\uFF01" : pp.step === 3 ? "\u2728 \u30D4\u30AB\u30D4\u30AB100%\uFF01\u3055\u3044\u3054\u306B<strong>\u3088\u3053\u304B\u3089\u8EFD\u304F\u3064\u3076\u3057\u3066</strong>\u3001\u304B\u3055\u3092\u5C0F\u3055\u304F\u3057\u3088\u3046\uFF01" : "\u{1F31F} \u3059\u3063\u304D\u308A<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01\u30EA\u30B5\u30A4\u30AF\u30EB\u3078\u3057\u3085\u3063\u3071\u3064\uFF01";
      const starsHtml = Array.from(
        { length: this.petPrepTotal },
        (_, i) => i < this.petPrepStars ? "\u2B50" : "\u2606"
      ).join("");
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1F9F4} \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB \u3074\u304B\u3074\u304B<ruby>\u5927\u4F5C\u6226<rt>\u3060\u3044\u3055\u304F\u305B\u3093</rt></ruby>\uFF08${Math.min(pp.bottleIndex + 1, this.petPrepTotal)}/${this.petPrepTotal}\uFF09`)}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:5px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
            <div class="guide-text">${this.petPrepMsg || defaultGuide}</div>
            <div class="hud-pill" style="background:#f8f4e3; white-space:nowrap;">${starsHtml} ${this.petPrepSparkleScore}pt</div>
            ${pp.bottleIndex === 0 && pp.step === 0 ? `<div class="local-first-banner">\u{1F30F} ${LOCAL_FIRST_HTML}</div>` : ""}
          </div>
          <div class="pet-steps-row">
            ${stepLabels.map((s) => {
        const stateCls = pp.step > s.idx ? "done" : pp.step === s.idx ? "active" : "";
        return `<span class="pet-step-pill ${stateCls}">${pp.step > s.idx ? "\u2705" : s.icon} ${s.text}</span>`;
      }).join("")}
          </div>
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          ${pp.step < 4 ? `<button class="btn ${btnCls} pet-action-btn" data-action="pet-action">${btnLabel}</button>` : `<div class="combo-banner">\u2728 \u30D4\u30AB\u30D4\u30AB\uFF06\u3059\u3063\u304D\u308A\uFF01\u30EA\u30B5\u30A4\u30AF\u30EBOK\uFF01 \u2728</div>`}
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          <div class="municipality-note">\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u51FA<rt>\u3060</rt></ruby>\u3057<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3084\u3001\u3064\u3076\u3059\u304B\u3069\u3046\u304B\u306F<ruby>\u5E02<rt>\u3057</rt></ruby>\u3084<ruby>\u753A<rt>\u307E\u3061</rt></ruby>\u306B\u3088\u3063\u3066<ruby>\u9055<rt>\u3061\u304C</rt></ruby>\u3046\u3088\u3002<ruby>\u5B9F\u969B<rt>\u3058\u3063\u3055\u3044</rt></ruby>\u306E\u30EB\u30FC\u30EB\u3092<ruby>\u78BA<rt>\u305F\u3057</rt></ruby>\u304B\u3081\u3088\u3046\uFF01</div>
        </div>
      </div>
    `;
    }
    handlePetPrepAction() {
      const pp = this.renderer.petPrep;
      if (!pp.active || this.petPrepLocked || pp.step >= 4) return;
      if (pp.step === 0) {
        pp.capTaps += 1;
        pp.wiggleTimer = 0.22;
        this.petPrepSparkleScore += 20;
        this.score += 20;
        if (pp.capTaps < pp.capMaxTaps) {
          this.audio.playCapTwist(pp.capTaps);
          this.renderer.spawnStars(0.5, 0.34, 8, false);
          this.renderer.spawnFloatingText(
            0.5 + (pp.capTaps % 2 === 0 ? 0.08 : -0.08),
            0.32,
            pp.capTaps === 1 ? "\u304F\u308B\u3063\uFF01" : "\u3082\u3046\u3061\u3087\u3063\u3068\uFF01",
            "#c47842",
            0.95
          );
          this.petPrepMsg = `\u{1F534} \u304F\u308B\u304F\u308B\u2026\u3042\u3068<strong>${pp.capMaxTaps - pp.capTaps}\u304B\u3044</strong>\u30BF\u30C3\u30D7\u3067\u306F\u305A\u308C\u308B\u3088\uFF01`;
        } else {
          pp.step = 1;
          this.petPrepSparkleScore += 40;
          this.score += 40;
          this.audio.playCapPop();
          this.renderer.spawnStars(0.5, 0.32, 20, true);
          this.renderer.spawnFloatingText(0.5, 0.28, "\u30DD\u30F3\u30C3\uFF01\u2728", "#c86d68", 1.2);
          this.petPrepMsg = "\u{1F534} \u30DD\u30F3\u30C3\uFF01\u30AD\u30E3\u30C3\u30D7\u304C\u306F\u305A\u308C\u305F\u3088\uFF01\u3064\u304E\u306F<strong>\u30E9\u30D9\u30EB</strong>\u3092\u30DA\u30EA\u30DA\u30EA\u306F\u304C\u305D\u3046\uFF01";
          this.triggerGuideJump();
        }
        this.renderCurrentScreen();
      } else if (pp.step === 1) {
        pp.labelTaps += 1;
        pp.wiggleTimer = 0.24;
        this.petPrepSparkleScore += 20;
        this.score += 20;
        this.audio.playLabelPeel(pp.labelTaps);
        if (pp.labelTaps < pp.labelMaxTaps) {
          this.renderer.spawnStars(0.54, 0.52, 9, false);
          this.renderer.spawnFloatingText(
            0.56,
            0.46,
            pp.labelTaps === 1 ? "\u30DA\u30EA\u30C3\uFF01" : "\u30DA\u30EA\u30DA\u30EA\uFF01",
            "#548da3",
            1
          );
          this.petPrepMsg = `\u{1F3F7}\uFE0F \u3044\u3044\u305E\uFF01\u3042\u3068<strong>${pp.labelMaxTaps - pp.labelTaps}\u304B\u3044</strong>\u30BF\u30C3\u30D7\u3067\u306F\u304C\u3057\u304D\u308D\u3046\uFF01`;
        } else {
          pp.step = 2;
          this.petPrepSparkleScore += 40;
          this.score += 40;
          this.audio.playPop();
          this.renderer.spawnStars(0.5, 0.5, 22, true);
          this.renderer.spawnFloatingText(0.5, 0.44, "\u30B9\u30C3\u30AD\u30EA\uFF01\u2728", "#4a8a5b", 1.15);
          this.petPrepMsg = "\u{1F3F7}\uFE0F \u30E9\u30D9\u30EB\u304C\u304D\u308C\u3044\u306B\u306F\u304C\u308C\u305F\u3088\uFF01\u3064\u304E\u306F\u304A<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3092\u3044\u308C\u3066\u3059\u3059\u3054\u3046\uFF01";
          this.triggerGuideJump();
        }
        this.renderCurrentScreen();
      } else if (pp.step === 2) {
        if (!pp.waterPoured) {
          pp.waterPoured = true;
          pp.waterPourTimer = 0.65;
          this.petPrepSparkleScore += 25;
          this.score += 25;
          this.audio.playWaterPour();
          this.renderer.spawnBubbles(0.5, 0.48, 16);
          this.renderer.spawnFloatingText(0.5, 0.34, "\u3058\u3083\u30FC\u3063\uFF01\u{1F4A7}", "#548da3", 1.1);
          this.petPrepMsg = "\u{1F4A7} \u304A<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u304C\u306F\u3044\u3063\u305F\u3088\uFF01\u30DC\u30C8\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066<strong>\u30B7\u30E3\u30AB\u30B7\u30E3\u30AB</strong>\u3075\u308D\u3046\uFF01";
          this.renderCurrentScreen();
        } else {
          pp.shakeDir = pp.shakeDir * -1;
          pp.shakeImpulse = 1;
          pp.cleanMeter = Math.min(100, pp.cleanMeter + 25);
          const shakeIdx = Math.round(pp.cleanMeter / 25);
          this.petPrepSparkleScore += 25;
          this.score += 25;
          this.audio.playWaterShake(shakeIdx);
          this.renderer.spawnBubbles(0.5, 0.5, 14);
          this.renderer.spawnStars(0.5 + pp.shakeDir * 0.08, 0.46, 10, pp.cleanMeter >= 75);
          if (pp.cleanMeter < 100) {
            this.renderer.spawnFloatingText(
              0.5 + pp.shakeDir * 0.09,
              0.38,
              shakeIdx % 2 === 1 ? "\u30B7\u30E3\u30AB\u30B7\u30E3\u30AB\uFF01" : "\u3042\u308F\u3042\u308F\uFF01\u{1FAE7}",
              "#548da3",
              1
            );
            this.petPrepMsg = `\u{1FAE7} \u30B7\u30E3\u30AB\u30B7\u30E3\u30AB\uFF01\u30D4\u30AB\u30D4\u30AB\u5EA6 <strong>${pp.cleanMeter}%</strong>\uFF01\u3082\u3063\u3068\u3075\u308D\u3046\uFF01`;
          } else {
            pp.step = 3;
            this.petPrepSparkleScore += 50;
            this.score += 50;
            this.audio.playDiscover();
            this.renderer.spawnStars(0.5, 0.48, 26, true);
            this.renderer.spawnFloatingText(0.5, 0.36, "\u30D4\u30AB\u30D4\u30AB100%\u2728", "#4a8a5b", 1.2);
            this.petPrepMsg = "\u2728 \u306A\u304B\u304C\u30D4\u30AB\u30D4\u30AB100%\u306B\u306A\u3063\u305F\u3088\uFF01\u3055\u3044\u3054\u306B<strong>\u3088\u3053\u304B\u3089\u8EFD\u304F\u3064\u3076\u3057\u3066</strong>\u3001\u304B\u3055\u3092\u5C0F\u3055\u304F\u3057\u3088\u3046\uFF01";
            this.triggerGuideJump();
          }
          this.renderCurrentScreen();
        }
      } else if (pp.step === 3) {
        pp.squashTaps += 1;
        pp.wiggleTimer = 0.25;
        this.audio.playBottleCrush(pp.squashTaps);
        if (pp.squashTaps < pp.squashMaxTaps) {
          this.petPrepSparkleScore += 30;
          this.score += 30;
          this.renderer.spawnStars(0.5, 0.54, 12, false);
          this.renderer.spawnFloatingText(0.5, 0.42, "\u30D9\u30B3\u30C3\uFF01", "#c47842", 1.1);
          this.petPrepMsg = "\u{1F4A5} \u30D9\u30B3\u30C3\uFF01\u3082\u30461\u304B\u3044\u3001\u3088\u3053\u304B\u3089\u8EFD\u304F\u3064\u3076\u305D\u3046\uFF01";
          this.renderCurrentScreen();
        } else {
          pp.step = 4;
          this.petPrepLocked = true;
          this.petPrepStars += 1;
          this.petPrepSparkleScore += 80;
          this.score += 80;
          this.renderer.spawnStars(0.5, 0.52, 28, true);
          this.renderer.spawnFloatingText(0.5, 0.4, "\u304B\u3055\u304C\u5C0F\u3055\u304F\u306A\u3063\u305F\uFF01\u2B50", "#c86d68", 1.25);
          this.petPrepMsg = "\u{1F31F} \u304B\u3055\u304C\u5C0F\u3055\u304F\u306A\u3063\u305F\u3088\uFF01\u30EA\u30B5\u30A4\u30AF\u30EB\u306B\u51FA\u3057\u3084\u3059\u304F\u306A\u3063\u305F\u306D\uFF01";
          this.renderCurrentScreen();
          this.triggerGuideJump();
          setTimeout(() => {
            if (this.screen !== "minigame_pet") return;
            pp.exitProgress = 0.01;
          }, 550);
          setTimeout(() => {
            if (this.screen !== "minigame_pet") return;
            const nextIdx = pp.bottleIndex + 1;
            if (nextIdx >= this.petPrepTotal) {
              this.petPrepCleared = true;
              this.persist();
              const starsBig = "\u2B50".repeat(this.petPrepStars);
              this.showMiniGameClearModal(
                "\u{1F9F4} \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB \u3074\u304B\u3074\u304B\u30DE\u30B9\u30BF\u30FC\uFF01",
                `<div class="pet-tally-box">
                 <div class="pet-tally-stars">${starsBig}</div>
                 <div class="pet-tally-score">\u30AD\u30E9\u30AD\u30E9 \u30B9\u30B3\u30A2\uFF1A<strong>${this.petPrepSparkleScore} \u3066\u3093</strong></div>
               </div>
               3\u307B\u3093\u305C\u3093\u3076\u3001\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092\u306F\u305A\u3057\u3066\u30D4\u30AB\u30D4\u30AB\u306B\u3057\u3001\u3088\u3053\u304B\u3089\u8EFD\u304F\u3064\u3076\u305B\u305F\u306D\uFF01\u304D\u308C\u3044\u306B\u3059\u308B\u3068\u3001\u3042\u305F\u3089\u3057\u3044\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3084<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308A\u3084\u3059\u304F\u306A\u308B\u3088\uFF01`,
                "minigame_pet"
              );
            } else {
              this.resetPetBottleState(nextIdx);
              this.petPrepLocked = false;
              this.petPrepMsg = "";
              this.renderCurrentScreen();
            }
          }, 1150);
        }
      }
      this.syncWindowState();
    }
    // ---------- MINI-GAME B: ごみピット クレーン体験 ----------
    setupCraneMiniGame() {
      this.craneRound = 0;
      this.craneMixed = false;
      this.craneDelivered = 0;
      this.craneMsg = "";
      this.craneHint = "";
      const burnableDefs = this.shuffleCopy([
        SORT_ITEMS_CATALOG.food,
        SORT_ITEMS_CATALOG.fish_veggie,
        SORT_ITEMS_CATALOG.fallen_leaves,
        SORT_ITEMS_CATALOG.dirty_tissue,
        SORT_ITEMS_CATALOG.chopsticks
      ]);
      const pitItems = burnableDefs.map((def, idx) => ({
        id: idx,
        spriteKey: def.spriteKey,
        category: def.category,
        nameHtml: def.nameHtml,
        hintHtml: def.hintHtml,
        nx: 0.22 + idx * 0.14,
        phase: idx * 1.3,
        collected: false
      }));
      this.renderer.crane = {
        active: true,
        phase: "aim",
        trolleyX: 0.5,
        trolleyDir: 1,
        dropDepth: 0,
        clawOpen: 0.78,
        heldItem: null,
        targetChute: null,
        wobbleTimer: 0,
        pitItems
      };
    }
    renderCraneMiniGame() {
      const cr = this.renderer.crane;
      const defaultGuide = cr.phase === "choose" && cr.heldItem ? this.craneMixed ? `\u{1FA9D} <strong>${cr.heldItem.nameHtml}</strong>\u3092\u307E\u305C\u305F\u3088\uFF01\u3064\u304E\u306F<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308D\u3046\uFF01` : `\u{1FA9D} <strong>${cr.heldItem.nameHtml}</strong>\u3092\u3064\u304B\u3093\u3060\u3088\uFF01\u307E\u305A\u306F\u30D4\u30C3\u30C8\u3067<strong>\u307E\u305C\u3088\u3046</strong>\uFF01` : cr.phase === "deliver" ? "\u{1F69A} \u30AF\u30EC\u30FC\u30F3\u3067<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078\u306F\u3053\u3093\u3067\u3044\u308B\u3088\uFF01" : "\u30AF\u30EC\u30FC\u30F3\u304C\u3046\u3054\u3044\u3066\u3044\u308B\u3088\uFF01\u30B4\u30DF\u306E\u3046\u3048\u3067\u30BF\u30C3\u30D7\u3057\u3066<strong>\u3064\u304B\u307E\u3048\u3088\u3046</strong>\uFF01";
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1FA9D} \u3054\u307F\u30D4\u30C3\u30C8 \u30AF\u30EC\u30FC\u30F3\u4F53\u9A13\uFF08${this.craneDelivered}/${this.craneRoundsTotal}\u304B\u3044\uFF09`)}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
            <div class="guide-text">${this.craneMsg || defaultGuide}</div>
          </div>
          ${this.craneDelivered === 0 && !cr.heldItem ? `<div class="local-first-banner">\u{1F30F} ${LOCAL_FIRST_HTML}</div>` : ""}
          <div class="crane-steps-strip">
            ${CRANE_PIT_STEPS.map(
        (s, i) => `<span class="crane-step-chip ${i < 2 ? "done-step" : ""}">${s.icon} ${s.titleHtml}</span>`
      ).join('<span class="crane-step-arrow">\u2794</span>')}
          </div>
          ${cr.heldItem ? `<div class="sort-item-tag">${cr.heldItem.nameHtml}</div>` : ""}
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">
          ${this.craneHint ? `<div class="hint-bubble">${this.craneHint}</div>` : ""}
          ${cr.phase === "choose" ? this.craneMixed ? `<button class="btn btn-orange btn-lg" data-crane-action="furnace">
                     \u{1F525} <ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308B\uFF01
                   </button>` : `<button class="btn btn-sky btn-lg" data-crane-action="mix">
                     \u{1F300} \u30D4\u30C3\u30C8\u3067\u307E\u305C\u308B\uFF01
                   </button>` : `<button class="btn btn-orange btn-lg" data-action="crane-drop" ${cr.phase !== "aim" ? 'disabled style="opacity:0.65;"' : ""}>
                   \u{1FA9D} \u30AF\u30EC\u30FC\u30F3\u3092\u304A\u308D\u3059\uFF01
                 </button>`}
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
    }
    triggerCraneDrop() {
      const cr = this.renderer.crane;
      if (!cr.active || cr.phase !== "aim") return;
      this.audio.playClick();
      cr.phase = "drop";
      this.craneMsg = "\u2B07\uFE0F \u30AF\u30EC\u30FC\u30F3\u304C\u304A\u3061\u3066\u3044\u304F\u3088\u2026\uFF01";
      this.craneHint = "";
      this.renderCurrentScreen();
    }
    updateCrane(dt) {
      const cr = this.renderer.crane;
      if (!cr.active) return;
      if (cr.phase === "drop") {
        cr.dropDepth = Math.min(1, cr.dropDepth + dt * 2.4);
        if (cr.dropDepth >= 1) {
          let best = null;
          let bestDist = Infinity;
          for (const it of cr.pitItems) {
            if (it.collected) continue;
            const d = Math.abs(it.nx - cr.trolleyX);
            if (d < bestDist) {
              bestDist = d;
              best = it;
            }
          }
          if (best && bestDist < 0.22) {
            best.collected = true;
            cr.heldItem = best;
            cr.trolleyX = best.nx;
            cr.clawOpen = 0.08;
            this.audio.playPop();
            this.renderer.spawnStars(cr.trolleyX, 0.62, 14, false);
            this.craneMsg = "";
          } else {
            cr.clawOpen = 0.12;
            this.audio.playGentleShake();
            this.craneMsg = "\u{1F4A1} \u304A\u3057\u3044\uFF01\u3082\u3046\u3044\u3061\u3069\u30B4\u30DF\u306E\u3046\u3048\u3067\u30AF\u30EC\u30FC\u30F3\u3092\u304A\u308D\u3057\u3066\u307F\u3088\u3046\uFF01";
          }
          cr.phase = "lift";
        }
      } else if (cr.phase === "lift") {
        cr.dropDepth = Math.max(0, cr.dropDepth - dt * 2.2);
        if (cr.dropDepth <= 0) {
          if (cr.heldItem) {
            cr.phase = "choose";
            this.renderCurrentScreen();
            this.triggerGuideJump();
          } else {
            cr.phase = "aim";
            this.renderCurrentScreen();
          }
        }
      } else if (cr.phase === "deliver" && cr.targetChute) {
        const destX = 0.22;
        const diff = destX - cr.trolleyX;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.85);
        cr.trolleyX += step;
        if (Math.abs(destX - cr.trolleyX) < 0.01) {
          cr.clawOpen = 0.88;
          cr.heldItem = null;
          cr.targetChute = null;
          this.craneDelivered += 1;
          this.craneRound += 1;
          this.craneMixed = false;
          this.score += 100;
          this.audio.playMachine();
          this.renderer.triggerProcessEffect("incinerate");
          this.renderer.spawnStars(destX, 0.45, 20, false);
          if (this.craneDelivered >= this.craneRoundsTotal) {
            cr.phase = "done";
            this.craneCleared = true;
            this.persist();
            this.renderCurrentScreen();
            setTimeout(() => {
              if (this.screen === "minigame_crane") {
                this.showMiniGameClearModal(
                  "\u{1FA9D} \u30AF\u30EC\u30FC\u30F3\u3081\u3044\u3058\u3093\uFF01",
                  "3\u304B\u3044\u3001\u30B4\u30DF\u3092\u307E\u305C\u3066<ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308C\u305F\u306D\uFF01<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u3067\u3082\u5927\u304D\u306A\u30AF\u30EC\u30FC\u30F3\u304C\u30B4\u30DF\u3092\u307E\u305C\u305F\u308A\u306F\u3053\u3093\u3060\u308A\u3057\u3066\u5927\u304B\u3064\u3084\u304F\u3057\u3066\u3044\u308B\u3088\uFF01",
                  "minigame_crane"
                );
              }
            }, 700);
          } else {
            cr.phase = "aim";
            this.craneMsg = "\u{1F31F} \u30CA\u30A4\u30B9\uFF01\u3064\u304E\u306E\u30B4\u30DF\u3082\u3064\u304B\u307E\u3048\u3088\u3046\uFF01";
            this.renderCurrentScreen();
            this.triggerGuideJump();
          }
        }
      }
    }
    /** クレーン体験：まぜる → 焼却炉へ送る（分別振り分けはしない） */
    handleCraneAction(action) {
      const cr = this.renderer.crane;
      if (!cr.active || cr.phase !== "choose" || !cr.heldItem) return;
      if (action === "mix") {
        if (this.craneMixed) return;
        this.craneMixed = true;
        this.audio.playPop();
        this.renderer.spawnStars(cr.trolleyX, 0.55, 18, false);
        cr.wobbleTimer = 0.6;
        this.craneMsg = "\u{1F300} \u30B4\u30DF\u3092\u307E\u305C\u305F\u3088\uFF01";
        this.craneHint = `\u{1F4A1} \u3069\u3046\u3057\u3066\u307E\u305C\u308B\u306E\u304B\u306A\uFF1F ${CRANE_MIX_REASON_HTML}`;
        this.renderCurrentScreen();
        this.triggerGuideJump();
      } else {
        if (!this.craneMixed) return;
        this.audio.playPop();
        this.craneHint = "";
        this.craneMsg = "";
        cr.targetChute = "burnable";
        cr.phase = "deliver";
        this.renderCurrentScreen();
      }
      this.syncWindowState();
    }
    // ---------- MINI-GAME C: ECO QUIZ CORNER ----------
    setupEcoQuiz() {
      const byField = /* @__PURE__ */ new Map();
      for (const q of ECO_QUIZ_QUESTIONS) {
        const list = byField.get(q.field) ?? [];
        list.push(q);
        byField.set(q.field, list);
      }
      const fields = [...byField.keys()];
      const picked = [];
      for (const f of this.shuffleCopy(fields)) {
        const list = this.shuffleCopy(byField.get(f));
        const q = list.shift();
        if (q) picked.push(q);
        byField.set(f, list);
      }
      const remaining = this.shuffleCopy(fields).flatMap((f) => byField.get(f) ?? []).slice(0, 2);
      picked.push(...remaining);
      this.quizQuestions = this.shuffleCopy(picked).map((q) => ({
        ...q,
        choices: this.shuffleCopy(q.choices)
      }));
      this.quizTotal = this.quizQuestions.length;
      this.quizIndex = 0;
      this.quizResolved = false;
      this.quizFeedback = "";
      this.quizFirstTryCorrect = 0;
      this.quizHadWrongOnCurrent = false;
      this.quizStreak = 0;
      this.quizTriedWrong.clear();
      this.quizFieldScoresThisRun = {};
    }
    renderEcoQuiz() {
      const q = this.quizQuestions[this.quizIndex];
      const total = this.quizQuestions.length;
      if (!q) return;
      const guideMsg = this.quizFeedback || "\u3082\u3093\u3060\u3044\u3092\u3088\u3093\u3067\u3001\u305B\u3044\u304B\u3044\u3060\u3068\u601D\u3046\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u306D\uFF01\uFF08\u307E\u3061\u304C\u3048\u3066\u3082\u306A\u3093\u304B\u3044\u3067\u3082\u3061\u3087\u3046\u305B\u3093\u3067\u304D\u308B\u3088\uFF01\uFF09";
      const progressDotsHtml = this.quizQuestions.map((_, i) => {
        const done = i < this.quizIndex || i === this.quizIndex && this.quizResolved;
        const isCurrent = i === this.quizIndex && !this.quizResolved;
        const cls = done ? "done" : isCurrent ? "current" : "";
        const symbol = done ? "\u2605" : String(i + 1);
        return `<span class="quiz-dot ${cls}" title="${i + 1}\u3082\u3093\u3081">${symbol}</span>`;
      }).join("");
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u2753 \u30A8\u30B3\u30AF\u30A4\u30BA \u30B3\u30FC\u30CA\u30FC\uFF08${this.quizIndex + 1}/${total}\uFF09`)}
      <div class="quiz-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="\u30CA\u30D3">
          <div class="guide-text">${guideMsg}</div>
        </div>
        <div class="quiz-card">
          <div class="quiz-progress-row">
            <div class="quiz-progress-dots" aria-label="\u3057\u3093\u3061\u3087\u304F">${progressDotsHtml}</div>
            ${this.quizStreak >= 2 ? `<span class="quiz-streak-pill">\u{1F525} ${this.quizStreak}\u308C\u3093\u305E\u304F \u305B\u3044\u304B\u3044\uFF01</span>` : ""}
          </div>
          <div class="quiz-header-row">
            <div class="quiz-sprite-frame" style="background:${q.badgeColor}22; border-color:${q.badgeColor};">
              <img class="quiz-sprite ${this.quizResolved ? "celebrate" : ""}" src="${SPRITE_PATHS[q.spriteKey]}" alt="">
            </div>
            <div class="quiz-q-col">
              <span class="quiz-badge" style="background:${q.badgeColor};">${q.badge}</span>
              <span class="quiz-field-tag">\u{1F4DA} ${q.field}</span>
              <div class="quiz-question">${q.questionHtml}</div>
            </div>
          </div>
          <div class="quiz-choices-col">
            ${q.choices.map((c, idx) => {
        const letters = ["A", "B", "C"];
        const pickedCorrect = this.quizResolved && c.isCorrect;
        const triedWrong = this.quizTriedWrong.has(c.id);
        const stateCls = pickedCorrect ? "correct-picked" : triedWrong ? "wrong-tried" : "";
        const disabledAttr = this.quizResolved && !c.isCorrect ? 'disabled style="opacity:0.52;"' : "";
        return `
                  <button class="quiz-choice-btn ${stateCls}" data-quiz-choice="${c.id}" ${disabledAttr}>
                    <span class="quiz-choice-letter">${pickedCorrect ? "\u2713" : letters[idx] ?? idx + 1}</span>
                    <span class="quiz-choice-label">${c.labelHtml}</span>
                  </button>
                `;
      }).join("")}
          </div>
          ${this.quizResolved ? `<button class="btn btn-green" data-action="quiz-next">
                  ${this.quizIndex < total - 1 ? "\u3064\u304E\u306E\u3082\u3093\u3060\u3044\u3078 \u2794" : "\u{1F4AE} \u30DE\u30B9\u30BF\u30FC\u30B9\u30BF\u30F3\u30D7\u3092\u3082\u3089\u3046\uFF01"}
                 </button>` : ""}
        </div>
        <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
      </div>
    `;
    }
    handleEcoQuizChoice(choiceId, btn) {
      if (this.quizResolved) return;
      const q = this.quizQuestions[this.quizIndex];
      if (!q) return;
      const picked = q.choices.find((c) => c.id === choiceId);
      if (!picked) return;
      if (picked.isCorrect) {
        this.quizResolved = true;
        if (!this.quizHadWrongOnCurrent) {
          this.quizFirstTryCorrect += 1;
          this.quizStreak += 1;
          this.ecoQuizFieldScores[q.field] = (this.ecoQuizFieldScores[q.field] ?? 0) + 1;
          this.quizFieldScoresThisRun[q.field] = (this.quizFieldScoresThisRun[q.field] ?? 0) + 1;
          this.persist();
        } else {
          this.quizStreak = 0;
        }
        this.score += 80 + (this.quizStreak >= 2 ? 20 : 0);
        if (this.quizStreak >= 3) {
          this.audio.playCombo(this.quizStreak);
        } else {
          this.audio.playPop();
        }
        this.renderer.spawnStars(0.5, 0.44, this.quizStreak >= 2 ? 28 : 22, true);
        this.renderer.spawnFloatingText(
          0.5,
          0.34,
          this.quizStreak >= 2 ? `\u{1F31F} ${this.quizStreak}\u308C\u3093\u305E\u304F\u305B\u3044\u304B\u3044\uFF01` : "\u305B\u3044\u304B\u3044\uFF01\u2728",
          "#4a8a5b",
          1.15
        );
        this.quizFeedback = q.correctFeedbackHtml;
        this.renderEcoQuiz();
        this.bindUiEvents();
        this.triggerGuideJump();
      } else {
        this.quizHadWrongOnCurrent = true;
        this.quizStreak = 0;
        this.quizTriedWrong.add(choiceId);
        this.audio.playGentleShake();
        btn.classList.add("wrong-tried");
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("shake");
        this.quizFeedback = q.wrongHintHtml;
        const guideEl = this.uiLayer.querySelector(".guide-text");
        if (guideEl) guideEl.innerHTML = this.quizFeedback;
      }
      this.syncWindowState();
    }
    advanceEcoQuiz() {
      this.audio.playClick();
      if (this.quizIndex < this.quizQuestions.length - 1) {
        this.quizIndex += 1;
        this.quizResolved = false;
        this.quizFeedback = "";
        this.quizHadWrongOnCurrent = false;
        this.quizTriedWrong.clear();
        this.renderEcoQuiz();
        this.bindUiEvents();
        this.syncWindowState();
      } else {
        this.showEcoQuizClearModal();
      }
    }
    showEcoQuizClearModal() {
      const total = this.quizQuestions.length;
      this.ecoQuizCleared = true;
      this.ecoQuizBestScore = Math.max(this.ecoQuizBestScore, this.quizFirstTryCorrect);
      this.persist();
      this.audio.playStamp();
      this.audio.playFanfare();
      this.renderer.spawnConfettiBurst(65);
      this.renderer.spawnStars(0.5, 0.36, 28, true);
      const rankText = this.quizFirstTryCorrect === total ? "\u2B50\u2B50\u2B50 \u30D1\u30FC\u30D5\u30A7\u30AF\u30C8\u306F\u304B\u305B\uFF01" : this.quizFirstTryCorrect >= Math.ceil(total * 0.75) ? "\u2B50\u2B50 \u3059\u3054\u3044\uFF01\u30A8\u30B3\u30AF\u30A4\u30BA\u306F\u304B\u305B\uFF01" : "\u2B50 \u305C\u3093\u3082\u3093\u30AF\u30EA\u30A2\uFF01\u304A\u3081\u3067\u3068\u3046\uFF01";
      const fieldRows = Object.entries(this.quizFieldScoresThisRun).filter(([, n]) => n > 0).map(([field, n]) => `<div class="quiz-field-row"><span>\u{1F4DA} ${field}</span><span><strong>${n}</strong>\u3082\u3093 \u305B\u3044\u304B\u3044</span></div>`).join("");
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel quiz-clear-modal">
          <div class="title-tag" style="background:#a86684;">\u{1F4AE} \u3068\u304F\u3079\u3064\u30B9\u30BF\u30F3\u30D7 \u30B2\u30C3\u30C8\uFF01</div>
          <h2 class="modal-title">\u{1F3C5} \u30A8\u30B3\u30AF\u30A4\u30BA \u30DE\u30B9\u30BF\u30FC\uFF01</h2>
          <div class="quiz-master-stamp-wrap">
            <div class="quiz-master-stamp" aria-label="\u30A8\u30B3\u30AF\u30A4\u30BA \u30DE\u30B9\u30BF\u30FC\u30B9\u30BF\u30F3\u30D7">
              <div class="quiz-master-stamp-icon">\u{1F3C5}</div>
              <div class="quiz-master-stamp-text">\u30A8\u30B3\u30AF\u30A4\u30BA<br>\u30DE\u30B9\u30BF\u30FC</div>
            </div>
            <div class="pet-tally-box" style="margin-bottom:0; flex:1; min-width:220px;">
              <div class="pet-tally-stars" style="font-size:clamp(17px,2.1vw,23px);">${rankText}</div>
              <div class="pet-tally-score">1\u304B\u3044\u3081\u305B\u3044\u304B\u3044\uFF1A<strong>${this.quizFirstTryCorrect}/${total} \u3082\u3093</strong></div>
              <div class="choice-desc">\u30B9\u30BF\u30F3\u30D7\u3061\u3087\u3046\u306B \u3068\u304F\u3079\u3064\u30B9\u30BF\u30F3\u30D7\u304C\u3075\u3048\u305F\u3088\uFF01</div>
            </div>
          </div>
          ${fieldRows ? `<div class="choice-desc">\u{1F4DA} \u3053\u3093\u304B\u3044\u306E \u3061\u3087\u3046\u305B\u3093\u3067\u3001\u5206\u91CE\u3054\u3068\u306B \u305B\u3044\u304B\u3044\u3067\u304D\u305F \u3082\u3093\u3060\u3044\u3060\u3088\u3002</div><div class="quiz-field-scores">${fieldRows}</div>` : ""}
          <p class="guide-text" style="margin:0;">
            \u30B4\u30DF\u306E<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u30844R\u3001<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u306E\u3057\u304F\u307F\u3092\u305F\u304F\u3055\u3093\u307E\u306A\u3079\u305F\u306D\uFF01\u304A\u3046\u3061\u3067\u3082\u305C\u3072<ruby>\u5B9F\u8DF5<rt>\u3058\u3063\u305B\u3093</rt></ruby>\u3057\u3066\u307F\u3088\u3046\uFF01
          </p>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            <button class="btn btn-green" id="eq-replay">\u{1F504} \u3082\u3046\u3044\u3061\u3069\u3061\u3087\u3046\u305B\u3093</button>
            <button class="btn btn-yellow" id="eq-hub">\u{1F5FA}\uFE0F \u30DE\u30C3\u30D7\u3078\u3082\u3069\u308B</button>
          </div>
        </div>
      </div>
    `;
      document.getElementById("eq-replay")?.addEventListener("click", () => {
        this.audio.playClick();
        this.goToScreen("eco_quiz");
      });
      document.getElementById("eq-hub")?.addEventListener("click", () => {
        this.audio.playClick();
        this.goToScreen("hub");
      });
    }
    showMiniGameClearModal(titleHtml, bodyHtml, replayScreen) {
      this.audio.playFanfare();
      this.renderer.spawnConfettiBurst(50);
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel" style="max-width:600px;">
          <div class="title-tag" style="background:var(--green-main);">\u{1F389} \u30DF\u30CB\u30B2\u30FC\u30E0 \u30AF\u30EA\u30A2\uFF01</div>
          <h2 class="modal-title">${titleHtml}</h2>
          <p class="guide-text" style="margin:0;">${bodyHtml}</p>
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            <button class="btn btn-green btn-lg" id="mg-replay">\u{1F504} \u3082\u3046\u3044\u3061\u3069\u3042\u305D\u3076</button>
            <button class="btn btn-yellow" id="mg-hub">\u{1F5FA}\uFE0F \u30DE\u30C3\u30D7\u3078\u3082\u3069\u308B</button>
          </div>
        </div>
      </div>
    `;
      document.getElementById("mg-replay")?.addEventListener("click", () => {
        this.audio.playClick();
        this.goToScreen(replayScreen);
      });
      document.getElementById("mg-hub")?.addEventListener("click", () => {
        this.audio.playClick();
        this.goToScreen("hub");
      });
    }
    // ---------- MODALS: STAMPS, 4R CARDS & 工作ずかん ----------
    openCraftBookModal(selectedId) {
      this.audio.playClick();
      const selected = selectedId ? CRAFT_IDEAS.find((c) => c.id === selectedId) : void 0;
      if (selected) {
        const card = CARDS_4R.find((c) => c.id === selected.cardId);
        const owned = this.cards.has(card.id);
        const isFav = this.favoriteCrafts.has(selected.id);
        this.modalLayer.innerHTML = `
        <div class="modal-backdrop" data-close-modal="true">
          <div class="modal-panel">
            <div style="display:flex; width:100%; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-sm btn-yellow" data-craft-back="true">\u2B05\uFE0F \u3044\u3061\u3089\u3093\u3078</button>
              <span class="craft-tag" style="background:${card.color}; font-size:13px; padding:4px 12px;">
                ${owned ? "\u{1F31F}" : "\u{1F0CF}"} ${card.en}\uFF08${card.kana}\uFF09
              </span>
            </div>
            <div class="craft-detail-box">
              <div class="craft-detail-header">
                <img class="craft-card-img" style="height:88px;" src="${SPRITE_PATHS[selected.spriteKey]}" alt="">
                <div style="flex:1; min-width:200px;">
                  <h2 class="modal-title" style="text-align:left; font-size:clamp(18px,2.4vw,26px);">
                    ${selected.icon} ${selected.titleHtml}
                  </h2>
                  <div class="choice-desc">${selected.subtitleHtml}\uFF08${selected.difficulty}\uFF09</div>
                </div>
              </div>
              <div>
                <h3 class="craft-section-title">\u{1F9FA} \u3088\u3046\u3044\u3059\u308B\u3082\u306E\uFF08\u3056\u3044\u308A\u3087\u3046\uFF09</h3>
                <ul class="craft-list">
                  ${selected.materialsHtml.map((m) => `<li>${m}</li>`).join("")}
                </ul>
              </div>
              <div>
                <h3 class="craft-section-title">\u2702\uFE0F \u3064\u304F\u308A\u304B\u305F</h3>
                <ol class="craft-list">
                  ${selected.stepsHtml.map((s) => `<li>${s}</li>`).join("")}
                </ol>
              </div>
              <div class="craft-safety-box">\u26A0\uFE0F <strong>\u3042\u3093\u305C\u3093\u30DD\u30A4\u30F3\u30C8\uFF1A</strong> ${selected.safetyTipHtml}</div>
              <div class="municipality-note" style="width:100%;">\u{1F331} ${selected.ecoPointHtml}</div>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
              <button class="btn ${isFav ? "btn-orange" : "btn-green"}" data-craft-fav="${selected.id}">
                ${isFav ? "\u2764\uFE0F \u3064\u304F\u3063\u3066\u307F\u305F\u3044\u30EA\u30B9\u30C8\u305A\u307F\uFF01" : "\u{1F90D} \u3064\u304F\u3063\u3066\u307F\u305F\u3044\uFF01"}
              </button>
              <button class="btn btn-yellow" data-close-modal="true">\u3068\u3058\u308B</button>
            </div>
          </div>
        </div>
      `;
      } else {
        this.modalLayer.innerHTML = `
        <div class="modal-backdrop" data-close-modal="true">
          <div class="modal-panel">
            <h2 class="modal-title">\u2702\uFE0F \u304A\u3046\u3061\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u305A\u304B\u3093</h2>
            <p class="choice-desc" style="margin:0;">
              \u3042\u3064\u3081\u305F4R\u30AB\u30FC\u30C9\u3084<ruby>\u7A7A<rt>\u3042</rt></ruby>\u304D<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u3092\u3064\u304B\u3063\u3066\u3001\u304A\u3046\u3061\u3067\u3067\u304D\u308B<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u3092\u3048\u3089\u3093\u3067\u307F\u3066\u306D\uFF01
            </p>
            <div class="craft-grid">
              ${CRAFT_IDEAS.map((craft) => {
          const card = CARDS_4R.find((c) => c.id === craft.cardId);
          const owned = this.cards.has(card.id);
          const isFav = this.favoriteCrafts.has(craft.id);
          return `
                  <button class="craft-card" data-craft-open="${craft.id}">
                    ${isFav ? `<span class="craft-fav-badge">\u2764\uFE0F \u304D\u306B\u306A\u308B</span>` : ""}
                    <img class="craft-card-img" src="${SPRITE_PATHS[craft.spriteKey]}" alt="">
                    <div class="craft-card-title">${craft.icon} ${craft.titleHtml}</div>
                    <div class="craft-card-sub">${craft.subtitleHtml}</div>
                    <div class="craft-badges-row">
                      <span class="craft-tag" style="background:${card.color};">
                        ${owned ? "\u{1F31F} " : ""}${card.kana}
                      </span>
                      <span class="craft-tag" style="background:#7e7063;">${craft.difficulty}</span>
                    </div>
                  </button>
                `;
        }).join("")}
            </div>
            <button class="btn btn-yellow" data-close-modal="true">\u3068\u3058\u308B</button>
          </div>
        </div>
      `;
      }
      this.bindModalEvents();
      this.modalLayer.querySelectorAll("[data-craft-open]").forEach((el) => {
        el.addEventListener("click", () => {
          this.openCraftBookModal(el.dataset.craftOpen);
        });
      });
      this.modalLayer.querySelectorAll("[data-craft-back]").forEach((el) => {
        el.addEventListener("click", () => {
          this.openCraftBookModal();
        });
      });
      this.modalLayer.querySelectorAll("[data-craft-fav]").forEach((el) => {
        el.addEventListener("click", () => {
          const cid = el.dataset.craftFav;
          if (this.favoriteCrafts.has(cid)) {
            this.favoriteCrafts.delete(cid);
            this.audio.playClick();
          } else {
            this.favoriteCrafts.add(cid);
            this.audio.playPop();
            this.renderer.spawnStars(0.5, 0.5, 16, true);
          }
          this.persist();
          this.openCraftBookModal(cid);
        });
      });
    }
    openStampsModal() {
      this.audio.playClick();
      const quizTotal = this.quizTotal || 10;
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop" data-close-modal="true">
        <div class="modal-panel">
          <h2 class="modal-title">\u{1F4AE} \u30DF\u30C3\u30B7\u30E7\u30F3\u30B9\u30BF\u30F3\u30D7\u3061\u3087\u3046\uFF08${this.stamps.size}/5\uFF09</h2>
          <div class="stamps-row">
            ${MISSIONS.map((m) => {
        const earned = this.stamps.has(m.id);
        return `
                <div class="stamp-slot ${earned ? "earned" : ""}">
                  <div class="stamp-circle">${earned ? "\u{1F4AE}" : "\uFF1F"}</div>
                  <div style="font-size:13px; font-weight:900;">\u30DF\u30C3\u30B7\u30E7\u30F3${m.id}</div>
                  <div style="font-size:12px; color:var(--ink-soft);">${m.titleHtml}</div>
                </div>
              `;
      }).join("")}
            <div class="stamp-slot special-stamp ${this.ecoQuizCleared ? "earned" : ""}">
              <div class="stamp-circle">${this.ecoQuizCleared ? "\u{1F3C5}" : "\u2753"}</div>
              <div style="font-size:13px; font-weight:900;">\u3068\u304F\u3079\u3064</div>
              <div style="font-size:12px; color:var(--ink-soft); line-height:1.35;">
                ${this.ecoQuizCleared ? `\u30A8\u30B3\u30AF\u30A4\u30BA<br>\u30DE\u30B9\u30BF\u30FC${this.ecoQuizBestScore > 0 ? `<br>(${this.ecoQuizBestScore}/${quizTotal})` : ""}` : "\u30A8\u30B3\u30AF\u30A4\u30BA<br>\u30AF\u30EA\u30A2\u3067\u30B2\u30C3\u30C8\uFF01"}
              </div>
            </div>
          </div>
          <p class="choice-desc" style="margin:0;">
            5\u3064\u306E\u30B9\u30BF\u30F3\u30D7\u3092\u305C\u3093\u3076\u3042\u3064\u3081\u308B\u3068\u3001\u300C\u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u30DE\u30B9\u30BF\u30FC\u300D\u306B\u306A\u308C\u308B\u3088\uFF01\u30A8\u30B3\u30AF\u30A4\u30BA\u30AF\u30EA\u30A2\u3067<strong>\u3068\u304F\u3079\u3064\u30B9\u30BF\u30F3\u30D7</strong>\u3082\u30B2\u30C3\u30C8\uFF01
          </p>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            ${!this.ecoQuizCleared ? `<button class="btn btn-green" id="stamps-to-quiz">\u2753 \u30A8\u30B3\u30AF\u30A4\u30BA\u306B\u3061\u3087\u3046\u305B\u3093\uFF01</button>` : ""}
            <button class="btn btn-yellow" data-close-modal="true">\u3068\u3058\u308B</button>
          </div>
        </div>
      </div>
    `;
      this.bindModalEvents();
      document.getElementById("stamps-to-quiz")?.addEventListener("click", () => {
        this.audio.playClick();
        this.goToScreen("eco_quiz");
      });
    }
    openCardsModal() {
      this.audio.playClick();
      this.modalLayer.innerHTML = `
      <div class="modal-backdrop" data-close-modal="true">
        <div class="modal-panel">
          <h2 class="modal-title">\u{1F0CF} 4R\u30AB\u30FC\u30C9\u30B3\u30EC\u30AF\u30B7\u30E7\u30F3\uFF08${this.cards.size}/4\uFF09</h2>
          <div class="cards-4r-grid">
            ${CARDS_4R.map((card) => {
        const owned = this.cards.has(card.id);
        return `
                <div class="card-4r ${owned ? "" : "locked"}">
                  ${owned ? `<img class="card-4r-img" src="${SPRITE_PATHS[card.spriteKey]}" alt="">` : `<div style="height:76px; display:flex; align-items:center; justify-content:center; font-size:36px;">\u2753</div>`}
                  <span class="card-4r-en" style="background:${owned ? card.color : "#9b9388"};">${card.en}</span>
                  <div class="card-4r-ja">${card.kana}\uFF1A${card.actionHtml}</div>
                  <div class="card-4r-desc">${owned ? card.descHtml : "\u30DF\u30C3\u30B7\u30E7\u30F3\u3092\u30AF\u30EA\u30A2\u3057\u3066\u30B2\u30C3\u30C8\u3057\u3088\u3046\uFF01"}</div>
                </div>
              `;
      }).join("")}
          </div>
          <div class="municipality-note">${FOUR_R_PRINCIPLE_HTML}</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button class="btn btn-orange" id="cards-to-crafts">\u2702\uFE0F 4R<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u305A\u304B\u3093\u3092\u307F\u308B</button>
            <button class="btn btn-yellow" data-close-modal="true">\u3068\u3058\u308B</button>
          </div>
        </div>
      </div>
    `;
      this.bindModalEvents();
      document.getElementById("cards-to-crafts")?.addEventListener("click", () => {
        this.openCraftBookModal();
      });
    }
    closeModal() {
      this.modalLayer.innerHTML = "";
    }
    bindModalEvents() {
      this.modalLayer.querySelectorAll("[data-close-modal]").forEach((el) => {
        el.addEventListener("click", (e) => {
          if (e.target === el || el.tagName === "BUTTON") {
            this.audio.playClick();
            this.closeModal();
          }
        });
      });
    }
    bindUiEvents() {
      this.uiLayer.querySelectorAll("[data-action]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          const act = el.dataset.action;
          if (act === "start-game") {
            this.audio.playFanfare();
            this.goToScreen("hub");
          } else if (act === "go-hub") {
            this.audio.playClick();
            this.goToScreen("hub");
          } else if (act === "go-goal") {
            this.audio.playClick();
            this.goToScreen("goal");
          } else if (act === "go-pet-prep") {
            this.audio.playClick();
            this.goToScreen("minigame_pet");
          } else if (act === "go-crane") {
            this.audio.playClick();
            this.goToScreen("minigame_crane");
          } else if (act === "go-eco-quiz") {
            this.audio.playClick();
            this.goToScreen("eco_quiz");
          } else if (act === "go-town") {
            this.audio.playClick();
            this.goToScreen("town_challenge");
          } else if (act === "go-final") {
            this.audio.playClick();
            this.goToScreen("final_review");
          } else if (act === "quiz-next") {
            this.advanceEcoQuiz();
          } else if (act === "town-start") {
            this.audio.playClick();
            this.townPhase = "scenes";
            this.renderTownChallenge();
            this.bindUiEvents();
          } else if (act === "town-next") {
            this.advanceTownScene();
          } else if (act === "town-finish") {
            this.finishTownChallenge();
          } else if (act === "final-next") {
            this.advanceFinalReview();
          } else if (act === "final-finish") {
            this.finishFinalReview();
          } else if (act === "m5-next-step") {
            this.advanceM5Step();
          } else if (act === "pet-order-reset") {
            this.audio.playClick();
            this.m5PetOrder = this.shuffleCopy(M5_PET_FLOW.map((s) => s.id));
            this.m5PetPlaced = [];
            this.m5PetWrongId = null;
            this.renderMission5();
            this.bindUiEvents();
          } else if (act === "pet-action") {
            this.handlePetPrepAction();
          } else if (act === "crane-drop") {
            this.triggerCraneDrop();
          } else if (act === "open-stamps") {
            this.openStampsModal();
          } else if (act === "open-cards") {
            this.openCardsModal();
          } else if (act === "open-crafts") {
            this.openCraftBookModal();
          } else if (act === "toggle-mute") {
            this.audio.toggleMute();
            this.persist();
            this.renderCurrentScreen();
          } else if (act === "m1-next") {
            this.advanceMission1();
          } else if (act === "m2-next") {
            this.audio.playClick();
            if (this.m2Step < 2) {
              this.m2Step += 1;
              this.m2Transformed = false;
              this.m2Feedback = "";
              this.renderMission2();
              this.bindUiEvents();
            } else {
              this.m2Phase = "examples";
              this.renderMission2();
              this.bindUiEvents();
            }
          } else if (act === "m2-examples-next") {
            this.audio.playClick();
            this.m2Phase = "judge";
            this.m2JudgeQuestions = this.shuffleCopy(M2_JUDGE_QUESTIONS);
            this.m2JudgeIndex = 0;
            this.m2JudgeResolved = false;
            this.m2JudgeFeedback = "";
            this.m2JudgeTriedWrong.clear();
            this.renderMission2();
            this.bindUiEvents();
          } else if (act === "m2-judge-next") {
            this.advanceM2Judge();
          } else if (act === "m5-finish") {
            this.audio.playClick();
            this.completeMission(
              5,
              ["recycle"],
              "\u3082\u3084\u3059\u30B4\u30DF\u306F<ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>\u3067\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306F\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067\u3001\u305D\u308C\u305E\u308C\u306B<ruby>\u5408<rt>\u3042</rt></ruby>\u3063\u305F<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u304C<ruby>\u884C<rt>\u304A\u3053\u306A</rt></ruby>\u308F\u308C\u308B\u3093\u3060\u306D\uFF01<ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u306E\u3042\u3068\u306E<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306E\u3086\u304F\u3048\u307E\u3067<ruby>\u898B<rt>\u307F</rt></ruby>\u3089\u308C\u305F\u3088\uFF01"
            );
          } else if (act === "reset-all") {
            this.audio.playClick();
            this.stamps.clear();
            this.cards.clear();
            this.discoveries.clear();
            this.favoriteCrafts.clear();
            this.petPrepCleared = false;
            this.craneCleared = false;
            this.ecoQuizCleared = false;
            this.ecoQuizBestScore = 0;
            this.townCleared = false;
            this.finalCleared = false;
            this.ecoQuizFieldScores = {};
            this.m5PetOrderCleared = false;
            this.all4RCelebrated = false;
            this.score = 0;
            this.maxCombo = 0;
            this.sortedTotal = 0;
            this.persist();
            this.goToScreen("hub");
          }
        });
      });
      this.uiLayer.querySelectorAll("[data-mission]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.playClick();
          const id = Number(el.dataset.mission);
          this.goToScreen(`mission${id}`);
        });
      });
      this.uiLayer.querySelectorAll("[data-hotspot]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          const hid = el.dataset.hotspot;
          const spot = FACILITY_HOTSPOTS.find((h) => h.id === hid);
          if (!spot) return;
          this.audio.playDiscover();
          this.discoveries.add(hid);
          this.score += 30;
          this.persist();
          this.renderer.triggerHotspotEffect(hid, spot.xPct / 100, spot.yPct / 100);
          this.activeDiscoveryHtml = spot.factHtml;
          this.renderCurrentScreen();
          this.triggerGuideJump();
        });
      });
      this.uiLayer.querySelectorAll("[data-m1-choice]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleMission1Choice(el.dataset.m1Choice, el);
        });
      });
      this.uiLayer.querySelectorAll("[data-m2]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleMission2Choice(el.dataset.m2, el);
        });
      });
      this.uiLayer.querySelectorAll("[data-m2-judge]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleM2JudgeChoice(el.dataset.m2Judge, el);
        });
      });
      this.uiLayer.querySelectorAll("[data-sort]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleSortChoice(Number(el.dataset.sort));
        });
      });
      this.uiLayer.querySelectorAll("[data-process]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleProcessChoice(el.dataset.process);
        });
      });
      this.uiLayer.querySelectorAll("[data-crane-action]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleCraneAction(el.dataset.craneAction);
        });
      });
      this.uiLayer.querySelectorAll("[data-m5-tab]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.switchM5Tab(el.dataset.m5Tab);
        });
      });
      this.uiLayer.querySelectorAll("[data-pet-order]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handlePetOrderPick(el.dataset.petOrder);
        });
      });
      this.uiLayer.querySelectorAll("[data-town-choice]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleTownChoice(el.dataset.townChoice, el);
        });
      });
      this.uiLayer.querySelectorAll("[data-final-choice]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleFinalChoice(el.dataset.finalChoice, el);
        });
      });
      this.uiLayer.querySelectorAll("[data-quiz-choice]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleEcoQuizChoice(el.dataset.quizChoice, el);
        });
      });
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new EcoAdventureGame();
  });
})();
