(() => {
  // src/audio.ts
  var AudioManager = class {
    ctx = null;
    bgmAudio = null;
    muted = false;
    unlocked = false;
    bgmStarted = false;
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmAudio) {
        this.bgmAudio.muted = muted;
        if (!muted && this.unlocked && this.bgmAudio.paused) {
          this.bgmAudio.play().catch(() => {
          });
        }
      }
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
      this.startBgm();
    }
    startBgm() {
      if (this.bgmStarted) return;
      this.bgmStarted = true;
      try {
        const audio = new Audio("assets/audio/bgm_adventure.mp3");
        audio.loop = true;
        audio.volume = 0.28;
        audio.muted = this.muted;
        this.bgmAudio = audio;
        if (!this.muted) {
          audio.play().catch(() => {
          });
        }
      } catch {
      }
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
  var MUNICIPALITY_NOTICE_HTML = "\u203B \u30B4\u30DF\u306E<ruby>\u5206<rt>\u308F</rt></ruby>\u3051<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u306F\u3001<ruby>\u4F4F<rt>\u3059</rt></ruby>\u3093\u3067\u3044\u308B<ruby>\u5E02<rt>\u3057</rt></ruby>\u3084<ruby>\u753A<rt>\u307E\u3061</rt></ruby>\u306B\u3088\u3063\u3066\u3061\u304C\u3046\u3053\u3068\u304C\u3042\u308A\u307E\u3059\u3002";
  var FOUR_R_PRINCIPLE_HTML = "4R\u306F<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>\u306B<ruby>\u884C<rt>\u304A\u3053\u306A</rt></ruby>\u3046\u3082\u306E\u3067\u306F\u306A\u304F\u3001\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3059\u308B\u305F\u3081\u306E4\u3064\u306E<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3060\u3088\uFF01";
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
    facility: "assets/backgrounds/facility_exterior.png",
    shop: "assets/backgrounds/shop_interior.png",
    home: "assets/backgrounds/home_room.png",
    sorting: "assets/backgrounds/sorting_station.png",
    processing: "assets/backgrounds/processing_hall.png"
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
      id: "solar",
      screen: "hub",
      xPct: 55,
      yPct: 40,
      labelHtml: "\u2600\uFE0F \u30BD\u30FC\u30E9\u30FC\u30D1\u30CD\u30EB",
      factHtml: "<ruby>\u592A\u967D<rt>\u305F\u3044\u3088\u3046</rt></ruby>\u306E<ruby>\u5149<rt>\u3072\u304B\u308A</rt></ruby>\u3067<ruby>\u96FB\u6C17<rt>\u3067\u3093\u304D</rt></ruby>\u3092\u3064\u304F\u3063\u3066\u3001<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u306E<ruby>\u6A5F\u68B0<rt>\u304D\u304B\u3044</rt></ruby>\u3092\u3046\u3054\u304B\u3057\u3066\u3044\u308B\u3088\uFF01"
    },
    {
      id: "chimney",
      screen: "hub",
      xPct: 67,
      yPct: 33,
      labelHtml: "\u2601\uFE0F \u30AF\u30EA\u30FC\u30F3<ruby>\u7159\u7A81<rt>\u3048\u3093\u3068\u3064</rt></ruby>",
      factHtml: "\u30D5\u30A3\u30EB\u30BF\u30FC\u3067\u3051\u3080\u308A\u3092\u304D\u308C\u3044\u306B\u3057\u3066\u304B\u3089\u3001<ruby>\u7A7A<rt>\u305D\u3089</rt></ruby>\u3078\u3060\u3057\u3066\u3044\u308B\u3093\u3060\uFF01"
    },
    {
      id: "entrance",
      screen: "hub",
      xPct: 37,
      yPct: 48,
      labelHtml: "\u{1F69B} <ruby>\u642C\u5165\u53E3<rt>\u306F\u3093\u306B\u3085\u3046\u3053\u3046</rt></ruby>",
      factHtml: "\u307E\u3061\u304B\u3089<ruby>\u96C6<rt>\u3042\u3064</rt></ruby>\u3081\u305F\u30B4\u30DF\u304C\u3001\u3054\u307F<ruby>\u53CE\u96C6\u8ECA<rt>\u3057\u3085\u3046\u3057\u3085\u3046\u3057\u3083</rt></ruby>\u3067\u3053\u3053\u306B<ruby>\u904B<rt>\u306F\u3053</rt></ruby>\u3073\u3053\u307E\u308C\u308B\u3088\uFF01"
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
      id: "furnace_window",
      screen: "processing",
      xPct: 18,
      yPct: 34,
      labelHtml: "\u{1F525} <ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>",
      factHtml: "\u3082\u3084\u3059\u30B4\u30DF\u3092\u3068\u3066\u3082<ruby>\u9AD8<rt>\u305F\u304B</rt></ruby>\u3044<ruby>\u6E29\u5EA6<rt>\u304A\u3093\u3069</rt></ruby>\u3067\u3082\u3084\u3057\u3066\u3001\u30B4\u30DF\u306E<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u3092\u3050\u3093\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u3088\uFF01"
    },
    {
      id: "recycle_press",
      screen: "processing",
      xPct: 82,
      yPct: 34,
      labelHtml: "\u2699\uFE0F <ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5\u6A5F<rt>\u304B\u3053\u3046\u304D</rt></ruby>",
      factHtml: "<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B\u308F\u3051\u3001\u3064\u3076\u3057\u3066<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B\u3088\uFF01"
    }
  ];
  var SORT_ITEMS_CATALOG = {
    // ===== 資源ゴミ (Recyclables: 8 items) =====
    pet: {
      id: "pet",
      nameHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB",
      plainName: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB",
      spriteKey: "pet",
      category: "resource",
      isPetBottle: true,
      hintHtml: "\u267B\uFE0F \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01\u3042\u305F\u3089\u3057\u3044\u30DC\u30C8\u30EB\u3084<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002"
    },
    can: {
      id: "can",
      nameHtml: "\u3042\u304D\u304B\u3093\uFF08\u30A2\u30EB\u30DF\u304B\u3093\uFF09",
      plainName: "\u3042\u304D\u304B\u3093",
      spriteKey: "can",
      category: "resource",
      hintHtml: "\u267B\uFE0F \u3042\u304D\u304B\u3093\uFF08\u30A2\u30EB\u30DF\u304B\u3093\uFF09\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01\u3068\u304B\u3057\u3066\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u304B\u3093\u306B\u3067\u304D\u308B\u3088\u3002"
    },
    steel_can: {
      id: "steel_can",
      nameHtml: "\u30B9\u30C1\u30FC\u30EB\u304B\u3093\uFF08<ruby>\u7F36\u8A70<rt>\u304B\u3093\u3065\u3081</rt></ruby>\u306E\u304B\u3093\uFF09",
      plainName: "\u30B9\u30C1\u30FC\u30EB\u304B\u3093",
      spriteKey: "steel_can",
      category: "resource",
      hintHtml: "\u267B\uFE0F <ruby>\u7F36\u8A70<rt>\u304B\u3093\u3065\u3081</rt></ruby>\u306A\u3069\u306E\u30B9\u30C1\u30FC\u30EB\u304B\u3093\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01<ruby>\u9244<rt>\u3066\u3064</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002"
    },
    glass_bottle: {
      id: "glass_bottle",
      nameHtml: "\u3042\u304D\u3073\u3093\uFF08\u30AC\u30E9\u30B9\u3073\u3093\uFF09",
      plainName: "\u3042\u304D\u3073\u3093",
      spriteKey: "glass_bottle",
      category: "resource",
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u305F\u3042\u304D\u3073\u3093\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01\u3068\u304B\u3057\u3066\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u3073\u3093\u306B\u306A\u308B\u3088\u3002"
    },
    paper: {
      id: "paper",
      nameHtml: "<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u30FB\u3056\u3063\u3057",
      plainName: "\u65B0\u805E\u30FB\u3056\u3063\u3057",
      spriteKey: "paper",
      category: "resource",
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306A<ruby>\u65B0\u805E<rt>\u3057\u3093\u3076\u3093</rt></ruby>\u3084\u3056\u3063\u3057\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01\u30CE\u30FC\u30C8\u3084<ruby>\u518D\u751F\u7D19<rt>\u3055\u3044\u305B\u3044\u3057</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002"
    },
    cardboard: {
      id: "cardboard",
      nameHtml: "\u30C0\u30F3\u30DC\u30FC\u30EB",
      plainName: "\u30C0\u30F3\u30DC\u30FC\u30EB",
      spriteKey: "cardboard_box",
      category: "resource",
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306A\u30C0\u30F3\u30DC\u30FC\u30EB\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01\u305F\u305F\u3093\u3067\u3072\u3082\u3067\u3057\u3070\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3068\u3001\u307E\u305F\u30C0\u30F3\u30DC\u30FC\u30EB\u306B\u306A\u308B\u3088\u3002"
    },
    milk_carton: {
      id: "milk_carton",
      nameHtml: "<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF",
      plainName: "\u725B\u4E73\u30D1\u30C3\u30AF",
      spriteKey: "milk_carton",
      category: "resource",
      hintHtml: "\u267B\uFE0F <ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u3066\u3072\u3089\u3044\u305F<ruby>\u725B\u4E73<rt>\u304E\u3085\u3046\u306B\u3085\u3046</rt></ruby>\u30D1\u30C3\u30AF\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01\u30C8\u30A4\u30EC\u30C3\u30C8\u30DA\u30FC\u30D1\u30FC\u306A\u3069\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3088\u3002"
    },
    food_tray: {
      id: "food_tray",
      nameHtml: "\u304D\u308C\u3044\u306A<ruby>\u98DF\u54C1<rt>\u3057\u3087\u304F\u3072\u3093</rt></ruby>\u30C8\u30EC\u30A4",
      plainName: "\u98DF\u54C1\u30C8\u30EC\u30A4",
      spriteKey: "food_tray",
      category: "resource",
      hintHtml: "\u267B\uFE0F \u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3063\u305F<ruby>\u98DF\u54C1<rt>\u3057\u3087\u304F\u3072\u3093</rt></ruby>\u30C8\u30EC\u30A4\u306F<strong><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</strong>\u3060\u3088\uFF01\u307E\u305F<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u30C8\u30EC\u30A4\u306B\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u308B\u3088\u3002"
    },
    // ===== もやすゴミ (Burnable trash: 7 items) =====
    food: {
      id: "food",
      nameHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\uFF08\u304F\u3060\u3082\u306E\u306E<ruby>\u76AE<rt>\u304B\u308F</rt></ruby>\uFF09",
      plainName: "\u751F\u30B4\u30DF\uFF08\u304F\u3060\u3082\u306E\u306E\u76AE\uFF09",
      spriteKey: "food",
      category: "burnable",
      hintHtml: "\u{1F525} \u304F\u3060\u3082\u306E\u306E<ruby>\u76AE<rt>\u304B\u308F</rt></ruby>\u306A\u3069\u306E<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u304D\u3063\u3066\u3060\u3059\u3068<ruby>\u713C\u5374<rt>\u3057\u3087\u3046\u304D\u3083\u304F</rt></ruby>\u3057\u3084\u3059\u3044\u3088\u3002"
    },
    fish_veggie: {
      id: "fish_veggie",
      nameHtml: "<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\uFF08<ruby>\u9B5A<rt>\u3055\u304B\u306A</rt></ruby>\u306E\u307B\u306D\u30FB<ruby>\u91CE\u83DC<rt>\u3084\u3055\u3044</rt></ruby>\u304F\u305A\uFF09",
      plainName: "\u751F\u30B4\u30DF\uFF08\u9B5A\u306E\u307B\u306D\u30FB\u91CE\u83DC\u304F\u305A\uFF09",
      spriteKey: "fish_veggie",
      category: "burnable",
      hintHtml: "\u{1F525} <ruby>\u9B5A<rt>\u3055\u304B\u306A</rt></ruby>\u306E\u307B\u306D\u3084<ruby>\u91CE\u83DC<rt>\u3084\u3055\u3044</rt></ruby>\u304F\u305A\u306E<ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01<ruby>\u6C34\u6C17<rt>\u307F\u305A\u3051</rt></ruby>\u3092\u3088\u304F\u304D\u3063\u3066<ruby>\u51FA<rt>\u3060</rt></ruby>\u305D\u3046\u3002"
    },
    fallen_leaves: {
      id: "fallen_leaves",
      nameHtml: "<ruby>\u843D<rt>\u304A</rt></ruby>\u3061<ruby>\u8449<rt>\u3070</rt></ruby>\u30FB\u3048\u3060",
      plainName: "\u843D\u3061\u8449\u30FB\u3048\u3060",
      spriteKey: "fallen_leaves",
      category: "burnable",
      hintHtml: "\u{1F525} \u306B\u308F\u306E<ruby>\u843D<rt>\u304A</rt></ruby>\u3061<ruby>\u8449<rt>\u3070</rt></ruby>\u3084\u5C0F\u3048\u3060\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01\u304B\u308F\u304B\u3057\u3066\u304B\u3089<ruby>\u51FA<rt>\u3060</rt></ruby>\u3059\u3068\u304B\u308B\u304F\u306A\u308B\u3088\u3002"
    },
    dirty_tissue: {
      id: "dirty_tissue",
      nameHtml: "\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u30FB\u30C6\u30A3\u30C3\u30B7\u30E5",
      plainName: "\u3088\u3054\u308C\u305F\u7D19\u30FB\u30C6\u30A3\u30C3\u30B7\u30E5",
      spriteKey: "dirty_tissue",
      category: "burnable",
      hintHtml: "\u{1F525} \u3064\u304B\u3063\u305F\u30C6\u30A3\u30C3\u30B7\u30E5\u3084\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306F\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u306A\u3044\u304B\u3089\u3001<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3088\uFF01"
    },
    chopsticks: {
      id: "chopsticks",
      nameHtml: "\u308F\u308A\u3070\u3057",
      plainName: "\u308F\u308A\u3070\u3057",
      spriteKey: "chopsticks",
      category: "burnable",
      hintHtml: "\u{1F525} \u3064\u304B\u3044\u304A\u308F\u3063\u305F<ruby>\u6728<rt>\u304D</rt></ruby>\u306E\u308F\u308A\u3070\u3057\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01\u30DE\u30A4\u306F\u3057\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3068\u30B4\u30DF\u3082<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u305B\u308B\u306D\u3002"
    },
    old_cloth: {
      id: "old_cloth",
      nameHtml: "<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u30FB<ruby>\u53E4<rt>\u3075\u308B</rt></ruby>\u304E\uFF08\u3088\u3054\u308C\u305F\u305E\u3046\u304D\u3093\uFF09",
      plainName: "\u5E03\u30FB\u53E4\u304E",
      spriteKey: "old_cloth",
      category: "burnable",
      hintHtml: "\u{1F525} \u3088\u3054\u308C\u3066\u30DC\u30ED\u30DC\u30ED\u306B\u306A\u3063\u305F<ruby>\u5E03<rt>\u306C\u306E</rt></ruby>\u3084\u305E\u3046\u304D\u3093\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u3060\u3088\uFF01"
    },
    snack_wrapper: {
      id: "snack_wrapper",
      nameHtml: "\u3088\u3054\u308C\u305F\u304A\u304B\u3057<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>",
      plainName: "\u3088\u3054\u308C\u305F\u304A\u304B\u3057\u888B",
      spriteKey: "snack_wrapper",
      category: "burnable",
      hintHtml: "\u{1F525} \u3042\u3076\u3089\u3084\u3053\u306A\u3067\u3088\u3054\u308C\u305F\u304A\u304B\u3057<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306F<strong>\u3082\u3084\u3059\u30B4\u30DF</strong>\u306B<ruby>\u5206<rt>\u308F</rt></ruby>\u3051\u308B\u3053\u3068\u304C\u591A\u3044\u3088\uFF01\uFF08<ruby>\u5E02<rt>\u3057</rt></ruby>\u3084<ruby>\u753A<rt>\u307E\u3061</rt></ruby>\u306E\u30EB\u30FC\u30EB\u3082\u305F\u3057\u304B\u3081\u3066\u306D\uFF09"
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
    const resourceAll = allItems.filter((item) => item.category === "resource");
    const burnableAll = allItems.filter((item) => item.category === "burnable");
    const resourceTarget = Math.min(resourceAll.length, Math.ceil(count / 2));
    const burnableTarget = Math.min(burnableAll.length, count - resourceTarget);
    let chosenResources = [];
    if (options?.includePet && SORT_ITEMS_CATALOG.pet) {
      const others = shuffleArray(resourceAll.filter((it) => it.id !== "pet"));
      chosenResources = [SORT_ITEMS_CATALOG.pet, ...others.slice(0, Math.max(0, resourceTarget - 1))];
    } else {
      chosenResources = shuffleArray(resourceAll).slice(0, resourceTarget);
    }
    const chosenBurnables = shuffleArray(burnableAll).slice(0, burnableTarget);
    const selected = [...chosenResources, ...chosenBurnables];
    while (selected.length < count) {
      const extra = shuffleArray(allItems);
      for (const item of extra) {
        if (selected.length >= count) break;
        selected.push(item);
      }
    }
    let result = shuffleArray(selected);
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
    if (options?.includePet) {
      const petIdx = result.findIndex((it) => it.id === "pet");
      if (petIdx > 3) {
        const targetIdx = Math.floor(Math.random() * 3) + 1;
        [result[petIdx], result[targetIdx]] = [result[targetIdx], result[petIdx]];
      }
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
      cardId: "recycle",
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
      ecoPointHtml: "\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092<ruby>\u5916<rt>\u306F\u305A</rt></ruby>\u3057\u3066\u304D\u308C\u3044\u306B<ruby>\u6D17<rt>\u3042\u3089</rt></ruby>\u3046\u3068\u3001<strong>\u30EA\u30B5\u30A4\u30AF\u30EB</strong>\u306B\u3082<ruby>\u5DE5\u4F5C<rt>\u3053\u3046\u3055\u304F</rt></ruby>\u306B\u3082\u5927\u304B\u3064\u3084\u304F\u3060\u3088\uFF01"
    },
    {
      id: "craft_pet_watering",
      titleHtml: "\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E<ruby>\u7C21\u5358<rt>\u304B\u3093\u305F\u3093</rt></ruby>\u3058\u3087\u3046\u308D",
      subtitleHtml: "\u304A<ruby>\u82B1<rt>\u306F\u306A</rt></ruby>\u3084<ruby>\u91CE\u83DC<rt>\u3084\u3055\u3044</rt></ruby>\u306B\u3084\u3055\u3057\u304F<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3084\u308A\uFF01",
      icon: "\u{1F6BF}",
      spriteKey: "refill",
      cardId: "reduce",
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
      ecoPointHtml: "<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u3058\u3087\u3046\u308D\u3092<ruby>\u8CB7<rt>\u304B</rt></ruby>\u308F\u305A\u306B<ruby>\u5BB6<rt>\u3044\u3048</rt></ruby>\u306E\u3082\u306E\u3067<ruby>\u4EE3\u7528<rt>\u3060\u3044\u3088\u3046</rt></ruby>\u3057\u3066\u3001\u30B4\u30DF\u3092<strong>\u30EA\u30C7\u30E5\u30FC\u30B9</strong>\u3057\u3088\u3046\uFF01"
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
      cardId: "refuse",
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
      ecoPointHtml: "\u3064\u304F\u3063\u305F\u30DE\u30A4\u30D0\u30C3\u30B0\u3067\u304A<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3044<ruby>\u7269<rt>\u3082\u306E</rt></ruby>\u3059\u308C\u3070\u3001\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B<strong>\u30EA\u30D5\u30E5\u30FC\u30BA</strong>\u306B\u3064\u306A\u304C\u308B\u3088\uFF01"
    }
  ];
  var ECO_QUIZ_QUESTIONS = [
    {
      id: "q_pet_prep",
      badge: "\u{1F9F4} \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u306E\u3072\u307F\u3064",
      badgeColor: "#639eb5",
      spriteKey: "pet",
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
      questionHtml: "\u300C\u30EA\u30D5\u30E5\u30FC\u30BA\u30FB\u30EA\u30C7\u30E5\u30FC\u30B9\u30FB\u30EA\u30E6\u30FC\u30B9\u30FB\u30EA\u30B5\u30A4\u30AF\u30EB\u300D\u306E4R\u306B\u3064\u3044\u3066\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044\u306E\u306F\u3069\u308C\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u304B\u306A\u3089\u305A1\u3070\u3093\u3081\u304B\u3089<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>\u306B\u3084\u3089\u306A\u3044\u3068\u3044\u3051\u306A\u3044", isCorrect: false },
        { id: "b", labelHtml: "\u304A\u3068\u306A\u3057\u304B\u3067\u304D\u306A\u3044\u3080\u305A\u304B\u3057\u3044\u30EB\u30FC\u30EB", isCorrect: false },
        { id: "c", labelHtml: "\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3059\u308B4\u3064\u306E<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>", isCorrect: true }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u305D\u306E\u3068\u304A\u308A\uFF01</strong> 4R\u306F<ruby>\u9806\u756A<rt>\u3058\u3085\u3093\u3070\u3093</rt></ruby>\u3067\u306F\u306A\u304F\u3001\u3067\u304D\u308B\u3053\u3068\u304B\u3089<ruby>\u6BCE\u65E5<rt>\u307E\u3044\u306B\u3061</rt></ruby>\u3068\u308A\u304F\u3081\u308B4\u3064\u306E<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306A<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3060\u3088\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF014R\u306F<ruby>\u5C0F\u5B66\u751F<rt>\u3057\u3087\u3046\u304C\u304F\u305B\u3044</rt></ruby>\u306B\u3082\u3067\u304D\u308B\u3001\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3057<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u3092<ruby>\u5927\u5207<rt>\u305F\u3044\u305B\u3064</rt></ruby>\u306B\u3059\u308B<ruby>\u8003<rt>\u304B\u3093\u304C</rt></ruby>\u3048<ruby>\u65B9<rt>\u304B\u305F</rt></ruby>\u3060\u3088\uFF01"
    },
    {
      id: "q_sort_can",
      badge: "\u{1F96B} \u5206\u5225\uFF1A\u304B\u3093",
      badgeColor: "#5b9a6b",
      spriteKey: "can",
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
      questionHtml: "\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u306B\u306F\u3053\u3070\u308C\u305F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306F\u3001\u3069\u3046\u3084\u3063\u3066\u3046\u307E\u308C\u304B\u308F\u308B\u304B\u306A\uFF1F",
      choices: [
        { id: "a", labelHtml: "\u305C\u3093\u3076\u3082\u3084\u3057\u3066<ruby>\u7070<rt>\u306F\u3044</rt></ruby>\u306B\u3057\u3066\u3057\u307E\u3046", isCorrect: false },
        { id: "b", labelHtml: "\u305D\u306E\u307E\u307E<ruby>\u571F<rt>\u3064\u3061</rt></ruby>\u306E<ruby>\u4E2D<rt>\u306A\u304B</rt></ruby>\u306B\u3046\u3081\u3066\u3057\u307E\u3046", isCorrect: false },
        { id: "c", labelHtml: "<ruby>\u7A2E\u985E<rt>\u3057\u3085\u308B\u3044</rt></ruby>\u3054\u3068\u306B<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5<rt>\u304B\u3053\u3046</rt></ruby>\u3057\u3066\u3001<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B", isCorrect: true }
      ],
      correctFeedbackHtml: "\u{1F31F} <strong>\u30AB\u30F3\u30DA\u30AD\uFF01</strong> \u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5<rt>\u304B\u3053\u3046</rt></ruby>\u3055\u308C\u305F<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u304C\u3001\u307C\u304F\u305F\u3061\u306E\u304F\u3089\u3057\u3092\u3055\u3055\u3048\u308B<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308B\u3093\u3060\u306D\uFF01",
      wrongHintHtml: "\u{1F4A1} \u30D2\u30F3\u30C8\uFF01\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067\u306F\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u3092\u308F\u3051\u3066<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u3082\u306E\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u3059\u308B\u3088\uFF01"
    }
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
          const img = new Image();
          img.src = src;
          this.images.set(`${prefix}:${key}`, img);
        }
      };
      loadMap(BG_PATHS, "bg");
      loadMap(SPRITE_PATHS, "sprite");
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
      const scaleX = enterT * (1 + sq * 0.22);
      const scaleY = enterT * (1 - sq * 0.52);
      const squashOffsetY = sq * s * 0.21;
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

  // src/platform.ts
  var SAVE_KEY = "gomi_tanken_save_v1";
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
    muted: false
  };
  async function loadProgress() {
    try {
      let raw = null;
      if (window.pillowfort?.storage?.getItem) {
        const res = window.pillowfort.storage.getItem(SAVE_KEY);
        raw = await Promise.race([
          Promise.resolve(res),
          new Promise((resolve) => setTimeout(() => resolve(null), 350))
        ]);
      } else {
        try {
          raw = window.localStorage.getItem(SAVE_KEY);
        } catch {
          raw = memoryFallback.get(SAVE_KEY) ?? null;
        }
      }
      if (!raw) {
        return {
          ...DEFAULT_SAVE,
          stamps: [],
          cards: [],
          discoveries: [],
          favoriteCrafts: []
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
        muted: Boolean(parsed.muted)
      };
    } catch {
      return {
        ...DEFAULT_SAVE,
        stamps: [],
        cards: [],
        discoveries: [],
        favoriteCrafts: []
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
    // Active mission state
    m1Step = 0;
    // 0: bag, 1: shampoo
    m1Feedback = "";
    m1Resolved = false;
    m2Step = 0;
    // 0: glass jar, 1: cardboard box, 2: usable shirt
    m2Transformed = false;
    m2Feedback = "";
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
    // Mini-game B: Crane catch
    craneCaughtCount = 0;
    craneTotal = 5;
    craneMsg = "";
    craneHint = "";
    // Mini-game C: Eco Quiz
    quizIndex = 0;
    quizResolved = false;
    quizFeedback = "";
    quizFirstTryCorrect = 0;
    quizHadWrongOnCurrent = false;
    quizStreak = 0;
    quizTriedWrong = /* @__PURE__ */ new Set();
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
    async hydrateSave() {
      const saved = await loadProgress();
      saved.stamps.forEach((s) => this.stamps.add(s));
      saved.cards.forEach((c) => this.cards.add(c));
      saved.discoveries.forEach((d) => this.discoveries.add(d));
      saved.favoriteCrafts.forEach((f) => this.favoriteCrafts.add(f));
      this.petPrepCleared = saved.petPrepCleared;
      this.craneCleared = saved.craneCleared;
      this.ecoQuizCleared = saved.ecoQuizCleared;
      this.ecoQuizBestScore = saved.ecoQuizBestScore ?? 0;
      this.audio.setMuted(saved.muted);
      if (this.cards.size === 4) {
        this.all4RCelebrated = true;
      }
      this.syncWindowState();
      if (this.screen !== "title") {
        this.renderCurrentScreen();
      }
    }
    persist() {
      saveProgress({
        stamps: Array.from(this.stamps),
        cards: Array.from(this.cards),
        discoveries: Array.from(this.discoveries),
        favoriteCrafts: Array.from(this.favoriteCrafts),
        petPrepCleared: this.petPrepCleared,
        craneCleared: this.craneCleared,
        ecoQuizCleared: this.ecoQuizCleared,
        ecoQuizBestScore: this.ecoQuizBestScore,
        muted: this.audio.isMuted()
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
        quizTotal: ECO_QUIZ_QUESTIONS.length,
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
        if (e.key === "ArrowLeft" || e.key === "1") {
          this.handleSortChoice("resource");
        } else if (e.key === "ArrowRight" || e.key === "2") {
          this.handleSortChoice("burnable");
        }
      } else if (this.screen === "mission5") {
        if (e.key === "ArrowLeft" || e.key === "1") {
          this.handleProcessChoice("burnable");
        } else if (e.key === "ArrowRight" || e.key === "2") {
          this.handleProcessChoice("resource");
        }
      } else if (this.screen === "minigame_pet" && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        this.handlePetPrepAction();
      } else if (this.screen === "minigame_crane") {
        if (this.renderer.crane.phase === "aim" && (e.key === " " || e.key === "Enter" || e.key === "ArrowDown")) {
          e.preventDefault();
          this.triggerCraneDrop();
        } else if (this.renderer.crane.phase === "choose") {
          if (e.key === "ArrowLeft" || e.key === "1") {
            this.handleCraneChuteChoice("burnable");
          } else if (e.key === "ArrowRight" || e.key === "2") {
            this.handleCraneChuteChoice("resource");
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
        this.m1Step = 0;
        this.m1Resolved = false;
        this.m1Feedback = "";
      } else if (next === "mission2") {
        this.m2Step = 0;
        this.m2Transformed = false;
        this.m2Feedback = "";
      } else if (next === "mission3") {
        this.setupSortingMission(buildVariedSortQueue(6, { includePet: true }), "sort");
      } else if (next === "mission4") {
        this.setupSortingMission(buildVariedSortQueue(10), "sort");
      } else if (next === "mission5") {
        this.setupSortingMission(buildVariedSortQueue(6), "process");
      } else if (next === "minigame_pet") {
        this.setupPetPrepMiniGame();
      } else if (next === "minigame_crane") {
        this.setupCraneMiniGame();
      } else if (next === "eco_quiz") {
        this.setupEcoQuiz();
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
        <div class="title-hero-row">
          <img class="guide-avatar" src="${SPRITE_PATHS.guide}" alt="\u305F\u3093\u3051\u3093\u30AC\u30A4\u30C9">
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
          <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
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
              \u2753 \u30A8\u30B3\u30AF\u30A4\u30BA <span class="quiz-chip-tag">${this.ecoQuizCleared ? "\u{1F4AE} \u30DE\u30B9\u30BF\u30FC" : `\u5168${ECO_QUIZ_QUESTIONS.length}\u3082\u3093`}</span>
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
      const isStep1 = this.m1Step === 0;
      const promptHtml = isStep1 ? "\u{1F6D2} \u304A<ruby>\u5E97<rt>\u307F\u305B</rt></ruby>\u3067\u304A<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3044<ruby>\u7269<rt>\u3082\u306E</rt></ruby>\uFF01<ruby>\u5E97\u54E1<rt>\u3066\u3093\u3044\u3093</rt></ruby>\u3055\u3093\u306B\u300C\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306F\u3044\u308A\u307E\u3059\u304B\uFF1F\u300D\u3068\u304D\u304B\u308C\u305F\u3088\u3002\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u306B\u306F\u3069\u3063\u3061\u3092\u3048\u3089\u3076\uFF1F" : "\u{1F9F4} \u30B7\u30E3\u30F3\u30D7\u30FC\u304C\u306A\u304F\u306A\u3063\u305F\u3088\uFF01<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306E\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u306B\u306F\u3001\u3069\u3063\u3061\u3092\u3048\u3089\u3076\u3068\u3044\u3044\u304B\u306A\uFF1F";
      const leftCard = isStep1 ? {
        id: "correct",
        sprite: SPRITE_PATHS.mybag,
        label: "\u30DE\u30A4\u30D0\u30C3\u30B0\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046",
        desc: "\u300C\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306F\u3044\u308A\u307E\u305B\u3093\uFF01\u300D\u3068<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B"
      } : {
        id: "correct",
        sprite: SPRITE_PATHS.refill,
        label: "\u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby>\u3092\u3048\u3089\u3076",
        desc: "\u3044\u307E\u306E\u30DC\u30C8\u30EB\u306B<ruby>\u5165<rt>\u3044</rt></ruby>\u308C\u304B\u3048\u3066\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059"
      };
      const rightCard = isStep1 ? {
        id: "wrong",
        sprite: SPRITE_PATHS.plastic_bag,
        label: "\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092\u3082\u3089\u3046",
        desc: "\u3042\u305F\u3089\u3057\u3044\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092\u3046\u3051\u3068\u308B"
      } : {
        id: "wrong",
        sprite: SPRITE_PATHS.shampoo_bottle,
        label: "<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u5BB9\u5668\u5165<rt>\u3088\u3046\u304D\u3044</rt></ruby>\u308A",
        desc: "\u304A\u304A\u304D\u306A\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF\u30DC\u30C8\u30EB\u3054\u3068<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3046"
      };
      const cards = isStep1 ? [leftCard, rightCard] : [rightCard, leftCard];
      this.uiLayer.innerHTML = `
      ${this.renderTopHud("\u{1F6CD}\uFE0F \u30DF\u30C3\u30B7\u30E7\u30F31\uFF1A\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u305D\u3046\uFF08" + (this.m1Step + 1) + "/2\uFF09")}
      <div class="choice-stage">
        <div class="guide-bar">
          <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
          <div class="guide-text">${this.m1Feedback || promptHtml}</div>
        </div>
        <div class="choice-cards-row">
          ${cards.map(
        (c) => `
              <button class="choice-card ${this.m1Resolved && c.id === "correct" ? "correct-picked" : ""}" data-m1="${c.id}">
                <img class="choice-sprite" src="${c.sprite}" alt="">
                <div class="choice-label">${c.label}</div>
                <div class="choice-desc">${c.desc}</div>
              </button>
            `
      ).join("")}
        </div>
        ${this.m1Resolved ? `<button class="btn btn-green btn-lg" data-action="m1-next">
                ${isStep1 ? "\u3064\u304E\u306E\u3070\u3081\u3093\u3078 \u2794" : "\u30AB\u30FC\u30C9\u3068\u30B9\u30BF\u30F3\u30D7\u3092\u3082\u3089\u3046\uFF01 \u2728"}
               </button>` : ""}
      </div>
      <div></div>
    `;
    }
    handleMission1Choice(choice, btn) {
      if (this.m1Resolved) return;
      if (choice === "correct") {
        this.audio.playPop();
        this.score += 100;
        this.m1Resolved = true;
        this.renderer.spawnStars(0.5, 0.45, 22, true);
        if (this.m1Step === 0) {
          this.m1Feedback = "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01\u30EA\u30D5\u30E5\u30FC\u30BA\uFF08<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\uFF09\uFF01</strong> \u30DE\u30A4\u30D0\u30C3\u30B0\u3092<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3068\u3001\u3044\u3089\u306A\u3044\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u306E\u30B4\u30DF\u3092\u3075\u3084\u3055\u305A\u306B\u3059\u3080\u306D\uFF01";
        } else {
          this.m1Feedback = "\u{1F31F} <strong>\u305B\u3044\u304B\u3044\uFF01\u30EA\u30C7\u30E5\u30FC\u30B9\uFF08<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\uFF09\uFF01</strong> \u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby>\u3092\u3048\u3089\u3076\u3068\u3001\u30D7\u30E9\u30B9\u30C1\u30C3\u30AF<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306E\u30B4\u30DF\u3092\u3050\u3093\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u305B\u308B\u3088\uFF01";
        }
        this.renderMission1();
        this.bindUiEvents();
      } else {
        this.audio.playGentleShake();
        btn.classList.remove("shake");
        void btn.offsetWidth;
        btn.classList.add("shake");
        this.m1Feedback = this.m1Step === 0 ? "\u{1F4A1} \u304A\u3057\u3044\uFF01\u30EC\u30B8<ruby>\u888B<rt>\u3076\u304F\u308D</rt></ruby>\u3092\u3082\u3089\u3046\u3068\u30B4\u30DF\u304C\u3075\u3048\u3066\u3057\u307E\u3046\u3088\u3002\u304A\u3046\u3061\u304B\u3089<ruby>\u6301<rt>\u3082</rt></ruby>\u3063\u3066\u304D\u305F<strong>\u30DE\u30A4\u30D0\u30C3\u30B0</strong>\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01" : "\u{1F4A1} \u304A\u3057\u3044\uFF01<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044\u30DC\u30C8\u30EB\u3054\u3068<ruby>\u8CB7<rt>\u304B</rt></ruby>\u3046\u3068<ruby>\u5BB9\u5668<rt>\u3088\u3046\u304D</rt></ruby>\u306E\u30B4\u30DF\u304C\u3075\u3048\u308B\u3088\u3002<strong>\u3064\u3081\u304B\u3048<ruby>\u7528<rt>\u3088\u3046</rt></ruby></strong>\u3092\u3048\u3089\u3093\u3067\u307F\u3088\u3046\uFF01";
        const guideEl = this.uiLayer.querySelector(".guide-text");
        if (guideEl) guideEl.innerHTML = this.m1Feedback;
      }
    }
    // ---------- MISSION 2: REUSE ----------
    renderMission2() {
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
          <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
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
        this.m2Feedback = "\u{1F31F} <strong>\u30CA\u30A4\u30B9 \u30EA\u30E6\u30FC\u30B9\uFF01</strong> \u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3046\u3068\u3001\u30B4\u30DF\u304C\u3050\u3063\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u306D\uFF01";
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
      const headerTitle = isChallenge ? `\u{1F308} \u30DF\u30C3\u30B7\u30E7\u30F34\uFF1A<ruby>\u4ED5\u5206<rt>\u3057\u308F</rt></ruby>\u3051\u30C1\u30E3\u30EC\u30F3\u30B8\uFF08${Math.min(done + 1, total)}/${total}\uFF09` : `\u267B\uFE0F \u30DF\u30C3\u30B7\u30E7\u30F33\uFF1A<ruby>\u5206\u5225<rt>\u3076\u3093\u3079\u3064</rt></ruby>\u30B9\u30C6\u30FC\u30B7\u30E7\u30F3\uFF08${Math.min(done + 1, total)}/${total}\uFF09`;
      const guideMsg = this.activeDiscoveryHtml ? `\u{1F4A1} <strong>\u306F\u3063\u3051\u3093\uFF01</strong> ${this.activeDiscoveryHtml}` : item ? isFever ? "\u{1F308} <strong>\u30D5\u30A3\u30FC\u30D0\u30FC\u4E2D\uFF01</strong> \u30D9\u30EB\u30C8\u304C\u306B\u3058\u3044\u308D\u306B\u304B\u304C\u3084\u3044\u3066\u3044\u308B\u3088\uFF01\u305D\u306E\u3061\u3087\u3046\u3057\u3067\u3069\u3093\u3069\u3093<ruby>\u4ED5\u5206<rt>\u3057\u308F</rt></ruby>\u3051\u3088\u3046\uFF01" : isChallenge ? "\u30D9\u30EB\u30C8\u30B3\u30F3\u30D9\u30A2\u306E\u30B4\u30DF\u3092<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044\u30DC\u30C3\u30AF\u30B9\u3078\uFF01\u2B50<strong>\u30CA\u30A4\u30B9\u30BE\u30FC\u30F3</strong>\u3067\u308F\u3051\u308B\u3068\u30DC\u30FC\u30CA\u30B9\u3060\u3088\uFF01" : "\u3046\u3054\u304F\u30D9\u30EB\u30C8\u306E\u30B4\u30DF\u3092\u307F\u3066\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u304B \u3082\u3084\u3059\u30B4\u30DF\u304B\u3001\u30DC\u30C3\u30AF\u30B9\u3092\u30BF\u30C3\u30D7\u3057\u3088\u3046\uFF01" : "\u2728 \u30B3\u30F3\u30D9\u30A2\u304C\u30D4\u30AB\u30D4\u30AB\u306B\u306A\u3063\u305F\u3088\uFF01";
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(headerTitle)}
      ${this.renderHotspots("sorting")}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:5px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
            <div class="guide-text">${guideMsg}</div>
            ${isChallenge ? `<div class="hud-pill" style="background:#edf5ee;">\u267B\uFE0F <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby> ${this.renderer.conveyor.resourcesCollected}</div>` : ""}
          </div>
          <div class="sort-status-strip">
            ${item ? `<div class="sort-item-tag">${item.nameHtml}</div>` : ""}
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
          <div class="bins-row">
            <button class="sort-bin-btn bin-resource" data-sort="resource">
              <div class="bin-icon-circle">\u267B\uFE0F</div>
              <div class="bin-text-col">
                <div class="bin-title"><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</div>
                <div class="bin-sub">\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u30FB\u304B\u3093\u30FB\u3073\u3093\u30FB<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306A\u3069</div>
              </div>
            </button>
            <button class="sort-bin-btn bin-burnable" data-sort="burnable">
              <div class="bin-icon-circle">\u{1F525}</div>
              <div class="bin-text-col">
                <div class="bin-title">\u3082\u3084\u3059\u30B4\u30DF</div>
                <div class="bin-sub"><ruby>\u751F<rt>\u306A\u307E</rt></ruby>\u30B4\u30DF\u30FB\u304A\u3061\u3070\u30FB\u3088\u3054\u308C\u305F<ruby>\u7D19<rt>\u304B\u307F</rt></ruby>\u306A\u3069</div>
              </div>
            </button>
          </div>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
    }
    handleSortChoice(chosen) {
      if (this.sortLocked) return;
      const item = this.sortQueue[this.sortIndex];
      if (!item) return;
      if (item.category === chosen) {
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
        if (chosen === "resource") {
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
        const targetNx = chosen === "resource" ? 0.32 : 0.68;
        this.renderer.conveyor.currentSpriteKey = null;
        this.renderer.spawnStars(currentX, 0.46, inNiceZone || this.combo >= 2 ? 24 : 15, this.combo >= 2 || inNiceZone);
        const wasPet = Boolean(item.isPetBottle && !this.petTipShown && this.screen === "mission3");
        if (wasPet) this.petTipShown = true;
        this.renderer.launchFlyingItem(
          item.spriteKey,
          targetNx,
          0.84,
          () => {
            this.renderer.spawnStars(targetNx, 0.82, 14, this.combo >= 2);
            this.triggerBinCelebrate(chosen === "resource" ? ".bin-resource" : ".bin-burnable");
            this.triggerGuideJump();
            this.sortIndex += 1;
            this.sortLocked = false;
            if (wasPet) {
              this.showPetBottleTip(() => this.advanceSortingOrComplete());
            } else {
              this.advanceSortingOrComplete();
            }
          },
          currentX,
          0.47
        );
      } else {
        this.audio.playGentleShake();
        this.combo = 0;
        this.renderer.conveyor.combo = 0;
        this.renderer.conveyor.shakeTimer = 0.45;
        this.hintHtml = item.hintHtml;
        this.renderCurrentScreen();
      }
      this.syncWindowState();
    }
    advanceSortingOrComplete() {
      if (this.sortIndex >= this.sortQueue.length) {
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
    // ---------- MISSION 5: INCINERATION & RECYCLING ----------
    renderMission5() {
      const item = this.sortQueue[this.sortIndex];
      const total = this.sortQueue.length;
      const guideMsg = this.activeDiscoveryHtml ? `\u{1F4A1} <strong>\u306F\u3063\u3051\u3093\uFF01</strong> ${this.activeDiscoveryHtml}` : this.processMessage || "\u308F\u304B\u308C\u305F\u30B4\u30DF\u3092\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044<ruby>\u51E6\u7406\u65BD\u8A2D<rt>\u3057\u3087\u308A\u3057\u305B\u3064</rt></ruby>\u3078<ruby>\u9001<rt>\u304A\u304F</rt></ruby>\u308D\u3046\uFF01\u3069\u3061\u3089\u306E<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3078\u3044\u304F\u304B\u306A\uFF1F";
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1F3ED} \u30DF\u30C3\u30B7\u30E7\u30F35\uFF1A\u30B4\u30DF\u306E\u3086\u304F\u3048\uFF08${Math.min(this.sortIndex + 1, total)}/${total}\uFF09`)}
      ${this.renderHotspots("processing")}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
            <div class="guide-text">${guideMsg}</div>
          </div>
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
      if (item.category === dest) {
        this.sortLocked = true;
        this.hintHtml = "";
        this.score += 120;
        this.audio.playMachine();
        this.audio.playPop();
        const targetNx = dest === "burnable" ? 0.22 : 0.78;
        this.renderer.conveyor.currentSpriteKey = null;
        this.renderer.launchFlyingItem(item.spriteKey, targetNx, 0.45, () => {
          if (dest === "burnable") {
            this.renderer.triggerProcessEffect("incinerate");
            this.processMessage = "\u{1F525} <strong><ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u51E6\u7406\u4E2D<rt>\u3057\u3087\u308A\u3061\u3085\u3046</rt></ruby>\uFF01</strong> \u713C\u5374\u7089\u3067\u3082\u3084\u3059\u3053\u3068\u3067\u3001\u30B4\u30DF\u306E<ruby>\u91CF<rt>\u308A\u3087\u3046</rt></ruby>\u304C\u3050\u3093\u3068<ruby>\u6E1B<rt>\u3078</rt></ruby>\u308B\u3088\uFF01";
          } else {
            this.renderer.triggerProcessEffect("recycle");
            this.processMessage = "\u267B\uFE0F <strong>\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067<ruby>\u52A0\u5DE5\u4E2D<rt>\u304B\u3053\u3046\u3061\u3085\u3046</rt></ruby>\uFF01</strong> <ruby>\u9078\u5225<rt>\u305B\u3093\u3079\u3064</rt></ruby>\u30FB<ruby>\u52A0\u5DE5<rt>\u304B\u3053\u3046</rt></ruby>\u3055\u308C\u3066\u3001<ruby>\u65B0<rt>\u3042\u305F\u3089</rt></ruby>\u3057\u3044<ruby>\u88FD\u54C1<rt>\u305B\u3044\u3072\u3093</rt></ruby>\u306E<ruby>\u6750\u6599<rt>\u3056\u3044\u308A\u3087\u3046</rt></ruby>\u306B\u306A\u308B\u3088\uFF01";
          }
          this.renderMission5();
          this.bindUiEvents();
          setTimeout(() => {
            this.sortIndex += 1;
            this.sortLocked = false;
            if (this.sortIndex >= this.sortQueue.length) {
              this.completeMission(
                5,
                ["recycle"],
                "\u3082\u3084\u3059\u30B4\u30DF\u306F<ruby>\u713C\u5374\u65BD\u8A2D<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u3057\u305B\u3064</rt></ruby>\u3067\u3001<ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306F\u30EA\u30B5\u30A4\u30AF\u30EB<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3067\u3001\u305D\u308C\u305E\u308C\u306B<ruby>\u5408<rt>\u3042</rt></ruby>\u3063\u305F<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u304C<ruby>\u884C<rt>\u304A\u3053\u306A</rt></ruby>\u308F\u308C\u308B\u3093\u3060\u306D\uFF01"
              );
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
    // ---------- GOAL SCREEN ----------
    renderGoal() {
      this.uiLayer.innerHTML = `
      ${this.renderTopHud("\u{1F451} \u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u30DE\u30B9\u30BF\u30FC", true)}
      <div class="goal-panel">
        <div class="master-crown">\u{1F451} <ruby>\u79F0\u53F7<rt>\u3057\u3087\u3046\u3054\u3046</rt></ruby>\uFF1A\u30B4\u30DF<ruby>\u51E6\u7406<rt>\u3057\u3087\u308A</rt></ruby>\u30DE\u30B9\u30BF\u30FC \u{1F451}</div>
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
        { idx: 3, icon: "\u{1F4A5}", text: "4. \u307A\u3057\u3083\u3093\u3053" }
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
        btnLabel = `\u{1F4A5} \u304E\u3085\u3063\u3068\u307A\u3057\u3083\u3093\u3053\uFF01\uFF08\u3042\u3068${rem}\u304B\u3044\uFF09`;
        btnCls = "btn-yellow";
      }
      const defaultGuide = pp.step === 0 ? `${bottleLabel}\u3092\u30D4\u30AB\u30D4\u30AB\u306B\u3057\u3088\u3046\uFF01\u307E\u305A\u306F<strong>\u30AD\u30E3\u30C3\u30D7</strong>\u3092\u306A\u3093\u304B\u3044\u3082\u30BF\u30C3\u30D7\u3057\u3066\u304F\u308B\u304F\u308B\u306F\u305A\u305D\u3046\uFF01` : pp.step === 1 ? "\u30DD\u30F3\u30C3\uFF01\u30AD\u30E3\u30C3\u30D7\u304C\u306F\u305A\u308C\u305F\u3088\uFF01\u3064\u304E\u306F<strong>\u30E9\u30D9\u30EB</strong>\u3092\u30BF\u30C3\u30D7\u3057\u3066\u30DA\u30EA\u30DA\u30EA\u306F\u304C\u305D\u3046\uFF01" : pp.step === 2 && !pp.waterPoured ? "\u30B9\u30C3\u30AD\u30EA\uFF01\u3064\u304E\u306F<strong>\u3058\u3083\u3050\u3061</strong>\u304B\u3089\u304A<ruby>\u6C34<rt>\u307F\u305A</rt></ruby>\u3092\u3044\u308C\u3066\u3059\u3059\u3054\u3046\uFF01" : pp.step === 2 ? "\u30DC\u30C8\u30EB\u3092\u30BF\u30C3\u30D7\u3057\u3066<strong>\u30B7\u30E3\u30AB\u30B7\u30E3\u30AB</strong>\u3075\u308D\u3046\uFF01\u30D4\u30AB\u30D4\u30AB100%\u3092\u3081\u3056\u3057\u3066\u306D\uFF01" : pp.step === 3 ? "\u2728 \u30D4\u30AB\u30D4\u30AB100%\uFF01\u3055\u3044\u3054\u306B<strong>\u304E\u3085\u3063\u3068\u307A\u3057\u3083\u3093\u3053</strong>\u306B\u3057\u3066\u304B\u3055\u3070\u3089\u306A\u3044\u3088\u3046\u306B\u3057\u3088\u3046\uFF01" : "\u{1F31F} \u307A\u3057\u3083\u3093\u3053<ruby>\u5B8C\u6210<rt>\u304B\u3093\u305B\u3044</rt></ruby>\uFF01\u30EA\u30B5\u30A4\u30AF\u30EB\u3078\u3057\u3085\u3063\u3071\u3064\uFF01";
      const starsHtml = Array.from(
        { length: this.petPrepTotal },
        (_, i) => i < this.petPrepStars ? "\u2B50" : "\u2606"
      ).join("");
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1F9F4} \u30DA\u30C3\u30C8\u30DC\u30C8\u30EB \u3074\u304B\u3074\u304B<ruby>\u5927\u4F5C\u6226<rt>\u3060\u3044\u3055\u304F\u305B\u3093</rt></ruby>\uFF08${Math.min(pp.bottleIndex + 1, this.petPrepTotal)}/${this.petPrepTotal}\uFF09`)}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:5px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
            <div class="guide-text">${this.petPrepMsg || defaultGuide}</div>
            <div class="hud-pill" style="background:#f8f4e3; white-space:nowrap;">${starsHtml} ${this.petPrepSparkleScore}pt</div>
          </div>
          <div class="pet-steps-row">
            ${stepLabels.map((s) => {
        const stateCls = pp.step > s.idx ? "done" : pp.step === s.idx ? "active" : "";
        return `<span class="pet-step-pill ${stateCls}">${pp.step > s.idx ? "\u2705" : s.icon} ${s.text}</span>`;
      }).join("")}
          </div>
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          ${pp.step < 4 ? `<button class="btn ${btnCls} pet-action-btn" data-action="pet-action">${btnLabel}</button>` : `<div class="combo-banner">\u2728 \u30D4\u30AB\u30D4\u30AB\uFF06\u307A\u3057\u3083\u3093\u3053\uFF01\u30EA\u30B5\u30A4\u30AF\u30EBOK\uFF01 \u2728</div>`}
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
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
            this.petPrepMsg = "\u2728 \u306A\u304B\u304C\u30D4\u30AB\u30D4\u30AB100%\u306B\u306A\u3063\u305F\u3088\uFF01\u3055\u3044\u3054\u306B<strong>\u304E\u3085\u3063\u3068\u307A\u3057\u3083\u3093\u3053</strong>\u306B\u3057\u3088\u3046\uFF01";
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
          this.petPrepMsg = "\u{1F4A5} \u30D9\u30B3\u30C3\uFF01\u3082\u30461\u304B\u3044\u304E\u3085\u3063\u3068\u304A\u3057\u3066<strong>\u307A\u3057\u3083\u3093\u3053</strong>\u306B\u3057\u3088\u3046\uFF01";
          this.renderCurrentScreen();
        } else {
          pp.step = 4;
          this.petPrepLocked = true;
          this.petPrepStars += 1;
          this.petPrepSparkleScore += 80;
          this.score += 80;
          this.renderer.spawnStars(0.5, 0.52, 28, true);
          this.renderer.spawnFloatingText(0.5, 0.4, "\u30DA\u30B7\u30E3\u30F3\u30B3\uFF01\u2B50", "#c86d68", 1.25);
          this.petPrepMsg = "\u{1F31F} \u30DA\u30B7\u30E3\u30F3\u30B3\u5927\u305B\u3044\u3053\u3046\uFF01\u304B\u3055\u3070\u3089\u305A\u306B\u30EA\u30B5\u30A4\u30AF\u30EB\u3067\u304D\u308B\u306D\uFF01";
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
               3\u307B\u3093\u305C\u3093\u3076\u3001\u30AD\u30E3\u30C3\u30D7\u3068\u30E9\u30D9\u30EB\u3092\u306F\u305A\u3057\u3066\u30D4\u30AB\u30D4\u30AB\uFF06\u307A\u3057\u3083\u3093\u3053\u306B\u3067\u304D\u305F\u306D\uFF01\u304D\u308C\u3044\u306B\u3059\u308B\u3068\u3001\u3042\u305F\u3089\u3057\u3044\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3084<ruby>\u670D<rt>\u3075\u304F</rt></ruby>\u306B\u3046\u307E\u308C\u304B\u308F\u308A\u3084\u3059\u304F\u306A\u308B\u3088\uFF01`,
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
    // ---------- MINI-GAME B: CRANE CATCH ----------
    setupCraneMiniGame() {
      this.craneCaughtCount = 0;
      this.craneMsg = "";
      this.craneHint = "";
      const craneItems = buildVariedSortQueue(this.craneTotal);
      const pitItems = craneItems.map((def, idx) => ({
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
      const defaultGuide = cr.phase === "choose" && cr.heldItem ? `\u{1FA9D} <strong>${cr.heldItem.nameHtml}</strong>\u3092\u3064\u304B\u3093\u3060\u3088\uFF01\u3069\u3061\u3089\u306E<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3078\u306F\u3053\u3076\uFF1F` : cr.phase === "deliver" ? "\u{1F69A} \u30AF\u30EC\u30FC\u30F3\u3067<ruby>\u51E6\u7406\u65BD\u8A2D<rt>\u3057\u3087\u308A\u3057\u305B\u3064</rt></ruby>\u3078\u306F\u3053\u3093\u3067\u3044\u308B\u3088\uFF01" : "\u30AF\u30EC\u30FC\u30F3\u304C\u3046\u3054\u3044\u3066\u3044\u308B\u3088\uFF01\u30B4\u30DF\u306E\u3046\u3048\u3067\u30BF\u30C3\u30D7\u3057\u3066<strong>\u3064\u304B\u307E\u3048\u3088\u3046</strong>\uFF01";
      this.uiLayer.innerHTML = `
      ${this.renderTopHud(`\u{1FA9D} \u3054\u307F\u30AF\u30EC\u30FC\u30F3 \u30AD\u30E3\u30C3\u30C1\uFF08${this.craneCaughtCount}/${this.craneTotal}\uFF09`)}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
            <div class="guide-text">${this.craneMsg || defaultGuide}</div>
          </div>
          ${cr.heldItem ? `<div class="sort-item-tag">${cr.heldItem.nameHtml}</div>` : ""}
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">
          ${this.craneHint ? `<div class="hint-bubble">${this.craneHint}</div>` : ""}
          ${cr.phase === "choose" ? `<div class="bins-row">
                   <button class="sort-bin-btn bin-burnable" data-crane-chute="burnable">
                     <div class="bin-icon-circle">\u{1F525}</div>
                     <div class="bin-text-col">
                       <div class="bin-title"><ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby>\u3078\u306F\u3053\u3076</div>
                       <div class="bin-sub">\u3082\u3084\u3059\u30B4\u30DF</div>
                     </div>
                   </button>
                   <button class="sort-bin-btn bin-resource" data-crane-chute="resource">
                     <div class="bin-icon-circle">\u267B\uFE0F</div>
                     <div class="bin-text-col">
                       <div class="bin-title">\u30EA\u30B5\u30A4\u30AF\u30EB\u3078\u306F\u3053\u3076</div>
                       <div class="bin-sub"><ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF</div>
                     </div>
                   </button>
                 </div>` : `<button class="btn btn-orange btn-lg" data-action="crane-drop" ${cr.phase !== "aim" ? 'disabled style="opacity:0.65;"' : ""}>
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
        const destX = cr.targetChute === "burnable" ? 0.22 : 0.78;
        const diff = destX - cr.trolleyX;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.85);
        cr.trolleyX += step;
        if (Math.abs(destX - cr.trolleyX) < 0.01) {
          const dest = cr.targetChute;
          cr.clawOpen = 0.88;
          cr.heldItem = null;
          cr.targetChute = null;
          this.craneCaughtCount += 1;
          this.score += 100;
          this.audio.playMachine();
          this.renderer.triggerProcessEffect(dest === "burnable" ? "incinerate" : "recycle");
          this.renderer.spawnStars(destX, 0.45, 20, dest === "resource");
          if (this.craneCaughtCount >= this.craneTotal) {
            cr.phase = "done";
            this.craneCleared = true;
            this.persist();
            this.renderCurrentScreen();
            setTimeout(() => {
              if (this.screen === "minigame_crane") {
                this.showMiniGameClearModal(
                  "\u{1FA9D} \u30AF\u30EC\u30FC\u30F3\u3081\u3044\u3058\u3093\uFF01",
                  "5\u3064\u306E\u30B4\u30DF\u3092\u30AF\u30EC\u30FC\u30F3\u3067\u3058\u3087\u3046\u305A\u306B\u3064\u304B\u3093\u3067\u3001<ruby>\u6B63<rt>\u305F\u3060</rt></ruby>\u3057\u3044<ruby>\u65BD\u8A2D<rt>\u3057\u305B\u3064</rt></ruby>\u3078\u306F\u3053\u3079\u305F\u306D\uFF01<ruby>\u51E6\u7406\u5834<rt>\u3057\u3087\u308A\u3058\u3087\u3046</rt></ruby>\u3067\u3082\u5927\u304D\u306A\u30AF\u30EC\u30FC\u30F3\u304C\u30B4\u30DF\u3092\u307E\u305C\u305F\u308A\u306F\u3053\u3093\u3060\u308A\u3057\u3066\u5927\u304B\u3064\u3084\u304F\u3057\u3066\u3044\u308B\u3088\uFF01",
                  "minigame_crane"
                );
              }
            }, 700);
          } else {
            cr.phase = "aim";
            this.craneMsg = "\u{1F31F} \u30CA\u30A4\u30B9\u30AD\u30E3\u30C3\u30C1\uFF01\u3064\u304E\u306E\u30B4\u30DF\u3082\u3064\u304B\u307E\u3048\u3088\u3046\uFF01";
            this.renderCurrentScreen();
            this.triggerGuideJump();
          }
        }
      }
    }
    handleCraneChuteChoice(dest) {
      const cr = this.renderer.crane;
      if (!cr.active || cr.phase !== "choose" || !cr.heldItem) return;
      if (cr.heldItem.category === dest) {
        this.audio.playPop();
        this.craneHint = "";
        this.craneMsg = "";
        cr.targetChute = dest;
        cr.phase = "deliver";
        this.renderCurrentScreen();
      } else {
        this.audio.playGentleShake();
        cr.wobbleTimer = 0.45;
        this.craneHint = cr.heldItem.category === "burnable" ? "\u{1F525} \u3082\u3084\u3059\u30B4\u30DF\u306F\u3001\u3072\u3060\u308A\u306E<strong><ruby>\u713C\u5374\u7089<rt>\u3057\u3087\u3046\u304D\u3083\u304F\u308D</rt></ruby></strong>\u3078\u306F\u3053\u3093\u3067\u307F\u3088\u3046\uFF01" : "\u267B\uFE0F <ruby>\u8CC7\u6E90<rt>\u3057\u3052\u3093</rt></ruby>\u30B4\u30DF\u306F\u3001\u307F\u304E\u306E<strong>\u30EA\u30B5\u30A4\u30AF\u30EB</strong>\u3078\u306F\u3053\u3093\u3067\u307F\u3088\u3046\uFF01";
        this.renderCurrentScreen();
      }
    }
    // ---------- MINI-GAME C: ECO QUIZ CORNER ----------
    setupEcoQuiz() {
      this.quizIndex = 0;
      this.quizResolved = false;
      this.quizFeedback = "";
      this.quizFirstTryCorrect = 0;
      this.quizHadWrongOnCurrent = false;
      this.quizStreak = 0;
      this.quizTriedWrong.clear();
    }
    renderEcoQuiz() {
      const q = ECO_QUIZ_QUESTIONS[this.quizIndex];
      const total = ECO_QUIZ_QUESTIONS.length;
      if (!q) return;
      const guideMsg = this.quizFeedback || "\u3082\u3093\u3060\u3044\u3092\u3088\u3093\u3067\u3001\u305B\u3044\u304B\u3044\u3060\u3068\u601D\u3046\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u3066\u306D\uFF01\uFF08\u307E\u3061\u304C\u3048\u3066\u3082\u306A\u3093\u304B\u3044\u3067\u3082\u3061\u3087\u3046\u305B\u3093\u3067\u304D\u308B\u3088\uFF01\uFF09";
      const progressDotsHtml = ECO_QUIZ_QUESTIONS.map((_, i) => {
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
          <img class="guide-mini" src="${SPRITE_PATHS.guide}" alt="\u30AC\u30A4\u30C9">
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
      const q = ECO_QUIZ_QUESTIONS[this.quizIndex];
      if (!q) return;
      const picked = q.choices.find((c) => c.id === choiceId);
      if (!picked) return;
      if (picked.isCorrect) {
        this.quizResolved = true;
        if (!this.quizHadWrongOnCurrent) {
          this.quizFirstTryCorrect += 1;
          this.quizStreak += 1;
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
      if (this.quizIndex < ECO_QUIZ_QUESTIONS.length - 1) {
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
      const total = ECO_QUIZ_QUESTIONS.length;
      this.ecoQuizCleared = true;
      this.ecoQuizBestScore = Math.max(this.ecoQuizBestScore, this.quizFirstTryCorrect);
      this.persist();
      this.audio.playStamp();
      this.audio.playFanfare();
      this.renderer.spawnConfettiBurst(65);
      this.renderer.spawnStars(0.5, 0.36, 28, true);
      const rankText = this.quizFirstTryCorrect === total ? "\u2B50\u2B50\u2B50 \u30D1\u30FC\u30D5\u30A7\u30AF\u30C8\u306F\u304B\u305B\uFF01" : this.quizFirstTryCorrect >= Math.ceil(total * 0.75) ? "\u2B50\u2B50 \u3059\u3054\u3044\uFF01\u30A8\u30B3\u30AF\u30A4\u30BA\u306F\u304B\u305B\uFF01" : "\u2B50 \u305C\u3093\u3082\u3093\u30AF\u30EA\u30A2\uFF01\u304A\u3081\u3067\u3068\u3046\uFF01";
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
      const quizTotal = ECO_QUIZ_QUESTIONS.length;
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
          } else if (act === "quiz-next") {
            this.advanceEcoQuiz();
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
            this.audio.playClick();
            if (this.m1Step === 0) {
              this.m1Step = 1;
              this.m1Resolved = false;
              this.m1Feedback = "";
              this.renderMission1();
              this.bindUiEvents();
            } else {
              this.completeMission(
                1,
                ["refuse", "reduce"],
                "\u3044\u3089\u306A\u3044\u3082\u306E\u3092<ruby>\u65AD<rt>\u3053\u3068\u308F</rt></ruby>\u308B\u300C\u30EA\u30D5\u30E5\u30FC\u30BA\u300D\u3068\u3001\u30B4\u30DF\u3092<ruby>\u6E1B<rt>\u3078</rt></ruby>\u3089\u3059\u300C\u30EA\u30C7\u30E5\u30FC\u30B9\u300D\u3092\u307E\u306A\u3093\u3060\u3088\uFF01"
              );
            }
          } else if (act === "m2-next") {
            this.audio.playClick();
            if (this.m2Step < 2) {
              this.m2Step += 1;
              this.m2Transformed = false;
              this.m2Feedback = "";
              this.renderMission2();
              this.bindUiEvents();
            } else {
              this.completeMission(
                2,
                ["reuse"],
                "\u307E\u3060<ruby>\u4F7F<rt>\u3064\u304B</rt></ruby>\u3048\u308B\u3082\u306E\u3092<ruby>\u7E70<rt>\u304F</rt></ruby>\u308A<ruby>\u8FD4<rt>\u304B\u3048</rt></ruby>\u3057<ruby>\u6D3B\u7528<rt>\u304B\u3064\u3088\u3046</rt></ruby>\u3059\u308B\u300C\u30EA\u30E6\u30FC\u30B9\u300D\u3092\u307E\u306A\u3093\u3060\u3088\uFF01"
              );
            }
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
      this.uiLayer.querySelectorAll("[data-m1]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleMission1Choice(el.dataset.m1, el);
        });
      });
      this.uiLayer.querySelectorAll("[data-m2]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleMission2Choice(el.dataset.m2, el);
        });
      });
      this.uiLayer.querySelectorAll("[data-sort]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleSortChoice(el.dataset.sort);
        });
      });
      this.uiLayer.querySelectorAll("[data-process]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleProcessChoice(el.dataset.process);
        });
      });
      this.uiLayer.querySelectorAll("[data-crane-chute]").forEach((el) => {
        el.addEventListener("click", () => {
          this.audio.unlock();
          this.handleCraneChuteChoice(el.dataset.craneChute);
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9jYW52YXNSZW5kZXJlci50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtQXVkaW86IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUF1ZGlvKSB7XG4gICAgICB0aGlzLmJnbUF1ZGlvLm11dGVkID0gbXV0ZWQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ21BdWRpby5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ21BdWRpby5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9hZHZlbnR1cmUubXAzJyk7XG4gICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnZvbHVtZSA9IDAuMjg7XG4gICAgICBhdWRpby5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgICB0aGlzLmJnbUF1ZGlvID0gYXVkaW87XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIHBsYXliYWNrIG5vdCBhdmFpbGFibGUgaW4gaGVhZGxlc3Mgb3IgcmVzdHJpY3RlZCBlbnZpcm9ubWVudFxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdG9uZShcbiAgICBmcmVxOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSxcbiAgICBnYWluUGVhazogbnVtYmVyLFxuICAgIGRlbGF5ID0gMCxcbiAgICBlbmRGcmVxPzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZSArIGRlbGF5O1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICAgIGlmIChlbmRGcmVxICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDQwLCBlbmRGcmVxKSwgbm93ICsgZHVyYXRpb24pO1xuICAgICAgfVxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShnYWluUGVhaywgbm93ICsgMC4wMTUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIGR1cmF0aW9uICsgMC4wMik7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgV2ViQXVkaW8gc2NoZWR1bGluZyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMudG9uZSg1MjAsIDAuMDcsICd0cmlhbmdsZScsIDAuMTQsIDAsIDY4MCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBvcCgpOiB2b2lkIHtcbiAgICAvLyBCcmlnaHQgcG9wICsgc3BhcmtsaW5nIGNoaW1lXG4gICAgdGhpcy50b25lKDQ0MCwgMC4wOSwgJ3NpbmUnLCAwLjE4LCAwLCA4ODApO1xuICAgIHRoaXMudG9uZSg3ODQsIDAuMTYsICd0cmlhbmdsZScsIDAuMTQsIDAuMDYsIDEwNDYuNSk7XG4gICAgdGhpcy50b25lKDEzMTguNSwgMC4yMiwgJ3NpbmUnLCAwLjEsIDAuMTEpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDb21ibyhzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNjYWxlID0gWzUyMy4yNSwgNTg3LjMzLCA2NTkuMjUsIDc4My45OSwgODgwLCAxMDQ2LjUsIDExNzQuNjYsIDEzMTguNV07XG4gICAgY29uc3QgYmFzZUlkeCA9IE1hdGgubWluKHN0cmVhayAtIDEsIHNjYWxlLmxlbmd0aCAtIDIpO1xuICAgIGNvbnN0IGYxID0gc2NhbGVbTWF0aC5tYXgoMCwgYmFzZUlkeCldO1xuICAgIGNvbnN0IGYyID0gc2NhbGVbTWF0aC5taW4oc2NhbGUubGVuZ3RoIC0gMSwgYmFzZUlkeCArIDEpXTtcbiAgICB0aGlzLnRvbmUoZjEsIDAuMTIsICd0cmlhbmdsZScsIDAuMTgsIDApO1xuICAgIHRoaXMudG9uZShmMiwgMC4yMiwgJ3NpbmUnLCAwLjE2LCAwLjA3LCBmMiAqIDEuMTUpO1xuICAgIGlmIChzdHJlYWsgPj0gMykge1xuICAgICAgdGhpcy50b25lKGYyICogMS41LCAwLjI2LCAnc2luZScsIDAuMTEsIDAuMTQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5R2VudGxlU2hha2UoKTogdm9pZCB7XG4gICAgLy8gRnJpZW5kbHkgc29mdCB3b29kYmxvY2sgZG91YmxlLWJvb3AgKG5vbi1wdW5pdGl2ZSlcbiAgICB0aGlzLnRvbmUoMjYwLCAwLjExLCAnc2luZScsIDAuMTQsIDAsIDIyMCk7XG4gICAgdGhpcy50b25lKDIyMCwgMC4xNCwgJ3NpbmUnLCAwLjEyLCAwLjExLCAxOTUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEaXNjb3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnRvbmUoNjU5LjI1LCAwLjEsICdzaW5lJywgMC4xNCwgMCk7XG4gICAgdGhpcy50b25lKDg4MCwgMC4xMiwgJ3NpbmUnLCAwLjE0LCAwLjA4KTtcbiAgICB0aGlzLnRvbmUoMTE3NC42NiwgMC4yMiwgJ3RyaWFuZ2xlJywgMC4xNCwgMC4xNik7XG4gIH1cblxuICBwdWJsaWMgcGxheU1hY2hpbmUoKTogdm9pZCB7XG4gICAgdGhpcy50b25lKDE4MCwgMC4yNSwgJ3RyaWFuZ2xlJywgMC4xLCAwLCAzMjApO1xuICAgIHRoaXMudG9uZSgzNjAsIDAuMjUsICdzaW5lJywgMC4xMiwgMC4xOCwgNjIwKTtcbiAgICB0aGlzLnRvbmUoODgwLCAwLjIyLCAnc2luZScsIDAuMTIsIDAuMzYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdGFtcCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvbmUoMTYwLCAwLjEyLCAnc2luZScsIDAuMjIsIDAsIDkwKTtcbiAgICB0aGlzLnRvbmUoNTIzLjI1LCAwLjE0LCAndHJpYW5nbGUnLCAwLjE2LCAwLjA4KTtcbiAgICB0aGlzLnRvbmUoNzgzLjk5LCAwLjIsICd0cmlhbmdsZScsIDAuMTYsIDAuMTYpO1xuICAgIHRoaXMudG9uZSgxMDQ2LjUsIDAuMywgJ3NpbmUnLCAwLjE2LCAwLjI0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmFuZmFyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKG4sIGkpID0+IHtcbiAgICAgIHRoaXMudG9uZShuLCAwLjE4ICsgKGkgPT09IDMgPyAwLjI1IDogMCksICd0cmlhbmdsZScsIDAuMTcsIGkgKiAwLjExKTtcbiAgICAgIHRoaXMudG9uZShuICogMS41LCAwLjE1LCAnc2luZScsIDAuMDcsIGkgKiAwLjExICsgMC4wMyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG5vaXNlQnVyc3QoZHVyYXRpb246IG51bWJlciwgZ2FpblBlYWs6IG51bWJlciwgZmlsdGVyRnJlcTogbnVtYmVyLCBkZWxheSA9IDApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWUgKyBkZWxheTtcbiAgICAgIGNvbnN0IHNhbXBsZVJhdGUgPSB0aGlzLmN0eC5zYW1wbGVSYXRlO1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihzYW1wbGVSYXRlICogZHVyYXRpb24pKTtcbiAgICAgIGNvbnN0IGJ1ZmZlciA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlcigxLCBsZW4sIHNhbXBsZVJhdGUpO1xuICAgICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gbGVuKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIGNvbnN0IGZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmaWx0ZXJGcmVxLCBub3cpO1xuICAgICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMS44LCBub3cpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShnYWluUGVhaywgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyYXRpb24pO1xuICAgICAgc3JjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydChub3cpO1xuICAgICAgc3JjLnN0b3Aobm93ICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyBzY2hlZHVsaW5nIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2FwVHdpc3Qoc3RlcDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ3Jpc3AgcmF0Y2hldCB0d2lzdCByaXNpbmcgaW4gcGl0Y2ggd2l0aCBlYWNoIHR1cm5cbiAgICBjb25zdCBiYXNlID0gMzQwICsgc3RlcCAqIDk1O1xuICAgIHRoaXMudG9uZShiYXNlLCAwLjA2LCAndHJpYW5nbGUnLCAwLjE2LCAwLCBiYXNlICogMS4zNSk7XG4gICAgdGhpcy50b25lKGJhc2UgKiAxLjUsIDAuMDUsICdzaW5lJywgMC4xLCAwLjA0LCBiYXNlICogMS43NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNhcFBvcCgpOiB2b2lkIHtcbiAgICAvLyBTYXRpc2Z5aW5nIGNvcmstcG9wIFBPTiEgKyBicmlnaHQgY2hpbWVcbiAgICB0aGlzLnRvbmUoMjQwLCAwLjA4LCAnc2luZScsIDAuMjQsIDAsIDkyMCk7XG4gICAgdGhpcy50b25lKDg4MCwgMC4xNiwgJ3RyaWFuZ2xlJywgMC4xNiwgMC4wNiwgMTMxOC41KTtcbiAgICB0aGlzLnRvbmUoMTU2OCwgMC4yLCAnc2luZScsIDAuMSwgMC4xMik7XG4gIH1cblxuICBwdWJsaWMgcGxheUxhYmVsUGVlbChzdGVwOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBDcmlzcCBwZWVsaW5nIHJpcCArIGJyaWdodCB1cHdhcmQgdGlja1xuICAgIHRoaXMubm9pc2VCdXJzdCgwLjExLCAwLjE1LCAxNjAwICsgc3RlcCAqIDQ1MCwgMCk7XG4gICAgY29uc3QgYmFzZSA9IDQ4MCArIHN0ZXAgKiAxMzA7XG4gICAgdGhpcy50b25lKGJhc2UsIDAuMDksICd0cmlhbmdsZScsIDAuMTQsIDAuMDIsIGJhc2UgKiAxLjMpO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXRlclBvdXIoKTogdm9pZCB7XG4gICAgLy8gU3BhcmtsaW5nIGNhc2NhZGluZyB3YXRlciBkcm9wbGV0c1xuICAgIGNvbnN0IGZyZXFzID0gWzQyMCwgNTYwLCA0OTAsIDY4MCwgNjAwLCA4MjBdO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIHRoaXMudG9uZShmLCAwLjA4LCAnc2luZScsIDAuMTIsIGkgKiAwLjA1LCBmICogMS4yNSk7XG4gICAgfSk7XG4gICAgdGhpcy5ub2lzZUJ1cnN0KDAuMjgsIDAuMDcsIDEyMDAsIDApO1xuICB9XG5cbiAgcHVibGljIHBsYXlXYXRlclNoYWtlKHN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEJ1YmJseSBzbG9zaGluZyBzaGFrZSByaXNpbmcgaW4gcGl0Y2ggYXMgYm90dGxlIGdldHMgY2xlYW5lclxuICAgIGNvbnN0IGJhc2UgPSAzNjAgKyBzdGVwICogOTU7XG4gICAgdGhpcy5ub2lzZUJ1cnN0KDAuMSwgMC4xLCAxNDAwICsgc3RlcCAqIDI1MCwgMCk7XG4gICAgdGhpcy50b25lKGJhc2UsIDAuMDgsICdzaW5lJywgMC4xNSwgMCwgYmFzZSAqIDEuNDUpO1xuICAgIHRoaXMudG9uZShiYXNlICogMS4yNSwgMC4xMSwgJ3RyaWFuZ2xlJywgMC4xMywgMC4wNiwgYmFzZSAqIDEuNik7XG4gIH1cblxuICBwdWJsaWMgcGxheUJvdHRsZUNydXNoKHN0ZXA6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFBsYXlmdWwgcGxhc3RpYyBjcmlua2xlLXNxdWFzaCBzb3VuZFxuICAgIHRoaXMubm9pc2VCdXJzdCgwLjEyLCAwLjE4LCBzdGVwID49IDIgPyAyMjAwIDogMTQwMCwgMCk7XG4gICAgdGhpcy50b25lKHN0ZXAgPj0gMiA/IDIyMCA6IDMwMCwgMC4xMiwgJ3Nhd3Rvb3RoJywgMC4wOSwgMCwgc3RlcCA+PSAyID8gMTIwIDogMTgwKTtcbiAgICBpZiAoc3RlcCA+PSAyKSB7XG4gICAgICB0aGlzLnRvbmUoNzg0LCAwLjE1LCAndHJpYW5nbGUnLCAwLjE2LCAwLjA4LCAxMDQ2LjUpO1xuICAgICAgdGhpcy50b25lKDEzMTguNSwgMC4yMiwgJ3NpbmUnLCAwLjEzLCAwLjE1KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVN0b3BwZXJCb2luZygpOiB2b2lkIHtcbiAgICAvLyBDdXRlIHNvZnQgc3ByaW5neSBib2luZyB3aGVuIGFuIGl0ZW0gYnVtcHMgdGhlIGdlbnRsZSBjb252ZXlvciBzdG9wcGVyXG4gICAgdGhpcy50b25lKDI0MCwgMC4xNCwgJ3NpbmUnLCAwLjEzLCAwLCAzOTApO1xuICAgIHRoaXMudG9uZSgzNjAsIDAuMTYsICd0cmlhbmdsZScsIDAuMSwgMC4wOSwgMjkwKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmV2ZXIoKTogdm9pZCB7XG4gICAgLy8gU3BhcmtsaW5nIHJhaW5ib3cgZmV2ZXIgYXJwZWdnaW9cbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaSkgPT4ge1xuICAgICAgdGhpcy50b25lKG4sIDAuMTYsICd0cmlhbmdsZScsIDAuMTUsIGkgKiAwLjA1NSk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDYXJkNFJEZWYsIENyYWZ0SWRlYSwgRWNvUXVpelF1ZXN0aW9uLCBGYWNpbGl0eUhvdHNwb3QsIE1pc3Npb25NZXRhLCBTb3J0SXRlbURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTVVOSUNJUEFMSVRZX05PVElDRV9IVE1MID1cbiAgJ1x1MjAzQiBcdTMwQjRcdTMwREZcdTMwNkU8cnVieT5cdTUyMDY8cnQ+XHUzMDhGPC9ydD48L3J1Ynk+XHUzMDUxPHJ1Ynk+XHU2NUI5PHJ0Plx1MzA0Qlx1MzA1RjwvcnQ+PC9ydWJ5Plx1MzA2Rlx1MzAwMTxydWJ5Plx1NEY0RjxydD5cdTMwNTk8L3J0PjwvcnVieT5cdTMwOTNcdTMwNjdcdTMwNDRcdTMwOEI8cnVieT5cdTVFMDI8cnQ+XHUzMDU3PC9ydD48L3J1Ynk+XHUzMDg0PHJ1Ynk+XHU3NTNBPHJ0Plx1MzA3RVx1MzA2MTwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA4OFx1MzA2M1x1MzA2Nlx1MzA2MVx1MzA0Q1x1MzA0Nlx1MzA1M1x1MzA2OFx1MzA0Q1x1MzA0Mlx1MzA4QVx1MzA3RVx1MzA1OVx1MzAwMic7XG5cbmV4cG9ydCBjb25zdCBGT1VSX1JfUFJJTkNJUExFX0hUTUwgPVxuICAnNFJcdTMwNkY8cnVieT5cdTk4MDZcdTc1NkE8cnQ+XHUzMDU4XHUzMDg1XHUzMDkzXHUzMDcwXHUzMDkzPC9ydD48L3J1Ynk+XHUzMDZCPHJ1Ynk+XHU4ODRDPHJ0Plx1MzA0QVx1MzA1M1x1MzA2QTwvcnQ+PC9ydWJ5Plx1MzA0Nlx1MzA4Mlx1MzA2RVx1MzA2N1x1MzA2Rlx1MzA2QVx1MzA0Rlx1MzAwMVx1MzBCNFx1MzBERlx1MzA5MjxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTc8cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMDkyPHJ1Ynk+XHU1OTI3XHU1MjA3PHJ0Plx1MzA1Rlx1MzA0NFx1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA1OVx1MzA4Qlx1MzA1Rlx1MzA4MVx1MzA2RTRcdTMwNjRcdTMwNkU8cnVieT5cdTgwMDM8cnQ+XHUzMDRCXHUzMDkzXHUzMDRDPC9ydD48L3J1Ynk+XHUzMDQ4PHJ1Ynk+XHU2NUI5PHJ0Plx1MzA0Qlx1MzA1RjwvcnQ+PC9ydWJ5Plx1MzA2MFx1MzA4OFx1RkYwMSc7XG5cbmV4cG9ydCBjb25zdCBTUFJJVEVfUEFUSFM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGd1aWRlOiAnYXNzZXRzL3Nwcml0ZXMvZ3VpZGVfY2hhci5wbmcnLFxuICBwZXQ6ICdhc3NldHMvc3ByaXRlcy9pdGVtX3BldF9ib3R0bGUucG5nJyxcbiAgY2FuOiAnYXNzZXRzL3Nwcml0ZXMvaXRlbV9jYW4ucG5nJyxcbiAgZm9vZDogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fZm9vZF93YXN0ZS5wbmcnLFxuICBwYXBlcjogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fcGFwZXIucG5nJyxcbiAgbXliYWc6ICdhc3NldHMvc3ByaXRlcy9pdGVtX215YmFnLnBuZycsXG4gIHBsYXN0aWNfYmFnOiAnYXNzZXRzL3Nwcml0ZXMvaXRlbV9wbGFzdGljX2JhZy5wbmcnLFxuICByZWZpbGw6ICdhc3NldHMvc3ByaXRlcy9pdGVtX3JlZmlsbC5wbmcnLFxuICBzaGFtcG9vX2JvdHRsZTogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fc2hhbXBvb19ib3R0bGUucG5nJyxcbiAgZ2xhc3NfamFyOiAnYXNzZXRzL3Nwcml0ZXMvaXRlbV9nbGFzc19qYXIucG5nJyxcbiAgcmV1c2VkX2phcjogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fcmV1c2VkX2phci5wbmcnLFxuICBjYXJkYm9hcmRfYm94OiAnYXNzZXRzL3Nwcml0ZXMvaXRlbV9jYXJkYm9hcmRfYm94LnBuZycsXG4gIGNyYWZ0X3JvYm90OiAnYXNzZXRzL3Nwcml0ZXMvaXRlbV9jcmFmdF9yb2JvdC5wbmcnLFxuICBzaGlydDogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fc2hpcnQucG5nJyxcbiAgcmVjeWNsZWRfZ29vZHM6ICdhc3NldHMvc3ByaXRlcy9pdGVtX3JlY3ljbGVkX2dvb2RzLnBuZycsXG4gIGdsYXNzX2JvdHRsZTogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fZ2xhc3NfYm90dGxlLnBuZycsXG4gIG1pbGtfY2FydG9uOiAnYXNzZXRzL3Nwcml0ZXMvaXRlbV9taWxrX2NhcnRvbi5wbmcnLFxuICBmb29kX3RyYXk6ICdhc3NldHMvc3ByaXRlcy9pdGVtX2Zvb2RfdHJheS5wbmcnLFxuICBzdGVlbF9jYW46ICdhc3NldHMvc3ByaXRlcy9pdGVtX3N0ZWVsX2Nhbi5wbmcnLFxuICBmaXNoX3ZlZ2dpZTogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fZmlzaF92ZWdnaWUucG5nJyxcbiAgZmFsbGVuX2xlYXZlczogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fZmFsbGVuX2xlYXZlcy5wbmcnLFxuICBkaXJ0eV90aXNzdWU6ICdhc3NldHMvc3ByaXRlcy9pdGVtX2RpcnR5X3Rpc3N1ZS5wbmcnLFxuICBjaG9wc3RpY2tzOiAnYXNzZXRzL3Nwcml0ZXMvaXRlbV9jaG9wc3RpY2tzLnBuZycsXG4gIG9sZF9jbG90aDogJ2Fzc2V0cy9zcHJpdGVzL2l0ZW1fb2xkX2Nsb3RoLnBuZycsXG4gIHNuYWNrX3dyYXBwZXI6ICdhc3NldHMvc3ByaXRlcy9pdGVtX3NuYWNrX3dyYXBwZXIucG5nJyxcbn07XG5cbmV4cG9ydCBjb25zdCBCR19QQVRIUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgZmFjaWxpdHk6ICdhc3NldHMvYmFja2dyb3VuZHMvZmFjaWxpdHlfZXh0ZXJpb3IucG5nJyxcbiAgc2hvcDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zaG9wX2ludGVyaW9yLnBuZycsXG4gIGhvbWU6ICdhc3NldHMvYmFja2dyb3VuZHMvaG9tZV9yb29tLnBuZycsXG4gIHNvcnRpbmc6ICdhc3NldHMvYmFja2dyb3VuZHMvc29ydGluZ19zdGF0aW9uLnBuZycsXG4gIHByb2Nlc3Npbmc6ICdhc3NldHMvYmFja2dyb3VuZHMvcHJvY2Vzc2luZ19oYWxsLnBuZycsXG59O1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25NZXRhW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZUh0bWw6ICdcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDVEXHUzMDQ2JyxcbiAgICBzdWJ0aXRsZUh0bWw6ICdcdTMwRUFcdTMwRDVcdTMwRTVcdTMwRkNcdTMwQkFcdTMwRkJcdTMwRUFcdTMwQzdcdTMwRTVcdTMwRkNcdTMwQjknLFxuICAgIGljb246ICdcdUQ4M0RcdURFQ0RcdUZFMEYnLFxuICAgIHN0YW1wTGFiZWxIdG1sOiAnXHUzMDc4XHUzMDg5XHUzMDU5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlSHRtbDogJ1x1MzA4Mlx1MzA0NjxydWJ5Plx1NEUwMFx1NUVBNjxydD5cdTMwNDRcdTMwNjFcdTMwNjk8L3J0PjwvcnVieT48cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDRBXHUzMDQ2JyxcbiAgICBzdWJ0aXRsZUh0bWw6ICdcdTMwRUFcdTMwRTZcdTMwRkNcdTMwQjknLFxuICAgIGljb246ICdcdTI3MjgnLFxuICAgIHN0YW1wTGFiZWxIdG1sOiAnXHUzMEVBXHUzMEU2XHUzMEZDXHUzMEI5JyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlSHRtbDogJ1x1MzBCNFx1MzBERlx1MzA5MjxydWJ5Plx1NTIwNjxydD5cdTMwOEY8L3J0PjwvcnVieT5cdTMwNTFcdTMwODhcdTMwNDYnLFxuICAgIHN1YnRpdGxlSHRtbDogJzxydWJ5Plx1NTIwNlx1NTIyNTxydD5cdTMwNzZcdTMwOTNcdTMwNzlcdTMwNjQ8L3J0PjwvcnVieT5cdTMwQjlcdTMwQzZcdTMwRkNcdTMwQjdcdTMwRTdcdTMwRjMnLFxuICAgIGljb246ICdcdTI2N0JcdUZFMEYnLFxuICAgIHN0YW1wTGFiZWxIdG1sOiAnXHUzMDc2XHUzMDkzXHUzMDc5XHUzMDY0JyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlSHRtbDogJ1x1MzBCM1x1MzBGM1x1MzBEOVx1MzBBMlx1MzA2QjxydWJ5Plx1NjMxMVx1NjIyNjxydD5cdTMwNjFcdTMwODdcdTMwNDZcdTMwNUJcdTMwOTM8L3J0PjwvcnVieT4nLFxuICAgIHN1YnRpdGxlSHRtbDogJzxydWJ5Plx1NEVENVx1NTIwNjxydD5cdTMwNTdcdTMwOEY8L3J0PjwvcnVieT5cdTMwNTFcdTMwQzFcdTMwRTNcdTMwRUNcdTMwRjNcdTMwQjgnLFxuICAgIGljb246ICdcdUQ4M0NcdURGMDgnLFxuICAgIHN0YW1wTGFiZWxIdG1sOiAnXHUzMDU3XHUzMDhGXHUzMDUxJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlSHRtbDogJ1x1MzBCNFx1MzBERlx1MzA2RVx1MzA4Nlx1MzA0Rlx1MzA0OFx1MzA5MjxydWJ5Plx1OEZGRDxydD5cdTMwNEE8L3J0PjwvcnVieT5cdTMwNEFcdTMwNDYnLFxuICAgIHN1YnRpdGxlSHRtbDogJzxydWJ5Plx1NzEzQ1x1NTM3NDxydD5cdTMwNTdcdTMwODdcdTMwNDZcdTMwNERcdTMwODNcdTMwNEY8L3J0PjwvcnVieT5cdTMwRkJcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUInLFxuICAgIGljb246ICdcdUQ4M0NcdURGRUQnLFxuICAgIHN0YW1wTGFiZWxIdG1sOiAnXHUzMDg2XHUzMDRGXHUzMDQ4JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDQVJEU180UjogQ2FyZDRSRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3JlZnVzZScsXG4gICAgZW46ICdSRUZVU0UnLFxuICAgIGthbmE6ICdcdTMwRUFcdTMwRDVcdTMwRTVcdTMwRkNcdTMwQkEnLFxuICAgIGFjdGlvbkh0bWw6ICc8cnVieT5cdTY1QUQ8cnQ+XHUzMDUzXHUzMDY4XHUzMDhGPC9ydD48L3J1Ynk+XHUzMDhCJyxcbiAgICBkZXNjSHRtbDogJ1x1MzA0NFx1MzA4OVx1MzA2QVx1MzA0NFx1MzBFQ1x1MzBCODxydWJ5Plx1ODg4QjxydD5cdTMwNzZcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT5cdTMwNkFcdTMwNjlcdTMwOTI8cnVieT5cdTY1QUQ8cnQ+XHUzMDUzXHUzMDY4XHUzMDhGPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDAxXHUzMEI0XHUzMERGXHUzMDkyXHUzMDc1XHUzMDg0XHUzMDU1XHUzMDZBXHUzMDQ0XHUzMDUzXHUzMDY4XHUzMDAyJyxcbiAgICBjb2xvcjogJyNjOTg0NTQnLFxuICAgIHNwcml0ZUtleTogJ215YmFnJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVkdWNlJyxcbiAgICBlbjogJ1JFRFVDRScsXG4gICAga2FuYTogJ1x1MzBFQVx1MzBDN1x1MzBFNVx1MzBGQ1x1MzBCOScsXG4gICAgYWN0aW9uSHRtbDogJzxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTknLFxuICAgIGRlc2NIdG1sOiAnXHUzMDY0XHUzMDgxXHUzMDRCXHUzMDQ4PHJ1Ynk+XHU3NTI4PHJ0Plx1MzA4OFx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA0OFx1MzA4OVx1MzA3Nlx1MzA2QVx1MzA2OVx1MzA1N1x1MzA2Nlx1MzAwMVx1MzBCNFx1MzBERlx1MzA1RFx1MzA2RVx1MzA4Mlx1MzA2RVx1MzA5MjxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTlcdTMwNTNcdTMwNjhcdTMwMDInLFxuICAgIGNvbG9yOiAnI2JmYTA0OCcsXG4gICAgc3ByaXRlS2V5OiAncmVmaWxsJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmV1c2UnLFxuICAgIGVuOiAnUkVVU0UnLFxuICAgIGthbmE6ICdcdTMwRUFcdTMwRTZcdTMwRkNcdTMwQjknLFxuICAgIGFjdGlvbkh0bWw6ICc8cnVieT5cdTdFNzA8cnQ+XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDhBPHJ1Ynk+XHU4RkQ0PHJ0Plx1MzA0Qlx1MzA0ODwvcnQ+PC9ydWJ5Plx1MzA1NzxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDYnLFxuICAgIGRlc2NIdG1sOiAnPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RFx1MzA3M1x1MzA5M1x1MzA4NDxydWJ5Plx1N0E3QTxydD5cdTMwNDI8L3J0PjwvcnVieT5cdTMwNEQ8cnVieT5cdTdCQjE8cnQ+XHUzMDcwXHUzMDUzPC9ydD48L3J1Ynk+XHUzMDZBXHUzMDY5XHUzMDAxXHUzMDdFXHUzMDYwPHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0OFx1MzA4Qlx1MzA4Mlx1MzA2RVx1MzA5MjxydWJ5Plx1NjM2ODxydD5cdTMwNTk8L3J0PjwvcnVieT5cdTMwNjZcdTMwNUFcdTMwNkI8cnVieT5cdTZEM0JcdTc1Mjg8cnQ+XHUzMDRCXHUzMDY0XHUzMDg4XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDU5XHUzMDhCXHUzMDUzXHUzMDY4XHUzMDAyJyxcbiAgICBjb2xvcjogJyM2MzllYjUnLFxuICAgIHNwcml0ZUtleTogJ3JldXNlZF9qYXInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyZWN5Y2xlJyxcbiAgICBlbjogJ1JFQ1lDTEUnLFxuICAgIGthbmE6ICdcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUInLFxuICAgIGFjdGlvbkh0bWw6ICc8cnVieT5cdTUxOERcdTc1MUZcdTUyMjlcdTc1Mjg8cnQ+XHUzMDU1XHUzMDQ0XHUzMDVCXHUzMDQ0XHUzMDhBXHUzMDg4XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDU5XHUzMDhCJyxcbiAgICBkZXNjSHRtbDogJzxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTkwNzhcdTUyMjU8cnQ+XHUzMDVCXHUzMDkzXHUzMDc5XHUzMDY0PC9ydD48L3J1Ynk+XHUzMEZCPHJ1Ynk+XHU1MkEwXHU1REU1PHJ0Plx1MzA0Qlx1MzA1M1x1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA2Nlx1MzAwMTxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDQ8cnVieT5cdTg4RkRcdTU0QzE8cnQ+XHUzMDVCXHUzMDQ0XHUzMDcyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMDZFPHJ1Ynk+XHU2NzUwXHU2NTk5PHJ0Plx1MzA1Nlx1MzA0NFx1MzA4QVx1MzA4N1x1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA1OVx1MzA4Qlx1MzA1M1x1MzA2OFx1MzAwMicsXG4gICAgY29sb3I6ICcjNWI5YTZiJyxcbiAgICBzcHJpdGVLZXk6ICdyZWN5Y2xlZF9nb29kcycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRkFDSUxJVFlfSE9UU1BPVFM6IEZhY2lsaXR5SG90c3BvdFtdID0gW1xuICB7XG4gICAgaWQ6ICdzb2xhcicsXG4gICAgc2NyZWVuOiAnaHViJyxcbiAgICB4UGN0OiA1NSxcbiAgICB5UGN0OiA0MCxcbiAgICBsYWJlbEh0bWw6ICdcdTI2MDBcdUZFMEYgXHUzMEJEXHUzMEZDXHUzMEU5XHUzMEZDXHUzMEQxXHUzMENEXHUzMEVCJyxcbiAgICBmYWN0SHRtbDogJzxydWJ5Plx1NTkyQVx1OTY3RDxydD5cdTMwNUZcdTMwNDRcdTMwODhcdTMwNDY8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTUxNDk8cnQ+XHUzMDcyXHUzMDRCXHUzMDhBPC9ydD48L3J1Ynk+XHUzMDY3PHJ1Ynk+XHU5NkZCXHU2QzE3PHJ0Plx1MzA2N1x1MzA5M1x1MzA0RDwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA2NFx1MzA0Rlx1MzA2M1x1MzA2Nlx1MzAwMTxydWJ5Plx1NTFFNlx1NzQwNlx1NTgzNDxydD5cdTMwNTdcdTMwODdcdTMwOEFcdTMwNThcdTMwODdcdTMwNDY8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTZBNUZcdTY4QjA8cnQ+XHUzMDREXHUzMDRCXHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDkyXHUzMDQ2XHUzMDU0XHUzMDRCXHUzMDU3XHUzMDY2XHUzMDQ0XHUzMDhCXHUzMDg4XHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hpbW5leScsXG4gICAgc2NyZWVuOiAnaHViJyxcbiAgICB4UGN0OiA2NyxcbiAgICB5UGN0OiAzMyxcbiAgICBsYWJlbEh0bWw6ICdcdTI2MDFcdUZFMEYgXHUzMEFGXHUzMEVBXHUzMEZDXHUzMEYzPHJ1Ynk+XHU3MTU5XHU3QTgxPHJ0Plx1MzA0OFx1MzA5M1x1MzA2OFx1MzA2NDwvcnQ+PC9ydWJ5PicsXG4gICAgZmFjdEh0bWw6ICdcdTMwRDVcdTMwQTNcdTMwRUJcdTMwQkZcdTMwRkNcdTMwNjdcdTMwNTFcdTMwODBcdTMwOEFcdTMwOTJcdTMwNERcdTMwOENcdTMwNDRcdTMwNkJcdTMwNTdcdTMwNjZcdTMwNEJcdTMwODlcdTMwMDE8cnVieT5cdTdBN0E8cnQ+XHUzMDVEXHUzMDg5PC9ydD48L3J1Ynk+XHUzMDc4XHUzMDYwXHUzMDU3XHUzMDY2XHUzMDQ0XHUzMDhCXHUzMDkzXHUzMDYwXHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZW50cmFuY2UnLFxuICAgIHNjcmVlbjogJ2h1YicsXG4gICAgeFBjdDogMzcsXG4gICAgeVBjdDogNDgsXG4gICAgbGFiZWxIdG1sOiAnXHVEODNEXHVERTlCIDxydWJ5Plx1NjQyQ1x1NTE2NVx1NTNFMzxydD5cdTMwNkZcdTMwOTNcdTMwNkJcdTMwODVcdTMwNDZcdTMwNTNcdTMwNDY8L3J0PjwvcnVieT4nLFxuICAgIGZhY3RIdG1sOiAnXHUzMDdFXHUzMDYxXHUzMDRCXHUzMDg5PHJ1Ynk+XHU5NkM2PHJ0Plx1MzA0Mlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA4MVx1MzA1Rlx1MzBCNFx1MzBERlx1MzA0Q1x1MzAwMVx1MzA1NFx1MzA3RjxydWJ5Plx1NTNDRVx1OTZDNlx1OEVDQTxydD5cdTMwNTdcdTMwODVcdTMwNDZcdTMwNTdcdTMwODVcdTMwNDZcdTMwNTdcdTMwODM8L3J0PjwvcnVieT5cdTMwNjdcdTMwNTNcdTMwNTNcdTMwNkI8cnVieT5cdTkwNEI8cnQ+XHUzMDZGXHUzMDUzPC9ydD48L3J1Ynk+XHUzMDczXHUzMDUzXHUzMDdFXHUzMDhDXHUzMDhCXHUzMDg4XHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWlyX3BpcGUnLFxuICAgIHNjcmVlbjogJ3NvcnRpbmcnLFxuICAgIHhQY3Q6IDE0LFxuICAgIHlQY3Q6IDMzLFxuICAgIGxhYmVsSHRtbDogJ1x1RDgzQ1x1REYwMCA8cnVieT5cdTYzREJcdTZDMTc8cnQ+XHUzMDRCXHUzMDkzXHUzMDREPC9ydD48L3J1Ynk+XHUzMEQxXHUzMEE0XHUzMEQ3JyxcbiAgICBmYWN0SHRtbDogJzxydWJ5Plx1NTIwNlx1NTIyNTxydD5cdTMwNzZcdTMwOTNcdTMwNzlcdTMwNjQ8L3J0PjwvcnVieT5cdTMwQjlcdTMwQzZcdTMwRkNcdTMwQjdcdTMwRTdcdTMwRjNcdTMwNkU8cnVieT5cdTdBN0FcdTZDMTc8cnQ+XHUzMDRGXHUzMDQ2XHUzMDREPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZCXHUzMDVGXHUzMDgyXHUzMDY0PHJ1Ynk+XHU1OTI3XHU1MjA3PHJ0Plx1MzA1Rlx1MzA0NFx1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA2QVx1MzBEMVx1MzBBNFx1MzBEN1x1MzA2MFx1MzA4OFx1RkYwMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Z1cm5hY2Vfd2luZG93JyxcbiAgICBzY3JlZW46ICdwcm9jZXNzaW5nJyxcbiAgICB4UGN0OiAxOCxcbiAgICB5UGN0OiAzNCxcbiAgICBsYWJlbEh0bWw6ICdcdUQ4M0RcdUREMjUgPHJ1Ynk+XHU3MTNDXHU1Mzc0XHU3MDg5PHJ0Plx1MzA1N1x1MzA4N1x1MzA0Nlx1MzA0RFx1MzA4M1x1MzA0Rlx1MzA4RDwvcnQ+PC9ydWJ5PicsXG4gICAgZmFjdEh0bWw6ICdcdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREZcdTMwOTJcdTMwNjhcdTMwNjZcdTMwODI8cnVieT5cdTlBRDg8cnQ+XHUzMDVGXHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ0PHJ1Ynk+XHU2RTI5XHU1RUE2PHJ0Plx1MzA0QVx1MzA5M1x1MzA2OTwvcnQ+PC9ydWJ5Plx1MzA2N1x1MzA4Mlx1MzA4NFx1MzA1N1x1MzA2Nlx1MzAwMVx1MzBCNFx1MzBERlx1MzA2RTxydWJ5Plx1OTFDRjxydD5cdTMwOEFcdTMwODdcdTMwNDY8L3J0PjwvcnVieT5cdTMwOTJcdTMwNTBcdTMwOTNcdTMwNjg8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5XHUzMDg4XHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncmVjeWNsZV9wcmVzcycsXG4gICAgc2NyZWVuOiAncHJvY2Vzc2luZycsXG4gICAgeFBjdDogODIsXG4gICAgeVBjdDogMzQsXG4gICAgbGFiZWxIdG1sOiAnXHUyNjk5XHVGRTBGIDxydWJ5Plx1OTA3OFx1NTIyNTxydD5cdTMwNUJcdTMwOTNcdTMwNzlcdTMwNjQ8L3J0PjwvcnVieT5cdTMwRkI8cnVieT5cdTUyQTBcdTVERTVcdTZBNUY8cnQ+XHUzMDRCXHUzMDUzXHUzMDQ2XHUzMDREPC9ydD48L3J1Ynk+JyxcbiAgICBmYWN0SHRtbDogJzxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTdBMkVcdTk4NUU8cnQ+XHUzMDU3XHUzMDg1XHUzMDhCXHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDU0XHUzMDY4XHUzMDZCXHUzMDhGXHUzMDUxXHUzMDAxXHUzMDY0XHUzMDc2XHUzMDU3XHUzMDY2PHJ1Ynk+XHU2NUIwPHJ0Plx1MzA0Mlx1MzA1Rlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0NDxydWJ5Plx1ODhGRFx1NTRDMTxydD5cdTMwNUJcdTMwNDRcdTMwNzJcdTMwOTM8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTY3NTBcdTY1OTk8cnQ+XHUzMDU2XHUzMDQ0XHUzMDhBXHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDU5XHUzMDhCXHUzMDg4XHVGRjAxJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBTT1JUX0lURU1TX0NBVEFMT0c6IFJlY29yZDxzdHJpbmcsIFNvcnRJdGVtRGVmPiA9IHtcbiAgLy8gPT09PT0gXHU4Q0M3XHU2RTkwXHUzMEI0XHUzMERGIChSZWN5Y2xhYmxlczogOCBpdGVtcykgPT09PT1cbiAgcGV0OiB7XG4gICAgaWQ6ICdwZXQnLFxuICAgIG5hbWVIdG1sOiAnXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCJyxcbiAgICBwbGFpbk5hbWU6ICdcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUInLFxuICAgIHNwcml0ZUtleTogJ3BldCcsXG4gICAgY2F0ZWdvcnk6ICdyZXNvdXJjZScsXG4gICAgaXNQZXRCb3R0bGU6IHRydWUsXG4gICAgaGludEh0bWw6ICdcdTI2N0JcdUZFMEYgXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDZGPHN0cm9uZz48cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGPC9zdHJvbmc+XHUzMDYwXHUzMDg4XHVGRjAxXHUzMDQyXHUzMDVGXHUzMDg5XHUzMDU3XHUzMDQ0XHUzMERDXHUzMEM4XHUzMEVCXHUzMDg0PHJ1Ynk+XHU2NzBEPHJ0Plx1MzA3NVx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA0Nlx1MzA3RVx1MzA4Q1x1MzA0Qlx1MzA4Rlx1MzA4Qlx1MzA4OFx1MzAwMicsXG4gIH0sXG4gIGNhbjoge1xuICAgIGlkOiAnY2FuJyxcbiAgICBuYW1lSHRtbDogJ1x1MzA0Mlx1MzA0RFx1MzA0Qlx1MzA5M1x1RkYwOFx1MzBBMlx1MzBFQlx1MzBERlx1MzA0Qlx1MzA5M1x1RkYwOScsXG4gICAgcGxhaW5OYW1lOiAnXHUzMDQyXHUzMDREXHUzMDRCXHUzMDkzJyxcbiAgICBzcHJpdGVLZXk6ICdjYW4nLFxuICAgIGNhdGVnb3J5OiAncmVzb3VyY2UnLFxuICAgIGhpbnRIdG1sOiAnXHUyNjdCXHVGRTBGIFx1MzA0Mlx1MzA0RFx1MzA0Qlx1MzA5M1x1RkYwOFx1MzBBMlx1MzBFQlx1MzBERlx1MzA0Qlx1MzA5M1x1RkYwOVx1MzA2RjxzdHJvbmc+PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMVx1MzA2OFx1MzA0Qlx1MzA1N1x1MzA2Nlx1MzA3RVx1MzA1RjxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDRcdTMwNEJcdTMwOTNcdTMwNkJcdTMwNjdcdTMwNERcdTMwOEJcdTMwODhcdTMwMDInLFxuICB9LFxuICBzdGVlbF9jYW46IHtcbiAgICBpZDogJ3N0ZWVsX2NhbicsXG4gICAgbmFtZUh0bWw6ICdcdTMwQjlcdTMwQzFcdTMwRkNcdTMwRUJcdTMwNEJcdTMwOTNcdUZGMDg8cnVieT5cdTdGMzZcdThBNzA8cnQ+XHUzMDRCXHUzMDkzXHUzMDY1XHUzMDgxPC9ydD48L3J1Ynk+XHUzMDZFXHUzMDRCXHUzMDkzXHVGRjA5JyxcbiAgICBwbGFpbk5hbWU6ICdcdTMwQjlcdTMwQzFcdTMwRkNcdTMwRUJcdTMwNEJcdTMwOTMnLFxuICAgIHNwcml0ZUtleTogJ3N0ZWVsX2NhbicsXG4gICAgY2F0ZWdvcnk6ICdyZXNvdXJjZScsXG4gICAgaGludEh0bWw6ICdcdTI2N0JcdUZFMEYgPHJ1Ynk+XHU3RjM2XHU4QTcwPHJ0Plx1MzA0Qlx1MzA5M1x1MzA2NVx1MzA4MTwvcnQ+PC9ydWJ5Plx1MzA2QVx1MzA2OVx1MzA2RVx1MzBCOVx1MzBDMVx1MzBGQ1x1MzBFQlx1MzA0Qlx1MzA5M1x1MzA2RjxzdHJvbmc+PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMTxydWJ5Plx1OTI0NDxydD5cdTMwNjZcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTY3NTBcdTY1OTk8cnQ+XHUzMDU2XHUzMDQ0XHUzMDhBXHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDQ2XHUzMDdFXHUzMDhDXHUzMDRCXHUzMDhGXHUzMDhCXHUzMDg4XHUzMDAyJyxcbiAgfSxcbiAgZ2xhc3NfYm90dGxlOiB7XG4gICAgaWQ6ICdnbGFzc19ib3R0bGUnLFxuICAgIG5hbWVIdG1sOiAnXHUzMDQyXHUzMDREXHUzMDczXHUzMDkzXHVGRjA4XHUzMEFDXHUzMEU5XHUzMEI5XHUzMDczXHUzMDkzXHVGRjA5JyxcbiAgICBwbGFpbk5hbWU6ICdcdTMwNDJcdTMwNERcdTMwNzNcdTMwOTMnLFxuICAgIHNwcml0ZUtleTogJ2dsYXNzX2JvdHRsZScsXG4gICAgY2F0ZWdvcnk6ICdyZXNvdXJjZScsXG4gICAgaGludEh0bWw6ICdcdTI2N0JcdUZFMEYgXHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZCPHJ1Ynk+XHU2RDE3PHJ0Plx1MzA0Mlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA2M1x1MzA1Rlx1MzA0Mlx1MzA0RFx1MzA3M1x1MzA5M1x1MzA2RjxzdHJvbmc+PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMVx1MzA2OFx1MzA0Qlx1MzA1N1x1MzA2Nlx1MzA3RVx1MzA1RjxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDRcdTMwNzNcdTMwOTNcdTMwNkJcdTMwNkFcdTMwOEJcdTMwODhcdTMwMDInLFxuICB9LFxuICBwYXBlcjoge1xuICAgIGlkOiAncGFwZXInLFxuICAgIG5hbWVIdG1sOiAnPHJ1Ynk+XHU2NUIwXHU4MDVFPHJ0Plx1MzA1N1x1MzA5M1x1MzA3Nlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBGQlx1MzA1Nlx1MzA2M1x1MzA1NycsXG4gICAgcGxhaW5OYW1lOiAnXHU2NUIwXHU4MDVFXHUzMEZCXHUzMDU2XHUzMDYzXHUzMDU3JyxcbiAgICBzcHJpdGVLZXk6ICdwYXBlcicsXG4gICAgY2F0ZWdvcnk6ICdyZXNvdXJjZScsXG4gICAgaGludEh0bWw6ICdcdTI2N0JcdUZFMEYgXHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZBPHJ1Ynk+XHU2NUIwXHU4MDVFPHJ0Plx1MzA1N1x1MzA5M1x1MzA3Nlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA4NFx1MzA1Nlx1MzA2M1x1MzA1N1x1MzA2RjxzdHJvbmc+PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMVx1MzBDRVx1MzBGQ1x1MzBDOFx1MzA4NDxydWJ5Plx1NTE4RFx1NzUxRlx1N0QxOTxydD5cdTMwNTVcdTMwNDRcdTMwNUJcdTMwNDRcdTMwNTc8L3J0PjwvcnVieT5cdTMwNkJcdTMwNDZcdTMwN0VcdTMwOENcdTMwNEJcdTMwOEZcdTMwOEJcdTMwODhcdTMwMDInLFxuICB9LFxuICBjYXJkYm9hcmQ6IHtcbiAgICBpZDogJ2NhcmRib2FyZCcsXG4gICAgbmFtZUh0bWw6ICdcdTMwQzBcdTMwRjNcdTMwRENcdTMwRkNcdTMwRUInLFxuICAgIHBsYWluTmFtZTogJ1x1MzBDMFx1MzBGM1x1MzBEQ1x1MzBGQ1x1MzBFQicsXG4gICAgc3ByaXRlS2V5OiAnY2FyZGJvYXJkX2JveCcsXG4gICAgY2F0ZWdvcnk6ICdyZXNvdXJjZScsXG4gICAgaGludEh0bWw6ICdcdTI2N0JcdUZFMEYgXHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZBXHUzMEMwXHUzMEYzXHUzMERDXHUzMEZDXHUzMEVCXHUzMDZGPHN0cm9uZz48cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGPC9zdHJvbmc+XHUzMDYwXHUzMDg4XHVGRjAxXHUzMDVGXHUzMDVGXHUzMDkzXHUzMDY3XHUzMDcyXHUzMDgyXHUzMDY3XHUzMDU3XHUzMDcwXHUzMDYzXHUzMDY2PHJ1Ynk+XHU1MUZBPHJ0Plx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1OVx1MzA2OFx1MzAwMVx1MzA3RVx1MzA1Rlx1MzBDMFx1MzBGM1x1MzBEQ1x1MzBGQ1x1MzBFQlx1MzA2Qlx1MzA2QVx1MzA4Qlx1MzA4OFx1MzAwMicsXG4gIH0sXG4gIG1pbGtfY2FydG9uOiB7XG4gICAgaWQ6ICdtaWxrX2NhcnRvbicsXG4gICAgbmFtZUh0bWw6ICc8cnVieT5cdTcyNUJcdTRFNzM8cnQ+XHUzMDRFXHUzMDg1XHUzMDQ2XHUzMDZCXHUzMDg1XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMEQxXHUzMEMzXHUzMEFGJyxcbiAgICBwbGFpbk5hbWU6ICdcdTcyNUJcdTRFNzNcdTMwRDFcdTMwQzNcdTMwQUYnLFxuICAgIHNwcml0ZUtleTogJ21pbGtfY2FydG9uJyxcbiAgICBjYXRlZ29yeTogJ3Jlc291cmNlJyxcbiAgICBoaW50SHRtbDogJ1x1MjY3Qlx1RkUwRiA8cnVieT5cdTZEMTc8cnQ+XHUzMDQyXHUzMDg5PC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDcyXHUzMDg5XHUzMDQ0XHUzMDVGPHJ1Ynk+XHU3MjVCXHU0RTczPHJ0Plx1MzA0RVx1MzA4NVx1MzA0Nlx1MzA2Qlx1MzA4NVx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzBEMVx1MzBDM1x1MzBBRlx1MzA2RjxzdHJvbmc+PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMVx1MzBDOFx1MzBBNFx1MzBFQ1x1MzBDM1x1MzBDOFx1MzBEQVx1MzBGQ1x1MzBEMVx1MzBGQ1x1MzA2QVx1MzA2OVx1MzA2Qlx1MzA0Nlx1MzA3RVx1MzA4Q1x1MzA0Qlx1MzA4Rlx1MzA4Qlx1MzA4OFx1MzAwMicsXG4gIH0sXG4gIGZvb2RfdHJheToge1xuICAgIGlkOiAnZm9vZF90cmF5JyxcbiAgICBuYW1lSHRtbDogJ1x1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2QTxydWJ5Plx1OThERlx1NTRDMTxydD5cdTMwNTdcdTMwODdcdTMwNEZcdTMwNzJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQzhcdTMwRUNcdTMwQTQnLFxuICAgIHBsYWluTmFtZTogJ1x1OThERlx1NTRDMVx1MzBDOFx1MzBFQ1x1MzBBNCcsXG4gICAgc3ByaXRlS2V5OiAnZm9vZF90cmF5JyxcbiAgICBjYXRlZ29yeTogJ3Jlc291cmNlJyxcbiAgICBoaW50SHRtbDogJ1x1MjY3Qlx1RkUwRiBcdTMwNERcdTMwOENcdTMwNDRcdTMwNkI8cnVieT5cdTZEMTc8cnQ+XHUzMDQyXHUzMDg5PC9ydD48L3J1Ynk+XHUzMDYzXHUzMDVGPHJ1Ynk+XHU5OERGXHU1NEMxPHJ0Plx1MzA1N1x1MzA4N1x1MzA0Rlx1MzA3Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBDOFx1MzBFQ1x1MzBBNFx1MzA2RjxzdHJvbmc+PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMVx1MzA3RVx1MzA1RjxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDRcdTMwQzhcdTMwRUNcdTMwQTRcdTMwNkJcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdTMwNjdcdTMwNERcdTMwOEJcdTMwODhcdTMwMDInLFxuICB9LFxuXG4gIC8vID09PT09IFx1MzA4Mlx1MzA4NFx1MzA1OVx1MzBCNFx1MzBERiAoQnVybmFibGUgdHJhc2g6IDcgaXRlbXMpID09PT09XG4gIGZvb2Q6IHtcbiAgICBpZDogJ2Zvb2QnLFxuICAgIG5hbWVIdG1sOiAnPHJ1Ynk+XHU3NTFGPHJ0Plx1MzA2QVx1MzA3RTwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERlx1RkYwOFx1MzA0Rlx1MzA2MFx1MzA4Mlx1MzA2RVx1MzA2RTxydWJ5Plx1NzZBRTxydD5cdTMwNEJcdTMwOEY8L3J0PjwvcnVieT5cdUZGMDknLFxuICAgIHBsYWluTmFtZTogJ1x1NzUxRlx1MzBCNFx1MzBERlx1RkYwOFx1MzA0Rlx1MzA2MFx1MzA4Mlx1MzA2RVx1MzA2RVx1NzZBRVx1RkYwOScsXG4gICAgc3ByaXRlS2V5OiAnZm9vZCcsXG4gICAgY2F0ZWdvcnk6ICdidXJuYWJsZScsXG4gICAgaGludEh0bWw6ICdcdUQ4M0RcdUREMjUgXHUzMDRGXHUzMDYwXHUzMDgyXHUzMDZFXHUzMDZFPHJ1Ynk+XHU3NkFFPHJ0Plx1MzA0Qlx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA2QVx1MzA2OVx1MzA2RTxydWJ5Plx1NzUxRjxydD5cdTMwNkFcdTMwN0U8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwNkY8c3Ryb25nPlx1MzA4Mlx1MzA4NFx1MzA1OVx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMTxydWJ5Plx1NkMzNFx1NkMxNzxydD5cdTMwN0ZcdTMwNUFcdTMwNTE8L3J0PjwvcnVieT5cdTMwOTJcdTMwNERcdTMwNjNcdTMwNjZcdTMwNjBcdTMwNTlcdTMwNjg8cnVieT5cdTcxM0NcdTUzNzQ8cnQ+XHUzMDU3XHUzMDg3XHUzMDQ2XHUzMDREXHUzMDgzXHUzMDRGPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDg0XHUzMDU5XHUzMDQ0XHUzMDg4XHUzMDAyJyxcbiAgfSxcbiAgZmlzaF92ZWdnaWU6IHtcbiAgICBpZDogJ2Zpc2hfdmVnZ2llJyxcbiAgICBuYW1lSHRtbDogJzxydWJ5Plx1NzUxRjxydD5cdTMwNkFcdTMwN0U8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdUZGMDg8cnVieT5cdTlCNUE8cnQ+XHUzMDU1XHUzMDRCXHUzMDZBPC9ydD48L3J1Ynk+XHUzMDZFXHUzMDdCXHUzMDZEXHUzMEZCPHJ1Ynk+XHU5MUNFXHU4M0RDPHJ0Plx1MzA4NFx1MzA1NVx1MzA0NDwvcnQ+PC9ydWJ5Plx1MzA0Rlx1MzA1QVx1RkYwOScsXG4gICAgcGxhaW5OYW1lOiAnXHU3NTFGXHUzMEI0XHUzMERGXHVGRjA4XHU5QjVBXHUzMDZFXHUzMDdCXHUzMDZEXHUzMEZCXHU5MUNFXHU4M0RDXHUzMDRGXHUzMDVBXHVGRjA5JyxcbiAgICBzcHJpdGVLZXk6ICdmaXNoX3ZlZ2dpZScsXG4gICAgY2F0ZWdvcnk6ICdidXJuYWJsZScsXG4gICAgaGludEh0bWw6ICdcdUQ4M0RcdUREMjUgPHJ1Ynk+XHU5QjVBPHJ0Plx1MzA1NVx1MzA0Qlx1MzA2QTwvcnQ+PC9ydWJ5Plx1MzA2RVx1MzA3Qlx1MzA2RFx1MzA4NDxydWJ5Plx1OTFDRVx1ODNEQzxydD5cdTMwODRcdTMwNTVcdTMwNDQ8L3J0PjwvcnVieT5cdTMwNEZcdTMwNUFcdTMwNkU8cnVieT5cdTc1MUY8cnQ+XHUzMDZBXHUzMDdFPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGXHUzMDZGPHN0cm9uZz5cdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREY8L3N0cm9uZz5cdTMwNjBcdTMwODhcdUZGMDE8cnVieT5cdTZDMzRcdTZDMTc8cnQ+XHUzMDdGXHUzMDVBXHUzMDUxPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDg4XHUzMDRGXHUzMDREXHUzMDYzXHUzMDY2PHJ1Ynk+XHU1MUZBPHJ0Plx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1RFx1MzA0Nlx1MzAwMicsXG4gIH0sXG4gIGZhbGxlbl9sZWF2ZXM6IHtcbiAgICBpZDogJ2ZhbGxlbl9sZWF2ZXMnLFxuICAgIG5hbWVIdG1sOiAnPHJ1Ynk+XHU4NDNEPHJ0Plx1MzA0QTwvcnQ+PC9ydWJ5Plx1MzA2MTxydWJ5Plx1ODQ0OTxydD5cdTMwNzA8L3J0PjwvcnVieT5cdTMwRkJcdTMwNDhcdTMwNjAnLFxuICAgIHBsYWluTmFtZTogJ1x1ODQzRFx1MzA2MVx1ODQ0OVx1MzBGQlx1MzA0OFx1MzA2MCcsXG4gICAgc3ByaXRlS2V5OiAnZmFsbGVuX2xlYXZlcycsXG4gICAgY2F0ZWdvcnk6ICdidXJuYWJsZScsXG4gICAgaGludEh0bWw6ICdcdUQ4M0RcdUREMjUgXHUzMDZCXHUzMDhGXHUzMDZFPHJ1Ynk+XHU4NDNEPHJ0Plx1MzA0QTwvcnQ+PC9ydWJ5Plx1MzA2MTxydWJ5Plx1ODQ0OTxydD5cdTMwNzA8L3J0PjwvcnVieT5cdTMwODRcdTVDMEZcdTMwNDhcdTMwNjBcdTMwNkY8c3Ryb25nPlx1MzA4Mlx1MzA4NFx1MzA1OVx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMVx1MzA0Qlx1MzA4Rlx1MzA0Qlx1MzA1N1x1MzA2Nlx1MzA0Qlx1MzA4OTxydWJ5Plx1NTFGQTxydD5cdTMwNjA8L3J0PjwvcnVieT5cdTMwNTlcdTMwNjhcdTMwNEJcdTMwOEJcdTMwNEZcdTMwNkFcdTMwOEJcdTMwODhcdTMwMDInLFxuICB9LFxuICBkaXJ0eV90aXNzdWU6IHtcbiAgICBpZDogJ2RpcnR5X3Rpc3N1ZScsXG4gICAgbmFtZUh0bWw6ICdcdTMwODhcdTMwNTRcdTMwOENcdTMwNUY8cnVieT5cdTdEMTk8cnQ+XHUzMDRCXHUzMDdGPC9ydD48L3J1Ynk+XHUzMEZCXHUzMEM2XHUzMEEzXHUzMEMzXHUzMEI3XHUzMEU1JyxcbiAgICBwbGFpbk5hbWU6ICdcdTMwODhcdTMwNTRcdTMwOENcdTMwNUZcdTdEMTlcdTMwRkJcdTMwQzZcdTMwQTNcdTMwQzNcdTMwQjdcdTMwRTUnLFxuICAgIHNwcml0ZUtleTogJ2RpcnR5X3Rpc3N1ZScsXG4gICAgY2F0ZWdvcnk6ICdidXJuYWJsZScsXG4gICAgaGludEh0bWw6ICdcdUQ4M0RcdUREMjUgXHUzMDY0XHUzMDRCXHUzMDYzXHUzMDVGXHUzMEM2XHUzMEEzXHUzMEMzXHUzMEI3XHUzMEU1XHUzMDg0XHUzMDg4XHUzMDU0XHUzMDhDXHUzMDVGPHJ1Ynk+XHU3RDE5PHJ0Plx1MzA0Qlx1MzA3RjwvcnQ+PC9ydWJ5Plx1MzA2Rlx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQlx1MzA2N1x1MzA0RFx1MzA2QVx1MzA0NFx1MzA0Qlx1MzA4OVx1MzAwMTxzdHJvbmc+XHUzMDgyXHUzMDg0XHUzMDU5XHUzMEI0XHUzMERGPC9zdHJvbmc+XHUzMDZCPHJ1Ynk+XHU1MjA2PHJ0Plx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA1MVx1MzA4Qlx1MzA4OFx1RkYwMScsXG4gIH0sXG4gIGNob3BzdGlja3M6IHtcbiAgICBpZDogJ2Nob3BzdGlja3MnLFxuICAgIG5hbWVIdG1sOiAnXHUzMDhGXHUzMDhBXHUzMDcwXHUzMDU3JyxcbiAgICBwbGFpbk5hbWU6ICdcdTMwOEZcdTMwOEFcdTMwNzBcdTMwNTcnLFxuICAgIHNwcml0ZUtleTogJ2Nob3BzdGlja3MnLFxuICAgIGNhdGVnb3J5OiAnYnVybmFibGUnLFxuICAgIGhpbnRIdG1sOiAnXHVEODNEXHVERDI1IFx1MzA2NFx1MzA0Qlx1MzA0NFx1MzA0QVx1MzA4Rlx1MzA2M1x1MzA1RjxydWJ5Plx1NjcyODxydD5cdTMwNEQ8L3J0PjwvcnVieT5cdTMwNkVcdTMwOEZcdTMwOEFcdTMwNzBcdTMwNTdcdTMwNkY8c3Ryb25nPlx1MzA4Mlx1MzA4NFx1MzA1OVx1MzBCNFx1MzBERjwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMVx1MzBERVx1MzBBNFx1MzA2Rlx1MzA1N1x1MzA5MjxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDZcdTMwNjhcdTMwQjRcdTMwREZcdTMwODI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDVCXHUzMDhCXHUzMDZEXHUzMDAyJyxcbiAgfSxcbiAgb2xkX2Nsb3RoOiB7XG4gICAgaWQ6ICdvbGRfY2xvdGgnLFxuICAgIG5hbWVIdG1sOiAnPHJ1Ynk+XHU1RTAzPHJ0Plx1MzA2Q1x1MzA2RTwvcnQ+PC9ydWJ5Plx1MzBGQjxydWJ5Plx1NTNFNDxydD5cdTMwNzVcdTMwOEI8L3J0PjwvcnVieT5cdTMwNEVcdUZGMDhcdTMwODhcdTMwNTRcdTMwOENcdTMwNUZcdTMwNUVcdTMwNDZcdTMwNERcdTMwOTNcdUZGMDknLFxuICAgIHBsYWluTmFtZTogJ1x1NUUwM1x1MzBGQlx1NTNFNFx1MzA0RScsXG4gICAgc3ByaXRlS2V5OiAnb2xkX2Nsb3RoJyxcbiAgICBjYXRlZ29yeTogJ2J1cm5hYmxlJyxcbiAgICBoaW50SHRtbDogJ1x1RDgzRFx1REQyNSBcdTMwODhcdTMwNTRcdTMwOENcdTMwNjZcdTMwRENcdTMwRURcdTMwRENcdTMwRURcdTMwNkJcdTMwNkFcdTMwNjNcdTMwNUY8cnVieT5cdTVFMDM8cnQ+XHUzMDZDXHUzMDZFPC9ydD48L3J1Ynk+XHUzMDg0XHUzMDVFXHUzMDQ2XHUzMDREXHUzMDkzXHUzMDZGPHN0cm9uZz5cdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREY8L3N0cm9uZz5cdTMwNjBcdTMwODhcdUZGMDEnLFxuICB9LFxuICBzbmFja193cmFwcGVyOiB7XG4gICAgaWQ6ICdzbmFja193cmFwcGVyJyxcbiAgICBuYW1lSHRtbDogJ1x1MzA4OFx1MzA1NFx1MzA4Q1x1MzA1Rlx1MzA0QVx1MzA0Qlx1MzA1NzxydWJ5Plx1ODg4QjxydD5cdTMwNzZcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT4nLFxuICAgIHBsYWluTmFtZTogJ1x1MzA4OFx1MzA1NFx1MzA4Q1x1MzA1Rlx1MzA0QVx1MzA0Qlx1MzA1N1x1ODg4QicsXG4gICAgc3ByaXRlS2V5OiAnc25hY2tfd3JhcHBlcicsXG4gICAgY2F0ZWdvcnk6ICdidXJuYWJsZScsXG4gICAgaGludEh0bWw6ICdcdUQ4M0RcdUREMjUgXHUzMDQyXHUzMDc2XHUzMDg5XHUzMDg0XHUzMDUzXHUzMDZBXHUzMDY3XHUzMDg4XHUzMDU0XHUzMDhDXHUzMDVGXHUzMDRBXHUzMDRCXHUzMDU3PHJ1Ynk+XHU4ODhCPHJ0Plx1MzA3Nlx1MzA0Rlx1MzA4RDwvcnQ+PC9ydWJ5Plx1MzA2RjxzdHJvbmc+XHUzMDgyXHUzMDg0XHUzMDU5XHUzMEI0XHUzMERGPC9zdHJvbmc+XHUzMDZCPHJ1Ynk+XHU1MjA2PHJ0Plx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA1MVx1MzA4Qlx1MzA1M1x1MzA2OFx1MzA0Q1x1NTkxQVx1MzA0NFx1MzA4OFx1RkYwMVx1RkYwODxydWJ5Plx1NUUwMjxydD5cdTMwNTc8L3J0PjwvcnVieT5cdTMwODQ8cnVieT5cdTc1M0E8cnQ+XHUzMDdFXHUzMDYxPC9ydD48L3J1Ynk+XHUzMDZFXHUzMEVCXHUzMEZDXHUzMEVCXHUzMDgyXHUzMDVGXHUzMDU3XHUzMDRCXHUzMDgxXHUzMDY2XHUzMDZEXHVGRjA5JyxcbiAgfSxcbn07XG5cbmZ1bmN0aW9uIHNodWZmbGVBcnJheTxUPihpdGVtczogVFtdKTogVFtdIHtcbiAgY29uc3QgYXJyID0gWy4uLml0ZW1zXTtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICB9XG4gIHJldHVybiBhcnI7XG59XG5cbi8qKlxuICogQnVpbGRzIGEgZnJlc2gsIHZhcmllZCBzb3J0aW5nIHF1ZXVlIGZyb20gdGhlIGV4cGFuZGVkIDE1LWl0ZW0gY2F0YWxvZy5cbiAqIC0gQmFsYW5jZXMgcmVzb3VyY2UgKFx1OENDN1x1NkU5MFx1MzBCNFx1MzBERikgYW5kIGJ1cm5hYmxlIChcdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREYpIGl0ZW1zICh+NTAvNTApLlxuICogLSBEcmF3cyB1bmlxdWUgaXRlbXMgd2l0aG91dCBkdXBsaWNhdGVzIHdoZW4gY291bnQgPD0gY2F0YWxvZyBzaXplLlxuICogLSBHdWFyYW50ZWVzIG5vIHR3byBjb25zZWN1dGl2ZSBpdGVtcyBzaGFyZSB0aGUgc2FtZSBpZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkVmFyaWVkU29ydFF1ZXVlKFxuICBjb3VudDogbnVtYmVyLFxuICBvcHRpb25zPzogeyBpbmNsdWRlUGV0PzogYm9vbGVhbiB9XG4pOiBTb3J0SXRlbURlZltdIHtcbiAgY29uc3QgYWxsSXRlbXMgPSBPYmplY3QudmFsdWVzKFNPUlRfSVRFTVNfQ0FUQUxPRyk7XG4gIGNvbnN0IHJlc291cmNlQWxsID0gYWxsSXRlbXMuZmlsdGVyKChpdGVtKSA9PiBpdGVtLmNhdGVnb3J5ID09PSAncmVzb3VyY2UnKTtcbiAgY29uc3QgYnVybmFibGVBbGwgPSBhbGxJdGVtcy5maWx0ZXIoKGl0ZW0pID0+IGl0ZW0uY2F0ZWdvcnkgPT09ICdidXJuYWJsZScpO1xuXG4gIGNvbnN0IHJlc291cmNlVGFyZ2V0ID0gTWF0aC5taW4ocmVzb3VyY2VBbGwubGVuZ3RoLCBNYXRoLmNlaWwoY291bnQgLyAyKSk7XG4gIGNvbnN0IGJ1cm5hYmxlVGFyZ2V0ID0gTWF0aC5taW4oYnVybmFibGVBbGwubGVuZ3RoLCBjb3VudCAtIHJlc291cmNlVGFyZ2V0KTtcblxuICBsZXQgY2hvc2VuUmVzb3VyY2VzOiBTb3J0SXRlbURlZltdID0gW107XG4gIGlmIChvcHRpb25zPy5pbmNsdWRlUGV0ICYmIFNPUlRfSVRFTVNfQ0FUQUxPRy5wZXQpIHtcbiAgICBjb25zdCBvdGhlcnMgPSBzaHVmZmxlQXJyYXkocmVzb3VyY2VBbGwuZmlsdGVyKChpdCkgPT4gaXQuaWQgIT09ICdwZXQnKSk7XG4gICAgY2hvc2VuUmVzb3VyY2VzID0gW1NPUlRfSVRFTVNfQ0FUQUxPRy5wZXQsIC4uLm90aGVycy5zbGljZSgwLCBNYXRoLm1heCgwLCByZXNvdXJjZVRhcmdldCAtIDEpKV07XG4gIH0gZWxzZSB7XG4gICAgY2hvc2VuUmVzb3VyY2VzID0gc2h1ZmZsZUFycmF5KHJlc291cmNlQWxsKS5zbGljZSgwLCByZXNvdXJjZVRhcmdldCk7XG4gIH1cblxuICBjb25zdCBjaG9zZW5CdXJuYWJsZXMgPSBzaHVmZmxlQXJyYXkoYnVybmFibGVBbGwpLnNsaWNlKDAsIGJ1cm5hYmxlVGFyZ2V0KTtcblxuICAvLyBJZiBjb3VudCBleGNlZWRzIHNpbmdsZS1wYXNzIHVuaXF1ZSBwb29sLCB0b3AgdXAgZnJvbSBzaHVmZmxlZCBjYXRhbG9nXG4gIGNvbnN0IHNlbGVjdGVkOiBTb3J0SXRlbURlZltdID0gWy4uLmNob3NlblJlc291cmNlcywgLi4uY2hvc2VuQnVybmFibGVzXTtcbiAgd2hpbGUgKHNlbGVjdGVkLmxlbmd0aCA8IGNvdW50KSB7XG4gICAgY29uc3QgZXh0cmEgPSBzaHVmZmxlQXJyYXkoYWxsSXRlbXMpO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBleHRyYSkge1xuICAgICAgaWYgKHNlbGVjdGVkLmxlbmd0aCA+PSBjb3VudCkgYnJlYWs7XG4gICAgICBzZWxlY3RlZC5wdXNoKGl0ZW0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIFNodWZmbGUgYW5kIHByZXZlbnQgYmFjay10by1iYWNrIGlkZW50aWNhbCBpdGVtcyBvciBsb25nIHJ1bnMgb2YgdGhlIHNhbWUgY2F0ZWdvcnlcbiAgbGV0IHJlc3VsdCA9IHNodWZmbGVBcnJheShzZWxlY3RlZCk7XG4gIGZvciAobGV0IHBhc3MgPSAwOyBwYXNzIDwgODsgcGFzcysrKSB7XG4gICAgbGV0IGhhc0lzc3VlID0gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCByZXN1bHQubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNhbWVJZCA9IHJlc3VsdFtpXS5pZCA9PT0gcmVzdWx0W2kgLSAxXS5pZDtcbiAgICAgIGNvbnN0IGxvbmdDYXRSdW4gPVxuICAgICAgICBpID49IDIgJiZcbiAgICAgICAgcmVzdWx0W2ldLmNhdGVnb3J5ID09PSByZXN1bHRbaSAtIDFdLmNhdGVnb3J5ICYmXG4gICAgICAgIHJlc3VsdFtpIC0gMV0uY2F0ZWdvcnkgPT09IHJlc3VsdFtpIC0gMl0uY2F0ZWdvcnk7XG4gICAgICBpZiAoc2FtZUlkIHx8IGxvbmdDYXRSdW4pIHtcbiAgICAgICAgaGFzSXNzdWUgPSB0cnVlO1xuICAgICAgICAvLyBGaW5kIGEgc3dhcCBjYW5kaWRhdGVcbiAgICAgICAgY29uc3Qgc3dhcElkeCA9IHJlc3VsdC5maW5kSW5kZXgoXG4gICAgICAgICAgKGNhbmQsIGlkeCkgPT5cbiAgICAgICAgICAgIGlkeCAhPT0gaSAmJlxuICAgICAgICAgICAgY2FuZC5pZCAhPT0gcmVzdWx0W2kgLSAxXS5pZCAmJlxuICAgICAgICAgICAgY2FuZC5jYXRlZ29yeSAhPT0gcmVzdWx0W2kgLSAxXS5jYXRlZ29yeSAmJlxuICAgICAgICAgICAgKGlkeCA9PT0gMCB8fCByZXN1bHRbaV0uaWQgIT09IHJlc3VsdFtpZHggLSAxXS5pZClcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKHN3YXBJZHggPj0gMCkge1xuICAgICAgICAgIFtyZXN1bHRbaV0sIHJlc3VsdFtzd2FwSWR4XV0gPSBbcmVzdWx0W3N3YXBJZHhdLCByZXN1bHRbaV1dO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghaGFzSXNzdWUpIGJyZWFrO1xuICB9XG5cbiAgLy8gS2VlcCBQRVQgYm90dGxlIHdpdGhpbiB0aGUgZmlyc3QgNCBpdGVtcyB3aGVuIHJlcXVlc3RlZCBmb3IgTWlzc2lvbiAzIHRpcCBwYWNpbmdcbiAgaWYgKG9wdGlvbnM/LmluY2x1ZGVQZXQpIHtcbiAgICBjb25zdCBwZXRJZHggPSByZXN1bHQuZmluZEluZGV4KChpdCkgPT4gaXQuaWQgPT09ICdwZXQnKTtcbiAgICBpZiAocGV0SWR4ID4gMykge1xuICAgICAgY29uc3QgdGFyZ2V0SWR4ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMykgKyAxO1xuICAgICAgW3Jlc3VsdFtwZXRJZHhdLCByZXN1bHRbdGFyZ2V0SWR4XV0gPSBbcmVzdWx0W3RhcmdldElkeF0sIHJlc3VsdFtwZXRJZHhdXTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgY29uc3QgQ1JBRlRfSURFQVM6IENyYWZ0SWRlYVtdID0gW1xuICB7XG4gICAgaWQ6ICdjcmFmdF9yb2JvdF9zdGFuZCcsXG4gICAgdGl0bGVIdG1sOiAnPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RDxydWJ5Plx1N0JCMTxydD5cdTMwNzBcdTMwNTM8L3J0PjwvcnVieT5cdTMwRURcdTMwRENcdTMwQzNcdTMwQzggXHUzMDQ4XHUzMDkzXHUzMDc0XHUzMDY0XHUzMDVGXHUzMDY2JyxcbiAgICBzdWJ0aXRsZUh0bWw6ICdcdTMwNEFcdTMwNEJcdTMwNTdcdTMwODRcdTMwQzZcdTMwQTNcdTMwQzNcdTMwQjdcdTMwRTVcdTMwNkU8cnVieT5cdTdCQjE8cnQ+XHUzMDZGXHUzMDUzPC9ydD48L3J1Ynk+XHUzMDRDPHJ1Ynk+XHU1OTI3XHU1OTA5XHU4RUFCPHJ0Plx1MzA2MFx1MzA0NFx1MzA3OFx1MzA5M1x1MzA1N1x1MzA5MzwvcnQ+PC9ydWJ5Plx1RkYwMScsXG4gICAgaWNvbjogJ1x1RDgzRVx1REQxNicsXG4gICAgc3ByaXRlS2V5OiAnY3JhZnRfcm9ib3QnLFxuICAgIGNhcmRJZDogJ3JldXNlJyxcbiAgICBkaWZmaWN1bHR5OiAnXHUyNjA1XHUyNjA2XHUyNjA2IFx1MzA0Qlx1MzA5M1x1MzA1Rlx1MzA5MycsXG4gICAgbWF0ZXJpYWxzSHRtbDogW1xuICAgICAgJ1x1MzA0QVx1MzA0Qlx1MzA1N1x1MzA4NFx1MzBDNlx1MzBBM1x1MzBDM1x1MzBCN1x1MzBFNVx1MzA2RTxydWJ5Plx1N0E3QTxydD5cdTMwNDI8L3J0PjwvcnVieT5cdTMwNEQ8cnVieT5cdTdCQjE8cnQ+XHUzMDcwXHUzMDUzPC9ydD48L3J1Ynk+XHVGRjA4MVx1MzAxQzJcdTMwNTNcdUZGMDknLFxuICAgICAgJ1x1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlx1MzA2RVx1MzBBRFx1MzBFM1x1MzBDM1x1MzBEN1x1RkYwODJcdTMwNTNcdUZGMUFcdTMwODFcdTMwNkJcdTMwNkFcdTMwOEJcdTMwODhcdUZGMDknLFxuICAgICAgJzxydWJ5Plx1ODI3MjxydD5cdTMwNDRcdTMwOEQ8L3J0PjwvcnVieT5cdTMwNENcdTMwN0ZcdTMwRkJcdTMwREVcdTMwQjlcdTMwQURcdTMwRjNcdTMwQjBcdTMwQzZcdTMwRkNcdTMwRDdcdTMwRkJcdTMwNkVcdTMwOEFcdTMwRkJcdTMwQ0ZcdTMwQjVcdTMwREYnLFxuICAgIF0sXG4gICAgc3RlcHNIdG1sOiBbXG4gICAgICAnPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RDxydWJ5Plx1N0JCMTxydD5cdTMwNzBcdTMwNTM8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTRFMEE8cnQ+XHUzMDQ2XHUzMDQ4PC9ydD48L3J1Ynk+XHUzMDkyPHJ1Ynk+XHU5NThCPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA1MVx1MzA2Nlx1MzAwMVx1MzA0OFx1MzA5M1x1MzA3NFx1MzA2NFx1MzA0QzxydWJ5Plx1NTE2NTxydD5cdTMwNkZcdTMwNDQ8L3J0PjwvcnVieT5cdTMwOEI8cnVieT5cdTlBRDg8cnQ+XHUzMDVGXHUzMDRCPC9ydD48L3J1Ynk+XHUzMDU1XHUzMDZCPHJ1Ynk+XHU2NTc0PHJ0Plx1MzA2OFx1MzA2OFx1MzA2RTwvcnQ+PC9ydWJ5Plx1MzA0OFx1MzA4OFx1MzA0Nlx1MzAwMicsXG4gICAgICAnPHJ1Ynk+XHU3QkIxPHJ0Plx1MzA3MFx1MzA1MzwvcnQ+PC9ydWJ5Plx1MzA2RVx1MzA3RVx1MzA4Rlx1MzA4QVx1MzA2QjxydWJ5Plx1NTk3RDxydD5cdTMwNTk8L3J0PjwvcnVieT5cdTMwNERcdTMwNkE8cnVieT5cdTgyNzI8cnQ+XHUzMDQ0XHUzMDhEPC9ydD48L3J1Ynk+XHUzMDRDXHUzMDdGXHUzMDg0XHUzMEM2XHUzMEZDXHUzMEQ3XHUzMDkyXHUzMDZGXHUzMDYzXHUzMDY2XHUzMDAxXHUzMEVEXHUzMERDXHUzMEMzXHUzMEM4XHUzMDZFXHUzMDRCXHUzMDg5XHUzMDYwXHUzMDkyXHUzMDY0XHUzMDRGXHUzMDhEXHUzMDQ2XHUzMDAyJyxcbiAgICAgICdcdTMwQURcdTMwRTNcdTMwQzNcdTMwRDdcdTMwNkI8cnVieT5cdTc2RUU8cnQ+XHUzMDgxPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDRCXHUzMDQ0XHUzMDY2XHUzMDZGXHUzMDhBXHUzMDY0XHUzMDUxXHUzMDAxXHUzMERDXHUzMEJGXHUzMEYzXHUzMDg0PHJ1Ynk+XHU1M0UzPHJ0Plx1MzA0Rlx1MzA2MTwvcnQ+PC9ydWJ5Plx1MzA5MjxydWJ5Plx1OThGRTxydD5cdTMwNEJcdTMwNTY8L3J0PjwvcnVieT5cdTMwNjNcdTMwNUZcdTMwODk8cnVieT5cdTVCOENcdTYyMTA8cnQ+XHUzMDRCXHUzMDkzXHUzMDVCXHUzMDQ0PC9ydD48L3J1Ynk+XHVGRjAxJyxcbiAgICBdLFxuICAgIHNhZmV0eVRpcEh0bWw6ICdcdTMwQ0ZcdTMwQjVcdTMwREZcdTMwOTJcdTMwNjRcdTMwNEJcdTMwNDZcdTMwNjhcdTMwNERcdTMwNkZcdTMwMDFcdTMwODZcdTMwNzNcdTMwOTJcdTMwNERcdTMwODlcdTMwNkFcdTMwNDRcdTMwODhcdTMwNDZcdTMwNkI8cnVieT5cdTZDMTc8cnQ+XHUzMDREPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDY0XHUzMDUxXHUzMDY2XHUzMDZEXHUzMDAyJyxcbiAgICBlY29Qb2ludEh0bWw6ICdcdTMwN0VcdTMwNjBcdTMwNThcdTMwODdcdTMwNDZcdTMwNzZcdTMwNkE8cnVieT5cdTdBN0E8cnQ+XHUzMDQyPC9ydD48L3J1Ynk+XHUzMDREPHJ1Ynk+XHU3QkIxPHJ0Plx1MzA3MFx1MzA1MzwvcnQ+PC9ydWJ5Plx1MzA5MjxydWJ5Plx1NURFNVx1NEY1QzxydD5cdTMwNTNcdTMwNDZcdTMwNTVcdTMwNEY8L3J0PjwvcnVieT5cdTMwNkJcdTMwNDRcdTMwNEJcdTMwNTlcdTMwMDFcdTMwNTlcdTMwNjZcdTMwNERcdTMwNkE8c3Ryb25nPlx1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOTwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyYWZ0X2phcl92YXNlJyxcbiAgICB0aXRsZUh0bWw6ICdcdTMwQURcdTMwRTlcdTMwQURcdTMwRTkgXHUzMEI4XHUzMEUzXHUzMEUwXHUzMDczXHUzMDkzPHJ1Ynk+XHU4MkIxPHJ0Plx1MzA2Rlx1MzA2QTwvcnQ+PC9ydWJ5Plx1MzA3M1x1MzA5MycsXG4gICAgc3VidGl0bGVIdG1sOiAnPHJ1Ynk+XHU5MDBGXHU2NjBFPHJ0Plx1MzA2OFx1MzA0Nlx1MzA4MVx1MzA0NDwvcnQ+PC9ydWJ5Plx1MzA2QVx1MzA3M1x1MzA5M1x1MzA0QzxydWJ5Plx1NTE0OTxydD5cdTMwNzJcdTMwNEI8L3J0PjwvcnVieT5cdTMwOEJcdTMwQTRcdTMwRjNcdTMwQzZcdTMwRUFcdTMwQTJcdTMwNkJcdUZGMDEnLFxuICAgIGljb246ICdcdUQ4M0NcdURGM0MnLFxuICAgIHNwcml0ZUtleTogJ3JldXNlZF9qYXInLFxuICAgIGNhcmRJZDogJ3JldXNlJyxcbiAgICBkaWZmaWN1bHR5OiAnXHUyNjA1XHUyNjA2XHUyNjA2IFx1MzA0Qlx1MzA5M1x1MzA1Rlx1MzA5MycsXG4gICAgbWF0ZXJpYWxzSHRtbDogW1xuICAgICAgJ1x1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2QjxydWJ5Plx1NkQxNzxydD5cdTMwNDJcdTMwODk8L3J0PjwvcnVieT5cdTMwNjNcdTMwNjZcdTMwNEJcdTMwOEZcdTMwNEJcdTMwNTdcdTMwNUZcdTMwQjhcdTMwRTNcdTMwRTBcdTMwNkU8cnVieT5cdTdBN0E8cnQ+XHUzMDQyPC9ydD48L3J1Ynk+XHUzMDREXHUzMDczXHUzMDkzJyxcbiAgICAgICdcdTMwQUJcdTMwRTlcdTMwRkNcdTMwQkJcdTMwRURcdTMwQ0ZcdTMwRjNcdTMwRkJcdTMwQjdcdTMwRkNcdTMwRUJcdTMwRkJcdTMwRUFcdTMwRENcdTMwRjNcdTMwRkJcdTMwREVcdTMwQjlcdTMwQURcdTMwRjNcdTMwQjBcdTMwQzZcdTMwRkNcdTMwRDcnLFxuICAgICAgJ1x1MzA0QTxydWJ5Plx1NkMzNDxydD5cdTMwN0ZcdTMwNUE8L3J0PjwvcnVieT5cdTMwNjg8cnVieT5cdTU5N0Q8cnQ+XHUzMDU5PC9ydD48L3J1Ynk+XHUzMDREXHUzMDZBXHUzMDRBPHJ1Ynk+XHU4MkIxPHJ0Plx1MzA2Rlx1MzA2QTwvcnQ+PC9ydWJ5Plx1RkYwOFx1MzA0QVx1MzA4QVx1MzA0Q1x1MzA3Rlx1MzA2RTxydWJ5Plx1ODJCMTxydD5cdTMwNkZcdTMwNkE8L3J0PjwvcnVieT5cdTMwNjdcdTMwODJPS1x1RkYwMVx1RkYwOScsXG4gICAgXSxcbiAgICBzdGVwc0h0bWw6IFtcbiAgICAgICdcdTMwQjhcdTMwRTNcdTMwRTBcdTMwNzNcdTMwOTNcdTMwNkU8cnVieT5cdTRFMkQ8cnQ+XHUzMDZBXHUzMDRCPC9ydD48L3J1Ynk+XHUzMDY4PHJ1Ynk+XHU1OTE2PHJ0Plx1MzA1RFx1MzA2ODwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzBENFx1MzBBQlx1MzBENFx1MzBBQlx1MzA2QjxydWJ5Plx1NkQxNzxydD5cdTMwNDJcdTMwODk8L3J0PjwvcnVieT5cdTMwNjNcdTMwNjZcdTMwMDFcdTMwNTdcdTMwNjNcdTMwNEJcdTMwOEFcdTMwNEJcdTMwOEZcdTMwNEJcdTMwNURcdTMwNDZcdTMwMDInLFxuICAgICAgJ1x1MzA3M1x1MzA5M1x1MzA2RVx1MzA3RVx1MzA4Rlx1MzA4QVx1MzA2Qlx1MzBCN1x1MzBGQ1x1MzBFQlx1MzA4NFx1MzBDNlx1MzBGQ1x1MzBEN1x1MzAwMVx1MzBBQlx1MzBFOVx1MzBGQ1x1MzBCQlx1MzBFRFx1MzBDRlx1MzBGM1x1MzA5Mlx1MzBEQVx1MzBCRlx1MzBEQVx1MzBCRlx1MzA2Rlx1MzA2M1x1MzA2NjxydWJ5Plx1OThGRTxydD5cdTMwNEJcdTMwNTY8L3J0PjwvcnVieT5cdTMwOERcdTMwNDZcdTMwMDInLFxuICAgICAgJ1x1MzA3M1x1MzA5M1x1MzA2RVx1MzA0Rlx1MzA3M1x1MzA2RVx1MzA2OFx1MzA1M1x1MzA4RFx1MzA2Qlx1MzBFQVx1MzBEQ1x1MzBGM1x1MzA5Mlx1MzA4MFx1MzA1OVx1MzA5M1x1MzA2N1x1MzAwMVx1MzA0QTxydWJ5Plx1ODJCMTxydD5cdTMwNkZcdTMwNkE8L3J0PjwvcnVieT5cdTMwOTJcdTMwNEJcdTMwNTZcdTMwNjNcdTMwNUZcdTMwODk8cnVieT5cdTVCOENcdTYyMTA8cnQ+XHUzMDRCXHUzMDkzXHUzMDVCXHUzMDQ0PC9ydD48L3J1Ynk+XHVGRjAxJyxcbiAgICBdLFxuICAgIHNhZmV0eVRpcEh0bWw6ICdcdTMwQUNcdTMwRTlcdTMwQjlcdTMwNzNcdTMwOTNcdTMwNkY8cnVieT5cdTg0M0Q8cnQ+XHUzMDRBPC9ydD48L3J1Ynk+XHUzMDY4XHUzMDU5XHUzMDY4XHUzMDhGXHUzMDhDXHUzMDhCXHUzMDZFXHUzMDY3XHUzMDAxPHJ1Ynk+XHU2NzNBPHJ0Plx1MzA2NFx1MzA0Rlx1MzA0ODwvcnQ+PC9ydWJ5Plx1MzA2RTxydWJ5Plx1NEUwQTxydD5cdTMwNDZcdTMwNDg8L3J0PjwvcnVieT5cdTMwNjdcdTMwNURcdTMwNjNcdTMwNjhcdTMwNjRcdTMwNEZcdTMwOERcdTMwNDZcdTMwNkRcdTMwMDInLFxuICAgIGVjb1BvaW50SHRtbDogJ1x1MzA0QVx1MzA0Nlx1MzA2MVx1MzA2Qlx1MzA0Mlx1MzA4QjxydWJ5Plx1N0E3QTxydD5cdTMwNDI8L3J0PjwvcnVieT5cdTMwNERcdTMwNzNcdTMwOTNcdTMwOTI8cnVieT5cdTZEMTc8cnQ+XHUzMDQyXHUzMDg5PC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDgyXHUzMDQ2PHJ1Ynk+XHU0RTAwXHU1RUE2PHJ0Plx1MzA0NFx1MzA2MVx1MzA2OTwvcnQ+PC9ydWJ5PjxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDY8c3Ryb25nPlx1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOTwvc3Ryb25nPlx1MzA2RVx1MzBBMlx1MzBBNFx1MzBDN1x1MzBBMlx1MzA2MFx1MzA4OFx1RkYwMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyYWZ0X3BldF93aW5kY2hpbWUnLFxuICAgIHRpdGxlSHRtbDogJ1x1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlx1MzA2RTxydWJ5Plx1NkRCQzxydD5cdTMwNTlcdTMwNUE8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDQ8cnVieT5cdTk4QThcdTkyMzQ8cnQ+XHUzMDc1XHUzMDQ2XHUzMDhBXHUzMDkzPC9ydD48L3J1Ynk+JyxcbiAgICBzdWJ0aXRsZUh0bWw6ICc8cnVieT5cdTk4QTg8cnQ+XHUzMDRCXHUzMDVDPC9ydD48L3J1Ynk+XHUzMDZCXHUzMDg2XHUzMDhDXHUzMDY2XHUzMEFEXHUzMEU5XHUzMEFEXHUzMEU5PHJ1Ynk+XHU1MTQ5PHJ0Plx1MzA3Mlx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA4Qlx1MzA4OFx1RkYwMScsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REY5MCcsXG4gICAgc3ByaXRlS2V5OiAncGV0JyxcbiAgICBjYXJkSWQ6ICdyZWN5Y2xlJyxcbiAgICBkaWZmaWN1bHR5OiAnXHUyNjA1XHUyNjA1XHUyNjA2IFx1MzA3NVx1MzA2NFx1MzA0NicsXG4gICAgbWF0ZXJpYWxzSHRtbDogW1xuICAgICAgJzUwMG1MXHUzMDZFPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RFx1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlx1RkYwODxydWJ5Plx1NEUwQTxydD5cdTMwNDZcdTMwNDg8L3J0PjwvcnVieT5cdTMwNkZcdTMwOTNcdTMwNzZcdTMwOTNcdUZGMDknLFxuICAgICAgJ1x1MzA1Rlx1MzA1MzxydWJ5Plx1N0NGODxydD5cdTMwNDRcdTMwNjg8L3J0PjwvcnVieT5cdTMwRkJcdTMwNTlcdTMwNUFcdTMwRkI8cnVieT5cdTc1M0JcdTc1MjhcdTdEMTk8cnQ+XHUzMDRDXHUzMDg4XHUzMDQ2XHUzMDU3PC9ydD48L3J1Ynk+XHVGRjA4XHUzMDVGXHUzMDkzXHUzMDU2XHUzMDRGXHU3NTI4XHVGRjA5JyxcbiAgICAgICdcdTZDQjlcdTYwMjdcdTMwREFcdTMwRjNcdTMwRkJcdTMwRDNcdTMwQ0JcdTMwRkNcdTMwRUJcdTMwQzZcdTMwRkNcdTMwRDdcdTMwRkJcdTMwQjdcdTMwRkNcdTMwRUInLFxuICAgIF0sXG4gICAgc3RlcHNIdG1sOiBbXG4gICAgICAnXHUzMDRBXHUzMDQ2XHUzMDYxXHUzMDZFPHJ1Ynk+XHU0RUJBPHJ0Plx1MzA3Mlx1MzA2ODwvcnQ+PC9ydWJ5Plx1MzA2ODxydWJ5Plx1NEUwMFx1N0REMjxydD5cdTMwNDRcdTMwNjNcdTMwNTdcdTMwODc8L3J0PjwvcnVieT5cdTMwNkJcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUJcdTMwNkU8cnVieT5cdTRFMEE8cnQ+XHUzMDQ2XHUzMDQ4PC9ydD48L3J1Ynk+XHUzMDZGXHUzMDkzXHUzMDc2XHUzMDkzXHUzMDkyXHUzMEFCXHUzMEMzXHUzMEM4XHUzMDU3XHUzMDAxPHJ1Ynk+XHU1MjA3PHJ0Plx1MzA0RDwvcnQ+PC9ydWJ5Plx1MzA4QTxydWJ5Plx1NTNFMzxydD5cdTMwNEZcdTMwNjE8L3J0PjwvcnVieT5cdTMwNkJcdTMwQzZcdTMwRkNcdTMwRDdcdTMwOTJcdTMwNkZcdTMwOERcdTMwNDZcdTMwMDInLFxuICAgICAgJ1x1MzBEQ1x1MzBDOFx1MzBFQlx1MzA2RTxydWJ5Plx1NTkxNlx1NTA3NDxydD5cdTMwNURcdTMwNjhcdTMwNENcdTMwOEY8L3J0PjwvcnVieT5cdTMwNkJcdTMwREFcdTMwRjNcdTMwODRcdTMwQjdcdTMwRkNcdTMwRUJcdTMwNjc8cnVieT5cdTU5MEY8cnQ+XHUzMDZBXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDZFPHJ1Ynk+XHU3RDc1PHJ0Plx1MzA0ODwvcnQ+PC9ydWJ5Plx1MzA4NDxydWJ5Plx1NjYxRjxydD5cdTMwN0JcdTMwNTc8L3J0PjwvcnVieT5cdTMwOTJcdTMwNEJcdTMwNTNcdTMwNDZcdTMwMDInLFxuICAgICAgJ1x1MzA1Rlx1MzA1MzxydWJ5Plx1N0NGODxydD5cdTMwNDRcdTMwNjg8L3J0PjwvcnVieT5cdTMwNkJcdTMwNTlcdTMwNUFcdTMwNjg8cnVieT5cdTc1M0JcdTc1MjhcdTdEMTk8cnQ+XHUzMDRDXHUzMDg4XHUzMDQ2XHUzMDU3PC9ydD48L3J1Ynk+XHUzMDZFXHUzMDVGXHUzMDkzXHUzMDU2XHUzMDRGXHUzMDkyXHUzMDgwXHUzMDU5XHUzMDczXHUzMDAxXHUzMEFEXHUzMEUzXHUzMEMzXHUzMEQ3XHUzMDZFPHJ1Ynk+XHU3QTc0PHJ0Plx1MzA0Mlx1MzA2QTwvcnQ+PC9ydWJ5Plx1MzA2QjxydWJ5Plx1OTAxQTxydD5cdTMwNjhcdTMwNEE8L3J0PjwvcnVieT5cdTMwNTdcdTMwNjY8cnVieT5cdTVCOENcdTYyMTA8cnQ+XHUzMDRCXHUzMDkzXHUzMDVCXHUzMDQ0PC9ydD48L3J1Ynk+XHVGRjAxJyxcbiAgICBdLFxuICAgIHNhZmV0eVRpcEh0bWw6ICdcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUJcdTMwNkU8cnVieT5cdTUyMDc8cnQ+XHUzMDREPC9ydD48L3J1Ynk+XHUzMDhBPHJ1Ynk+XHU1M0UzPHJ0Plx1MzA0Rlx1MzA2MTwvcnQ+PC9ydWJ5Plx1MzA2RjxydWJ5Plx1NTM3MTxydD5cdTMwNDJcdTMwNzY8L3J0PjwvcnVieT5cdTMwNkFcdTMwNDRcdTMwNkVcdTMwNjdcdTMwMDFcdTMwNEJcdTMwNkFcdTMwODlcdTMwNUFcdTMwQzZcdTMwRkNcdTMwRDdcdTMwNjdcdTMwQUNcdTMwRkNcdTMwQzlcdTMwNTdcdTMwNjZcdTMwNEFcdTMwNDZcdTMwNjFcdTMwNkU8cnVieT5cdTRFQkE8cnQ+XHUzMDcyXHUzMDY4PC9ydD48L3J1Ynk+XHUzMDY4XHUzMDY0XHUzMDRGXHUzMDhEXHUzMDQ2XHVGRjAxJyxcbiAgICBlY29Qb2ludEh0bWw6ICdcdTMwQURcdTMwRTNcdTMwQzNcdTMwRDdcdTMwNjhcdTMwRTlcdTMwRDlcdTMwRUJcdTMwOTI8cnVieT5cdTU5MTY8cnQ+XHUzMDZGXHUzMDVBPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDY2XHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZCPHJ1Ynk+XHU2RDE3PHJ0Plx1MzA0Mlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA0Nlx1MzA2OFx1MzAwMTxzdHJvbmc+XHUzMEVBXHUzMEI1XHUzMEE0XHUzMEFGXHUzMEVCPC9zdHJvbmc+XHUzMDZCXHUzMDgyPHJ1Ynk+XHU1REU1XHU0RjVDPHJ0Plx1MzA1M1x1MzA0Nlx1MzA1NVx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA4Mlx1NTkyN1x1MzA0Qlx1MzA2NFx1MzA4NFx1MzA0Rlx1MzA2MFx1MzA4OFx1RkYwMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyYWZ0X3BldF93YXRlcmluZycsXG4gICAgdGl0bGVIdG1sOiAnXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDZFPHJ1Ynk+XHU3QzIxXHU1MzU4PHJ0Plx1MzA0Qlx1MzA5M1x1MzA1Rlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA1OFx1MzA4N1x1MzA0Nlx1MzA4RCcsXG4gICAgc3VidGl0bGVIdG1sOiAnXHUzMDRBPHJ1Ynk+XHU4MkIxPHJ0Plx1MzA2Rlx1MzA2QTwvcnQ+PC9ydWJ5Plx1MzA4NDxydWJ5Plx1OTFDRVx1ODNEQzxydD5cdTMwODRcdTMwNTVcdTMwNDQ8L3J0PjwvcnVieT5cdTMwNkJcdTMwODRcdTMwNTVcdTMwNTdcdTMwNEY8cnVieT5cdTZDMzQ8cnQ+XHUzMDdGXHUzMDVBPC9ydD48L3J1Ynk+XHUzMDg0XHUzMDhBXHVGRjAxJyxcbiAgICBpY29uOiAnXHVEODNEXHVERUJGJyxcbiAgICBzcHJpdGVLZXk6ICdyZWZpbGwnLFxuICAgIGNhcmRJZDogJ3JlZHVjZScsXG4gICAgZGlmZmljdWx0eTogJ1x1MjYwNVx1MjYwNlx1MjYwNiBcdTMwNEJcdTMwOTNcdTMwNUZcdTMwOTMnLFxuICAgIG1hdGVyaWFsc0h0bWw6IFtcbiAgICAgICdcdTMwNERcdTMwOENcdTMwNDRcdTMwNkI8cnVieT5cdTZEMTc8cnQ+XHUzMDQyXHUzMDg5PC9ydD48L3J1Ynk+XHUzMDYzXHUzMDVGXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDY4XHUzMEFEXHUzMEUzXHUzMEMzXHUzMEQ3JyxcbiAgICAgICdcdTMwNERcdTMwOEEgXHUzMDg0IDxydWJ5Plx1NzUzQjxydD5cdTMwNEM8L3J0PjwvcnVieT5cdTMwNzNcdTMwODdcdTMwNDZcdUZGMDhcdTMwNEFcdTMwNDZcdTMwNjFcdTMwNkU8cnVieT5cdTRFQkE8cnQ+XHUzMDcyXHUzMDY4PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDQyXHUzMDZBXHUzMDkyXHUzMDQyXHUzMDUxXHUzMDY2XHUzMDgyXHUzMDg5XHUzMDRBXHUzMDQ2XHVGRjA5JyxcbiAgICAgICdcdTk2MzJcdTZDMzRcdTMwQjdcdTMwRkNcdTMwRUJcdTMwRkJcdTZDQjlcdTYwMjdcdTMwREFcdTMwRjMnLFxuICAgIF0sXG4gICAgc3RlcHNIdG1sOiBbXG4gICAgICAnXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDZCXHUzMEI3XHUzMEZDXHUzMEVCXHUzMDg0XHUzMERBXHUzMEYzXHUzMDY3PHJ1Ynk+XHU1MTQzXHU2QzE3PHJ0Plx1MzA1Mlx1MzA5M1x1MzA0RDwvcnQ+PC9ydWJ5Plx1MzA2QVx1MzBBNFx1MzBFOVx1MzBCOVx1MzBDOFx1MzA5Mlx1MzA0Qlx1MzA1M1x1MzA0Nlx1MzAwMicsXG4gICAgICAnXHUzMDRBXHUzMDQ2XHUzMDYxXHUzMDZFPHJ1Ynk+XHU0RUJBPHJ0Plx1MzA3Mlx1MzA2ODwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzBBRFx1MzBFM1x1MzBDM1x1MzBEN1x1MzA2QjxydWJ5Plx1NUMwRjxydD5cdTMwNjFcdTMwNDQ8L3J0PjwvcnVieT5cdTMwNTVcdTMwNkE8cnVieT5cdTdBNzQ8cnQ+XHUzMDQyXHUzMDZBPC9ydD48L3J1Ynk+XHUzMDkyNVx1MzAxQzhcdTMwNTNcdTMwNDJcdTMwNTFcdTMwNjZcdTMwODJcdTMwODlcdTMwNEFcdTMwNDZcdTMwMDInLFxuICAgICAgJ1x1MzBEQ1x1MzBDOFx1MzBFQlx1MzA2QjxydWJ5Plx1NkMzNDxydD5cdTMwN0ZcdTMwNUE8L3J0PjwvcnVieT5cdTMwOTI8cnVieT5cdTUxNjU8cnQ+XHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDhDXHUzMDY2XHUzMEFEXHUzMEUzXHUzMEMzXHUzMEQ3XHUzMDkyXHUzMDU3XHUzMDgxXHUzMDVGXHUzMDg5XHUzMDAxXHUzMDg0XHUzMDU1XHUzMDU3XHUzMDQ0XHUzMEI3XHUzMEUzXHUzMEVGXHUzMEZDXHUzMDU4XHUzMDg3XHUzMDQ2XHUzMDhEXHUzMDZFPHJ1Ynk+XHU1QjhDXHU2MjEwPHJ0Plx1MzA0Qlx1MzA5M1x1MzA1Qlx1MzA0NDwvcnQ+PC9ydWJ5Plx1RkYwMScsXG4gICAgXSxcbiAgICBzYWZldHlUaXBIdG1sOiAnXHUzMEFEXHUzMEUzXHUzMEMzXHUzMEQ3XHUzMDZCPHJ1Ynk+XHU3QTc0PHJ0Plx1MzA0Mlx1MzA2QTwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA0Mlx1MzA1MVx1MzA4Qlx1MzA2OFx1MzA0RFx1MzA2Rlx1MzAwMVx1MzA0Qlx1MzA2QVx1MzA4OVx1MzA1QVx1MzA0QVx1MzA0Nlx1MzA2MVx1MzA2RTxydWJ5Plx1NEVCQTxydD5cdTMwNzJcdTMwNjg8L3J0PjwvcnVieT5cdTMwNkJcdTMwODRcdTMwNjNcdTMwNjZcdTMwODJcdTMwODlcdTMwNEFcdTMwNDZcdTMwNkRcdUZGMDEnLFxuICAgIGVjb1BvaW50SHRtbDogJzxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDRcdTMwNThcdTMwODdcdTMwNDZcdTMwOERcdTMwOTI8cnVieT5cdThDQjc8cnQ+XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDhGXHUzMDVBXHUzMDZCPHJ1Ynk+XHU1QkI2PHJ0Plx1MzA0NFx1MzA0ODwvcnQ+PC9ydWJ5Plx1MzA2RVx1MzA4Mlx1MzA2RVx1MzA2NzxydWJ5Plx1NEVFM1x1NzUyODxydD5cdTMwNjBcdTMwNDRcdTMwODhcdTMwNDY8L3J0PjwvcnVieT5cdTMwNTdcdTMwNjZcdTMwMDFcdTMwQjRcdTMwREZcdTMwOTI8c3Ryb25nPlx1MzBFQVx1MzBDN1x1MzBFNVx1MzBGQ1x1MzBCOTwvc3Ryb25nPlx1MzA1N1x1MzA4OFx1MzA0Nlx1RkYwMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NyYWZ0X3BhcGVyX29yZ2FuaXplcicsXG4gICAgdGl0bGVIdG1sOiAnPHJ1Ynk+XHU3RDE5PHJ0Plx1MzA0Qlx1MzA3RjwvcnQ+PC9ydWJ5Plx1MzBEMVx1MzBDM1x1MzBBRlx1MzA2RVx1MzA3Mlx1MzA3Rlx1MzA2NDxydWJ5Plx1NUMwRlx1NzI2OVx1NTE2NTxydD5cdTMwNTNcdTMwODJcdTMwNkVcdTMwNDQ8L3J0PjwvcnVieT5cdTMwOEMnLFxuICAgIHN1YnRpdGxlSHRtbDogJ1x1MzA1MVx1MzA1N1x1MzBCNFx1MzBFMFx1MzA4NFx1MzBBRlx1MzBFQVx1MzBDM1x1MzBEN1x1MzA5Mlx1MzA1OVx1MzA2M1x1MzA0RFx1MzA4QTxydWJ5Plx1NjU3NFx1NzQwNjxydD5cdTMwNUJcdTMwNDRcdTMwOEE8L3J0PjwvcnVieT5cdUZGMDEnLFxuICAgIGljb246ICdcdUQ4M0RcdURDRTYnLFxuICAgIHNwcml0ZUtleTogJ3BhcGVyJyxcbiAgICBjYXJkSWQ6ICdyZXVzZScsXG4gICAgZGlmZmljdWx0eTogJ1x1MjYwNVx1MjYwNVx1MjYwNiBcdTMwNzVcdTMwNjRcdTMwNDYnLFxuICAgIG1hdGVyaWFsc0h0bWw6IFtcbiAgICAgICc8cnVieT5cdTZEMTc8cnQ+XHUzMDQyXHUzMDg5PC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDRCXHUzMDhGXHUzMDRCXHUzMDU3XHUzMDVGPHJ1Ynk+XHU3MjVCXHU0RTczPHJ0Plx1MzA0RVx1MzA4NVx1MzA0Nlx1MzA2Qlx1MzA4NVx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzBEMVx1MzBDM1x1MzBBRlx1RkYwODFcdTMwNTNcdUZGMDknLFxuICAgICAgJ1x1MzA0QVx1MzA4QVx1MzA0Q1x1MzA3Rlx1MzBGQlx1MzBERVx1MzBCOVx1MzBBRFx1MzBGM1x1MzBCMFx1MzBDNlx1MzBGQ1x1MzBEN1x1MzBGQlx1MzBEQlx1MzBDM1x1MzBDMVx1MzBBRFx1MzBCOVx1MzA3RVx1MzA1Rlx1MzA2Rlx1MzA2RVx1MzA4QScsXG4gICAgICAnXHUzMENGXHUzMEI1XHUzMERGXHUzMEZCXHUzMDU4XHUzMDg3XHUzMDQ2XHUzMDRFJyxcbiAgICBdLFxuICAgIHN0ZXBzSHRtbDogW1xuICAgICAgJzxydWJ5Plx1NzI1Qlx1NEU3MzxydD5cdTMwNEVcdTMwODVcdTMwNDZcdTMwNkJcdTMwODVcdTMwNDY8L3J0PjwvcnVieT5cdTMwRDFcdTMwQzNcdTMwQUZcdTMwOTI8cnVieT5cdTVFOTU8cnQ+XHUzMDVEXHUzMDUzPC9ydD48L3J1Ynk+XHUzMDRCXHUzMDg5OGNtXHUzMDRGXHUzMDg5XHUzMDQ0XHUzMDZFPHJ1Ynk+XHU5QUQ4PHJ0Plx1MzA1Rlx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA1NVx1MzA2N1x1MzA1MFx1MzA4Qlx1MzA2M1x1MzA2ODxydWJ5Plx1NTIwNzxydD5cdTMwNEQ8L3J0PjwvcnVieT5cdTMwOERcdTMwNDZcdTMwMDInLFxuICAgICAgJzxydWJ5Plx1NTkxNlx1NTA3NDxydD5cdTMwNURcdTMwNjhcdTMwNENcdTMwOEY8L3J0PjwvcnVieT5cdTMwNkI8cnVieT5cdTU5N0Q8cnQ+XHUzMDU5PC9ydD48L3J1Ynk+XHUzMDREXHUzMDZBXHUzMDRBXHUzMDhBXHUzMDRDXHUzMDdGXHUzMDg0PHJ1Ynk+XHU1RTAzPHJ0Plx1MzA2Q1x1MzA2RTwvcnQ+PC9ydWJ5Plx1MzBDNlx1MzBGQ1x1MzBEN1x1MzA5Mlx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2Qlx1MzA2Rlx1MzA4QVx1MzA2NFx1MzA1MVx1MzA4OFx1MzA0Nlx1MzAwMicsXG4gICAgICAnXHUzMDZFXHUzMDUzXHUzMDYzXHUzMDVGPHJ1Ynk+XHU3RDE5PHJ0Plx1MzA0Qlx1MzA3RjwvcnQ+PC9ydWJ5Plx1MzA2NzxydWJ5Plx1NEUyRDxydD5cdTMwNkFcdTMwNEI8L3J0PjwvcnVieT5cdTMwNkJcdTMwNTdcdTMwNERcdTMwOEFcdTMwOTJcdTMwNjRcdTMwNEZcdTMwNjNcdTMwNUZcdTMwODlcdTMwMDE8cnVieT5cdTY1NzRcdTc0MDY8cnQ+XHUzMDVCXHUzMDQ0XHUzMDhBPC9ydD48L3J1Ynk+XHUzMDU4XHUzMDg3XHUzMDQ2XHUzMDVBXHUzMDZBPHJ1Ynk+XHU1QzBGXHU3MjY5XHU1MTY1PHJ0Plx1MzA1M1x1MzA4Mlx1MzA2RVx1MzA0NDwvcnQ+PC9ydWJ5Plx1MzA4Q1x1MzA2RTxydWJ5Plx1NUI4Q1x1NjIxMDxydD5cdTMwNEJcdTMwOTNcdTMwNUJcdTMwNDQ8L3J0PjwvcnVieT5cdUZGMDEnLFxuICAgIF0sXG4gICAgc2FmZXR5VGlwSHRtbDogJ1x1MzBEMVx1MzBDM1x1MzBBRlx1MzA2Rlx1MzA0Qlx1MzA1Rlx1MzA0NFx1MzA2RVx1MzA2N1x1MzAwMVx1MzBDRlx1MzBCNVx1MzBERlx1MzA5Mlx1MzA4Nlx1MzA2M1x1MzA0Rlx1MzA4QVx1MzA0Nlx1MzA1NFx1MzA0Qlx1MzA1N1x1MzA2NjxydWJ5Plx1NTIwNzxydD5cdTMwNEQ8L3J0PjwvcnVieT5cdTMwOERcdTMwNDZcdTMwNkRcdTMwMDInLFxuICAgIGVjb1BvaW50SHRtbDogJzxydWJ5Plx1N0QxOTxydD5cdTMwNEJcdTMwN0Y8L3J0PjwvcnVieT5cdTMwRDFcdTMwQzNcdTMwQUZcdTMwNkZcdTMwNThcdTMwODdcdTMwNDZcdTMwNzZcdTMwNjc8cnVieT5cdTZDMzQ8cnQ+XHUzMDdGXHUzMDVBPC9ydD48L3J1Ynk+XHUzMDZCXHUzMDgyXHUzMDY0XHUzMDg4XHUzMDQ0XHVGRjAxPHJ1Ynk+XHU1REU1XHU0RjVDPHJ0Plx1MzA1M1x1MzA0Nlx1MzA1NVx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA4NDxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTU2REVcdTUzQ0VcdTMwNkJcdTMwNzRcdTMwNjNcdTMwNUZcdTMwOEFcdTMwNjBcdTMwODhcdTMwMDInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcmFmdF9zaGlydF9iYWcnLFxuICAgIHRpdGxlSHRtbDogJzxydWJ5Plx1NTNFNDxydD5cdTMwNzVcdTMwOEI8L3J0PjwvcnVieT5cdTMwNDRUXHUzMEI3XHUzMEUzXHUzMEM0XHUzMDZFXHUzMEE4XHUzMEIzXHUzMERFXHUzMEE0XHUzMEQwXHUzMEMzXHUzMEIwJyxcbiAgICBzdWJ0aXRsZUh0bWw6ICdcdTMwNkNcdTMwOEZcdTMwNUFcdTMwNkJcdTMwODBcdTMwNTlcdTMwNzZcdTMwNjBcdTMwNTFcdUZGMDFcdTMwNEE8cnVieT5cdThDQjc8cnQ+XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ0PHJ1Ynk+XHU3MjY5PHJ0Plx1MzA4Mlx1MzA2RTwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA2NFx1MzA0Qlx1MzA0QVx1MzA0Nlx1RkYwMScsXG4gICAgaWNvbjogJ1x1RDgzRFx1REVDRFx1RkUwRicsXG4gICAgc3ByaXRlS2V5OiAnbXliYWcnLFxuICAgIGNhcmRJZDogJ3JlZnVzZScsXG4gICAgZGlmZmljdWx0eTogJ1x1MjYwNVx1MjYwNVx1MjYwNiBcdTMwNzVcdTMwNjRcdTMwNDYnLFxuICAgIG1hdGVyaWFsc0h0bWw6IFtcbiAgICAgICc8cnVieT5cdTVDMEY8cnQ+XHUzMDYxXHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDU1XHUzMDRGXHUzMDZBXHUzMDYzXHUzMDY2PHJ1Ynk+XHU3NzQwPHJ0Plx1MzA0RDwvcnQ+PC9ydWJ5Plx1MzA2QVx1MzA0Rlx1MzA2QVx1MzA2M1x1MzA1RlRcdTMwQjdcdTMwRTNcdTMwQzRcdUZGMDgxXHUzMDdFXHUzMDQ0XHVGRjA5JyxcbiAgICAgICc8cnVieT5cdTVFMDM8cnQ+XHUzMDZDXHUzMDZFPC9ydD48L3J1Ynk+XHUzMDRDXHUzMDg4XHUzMDRGXHUzMDREXHUzMDhDXHUzMDhCXHUzMENGXHUzMEI1XHUzMERGJyxcbiAgICAgICdcdTMwQzFcdTMwRTNcdTMwQjNcdTMwREFcdTMwRjNcdUZGMDhcdTMwN0VcdTMwNUZcdTMwNkZcdTMwNDhcdTMwOTNcdTMwNzRcdTMwNjRcdUZGMDknLFxuICAgIF0sXG4gICAgc3RlcHNIdG1sOiBbXG4gICAgICAnVFx1MzBCN1x1MzBFM1x1MzBDNFx1MzA2RVx1MzA1RFx1MzA2N1x1MzA2ODxydWJ5Plx1OTk5NjxydD5cdTMwNEZcdTMwNzM8L3J0PjwvcnVieT5cdTMwNkVcdTMwNjhcdTMwNTNcdTMwOERcdTMwOTJcdTMwN0VcdTMwOEJcdTMwNEY8cnVieT5cdTUyMDc8cnQ+XHUzMDREPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDAxXHUzMEQwXHUzMEMzXHUzMEIwXHUzMDZFXHUzMDgyXHUzMDYxPHJ1Ynk+XHU2MjRCPHJ0Plx1MzA2NjwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA2NFx1MzA0Rlx1MzA4RFx1MzA0Nlx1MzAwMicsXG4gICAgICAnXHUzMDU5XHUzMDVEXHUzMDZFPHJ1Ynk+XHU5MEU4XHU1MjA2PHJ0Plx1MzA3Nlx1MzA3Nlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzAwMVx1MzA1Rlx1MzA2NjJjbVx1MzA2Rlx1MzA3MFx1MzA2RVx1MzA0RFx1MzA4QVx1MzA1M1x1MzA3Rlx1MzA5Mlx1MzA2QVx1MzA4OVx1MzA3OVx1MzA2NjxydWJ5Plx1NTE2NTxydD5cdTMwNDQ8L3J0PjwvcnVieT5cdTMwOENcdTMwODhcdTMwNDZcdTMwMDInLFxuICAgICAgJzxydWJ5Plx1NTI0RDxydD5cdTMwN0VcdTMwNDg8L3J0PjwvcnVieT5cdTMwNjg8cnVieT5cdTVGOEM8cnQ+XHUzMDQ2XHUzMDU3PC9ydD48L3J1Ynk+XHUzMDhEXHUzMDZFXHUzMDREXHUzMDhBXHUzMDUzXHUzMDdGXHUzMDkyXHUzMDRFXHUzMDg1XHUzMDYzXHUzMDY4XHUzMDRCXHUzMDVGXHUzMDRGXHUzMDgwXHUzMDU5XHUzMDczPHJ1Ynk+XHU1NDA4PHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA4Rlx1MzA1Qlx1MzA1Rlx1MzA4OVx1MzAwMVx1MzBBQVx1MzBFQVx1MzBCOFx1MzBDQVx1MzBFQlx1MzBERVx1MzBBNFx1MzBEMFx1MzBDM1x1MzBCMFx1MzA2RTxydWJ5Plx1NUI4Q1x1NjIxMDxydD5cdTMwNEJcdTMwOTNcdTMwNUJcdTMwNDQ8L3J0PjwvcnVieT5cdUZGMDEnLFxuICAgIF0sXG4gICAgc2FmZXR5VGlwSHRtbDogJzxydWJ5Plx1NUUwMzxydD5cdTMwNkNcdTMwNkU8L3J0PjwvcnVieT5cdTMwOTI8cnVieT5cdTUyMDc8cnQ+XHUzMDREPC9ydD48L3J1Ynk+XHUzMDhCXHUzMDY4XHUzMDREXHUzMDZGXHUzMDAxXHUzMDRBXHUzMDQ2XHUzMDYxXHUzMDZFPHJ1Ynk+XHU0RUJBPHJ0Plx1MzA3Mlx1MzA2ODwvcnQ+PC9ydWJ5Plx1MzA2QjxydWJ5Plx1ODk4Qlx1NUI4ODxydD5cdTMwN0ZcdTMwN0VcdTMwODI8L3J0PjwvcnVieT5cdTMwNjNcdTMwNjZcdTMwODJcdTMwODlcdTMwNDRcdTMwNkFcdTMwNENcdTMwODlcdTMwODRcdTMwOERcdTMwNDZcdTMwNkRcdUZGMDEnLFxuICAgIGVjb1BvaW50SHRtbDogJ1x1MzA2NFx1MzA0Rlx1MzA2M1x1MzA1Rlx1MzBERVx1MzBBNFx1MzBEMFx1MzBDM1x1MzBCMFx1MzA2N1x1MzA0QTxydWJ5Plx1OENCNzxydD5cdTMwNEI8L3J0PjwvcnVieT5cdTMwNDQ8cnVieT5cdTcyNjk8cnQ+XHUzMDgyXHUzMDZFPC9ydD48L3J1Ynk+XHUzMDU5XHUzMDhDXHUzMDcwXHUzMDAxXHUzMEVDXHUzMEI4PHJ1Ynk+XHU4ODhCPHJ0Plx1MzA3Nlx1MzA0Rlx1MzA4RDwvcnQ+PC9ydWJ5Plx1MzA5MjxydWJ5Plx1NjVBRDxydD5cdTMwNTNcdTMwNjhcdTMwOEY8L3J0PjwvcnVieT5cdTMwOEI8c3Ryb25nPlx1MzBFQVx1MzBENVx1MzBFNVx1MzBGQ1x1MzBCQTwvc3Ryb25nPlx1MzA2Qlx1MzA2NFx1MzA2QVx1MzA0Q1x1MzA4Qlx1MzA4OFx1RkYwMScsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgRUNPX1FVSVpfUVVFU1RJT05TOiBFY29RdWl6UXVlc3Rpb25bXSA9IFtcbiAge1xuICAgIGlkOiAncV9wZXRfcHJlcCcsXG4gICAgYmFkZ2U6ICdcdUQ4M0VcdURERjQgXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDZFXHUzMDcyXHUzMDdGXHUzMDY0JyxcbiAgICBiYWRnZUNvbG9yOiAnIzYzOWViNScsXG4gICAgc3ByaXRlS2V5OiAncGV0JyxcbiAgICBxdWVzdGlvbkh0bWw6ICdcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUJcdTMwOTJcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdTMwNkI8cnVieT5cdTUxRkE8cnQ+XHUzMDYwPC9ydD48L3J1Ynk+XHUzMDU5XHUzMDdFXHUzMDQ4XHUzMDZCXHUzMDAxXHUzMDY5XHUzMDkzXHUzMDZBPHJ1Ynk+XHU2RTk2XHU1MDk5PHJ0Plx1MzA1OFx1MzA4NVx1MzA5M1x1MzA3MzwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA1OVx1MzA4Qlx1MzA2OFx1MzA0NFx1MzA0NFx1MzA0Qlx1MzA2QVx1RkYxRicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2EnLCBsYWJlbEh0bWw6ICdcdTMwQURcdTMwRTNcdTMwQzNcdTMwRDdcdTMwNjhcdTMwRTlcdTMwRDlcdTMwRUJcdTMwOTI8cnVieT5cdTU5MTY8cnQ+XHUzMDZGXHUzMDVBPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDAxPHJ1Ynk+XHU0RTJEPHJ0Plx1MzA2QVx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA1OVx1MzA1OVx1MzA1MCcsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICc8cnVieT5cdTk4RjI8cnQ+XHUzMDZFPC9ydD48L3J1Ynk+XHUzMDdGPHJ1Ynk+XHU2QjhCPHJ0Plx1MzA2RVx1MzA1MzwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA5MjxydWJ5Plx1NTE2NTxydD5cdTMwNDQ8L3J0PjwvcnVieT5cdTMwOENcdTMwNUZcdTMwN0VcdTMwN0VcdTMwQURcdTMwRTNcdTMwQzNcdTMwRDdcdTMwOTJcdTMwNTdcdTMwODFcdTMwOEInLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAnYycsIGxhYmVsSHRtbDogJ1x1MzBFOVx1MzBEOVx1MzBFQlx1MzA5Mlx1MzA2NFx1MzA1MVx1MzA1Rlx1MzA3RVx1MzA3RVx1MzA4Mlx1MzA4NFx1MzA1OVx1MzBCNFx1MzBERlx1MzA2QjxydWJ5Plx1NTFGQTxydD5cdTMwNjA8L3J0PjwvcnVieT5cdTMwNTknLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0RmVlZGJhY2tIdG1sOlxuICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1MzA2MFx1MzA0NFx1MzA1Qlx1MzA0NFx1MzA0Qlx1MzA0NFx1RkYwMTwvc3Ryb25nPiBcdTMwQURcdTMwRTNcdTMwQzNcdTMwRDdcdTMwNjhcdTMwRTlcdTMwRDlcdTMwRUJcdTMwOTI8cnVieT5cdTU5MTY8cnQ+XHUzMDZGXHUzMDVBPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDY2PHJ1Ynk+XHU0RTJEPHJ0Plx1MzA2QVx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA1OVx1MzA1OVx1MzA1MFx1MzA2OFx1MzAwMVx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2QTxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwNjhcdTMwNTdcdTMwNjZcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdTMwNTdcdTMwODRcdTMwNTlcdTMwNEZcdTMwNkFcdTMwOEJcdTMwODhcdUZGMDEnLFxuICAgIHdyb25nSGludEh0bWw6XG4gICAgICAnXHVEODNEXHVEQ0ExIFx1MzA0QVx1MzA1N1x1MzA0NFx1RkYwMVx1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlx1MzA2RTxydWJ5Plx1NjcyQ1x1NEY1MzxydD5cdTMwN0JcdTMwOTNcdTMwNUZcdTMwNDQ8L3J0PjwvcnVieT5cdTMwNjhcdTMwMDFcdTMwQURcdTMwRTNcdTMwQzNcdTMwRDdcdTMwODRcdTMwRTlcdTMwRDlcdTMwRUJcdTMwNkY8cnVieT5cdTdEMjBcdTY3NTA8cnQ+XHUzMDVEXHUzMDU2XHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDRDXHUzMDYxXHUzMDRDXHUzMDQ2XHUzMDUzXHUzMDY4XHUzMDRDXHU1OTFBXHUzMDQ0XHUzMDg4XHUzMDAyPHJ1Ynk+XHU1OTE2PHJ0Plx1MzA2Rlx1MzA1QTwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA2NjxydWJ5Plx1NkQxNzxydD5cdTMwNDJcdTMwODk8L3J0PjwvcnVieT5cdTMwNDZcdTMwN0JcdTMwNDZcdTMwOTJcdTMwNDhcdTMwODlcdTMwOTNcdTMwNjdcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX3JlZnVzZScsXG4gICAgYmFkZ2U6ICdcdUQ4M0RcdURFQ0RcdUZFMEYgNFJcdUZGMUFcdTMwRUFcdTMwRDVcdTMwRTVcdTMwRkNcdTMwQkEnLFxuICAgIGJhZGdlQ29sb3I6ICcjYzk4NDU0JyxcbiAgICBzcHJpdGVLZXk6ICdteWJhZycsXG4gICAgcXVlc3Rpb25IdG1sOiAnNFJcdTMwNkVcdTMwNDZcdTMwNjFcdTMwMDFcdTMwNDRcdTMwODlcdTMwNkFcdTMwNDRcdTMwRUNcdTMwQjg8cnVieT5cdTg4OEI8cnQ+XHUzMDc2XHUzMDRGXHUzMDhEPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDBDXHUzMDQ0XHUzMDhBXHUzMDdFXHUzMDVCXHUzMDkzXHVGRjAxXHUzMDBEXHUzMDY4PHJ1Ynk+XHU2NUFEPHJ0Plx1MzA1M1x1MzA2OFx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA4Qlx1MzA1M1x1MzA2OFx1MzA2Rlx1MzA2OVx1MzA4Q1x1MzA0Qlx1MzA2QVx1RkYxRicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2EnLCBsYWJlbEh0bWw6ICdcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdUZGMDg8cnVieT5cdTUxOERcdTc1MUZcdTUyMjlcdTc1Mjg8cnQ+XHUzMDU1XHUzMDQ0XHUzMDVCXHUzMDQ0XHUzMDhBXHUzMDg4XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDU5XHUzMDhCXHVGRjA5JywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICdcdTMwRUFcdTMwRDVcdTMwRTVcdTMwRkNcdTMwQkFcdUZGMDg8cnVieT5cdTY1QUQ8cnQ+XHUzMDUzXHUzMDY4XHUzMDhGPC9ydD48L3J1Ynk+XHUzMDhCXHVGRjA5JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnYycsIGxhYmVsSHRtbDogJ1x1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOVx1RkYwODxydWJ5Plx1N0U3MDxydD5cdTMwNEY8L3J0PjwvcnVieT5cdTMwOEE8cnVieT5cdThGRDQ8cnQ+XHUzMDRCXHUzMDQ4PC9ydD48L3J1Ynk+XHUzMDU3PHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0Nlx1RkYwOScsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICBdLFxuICAgIGNvcnJlY3RGZWVkYmFja0h0bWw6XG4gICAgICAnXHVEODNDXHVERjFGIDxzdHJvbmc+XHUzMDVCXHUzMDQ0XHUzMDRCXHUzMDQ0XHVGRjAxPC9zdHJvbmc+IFx1MzBERVx1MzBBNFx1MzBEMFx1MzBDM1x1MzBCMFx1MzA5MjxydWJ5Plx1NjMwMTxydD5cdTMwODI8L3J0PjwvcnVieT5cdTMwNjNcdTMwNjZcdTMwNDRcdTMwNjNcdTMwNjZcdTMwMDFcdTMwNDRcdTMwODlcdTMwNkFcdTMwNDRcdTMwRUNcdTMwQjg8cnVieT5cdTg4OEI8cnQ+XHUzMDc2XHUzMDRGXHUzMDhEPC9ydD48L3J1Ynk+XHUzMDkyPHJ1Ynk+XHU2NUFEPHJ0Plx1MzA1M1x1MzA2OFx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA4Qlx1MzA2RVx1MzA0QzxzdHJvbmc+XHUzMEVBXHUzMEQ1XHUzMEU1XHUzMEZDXHUzMEJBXHVGRjA4UkVGVVNFXHVGRjA5PC9zdHJvbmc+XHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgICB3cm9uZ0hpbnRIdG1sOlxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwRDJcdTMwRjNcdTMwQzhcdUZGMDFcdTMwMEM8cnVieT5cdTY1QUQ8cnQ+XHUzMDUzXHUzMDY4XHUzMDhGPC9ydD48L3J1Ynk+XHUzMDhCXHUzMDBEXHUzMDY4XHUzMDQ0XHUzMDQ2XHU2MTBGXHU1NDczXHUzMDZFNFJcdTMwOTJcdTMwNTVcdTMwNENcdTMwNTdcdTMwNjZcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX3JlZHVjZScsXG4gICAgYmFkZ2U6ICdcdUQ4M0VcdURERjQgNFJcdUZGMUFcdTMwRUFcdTMwQzdcdTMwRTVcdTMwRkNcdTMwQjknLFxuICAgIGJhZGdlQ29sb3I6ICcjYjU5NDNjJyxcbiAgICBzcHJpdGVLZXk6ICdyZWZpbGwnLFxuICAgIHF1ZXN0aW9uSHRtbDogJ1x1MzBCN1x1MzBFM1x1MzBGM1x1MzBEN1x1MzBGQ1x1MzA2QVx1MzA2OVx1MzA2RVx1MzAwQ1x1MzA2NFx1MzA4MVx1MzA0Qlx1MzA0ODxydWJ5Plx1NzUyODxydD5cdTMwODhcdTMwNDY8L3J0PjwvcnVieT5cdTMwMERcdTMwOTJcdTMwNDhcdTMwODlcdTMwOTNcdTMwNjdcdTMwMDFcdTMwQjRcdTMwREZcdTMwNURcdTMwNkVcdTMwODJcdTMwNkVcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5XHUzMDZFXHUzMDZGNFJcdTMwNkVcdTMwNjlcdTMwOENcdTMwNEJcdTMwNkFcdUZGMUYnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdhJywgbGFiZWxIdG1sOiAnXHUzMEVBXHUzMEU2XHUzMEZDXHUzMEI5XHVGRjA4PHJ1Ynk+XHU3RTcwPHJ0Plx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA4QTxydWJ5Plx1OEZENDxydD5cdTMwNEJcdTMwNDg8L3J0PjwvcnVieT5cdTMwNTc8cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ2XHVGRjA5JywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICdcdTMwRUFcdTMwRDVcdTMwRTVcdTMwRkNcdTMwQkFcdUZGMDg8cnVieT5cdTY1QUQ8cnQ+XHUzMDUzXHUzMDY4XHUzMDhGPC9ydD48L3J1Ynk+XHUzMDhCXHVGRjA5JywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2MnLCBsYWJlbEh0bWw6ICdcdTMwRUFcdTMwQzdcdTMwRTVcdTMwRkNcdTMwQjlcdUZGMDg8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5XHVGRjA5JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0RmVlZGJhY2tIdG1sOlxuICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1MzBDQVx1MzBBNFx1MzBCOVx1RkYwMTwvc3Ryb25nPiBcdTMwNjRcdTMwODFcdTMwNEJcdTMwNDg8cnVieT5cdTc1Mjg8cnQ+XHUzMDg4XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDkyXHUzMDQ4XHUzMDg5XHUzMDkzXHUzMDYwXHUzMDhBXHUzMDAxPHJ1Ynk+XHU5OERGPHJ0Plx1MzA1RjwvcnQ+PC9ydWJ5Plx1MzA3OTxydWJ5Plx1NkI4QjxydD5cdTMwNkVcdTMwNTM8L3J0PjwvcnVieT5cdTMwNTdcdTMwOTJcdTMwNkFcdTMwNEZcdTMwNTdcdTMwNUZcdTMwOEFcdTMwNTdcdTMwNjZcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5XHUzMDZFXHUzMDRDPHN0cm9uZz5cdTMwRUFcdTMwQzdcdTMwRTVcdTMwRkNcdTMwQjlcdUZGMDhSRURVQ0VcdUZGMDk8L3N0cm9uZz5cdTMwNjBcdTMwODhcdUZGMDEnLFxuICAgIHdyb25nSGludEh0bWw6XG4gICAgICAnXHVEODNEXHVEQ0ExIFx1MzBEMlx1MzBGM1x1MzBDOFx1RkYwMVx1MzAwQ1x1MzBCNFx1MzBERlx1MzA1RFx1MzA2RVx1MzA4Mlx1MzA2RVx1MzA5MjxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTlcdTMwMERcdTMwNjhcdTMwNDRcdTMwNDZcdTYxMEZcdTU0NzNcdTMwNkU0Ulx1MzA5Mlx1MzA0OFx1MzA4OVx1MzA5M1x1MzA2N1x1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3FfcmV1c2UnLFxuICAgIGJhZGdlOiAnXHUyNzI4IDRSXHVGRjFBXHUzMEVBXHUzMEU2XHUzMEZDXHUzMEI5JyxcbiAgICBiYWRnZUNvbG9yOiAnIzYzOWViNScsXG4gICAgc3ByaXRlS2V5OiAncmV1c2VkX2phcicsXG4gICAgcXVlc3Rpb25IdG1sOiAnXHUzMEI4XHUzMEUzXHUzMEUwXHUzMDZFPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RFx1MzA3M1x1MzA5M1x1MzA5Mlx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2QjxydWJ5Plx1NkQxNzxydD5cdTMwNDJcdTMwODk8L3J0PjwvcnVieT5cdTMwNjNcdTMwNjZcdTMwMDE8cnVieT5cdTgyQjE8cnQ+XHUzMDZGXHUzMDZBPC9ydD48L3J1Ynk+XHUzMDczXHUzMDkzXHUzMDg0PHJ1Ynk+XHU1QzBGXHU3MjY5XHU1MTY1PHJ0Plx1MzA1M1x1MzA4Mlx1MzA2RVx1MzA0NDwvcnQ+PC9ydWJ5Plx1MzA4Q1x1MzA2QjxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDZcdTMwNkVcdTMwNkZcdTMwNjlcdTMwOENcdTMwNEJcdTMwNkFcdUZGMUYnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdhJywgbGFiZWxIdG1sOiAnXHUzMEVBXHUzMEU2XHUzMEZDXHUzMEI5XHVGRjA4PHJ1Ynk+XHU3RTcwPHJ0Plx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA4QTxydWJ5Plx1OEZENDxydD5cdTMwNEJcdTMwNDg8L3J0PjwvcnVieT5cdTMwNTc8cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ2XHVGRjA5JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnYicsIGxhYmVsSHRtbDogJ1x1MzBFQVx1MzBDN1x1MzBFNVx1MzBGQ1x1MzBCOVx1RkYwODxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTlcdUZGMDknLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAnYycsIGxhYmVsSHRtbDogJ1x1MzBFQVx1MzBENVx1MzBFNVx1MzBGQ1x1MzBCQVx1RkYwODxydWJ5Plx1NjVBRDxydD5cdTMwNTNcdTMwNjhcdTMwOEY8L3J0PjwvcnVieT5cdTMwOEJcdUZGMDknLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0RmVlZGJhY2tIdG1sOlxuICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1MzA3MFx1MzA2M1x1MzA2MVx1MzA4QVx1RkYwMTwvc3Ryb25nPiBcdTMwN0VcdTMwNjA8cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ4XHUzMDhCXHUzMDgyXHUzMDZFXHUzMDkyPHJ1Ynk+XHU2MzY4PHJ0Plx1MzA1OTwvcnQ+PC9ydWJ5Plx1MzA2Nlx1MzA1QVx1MzA2QjxydWJ5Plx1NURFNVx1NTkyQjxydD5cdTMwNEZcdTMwNzVcdTMwNDY8L3J0PjwvcnVieT5cdTMwNTdcdTMwNjY8cnVieT5cdTdFNzA8cnQ+XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDhBPHJ1Ynk+XHU4RkQ0PHJ0Plx1MzA0Qlx1MzA0ODwvcnQ+PC9ydWJ5Plx1MzA1NzxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDZcdTMwNkVcdTMwNEM8c3Ryb25nPlx1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOVx1RkYwOFJFVVNFXHVGRjA5PC9zdHJvbmc+XHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgICB3cm9uZ0hpbnRIdG1sOlxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwRDJcdTMwRjNcdTMwQzhcdUZGMDFcdTMwMENcdTMwODJcdTMwNDY8cnVieT5cdTRFMDBcdTVFQTY8cnQ+XHUzMDQ0XHUzMDYxXHUzMDY5PC9ydD48L3J1Ynk+PHJ1Ynk+XHU3RTcwPHJ0Plx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA4QTxydWJ5Plx1OEZENDxydD5cdTMwNEJcdTMwNDg8L3J0PjwvcnVieT5cdTMwNTc8cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ2XHUzMDBEXHUzMDY4XHUzMDQ0XHUzMDQ2XHU2MTBGXHU1NDczXHUzMDZFNFJcdTMwOTJcdTMwNDhcdTMwODlcdTMwOTNcdTMwNjdcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX3JldXNlX2NyYWZ0JyxcbiAgICBiYWRnZTogJ1x1RDgzRVx1REQxNiBcdTVERTVcdTRGNUNcdUZGMDZcdTMwRUFcdTMwRTZcdTMwRkNcdTMwQjknLFxuICAgIGJhZGdlQ29sb3I6ICcjNTg4ZWEzJyxcbiAgICBzcHJpdGVLZXk6ICdjcmFmdF9yb2JvdCcsXG4gICAgcXVlc3Rpb25IdG1sOiAnXHUzMDdFXHUzMDYwXHUzMDU4XHUzMDg3XHUzMDQ2XHUzMDc2XHUzMDZBPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RDxydWJ5Plx1N0JCMTxydD5cdTMwNzBcdTMwNTM8L3J0PjwvcnVieT5cdTMwODRcdTMwMDE8cnVieT5cdTVDMEY8cnQ+XHUzMDYxXHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDU1XHUzMDRGXHUzMDZBXHUzMDYzXHUzMDVGXHUzMDUxXHUzMDY5XHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZBPHJ1Ynk+XHU2NzBEPHJ0Plx1MzA3NVx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA2Rlx1MzAwMVx1MzA2OVx1MzA0Nlx1MzA1OVx1MzA4Qlx1MzA2OFx1MzBBOFx1MzBCM1x1MzA0Qlx1MzA2QVx1RkYxRicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2EnLCBsYWJlbEh0bWw6ICdcdTMwN0VcdTMwNjBcdTMwNERcdTMwOENcdTMwNDRcdTMwNjBcdTMwNTFcdTMwNjlcdTMwNTlcdTMwNTBcdTMwQjRcdTMwREZcdTMwNzBcdTMwNTNcdTMwNzg8cnVieT5cdTYzNjg8cnQ+XHUzMDU5PC9ydD48L3J1Ynk+XHUzMDY2XHUzMDhCJywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICc8cnVieT5cdTVERTVcdTRGNUM8cnQ+XHUzMDUzXHUzMDQ2XHUzMDU1XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDZCPHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA2M1x1MzA1Rlx1MzA4QVx1MzAwMTxydWJ5Plx1NUZDNVx1ODk4MTxydD5cdTMwNzJcdTMwNjRcdTMwODhcdTMwNDY8L3J0PjwvcnVieT5cdTMwNkE8cnVieT5cdTRFQkE8cnQ+XHUzMDcyXHUzMDY4PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDg2XHUzMDVBXHUzMDYzXHUzMDVGXHUzMDhBXHUzMDU5XHUzMDhCJywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnYycsIGxhYmVsSHRtbDogJzxydWJ5Plx1NkMzNDxydD5cdTMwN0ZcdTMwNUE8L3J0PjwvcnVieT5cdTMwOTJcdTMwNEJcdTMwNTFcdTMwNjZcdTMwNTBcdTMwNTdcdTMwODNcdTMwNTBcdTMwNTdcdTMwODNcdTMwNkJcdTMwNTlcdTMwOEInLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0RmVlZGJhY2tIdG1sOlxuICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1NTkyN1x1MzA1Qlx1MzA0NFx1MzA0Qlx1MzA0NFx1RkYwMTwvc3Ryb25nPiBcdTMwNDhcdTMwOTNcdTMwNzRcdTMwNjRcdTMwNUZcdTMwNjZcdTMwNkI8cnVieT5cdTVERTVcdTRGNUM8cnQ+XHUzMDUzXHUzMDQ2XHUzMDU1XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDVGXHUzMDhBXHUzMDAxPHJ1Ynk+XHU1RjFGPHJ0Plx1MzA0QVx1MzA2OFx1MzA0Nlx1MzA2ODwvcnQ+PC9ydWJ5Plx1MzA4NDxydWJ5Plx1NTlCOTxydD5cdTMwNDRcdTMwODJcdTMwNDZcdTMwNjg8L3J0PjwvcnVieT5cdTMwNkJcdTMwODZcdTMwNUFcdTMwNjNcdTMwNUZcdTMwOEFcdTMwNTlcdTMwOEJcdTMwNkVcdTMwODJcdTMwNTlcdTMwNjZcdTMwNERcdTMwNkE8c3Ryb25nPlx1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOTwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMScsXG4gICAgd3JvbmdIaW50SHRtbDpcbiAgICAgICdcdUQ4M0RcdURDQTEgXHUzMEQyXHUzMEYzXHUzMEM4XHVGRjAxXHUzMDdFXHUzMDYwPHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0OFx1MzA4Qlx1MzA4Mlx1MzA2RVx1MzA5MjxydWJ5Plx1NTkyN1x1NTIwNzxydD5cdTMwNUZcdTMwNDRcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNkJcdTMwNDRcdTMwNEJcdTMwNTk8cnVieT5cdTY1QjlcdTZDRDU8cnQ+XHUzMDdCXHUzMDQ2XHUzMDdCXHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDkyXHUzMDQ4XHUzMDg5XHUzMDkzXHUzMDY3XHUzMDdGXHUzMDg4XHUzMDQ2XHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncV80cl9wcmluY2lwbGUnLFxuICAgIGJhZGdlOiAnXHVEODNDXHVERjA4IDRSXHUzMDZFXHUzMDcyXHUzMDdGXHUzMDY0JyxcbiAgICBiYWRnZUNvbG9yOiAnIzViOWE2YicsXG4gICAgc3ByaXRlS2V5OiAnZ3VpZGUnLFxuICAgIHF1ZXN0aW9uSHRtbDogJ1x1MzAwQ1x1MzBFQVx1MzBENVx1MzBFNVx1MzBGQ1x1MzBCQVx1MzBGQlx1MzBFQVx1MzBDN1x1MzBFNVx1MzBGQ1x1MzBCOVx1MzBGQlx1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOVx1MzBGQlx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQlx1MzAwRFx1MzA2RTRSXHUzMDZCXHUzMDY0XHUzMDQ0XHUzMDY2XHUzMDAxPHJ1Ynk+XHU2QjYzPHJ0Plx1MzA1Rlx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0NFx1MzA2RVx1MzA2Rlx1MzA2OVx1MzA4Q1x1MzA0Qlx1MzA2QVx1RkYxRicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2EnLCBsYWJlbEh0bWw6ICdcdTMwNEJcdTMwNkFcdTMwODlcdTMwNUExXHUzMDcwXHUzMDkzXHUzMDgxXHUzMDRCXHUzMDg5PHJ1Ynk+XHU5ODA2XHU3NTZBPHJ0Plx1MzA1OFx1MzA4NVx1MzA5M1x1MzA3MFx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA4NFx1MzA4OVx1MzA2QVx1MzA0NFx1MzA2OFx1MzA0NFx1MzA1MVx1MzA2QVx1MzA0NCcsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICdiJywgbGFiZWxIdG1sOiAnXHUzMDRBXHUzMDY4XHUzMDZBXHUzMDU3XHUzMDRCXHUzMDY3XHUzMDREXHUzMDZBXHUzMDQ0XHUzMDgwXHUzMDVBXHUzMDRCXHUzMDU3XHUzMDQ0XHUzMEVCXHUzMEZDXHUzMEVCJywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2MnLCBsYWJlbEh0bWw6ICdcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU3PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA5MjxydWJ5Plx1NTkyN1x1NTIwNzxydD5cdTMwNUZcdTMwNDRcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNkJcdTMwNTlcdTMwOEI0XHUzMDY0XHUzMDZFPHJ1Ynk+XHU4MDAzPHJ0Plx1MzA0Qlx1MzA5M1x1MzA0QzwvcnQ+PC9ydWJ5Plx1MzA0ODxydWJ5Plx1NjVCOTxydD5cdTMwNEJcdTMwNUY8L3J0PjwvcnVieT4nLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICBdLFxuICAgIGNvcnJlY3RGZWVkYmFja0h0bWw6XG4gICAgICAnXHVEODNDXHVERjFGIDxzdHJvbmc+XHUzMDVEXHUzMDZFXHUzMDY4XHUzMDRBXHUzMDhBXHVGRjAxPC9zdHJvbmc+IDRSXHUzMDZGPHJ1Ynk+XHU5ODA2XHU3NTZBPHJ0Plx1MzA1OFx1MzA4NVx1MzA5M1x1MzA3MFx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA2N1x1MzA2Rlx1MzA2QVx1MzA0Rlx1MzAwMVx1MzA2N1x1MzA0RFx1MzA4Qlx1MzA1M1x1MzA2OFx1MzA0Qlx1MzA4OTxydWJ5Plx1NkJDRVx1NjVFNTxydD5cdTMwN0VcdTMwNDRcdTMwNkJcdTMwNjE8L3J0PjwvcnVieT5cdTMwNjhcdTMwOEFcdTMwNEZcdTMwODFcdTMwOEI0XHUzMDY0XHUzMDZFPHJ1Ynk+XHU1OTI3XHU1MjA3PHJ0Plx1MzA1Rlx1MzA0NFx1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA2QTxydWJ5Plx1ODAwMzxydD5cdTMwNEJcdTMwOTNcdTMwNEM8L3J0PjwvcnVieT5cdTMwNDg8cnVieT5cdTY1Qjk8cnQ+XHUzMDRCXHUzMDVGPC9ydD48L3J1Ynk+XHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgICB3cm9uZ0hpbnRIdG1sOlxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwRDJcdTMwRjNcdTMwQzhcdUZGMDE0Ulx1MzA2RjxydWJ5Plx1NUMwRlx1NUI2Nlx1NzUxRjxydD5cdTMwNTdcdTMwODdcdTMwNDZcdTMwNENcdTMwNEZcdTMwNUJcdTMwNDQ8L3J0PjwvcnVieT5cdTMwNkJcdTMwODJcdTMwNjdcdTMwNERcdTMwOEJcdTMwMDFcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU3PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA5MjxydWJ5Plx1NTkyN1x1NTIwNzxydD5cdTMwNUZcdTMwNDRcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNkJcdTMwNTlcdTMwOEI8cnVieT5cdTgwMDM8cnQ+XHUzMDRCXHUzMDkzXHUzMDRDPC9ydD48L3J1Ynk+XHUzMDQ4PHJ1Ynk+XHU2NUI5PHJ0Plx1MzA0Qlx1MzA1RjwvcnQ+PC9ydWJ5Plx1MzA2MFx1MzA4OFx1RkYwMScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Ffc29ydF9jYW4nLFxuICAgIGJhZGdlOiAnXHVEODNFXHVERDZCIFx1NTIwNlx1NTIyNVx1RkYxQVx1MzA0Qlx1MzA5MycsXG4gICAgYmFkZ2VDb2xvcjogJyM1YjlhNmInLFxuICAgIHNwcml0ZUtleTogJ2NhbicsXG4gICAgcXVlc3Rpb25IdG1sOiAnPHJ1Ynk+XHU5OEYyPHJ0Plx1MzA2RTwvcnQ+PC9ydWJ5Plx1MzA3RjxydWJ5Plx1N0Q0MjxydD5cdTMwNEE8L3J0PjwvcnVieT5cdTMwOEZcdTMwNjNcdTMwNUZcdTMwQTJcdTMwRUJcdTMwREZcdTMwNEJcdTMwOTNcdTMwNkZcdTMwMDE8cnVieT5cdTRFMkQ8cnQ+XHUzMDZBXHUzMDRCPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDRCXHUzMDhCXHUzMDRGXHUzMDU5XHUzMDU5XHUzMDQ0XHUzMDYwXHUzMDQyXHUzMDY4XHUzMDAxXHUzMDRBXHUzMDgyXHUzMDZCXHUzMDY5XHUzMDZFXHUzMEI0XHUzMERGXHUzMDZCPHJ1Ynk+XHU1MjA2PHJ0Plx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA1MVx1MzA4Qlx1MzA0Qlx1MzA2QVx1RkYxRicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2EnLCBsYWJlbEh0bWw6ICdcdUQ4M0RcdUREMjUgXHUzMDgyXHUzMDg0XHUzMDU5XHUzMEI0XHUzMERGJywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICdcdTI2N0JcdUZFMEYgPHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERicsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2MnLCBsYWJlbEh0bWw6ICdcdUQ4M0RcdURERDFcdUZFMEYgPHJ1Ynk+XHU3NTFGPHJ0Plx1MzA2QVx1MzA3RTwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERlx1MzA2OFx1MzA3RVx1MzA1Q1x1MzA2Nlx1MzA1OVx1MzA2Nlx1MzA4QicsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICBdLFxuICAgIGNvcnJlY3RGZWVkYmFja0h0bWw6XG4gICAgICAnXHVEODNDXHVERjFGIDxzdHJvbmc+XHUzMDVCXHUzMDQ0XHUzMDRCXHUzMDQ0XHVGRjAxPC9zdHJvbmc+IFx1MzBBMlx1MzBFQlx1MzBERlx1MzA0Qlx1MzA5M1x1MzA2Rlx1MzA2OFx1MzA0Qlx1MzA1N1x1MzA2Nlx1MzA3RVx1MzA1RjxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDRcdTMwNEJcdTMwOTNcdTMwNkJcdTMwNDZcdTMwN0VcdTMwOENcdTMwNEJcdTMwOEZcdTMwOEI8cnVieT5cdTU5MjdcdTUyMDc8cnQ+XHUzMDVGXHUzMDQ0XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDZBPHN0cm9uZz48cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGPC9zdHJvbmc+XHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgICB3cm9uZ0hpbnRIdG1sOlxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwRDJcdTMwRjNcdTMwQzhcdUZGMDFcdTMwQTJcdTMwRUJcdTMwREZcdTMwNEJcdTMwOTNcdTMwNkZcdTMwMDFcdTMwNjhcdTMwNEJcdTMwNTdcdTMwNjZcdTMwNDJcdTMwNUZcdTMwODlcdTMwNTdcdTMwNDRcdTMwNEJcdTMwOTNcdTMwNkU8cnVieT5cdTY3NTBcdTY1OTk8cnQ+XHUzMDU2XHUzMDQ0XHUzMDhBXHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDZBXHUzMDhCPHN0cm9uZz48cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGPC9zdHJvbmc+XHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9zb3J0X3BhcGVyJyxcbiAgICBiYWRnZTogJ1x1RDgzRFx1RENGMCBcdTUyMDZcdTUyMjVcdUZGMUFcdTdEMTlcdTk4NUUnLFxuICAgIGJhZGdlQ29sb3I6ICcjNjY5ZTc0JyxcbiAgICBzcHJpdGVLZXk6ICdwYXBlcicsXG4gICAgcXVlc3Rpb25IdG1sOiAnXHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZBPHJ1Ynk+XHU2NUIwXHU4MDVFPHJ0Plx1MzA1N1x1MzA5M1x1MzA3Nlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA4NFx1MzBDMFx1MzBGM1x1MzBEQ1x1MzBGQ1x1MzBFQlx1MzA5MjxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwNkI8cnVieT5cdTUxRkE8cnQ+XHUzMDYwPC9ydD48L3J1Ynk+XHUzMDU5XHUzMDY4XHUzMDAxXHUzMDY5XHUzMDkzXHUzMDZBXHUzMDgyXHUzMDZFXHUzMDZCXHUzMDQ2XHUzMDdFXHUzMDhDXHUzMDRCXHUzMDhGXHUzMDhCXHUzMDRCXHUzMDZBXHVGRjFGJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYScsIGxhYmVsSHRtbDogJ1x1MzA0Mlx1MzA1Rlx1MzA4OVx1MzA1N1x1MzA0NFx1MzBDRVx1MzBGQ1x1MzBDOFx1MzA4NFx1MzBDMFx1MzBGM1x1MzBEQ1x1MzBGQ1x1MzBFQlx1MzAwMVx1MzBDOFx1MzBBNFx1MzBFQ1x1MzBDM1x1MzBDOFx1MzBEQVx1MzBGQ1x1MzBEMVx1MzBGQycsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICdcdTMwQTJcdTMwRUJcdTMwREZcdTMwNEJcdTMwOTNcdTMwODRcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUInLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAnYycsIGxhYmVsSHRtbDogJ1x1MzBBQ1x1MzBFOVx1MzBCOVx1MzA2RVx1MzA3M1x1MzA5M1x1MzA4NFx1MzBCM1x1MzBDM1x1MzBENycsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICBdLFxuICAgIGNvcnJlY3RGZWVkYmFja0h0bWw6XG4gICAgICAnXHVEODNDXHVERjFGIDxzdHJvbmc+XHUzMDU5XHUzMDU0XHUzMDQ0XHVGRjAxPC9zdHJvbmc+IDxydWJ5Plx1N0QxOVx1OTg1RTxydD5cdTMwNEJcdTMwN0ZcdTMwOEJcdTMwNDQ8L3J0PjwvcnVieT5cdTMwNkY8cnVieT5cdTUxOERcdTc1MUZcdTdEMTk8cnQ+XHUzMDU1XHUzMDQ0XHUzMDVCXHUzMDQ0XHUzMDU3PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDZBXHUzMDYzXHUzMDY2XHUzMDAxXHUzMENFXHUzMEZDXHUzMEM4XHUzMDg0XHUzMEMwXHUzMEYzXHUzMERDXHUzMEZDXHUzMEVCXHUzMDAxXHUzMEM4XHUzMEE0XHUzMEVDXHUzMEMzXHUzMEM4XHUzMERBXHUzMEZDXHUzMEQxXHUzMEZDXHUzMDZBXHUzMDY5XHUzMDZCXHUzMDQ2XHUzMDdFXHUzMDhDXHUzMDRCXHUzMDhGXHUzMDhCXHUzMDkzXHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgICB3cm9uZ0hpbnRIdG1sOlxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwRDJcdTMwRjNcdTMwQzhcdUZGMDE8cnVieT5cdTdEMTk8cnQ+XHUzMDRCXHUzMDdGPC9ydD48L3J1Ynk+XHUzMDRCXHUzMDg5XHUzMDY3XHUzMDREXHUzMDhCXHUzMDQyXHUzMDVGXHUzMDg5XHUzMDU3XHUzMDQ0PHJ1Ynk+XHU3RDE5PHJ0Plx1MzA0Qlx1MzA3RjwvcnQ+PC9ydWJ5Plx1MzA2RTxydWJ5Plx1ODhGRFx1NTRDMTxydD5cdTMwNUJcdTMwNDRcdTMwNzJcdTMwOTM8L3J0PjwvcnVieT5cdTMwOTJcdTMwNDhcdTMwODlcdTMwOTNcdTMwNjdcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX2Zvb2Rfd2FzdGUnLFxuICAgIGJhZGdlOiAnXHVEODNDXHVERjRDIFx1NTIwNlx1NTIyNVx1RkYxQVx1NzUxRlx1MzBCNFx1MzBERicsXG4gICAgYmFkZ2VDb2xvcjogJyNjOTdlNTcnLFxuICAgIHNwcml0ZUtleTogJ2Zvb2QnLFxuICAgIHF1ZXN0aW9uSHRtbDogJzxydWJ5Plx1NzUxRjxydD5cdTMwNkFcdTMwN0U8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwOTJcdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREZcdTMwNkI8cnVieT5cdTUxRkE8cnQ+XHUzMDYwPC9ydD48L3J1Ynk+XHUzMDU5XHUzMDY4XHUzMDREXHUzMDAxPHJ1Ynk+XHU3MTNDXHU1Mzc0XHU3MDg5PHJ0Plx1MzA1N1x1MzA4N1x1MzA0Nlx1MzA0RFx1MzA4M1x1MzA0Rlx1MzA4RDwvcnQ+PC9ydWJ5Plx1MzA2N1x1MzA4Mlx1MzA4NFx1MzA1N1x1MzA4NFx1MzA1OVx1MzA0Rlx1MzA1OVx1MzA4QjxydWJ5Plx1NURFNVx1NTkyQjxydD5cdTMwNEZcdTMwNzVcdTMwNDY8L3J0PjwvcnVieT5cdTMwNkZcdTMwNjlcdTMwOENcdTMwNEJcdTMwNkFcdUZGMUYnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdhJywgbGFiZWxIdG1sOiAnXHUzMDRBPHJ1Ynk+XHU2QzM0PHJ0Plx1MzA3Rlx1MzA1QTwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA1Rlx1MzA2M1x1MzA3N1x1MzA4QVx1MzA0Qlx1MzA1MVx1MzA2NjxydWJ5Plx1OTFDRDxydD5cdTMwNEFcdTMwODI8L3J0PjwvcnVieT5cdTMwNEZcdTMwNTlcdTMwOEInLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAnYicsIGxhYmVsSHRtbDogJzxydWJ5Plx1NkMzNFx1NkMxNzxydD5cdTMwN0ZcdTMwNUFcdTMwNTE8L3J0PjwvcnVieT5cdTMwOTJcdTMwODhcdTMwNEY8cnVieT5cdTUyMDc8cnQ+XHUzMDREPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDRCXHUzMDg5PHJ1Ynk+XHU1MUZBPHJ0Plx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1OScsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2MnLCBsYWJlbEh0bWw6ICdcdTMwQTJcdTMwRUJcdTMwREZcdTMwNEJcdTMwOTNcdTMwNjg8cnVieT5cdTRFMDBcdTdERDI8cnQ+XHUzMDQ0XHUzMDYzXHUzMDU3XHUzMDg3PC9ydD48L3J1Ynk+XHUzMDZCPHJ1Ynk+XHU4ODhCPHJ0Plx1MzA3NVx1MzA0Rlx1MzA4RDwvcnQ+PC9ydWJ5Plx1MzA3ODxydWJ5Plx1NTE2NTxydD5cdTMwNDQ8L3J0PjwvcnVieT5cdTMwOENcdTMwOEInLCBpc0NvcnJlY3Q6IGZhbHNlIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0RmVlZGJhY2tIdG1sOlxuICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1MzBEMVx1MzBGQ1x1MzBENVx1MzBBN1x1MzBBRlx1MzBDOFx1RkYwMTwvc3Ryb25nPiA8cnVieT5cdTc1MUY8cnQ+XHUzMDZBXHUzMDdFPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGXHUzMDZFPHJ1Ynk+XHU2QzM0XHU2QzE3PHJ0Plx1MzA3Rlx1MzA1QVx1MzA1MTwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA4OFx1MzA0RjxydWJ5Plx1NTIwNzxydD5cdTMwNEQ8L3J0PjwvcnVieT5cdTMwOEJcdTMwNjhcdTMwMDFcdTMwQjRcdTMwREZcdTMwNENcdTMwNEJcdTMwOEJcdTMwNEZcdTMwNkFcdTMwNjNcdTMwNjY8cnVieT5cdTcxM0NcdTUzNzRcdTcwODk8cnQ+XHUzMDU3XHUzMDg3XHUzMDQ2XHUzMDREXHUzMDgzXHUzMDRGXHUzMDhEPC9ydD48L3J1Ynk+XHUzMDY3XHUzMDgyXHUzMDg0XHUzMDU5XHUzMEE4XHUzMENEXHUzMEVCXHUzMEFFXHUzMEZDXHUzMDgyPHJ1Ynk+XHU3QkMwXHU3RDA0PHJ0Plx1MzA1Qlx1MzA2NFx1MzA4NFx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA2N1x1MzA0RFx1MzA4Qlx1MzA5M1x1MzA2MFx1RkYwMScsXG4gICAgd3JvbmdIaW50SHRtbDpcbiAgICAgICdcdUQ4M0RcdURDQTEgXHUzMEQyXHUzMEYzXHUzMEM4XHVGRjAxPHJ1Ynk+XHU2QzM0PHJ0Plx1MzA3Rlx1MzA1QTwvcnQ+PC9ydWJ5Plx1MzA0Q1x1MzA1Rlx1MzA0Rlx1MzA1NVx1MzA5M1x1MzA2NFx1MzA0NFx1MzA2Nlx1MzA0NFx1MzA4Qlx1MzA2OFx1MzA4Mlx1MzA0OFx1MzA2Qlx1MzA0Rlx1MzA0NFx1MzA4OFx1MzAwMjxydWJ5Plx1NkMzNFx1NkMxNzxydD5cdTMwN0ZcdTMwNUFcdTMwNTE8L3J0PjwvcnVieT5cdTMwOTJcdTMwNjlcdTMwNDZcdTMwNTlcdTMwOEJcdTMwNjhcdTMwNDRcdTMwNDRcdTMwNEJcdTMwNkFcdUZGMUYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX3JlY3ljbGVfZ29vZHMnLFxuICAgIGJhZGdlOiAnXHUyNjdCXHVGRTBGIFx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQlx1MzA2RVx1MzA3Mlx1MzA3Rlx1MzA2NCcsXG4gICAgYmFkZ2VDb2xvcjogJyM1YjlhNmInLFxuICAgIHNwcml0ZUtleTogJ3JlY3ljbGVkX2dvb2RzJyxcbiAgICBxdWVzdGlvbkh0bWw6ICdcdTMwNERcdTMwOENcdTMwNDRcdTMwNkI8cnVieT5cdTk2QzY8cnQ+XHUzMDQyXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDgxXHUzMDVGXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDkyXHUzMEVBXHUzMEI1XHUzMEE0XHUzMEFGXHUzMEVCXHUzMDU5XHUzMDhCXHUzMDY4XHUzMDAxXHUzMDY5XHUzMDkzXHUzMDZBXHUzMDgyXHUzMDZFXHUzMDZCXHUzMDQ2XHUzMDdFXHUzMDhDXHUzMDRCXHUzMDhGXHUzMDhCXHUzMDUzXHUzMDY4XHUzMDRDXHUzMDQyXHUzMDhCXHUzMDRCXHUzMDZBXHVGRjFGJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYScsIGxhYmVsSHRtbDogJ1x1MzA0Mlx1MzA1Rlx1MzA4OVx1MzA1N1x1MzA0NFx1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlx1MzA4NDxydWJ5Plx1NjcwRDxydD5cdTMwNzVcdTMwNEY8L3J0PjwvcnVieT5cdUZGMDhcdTMwRDVcdTMwRUFcdTMwRkNcdTMwQjlcdTMwNkFcdTMwNjlcdUZGMDknLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdiJywgbGFiZWxIdG1sOiAnXHUzMEFDXHUzMEU5XHUzMEI5XHUzMDZFXHUzMEIzXHUzMEMzXHUzMEQ3XHUzMDg0XHUzMDRBXHUzMDU1XHUzMDg5JywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2MnLCBsYWJlbEh0bWw6ICdcdTMwQTJcdTMwRUJcdTMwREZcdTMwNEJcdTMwOTNcdTMwODQ8cnVieT5cdTkyNDQ8cnQ+XHUzMDY2XHUzMDY0PC9ydD48L3J1Ynk+XHUzMDZFXHUzMDZBXHUzMDc5JywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgIF0sXG4gICAgY29ycmVjdEZlZWRiYWNrSHRtbDpcbiAgICAgICdcdUQ4M0NcdURGMUYgPHN0cm9uZz5cdTMwNTlcdTMwNTRcdTMwNDRcdUZGMDFcdTMwNUJcdTMwNDRcdTMwNEJcdTMwNDRcdUZGMDE8L3N0cm9uZz4gXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDZGXHUzMDUzXHUzMDdFXHUzMDRCXHUzMDRGXHUzMDRGXHUzMDYwXHUzMDQ0XHUzMDY2XHUzMDAxXHUzMDQyXHUzMDVGXHUzMDg5XHUzMDU3XHUzMDQ0XHUzMERDXHUzMEM4XHUzMEVCXHUzMDg0XHUzMEQ1XHUzMEVBXHUzMEZDXHUzMEI5XHUzMDAxXHUzMDVGXHUzMDdFXHUzMDU0XHUzMEQxXHUzMEMzXHUzMEFGXHUzMDZBXHUzMDY5XHUzMDZCXHUzMDQ2XHUzMDdFXHUzMDhDXHUzMDRCXHUzMDhGXHUzMDhCXHUzMDkzXHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgICB3cm9uZ0hpbnRIdG1sOlxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwRDJcdTMwRjNcdTMwQzhcdUZGMDFcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUJcdTMwNkZcdTMwRDdcdTMwRTlcdTMwQjlcdTMwQzFcdTMwQzNcdTMwQUZcdTMwNkVcdTMwNkFcdTMwNEJcdTMwN0VcdTMwNjBcdTMwODhcdTMwMDJcdTMwNDJcdTMwNUZcdTMwODlcdTMwNTdcdTMwNDRcdTMwRENcdTMwQzhcdTMwRUJcdTMwODRcdTMwNDJcdTMwNUZcdTMwNUZcdTMwNEJcdTMwNDQ8cnVieT5cdTY3MEQ8cnQ+XHUzMDc1XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDZCXHUzMDZBXHUzMDhCXHUzMDUzXHUzMDY4XHUzMDRDXHUzMDQyXHUzMDhCXHUzMDkzXHUzMDYwXHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9mYWNpbGl0eV9idXJuJyxcbiAgICBiYWRnZTogJ1x1RDgzRFx1REQyNSBcdTUxRTZcdTc0MDZcdTU4MzRcdUZGMUFcdTcxM0NcdTUzNzRcdTY1QkRcdThBMkQnLFxuICAgIGJhZGdlQ29sb3I6ICcjYzI3NDRhJyxcbiAgICBzcHJpdGVLZXk6ICdwbGFzdGljX2JhZycsXG4gICAgcXVlc3Rpb25IdG1sOiAnXHUzMEI0XHUzMERGPHJ1Ynk+XHU1MUU2XHU3NDA2XHU1ODM0PHJ0Plx1MzA1N1x1MzA4N1x1MzA4QVx1MzA1OFx1MzA4N1x1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA2RVx1MzAwQzxydWJ5Plx1NzEzQ1x1NTM3NFx1NzA4OTxydD5cdTMwNTdcdTMwODdcdTMwNDZcdTMwNERcdTMwODNcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT5cdTMwMERcdTMwNjdcdTMwNkZcdTMwMDFcdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREZcdTMwOTJcdTMwNjlcdTMwNDZcdTMwNTdcdTMwNjZcdTMwNDRcdTMwOEJcdTMwNEJcdTMwNkFcdUZGMUYnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdhJywgbGFiZWxIdG1sOiAnPHJ1Ynk+XHU5QUQ4PHJ0Plx1MzA1Rlx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0NDxydWJ5Plx1NkUyOVx1NUVBNjxydD5cdTMwNEFcdTMwOTNcdTMwNjk8L3J0PjwvcnVieT5cdTMwNjdcdTMwODJcdTMwODRcdTMwNTdcdTMwNjZcdTMwMDFcdTMwQjRcdTMwREZcdTMwNkU8cnVieT5cdTkxQ0Y8cnQ+XHUzMDhBXHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDkyXHUzMDUwXHUzMDkzXHUzMDY4PHJ1Ynk+XHU2RTFCPHJ0Plx1MzA3ODwvcnQ+PC9ydWJ5Plx1MzA4OVx1MzA1OScsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICdcdTMwNEE8cnVieT5cdTZDMzQ8cnQ+XHUzMDdGXHUzMDVBPC9ydD48L3J1Ynk+XHUzMDZCXHUzMDY0XHUzMDUxXHUzMDY2XHU1OTI3XHUzMDREXHUzMDRGXHUzMDc1XHUzMDRGXHUzMDg5XHUzMDdFXHUzMDVCXHUzMDhCJywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2MnLCBsYWJlbEh0bWw6ICdcdTMwNURcdTMwNkVcdTMwN0VcdTMwN0U8cnVieT5cdTVDNzE8cnQ+XHUzMDg0XHUzMDdFPC9ydD48L3J1Ynk+XHUzMDZCXHUzMDY0XHUzMDkzXHUzMDY3XHUzMDRBXHUzMDRGJywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgIF0sXG4gICAgY29ycmVjdEZlZWRiYWNrSHRtbDpcbiAgICAgICdcdUQ4M0NcdURGMUYgPHN0cm9uZz5cdTMwODhcdTMwNEZcdTMwNTdcdTMwNjNcdTMwNjZcdTMwOEJcdTMwNkRcdUZGMDE8L3N0cm9uZz4gPHJ1Ynk+XHU3MTNDXHU1Mzc0XHU3MDg5PHJ0Plx1MzA1N1x1MzA4N1x1MzA0Nlx1MzA0RFx1MzA4M1x1MzA0Rlx1MzA4RDwvcnQ+PC9ydWJ5Plx1MzA2Rlx1MzA2OFx1MzA2Nlx1MzA4MjxydWJ5Plx1OUFEODxydD5cdTMwNUZcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDQ8cnVieT5cdTZFMjlcdTVFQTY8cnQ+XHUzMDRBXHUzMDkzXHUzMDY5PC9ydD48L3J1Ynk+XHUzMDY3XHUzMDgyXHUzMDg0XHUzMDU3XHUzMDY2XHUzMEI0XHUzMERGXHUzMDZFPHJ1Ynk+XHU5MUNGPHJ0Plx1MzA4QVx1MzA4N1x1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA5MjxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTdcdTMwMDFcdTMwNTFcdTMwODBcdTMwOEFcdTMwODJcdTMwRDVcdTMwQTNcdTMwRUJcdTMwQkZcdTMwRkNcdTMwNjdcdTMwNERcdTMwOENcdTMwNDRcdTMwNkJcdTMwNTdcdTMwNjZcdTMwNEJcdTMwODk8cnVieT5cdTdBN0E8cnQ+XHUzMDVEXHUzMDg5PC9ydD48L3J1Ynk+XHUzMDc4XHUzMDYwXHUzMDU3XHUzMDY2XHUzMDQ0XHUzMDhCXHUzMDg4XHVGRjAxJyxcbiAgICB3cm9uZ0hpbnRIdG1sOlxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwRDJcdTMwRjNcdTMwQzhcdUZGMDE8cnVieT5cdTcxM0NcdTUzNzRcdTcwODk8cnQ+XHUzMDU3XHUzMDg3XHUzMDQ2XHUzMDREXHUzMDgzXHUzMDRGXHUzMDhEPC9ydD48L3J1Ynk+XHVGRjA4XHUzMDU3XHUzMDg3XHUzMDQ2XHUzMDREXHUzMDgzXHUzMDRGXHUzMDhEXHVGRjA5XHUzMDZGXHUzMDAxXHUzMEI0XHUzMERGXHUzMDkyXHUzMDgyXHUzMDg0XHUzMDU3XHUzMDY2PHJ1Ynk+XHU5MUNGPHJ0Plx1MzA4QVx1MzA4N1x1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA5MjxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTk8cnVieT5cdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDYwXHUzMDg4XHVGRjAxJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9mYWNpbGl0eV9yZWN5Y2xlJyxcbiAgICBiYWRnZTogJ1x1MjY5OVx1RkUwRiBcdTUxRTZcdTc0MDZcdTU4MzRcdUZGMUFcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdTY1QkRcdThBMkQnLFxuICAgIGJhZGdlQ29sb3I6ICcjOGM3NmE4JyxcbiAgICBzcHJpdGVLZXk6ICdjYXJkYm9hcmRfYm94JyxcbiAgICBxdWVzdGlvbkh0bWw6ICdcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUI8cnVieT5cdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDZGXHUzMDUzXHUzMDcwXHUzMDhDXHUzMDVGPHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERlx1MzA2Rlx1MzAwMVx1MzA2OVx1MzA0Nlx1MzA4NFx1MzA2M1x1MzA2Nlx1MzA0Nlx1MzA3RVx1MzA4Q1x1MzA0Qlx1MzA4Rlx1MzA4Qlx1MzA0Qlx1MzA2QVx1RkYxRicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2EnLCBsYWJlbEh0bWw6ICdcdTMwNUNcdTMwOTNcdTMwNzZcdTMwODJcdTMwODRcdTMwNTdcdTMwNjY8cnVieT5cdTcwNzA8cnQ+XHUzMDZGXHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDU3XHUzMDY2XHUzMDU3XHUzMDdFXHUzMDQ2JywgaXNDb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgeyBpZDogJ2InLCBsYWJlbEh0bWw6ICdcdTMwNURcdTMwNkVcdTMwN0VcdTMwN0U8cnVieT5cdTU3MUY8cnQ+XHUzMDY0XHUzMDYxPC9ydD48L3J1Ynk+XHUzMDZFPHJ1Ynk+XHU0RTJEPHJ0Plx1MzA2QVx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA2Qlx1MzA0Nlx1MzA4MVx1MzA2Nlx1MzA1N1x1MzA3RVx1MzA0NicsIGlzQ29ycmVjdDogZmFsc2UgfSxcbiAgICAgIHsgaWQ6ICdjJywgbGFiZWxIdG1sOiAnPHJ1Ynk+XHU3QTJFXHU5ODVFPHJ0Plx1MzA1N1x1MzA4NVx1MzA4Qlx1MzA0NDwvcnQ+PC9ydWJ5Plx1MzA1NFx1MzA2OFx1MzA2QjxydWJ5Plx1OTA3OFx1NTIyNTxydD5cdTMwNUJcdTMwOTNcdTMwNzlcdTMwNjQ8L3J0PjwvcnVieT5cdTMwRkI8cnVieT5cdTUyQTBcdTVERTU8cnQ+XHUzMDRCXHUzMDUzXHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDU3XHUzMDY2XHUzMDAxPHJ1Ynk+XHU2NUIwPHJ0Plx1MzA0Mlx1MzA1Rlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0NDxydWJ5Plx1ODhGRFx1NTRDMTxydD5cdTMwNUJcdTMwNDRcdTMwNzJcdTMwOTM8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTY3NTBcdTY1OTk8cnQ+XHUzMDU2XHUzMDQ0XHUzMDhBXHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDU5XHUzMDhCJywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgXSxcbiAgICBjb3JyZWN0RmVlZGJhY2tIdG1sOlxuICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1MzBBQlx1MzBGM1x1MzBEQVx1MzBBRFx1RkYwMTwvc3Ryb25nPiBcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUI8cnVieT5cdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDY3PHJ1Ynk+XHU5MDc4XHU1MjI1PHJ0Plx1MzA1Qlx1MzA5M1x1MzA3OVx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzBGQjxydWJ5Plx1NTJBMFx1NURFNTxydD5cdTMwNEJcdTMwNTNcdTMwNDY8L3J0PjwvcnVieT5cdTMwNTVcdTMwOENcdTMwNUY8cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGXHUzMDRDXHUzMDAxXHUzMDdDXHUzMDRGXHUzMDVGXHUzMDYxXHUzMDZFXHUzMDRGXHUzMDg5XHUzMDU3XHUzMDkyXHUzMDU1XHUzMDU1XHUzMDQ4XHUzMDhCPHJ1Ynk+XHU2NUIwPHJ0Plx1MzA0Mlx1MzA1Rlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0NDxydWJ5Plx1ODhGRFx1NTRDMTxydD5cdTMwNUJcdTMwNDRcdTMwNzJcdTMwOTM8L3J0PjwvcnVieT5cdTMwNkJcdTMwNDZcdTMwN0VcdTMwOENcdTMwNEJcdTMwOEZcdTMwOEJcdTMwOTNcdTMwNjBcdTMwNkRcdUZGMDEnLFxuICAgIHdyb25nSGludEh0bWw6XG4gICAgICAnXHVEODNEXHVEQ0ExIFx1MzBEMlx1MzBGM1x1MzBDOFx1RkYwMVx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQjxydWJ5Plx1NjVCRFx1OEEyRDxydD5cdTMwNTdcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNjdcdTMwNkZcdTMwMDE8cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGXHUzMDkyXHUzMDhGXHUzMDUxXHUzMDY2PHJ1Ynk+XHU2NUIwPHJ0Plx1MzA0Mlx1MzA1Rlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0NFx1MzA4Mlx1MzA2RVx1MzA2RTxydWJ5Plx1Njc1MFx1NjU5OTxydD5cdTMwNTZcdTMwNDRcdTMwOEFcdTMwODdcdTMwNDY8L3J0PjwvcnVieT5cdTMwNkJcdTMwNTlcdTMwOEJcdTMwODhcdUZGMDEnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBCR19QQVRIUywgU1BSSVRFX1BBVEhTIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IFNjcmVlbklkLCBTb3J0Q2F0ZWdvcnkgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNoYXBlOiAnc3RhcicgfCAnY2lyY2xlJyB8ICdjb25mZXR0aScgfCAnc21va2UnIHwgJ2J1YmJsZScgfCAnc3BhcmsnIHwgJ2xlYWYnO1xuICByb3Q6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmluZ0VmZmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmx5aW5nSXRlbSB7XG4gIHNwcml0ZUtleTogc3RyaW5nO1xuICBzdGFydFg6IG51bWJlcjtcbiAgc3RhcnRZOiBudW1iZXI7XG4gIHRhcmdldFg6IG51bWJlcjtcbiAgdGFyZ2V0WTogbnVtYmVyO1xuICBwcm9ncmVzczogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICByYWluYm93VHJhaWw6IGJvb2xlYW47XG4gIHRyYWlsQWNjdW06IG51bWJlcjtcbiAgb25BcnJpdmU/OiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdUZXh0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHRleHQ6IHN0cmluZztcbiAgY29sb3I6IHN0cmluZztcbiAgc2NhbGU6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDbG91ZFB1ZmYge1xuICB4OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgMC4uMS4zXG4gIHk6IG51bWJlcjsgLy8gbm9ybWFsaXplZCAwLi4wLjM1XG4gIHNjYWxlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29udmV5b3JWaXN1YWxTdGF0ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgbW9kZTogJ3NvcnQnIHwgJ3Byb2Nlc3MnO1xuICBjdXJyZW50U3ByaXRlS2V5OiBzdHJpbmcgfCBudWxsO1xuICBuZXh0U3ByaXRlS2V5OiBzdHJpbmcgfCBudWxsO1xuICBpdGVtWDogbnVtYmVyOyAvLyBub3JtYWxpemVkIDAuMTQuLjAuNzggcmlkaW5nIGFsb25nIGJlbHQgaW4gc29ydCBtb2RlXG4gIGl0ZW1TdGF0ZTogJ3JpZGluZycgfCAnc3RvcHBlZCcgfCAnbG9vcGluZyc7XG4gIHN0b3BQYXVzZVRpbWVyOiBudW1iZXI7XG4gIHN0b3BwZXJCb3VuY2U6IG51bWJlcjtcbiAgaXRlbUVudGVyUHJvZ3Jlc3M6IG51bWJlcjsgLy8gMCAtPiAxIHNsaWRpbmcgb250byBjZW50ZXIgKHByb2Nlc3MgbW9kZSlcbiAgc2hha2VUaW1lcjogbnVtYmVyO1xuICBjb21ibzogbnVtYmVyO1xuICByZXNvdXJjZXNDb2xsZWN0ZWQ6IG51bWJlcjtcbiAgY2xlYW5lZFNwYXJrbGU6IGJvb2xlYW47XG4gIHByb2Nlc3NFZmZlY3Q6IG51bGwgfCB7XG4gICAga2luZDogJ2luY2luZXJhdGUnIHwgJ3JlY3ljbGUnO1xuICAgIHRpbWVyOiBudW1iZXI7XG4gICAgZHVyYXRpb246IG51bWJlcjtcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQZXRQcmVwVmlzdWFsU3RhdGUge1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIGJvdHRsZUluZGV4OiBudW1iZXI7IC8vIDAuLjJcbiAgc3RlcDogMCB8IDEgfCAyIHwgMyB8IDQ7IC8vIDA9Y2FwLCAxPWxhYmVsLCAyPXJpbnNlJnNoYWtlLCAzPXNxdWFzaCwgND1kb25lXG4gIGNhcFRhcHM6IG51bWJlcjtcbiAgY2FwTWF4VGFwczogbnVtYmVyO1xuICBjYXBTcGluVmlzdWFsOiBudW1iZXI7XG4gIGNhcEZseVByb2dyZXNzOiBudW1iZXI7XG4gIGxhYmVsVGFwczogbnVtYmVyO1xuICBsYWJlbE1heFRhcHM6IG51bWJlcjtcbiAgbGFiZWxQZWVsVmlzdWFsOiBudW1iZXI7XG4gIGxhYmVsRmx5UHJvZ3Jlc3M6IG51bWJlcjtcbiAgd2F0ZXJQb3VyZWQ6IGJvb2xlYW47XG4gIHdhdGVyTGV2ZWw6IG51bWJlcjtcbiAgd2F0ZXJQb3VyVGltZXI6IG51bWJlcjtcbiAgY2xlYW5NZXRlcjogbnVtYmVyOyAvLyAwLi4xMDBcbiAgY2xlYW5WaXN1YWw6IG51bWJlcjtcbiAgc2hha2VJbXB1bHNlOiBudW1iZXI7XG4gIHNoYWtlRGlyOiBudW1iZXI7XG4gIHNxdWFzaFRhcHM6IG51bWJlcjtcbiAgc3F1YXNoTWF4VGFwczogbnVtYmVyO1xuICBzcXVhc2hWaXN1YWw6IG51bWJlcjtcbiAgd2lnZ2xlVGltZXI6IG51bWJlcjtcbiAgZW50ZXJQcm9ncmVzczogbnVtYmVyO1xuICBleGl0UHJvZ3Jlc3M6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDcmFuZVBpdEl0ZW0ge1xuICBpZDogbnVtYmVyO1xuICBzcHJpdGVLZXk6IHN0cmluZztcbiAgY2F0ZWdvcnk6IFNvcnRDYXRlZ29yeTtcbiAgbmFtZUh0bWw6IHN0cmluZztcbiAgaGludEh0bWw6IHN0cmluZztcbiAgbng6IG51bWJlcjsgLy8gMC4yMi4uMC43OFxuICBwaGFzZTogbnVtYmVyO1xuICBjb2xsZWN0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ3JhbmVWaXN1YWxTdGF0ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgcGhhc2U6ICdhaW0nIHwgJ2Ryb3AnIHwgJ2xpZnQnIHwgJ2Nob29zZScgfCAnZGVsaXZlcicgfCAnZG9uZSc7XG4gIHRyb2xsZXlYOiBudW1iZXI7IC8vIDAuMjAuLjAuODBcbiAgdHJvbGxleURpcjogbnVtYmVyOyAvLyAxIG9yIC0xXG4gIGRyb3BEZXB0aDogbnVtYmVyOyAvLyAwLi4xXG4gIGNsYXdPcGVuOiBudW1iZXI7IC8vIDAgY2xvc2VkIC4uIDEgb3BlblxuICBoZWxkSXRlbTogQ3JhbmVQaXRJdGVtIHwgbnVsbDtcbiAgdGFyZ2V0Q2h1dGU6IFNvcnRDYXRlZ29yeSB8IG51bGw7XG4gIHdvYmJsZVRpbWVyOiBudW1iZXI7XG4gIHBpdEl0ZW1zOiBDcmFuZVBpdEl0ZW1bXTtcbn1cblxuY29uc3QgUkFJTkJPV19DT0xPUlMgPSBbJyNkNDgzN2QnLCAnI2RkYTA2ZScsICcjZGZjNDc0JywgJyM3ZGIzODknLCAnIzc5YWVjNCcsICcjYTM4Y2I4J107XG5cbmV4cG9ydCBjbGFzcyBDYW52YXNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBpbWFnZXMgPSBuZXcgTWFwPHN0cmluZywgSFRNTEltYWdlRWxlbWVudD4oKTtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGJnUmVjdCA9IHsgb3g6IDAsIG95OiAwLCBkcmF3VzogMTI4MCwgZHJhd0g6IDcyMCB9O1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIGJlbHRPZmZzZXQgPSAwO1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuSWQgPSAndGl0bGUnO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJpbmdzOiBSaW5nRWZmZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSBmbHlpbmdJdGVtczogRmx5aW5nSXRlbVtdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdUZXh0czogRmxvYXRpbmdUZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBjbG91ZHM6IENsb3VkUHVmZltdID0gW1xuICAgIHsgeDogMC4xNCwgeTogMC4xMywgc2NhbGU6IDAuOTUsIHNwZWVkOiAwLjAxMiwgcGhhc2U6IDAuNCB9LFxuICAgIHsgeDogMC41MiwgeTogMC4wOSwgc2NhbGU6IDEuMTUsIHNwZWVkOiAwLjAwOSwgcGhhc2U6IDIuMSB9LFxuICAgIHsgeDogMC44NiwgeTogMC4xNywgc2NhbGU6IDAuODIsIHNwZWVkOiAwLjAxNSwgcGhhc2U6IDQuMCB9LFxuICBdO1xuICBwcml2YXRlIGNoaW1uZXlUaW1lciA9IDA7XG4gIHByaXZhdGUgZnVybmFjZUVtYmVyVGltZXIgPSAwO1xuICBwcml2YXRlIGZldmVyU3RhclRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjb25mZXR0aVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjZWxlYnJhdGVDb25mZXR0aSA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIExpdmVseSByZWFjdGl2ZSB0aW1lcnNcbiAgcHJpdmF0ZSBhcm1Td2luZ0xlZnQgPSAwO1xuICBwcml2YXRlIGFybVN3aW5nUmlnaHQgPSAwO1xuICBwcml2YXRlIHJldXNlTWFnaWNUaW1lciA9IDA7XG4gIHByaXZhdGUgaG90c3BvdEZsYXNoOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBjb2xvcjogc3RyaW5nOyB0aW1lcjogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG9uU3RvcHBlckJvdW5jZT86ICgpID0+IHZvaWQ7XG5cbiAgcHVibGljIGNvbnZleW9yOiBDb252ZXlvclZpc3VhbFN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgbW9kZTogJ3NvcnQnLFxuICAgIGN1cnJlbnRTcHJpdGVLZXk6IG51bGwsXG4gICAgbmV4dFNwcml0ZUtleTogbnVsbCxcbiAgICBpdGVtWDogMC4xOCxcbiAgICBpdGVtU3RhdGU6ICdyaWRpbmcnLFxuICAgIHN0b3BQYXVzZVRpbWVyOiAwLFxuICAgIHN0b3BwZXJCb3VuY2U6IDAsXG4gICAgaXRlbUVudGVyUHJvZ3Jlc3M6IDEsXG4gICAgc2hha2VUaW1lcjogMCxcbiAgICBjb21ibzogMCxcbiAgICByZXNvdXJjZXNDb2xsZWN0ZWQ6IDAsXG4gICAgY2xlYW5lZFNwYXJrbGU6IGZhbHNlLFxuICAgIHByb2Nlc3NFZmZlY3Q6IG51bGwsXG4gIH07XG5cbiAgcHVibGljIHBldFByZXA6IFBldFByZXBWaXN1YWxTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIGJvdHRsZUluZGV4OiAwLFxuICAgIHN0ZXA6IDAsXG4gICAgY2FwVGFwczogMCxcbiAgICBjYXBNYXhUYXBzOiAzLFxuICAgIGNhcFNwaW5WaXN1YWw6IDAsXG4gICAgY2FwRmx5UHJvZ3Jlc3M6IDAsXG4gICAgbGFiZWxUYXBzOiAwLFxuICAgIGxhYmVsTWF4VGFwczogMyxcbiAgICBsYWJlbFBlZWxWaXN1YWw6IDAsXG4gICAgbGFiZWxGbHlQcm9ncmVzczogMCxcbiAgICB3YXRlclBvdXJlZDogZmFsc2UsXG4gICAgd2F0ZXJMZXZlbDogMCxcbiAgICB3YXRlclBvdXJUaW1lcjogMCxcbiAgICBjbGVhbk1ldGVyOiAwLFxuICAgIGNsZWFuVmlzdWFsOiAwLFxuICAgIHNoYWtlSW1wdWxzZTogMCxcbiAgICBzaGFrZURpcjogMSxcbiAgICBzcXVhc2hUYXBzOiAwLFxuICAgIHNxdWFzaE1heFRhcHM6IDIsXG4gICAgc3F1YXNoVmlzdWFsOiAwLFxuICAgIHdpZ2dsZVRpbWVyOiAwLFxuICAgIGVudGVyUHJvZ3Jlc3M6IDEsXG4gICAgZXhpdFByb2dyZXNzOiAwLFxuICB9O1xuXG4gIHB1YmxpYyBjcmFuZTogQ3JhbmVWaXN1YWxTdGF0ZSA9IHtcbiAgICBhY3RpdmU6IGZhbHNlLFxuICAgIHBoYXNlOiAnYWltJyxcbiAgICB0cm9sbGV5WDogMC41LFxuICAgIHRyb2xsZXlEaXI6IDEsXG4gICAgZHJvcERlcHRoOiAwLFxuICAgIGNsYXdPcGVuOiAwLjc1LFxuICAgIGhlbGRJdGVtOiBudWxsLFxuICAgIHRhcmdldENodXRlOiBudWxsLFxuICAgIHdvYmJsZVRpbWVyOiAwLFxuICAgIHBpdEl0ZW1zOiBbXSxcbiAgfTtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5wcmVsb2FkSW1hZ2VzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkSW1hZ2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvYWRNYXAgPSAoZW50cmllczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiwgcHJlZml4OiBzdHJpbmcpID0+IHtcbiAgICAgIGZvciAoY29uc3QgW2tleSwgc3JjXSBvZiBPYmplY3QuZW50cmllcyhlbnRyaWVzKSkge1xuICAgICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgaW1nLnNyYyA9IHNyYztcbiAgICAgICAgdGhpcy5pbWFnZXMuc2V0KGAke3ByZWZpeH06JHtrZXl9YCwgaW1nKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGxvYWRNYXAoQkdfUEFUSFMsICdiZycpO1xuICAgIGxvYWRNYXAoU1BSSVRFX1BBVEhTLCAnc3ByaXRlJyk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplID0gKCk6IHZvaWQgPT4ge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICB0aGlzLmhlaWdodCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGguZmxvb3IodGhpcy53aWR0aCAqIGRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIGRwcik7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfTtcblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogU2NyZWVuSWQpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHNjcmVlbjtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgICB0aGlzLmNlbGVicmF0ZUNvbmZldHRpID0gc2NyZWVuID09PSAnZ29hbCc7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ21pc3Npb24zJyAmJiBzY3JlZW4gIT09ICdtaXNzaW9uNCcgJiYgc2NyZWVuICE9PSAnbWlzc2lvbjUnKSB7XG4gICAgICB0aGlzLmNvbnZleW9yLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5jb252ZXlvci5jdXJyZW50U3ByaXRlS2V5ID0gbnVsbDtcbiAgICAgIHRoaXMuY29udmV5b3IucHJvY2Vzc0VmZmVjdCA9IG51bGw7XG4gICAgfVxuICAgIGlmIChzY3JlZW4gIT09ICdtaW5pZ2FtZV9wZXQnKSB7XG4gICAgICB0aGlzLnBldFByZXAuYWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICAgIGlmIChzY3JlZW4gIT09ICdtaW5pZ2FtZV9jcmFuZScpIHtcbiAgICAgIHRoaXMuY3JhbmUuYWN0aXZlID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blJpbmcobng6IG51bWJlciwgbnk6IG51bWJlciwgY29sb3IgPSAnI2RmYzQ3NCcsIG1heFJhZGl1cyA9IDg1KTogdm9pZCB7XG4gICAgdGhpcy5yaW5ncy5wdXNoKHtcbiAgICAgIHg6IG54ICogdGhpcy53aWR0aCxcbiAgICAgIHk6IG55ICogdGhpcy5oZWlnaHQsXG4gICAgICByYWRpdXM6IDEyLFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAgY29sb3IsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMC40OCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blRhcEJ1cnN0KGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbnggPSBjbGllbnRYIC8gTWF0aC5tYXgoMSwgdGhpcy53aWR0aCk7XG4gICAgY29uc3QgbnkgPSBjbGllbnRZIC8gTWF0aC5tYXgoMSwgdGhpcy5oZWlnaHQpO1xuICAgIHRoaXMuc3Bhd25SaW5nKG54LCBueSwgJyNlNWNmOGUnLCA0NCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyA2ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZWVkID0gNTUgKyBNYXRoLnJhbmRvbSgpICogNzU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogY2xpZW50WCxcbiAgICAgICAgeTogY2xpZW50WSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyMCxcbiAgICAgICAgc2l6ZTogNSArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcjogUkFJTkJPV19DT0xPUlNbaSAlIFJBSU5CT1dfQ09MT1JTLmxlbmd0aF0sXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMzYgKyBNYXRoLnJhbmRvbSgpICogMC4xOCxcbiAgICAgICAgc2hhcGU6ICdzdGFyJyxcbiAgICAgICAgcm90OiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHZyb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25TdGFycyhueDogbnVtYmVyLCBueTogbnVtYmVyLCBjb3VudCA9IDE4LCByYWluYm93ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IG54ICogdGhpcy53aWR0aDtcbiAgICBjb25zdCBjeSA9IG55ICogdGhpcy5oZWlnaHQ7XG4gICAgdGhpcy5zcGF3blJpbmcobngsIG55LCByYWluYm93ID8gJyM3NGIwODInIDogJyNkZmM0NzQnLCByYWluYm93ID8gOTYgOiA2OCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ7XG4gICAgICBjb25zdCBzcGVlZCA9IDk1ICsgTWF0aC5yYW5kb20oKSAqIDIwMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gNDgsXG4gICAgICAgIHNpemU6IDggKyBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgIGNvbG9yOiByYWluYm93XG4gICAgICAgICAgPyBSQUlOQk9XX0NPTE9SU1tpICUgUkFJTkJPV19DT0xPUlMubGVuZ3RoXVxuICAgICAgICAgIDogaSAlIDIgPT09IDBcbiAgICAgICAgICAgID8gJyNlNWNmOGUnXG4gICAgICAgICAgICA6ICcjN2RiMzg5JyxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICAgIHNoYXBlOiAnc3RhcicsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduQnViYmxlcyhueDogbnVtYmVyLCBueTogbnVtYmVyLCBjb3VudCA9IDE2KTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSBueCAqIHRoaXMud2lkdGg7XG4gICAgY29uc3QgY3kgPSBueSAqIHRoaXMuaGVpZ2h0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTAsXG4gICAgICAgIHk6IGN5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjAsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3MCxcbiAgICAgICAgdnk6IC03MCAtIE1hdGgucmFuZG9tKCkgKiAxMTAsXG4gICAgICAgIHNpemU6IDcgKyBNYXRoLnJhbmRvbSgpICogMTEsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/ICcjYThkMWRmJyA6ICcjZmFmN2YwJyxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIHNoYXBlOiAnYnViYmxlJyxcbiAgICAgICAgcm90OiAwLFxuICAgICAgICB2cm90OiAwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJIb3RzcG90RWZmZWN0KGhvdHNwb3RJZDogc3RyaW5nLCBueDogbnVtYmVyLCBueTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JNYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gICAgICBzb2xhcjogJyNkZmM0NzQnLFxuICAgICAgY2hpbW5leTogJyM5ZWM0ZDQnLFxuICAgICAgZW50cmFuY2U6ICcjN2RiMzg5JyxcbiAgICAgIGFpcl9waXBlOiAnIzc5YWVjNCcsXG4gICAgICBmdXJuYWNlX3dpbmRvdzogJyNkODhjNTYnLFxuICAgICAgcmVjeWNsZV9wcmVzczogJyM1YjlhNmInLFxuICAgIH07XG4gICAgY29uc3QgY29sID0gY29sb3JNYXBbaG90c3BvdElkXSA/PyAnI2RmYzQ3NCc7XG4gICAgdGhpcy5ob3RzcG90Rmxhc2ggPSB7XG4gICAgICB4OiBueCAqIHRoaXMud2lkdGgsXG4gICAgICB5OiBueSAqIHRoaXMuaGVpZ2h0LFxuICAgICAgY29sb3I6IGNvbCxcbiAgICAgIHRpbWVyOiAwLjc1LFxuICAgIH07XG4gICAgdGhpcy5zcGF3blJpbmcobngsIG55LCBjb2wsIDEwNSk7XG4gICAgdGhpcy5zcGF3blN0YXJzKG54LCBueSwgMTYsIHRydWUpO1xuICAgIGlmIChob3RzcG90SWQgPT09ICdjaGltbmV5JyB8fCBob3RzcG90SWQgPT09ICdhaXJfcGlwZScpIHtcbiAgICAgIHRoaXMuc3Bhd25CdWJibGVzKG54LCBueSwgMTApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUmV1c2VNYWdpYygpOiB2b2lkIHtcbiAgICB0aGlzLnJldXNlTWFnaWNUaW1lciA9IDEuNDtcbiAgICB0aGlzLnNwYXduUmluZygwLjUsIDAuNSwgJyNkZmM0NzQnLCAxNTApO1xuICAgIHRoaXMuc3Bhd25SaW5nKDAuNSwgMC41LCAnIzdkYjM4OScsIDExMCk7XG4gICAgdGhpcy5zcGF3blN0YXJzKDAuNSwgMC41LCAyNCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNvcnRpbmdBcm0oc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0Jyk6IHZvaWQge1xuICAgIGlmIChzaWRlID09PSAnbGVmdCcpIHtcbiAgICAgIHRoaXMuYXJtU3dpbmdMZWZ0ID0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hcm1Td2luZ1JpZ2h0ID0gMTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25Db25mZXR0aUJ1cnN0KGNvdW50ID0gNDUpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aCxcbiAgICAgICAgeTogLTEwIC0gTWF0aC5yYW5kb20oKSAqIDgwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTIwLFxuICAgICAgICB2eTogMTEwICsgTWF0aC5yYW5kb20oKSAqIDE2MCxcbiAgICAgICAgc2l6ZTogNyArIE1hdGgucmFuZG9tKCkgKiA3LFxuICAgICAgICBjb2xvcjogUkFJTkJPV19DT0xPUlNbaSAlIFJBSU5CT1dfQ09MT1JTLmxlbmd0aF0sXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAxLjQsXG4gICAgICAgIHNoYXBlOiAnY29uZmV0dGknLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdnJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkZsb2F0aW5nVGV4dChcbiAgICBueDogbnVtYmVyLFxuICAgIG55OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGNvbG9yID0gJyNjNDc4NDInLFxuICAgIHNjYWxlID0gMVxuICApOiB2b2lkIHtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7XG4gICAgICB4OiBueCAqIHRoaXMud2lkdGgsXG4gICAgICB5OiBueSAqIHRoaXMuaGVpZ2h0LFxuICAgICAgdnk6IC01NixcbiAgICAgIHRleHQsXG4gICAgICBjb2xvcixcbiAgICAgIHNjYWxlLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuOTUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoRmx5aW5nSXRlbShcbiAgICBzcHJpdGVLZXk6IHN0cmluZyxcbiAgICB0YXJnZXROeDogbnVtYmVyLFxuICAgIHRhcmdldE55OiBudW1iZXIsXG4gICAgb25BcnJpdmU/OiAoKSA9PiB2b2lkLFxuICAgIHN0YXJ0TnggPSAwLjUsXG4gICAgc3RhcnROeSA9IDAuNDZcbiAgKTogdm9pZCB7XG4gICAgdGhpcy50cmlnZ2VyU29ydGluZ0FybSh0YXJnZXROeCA8IDAuNSA/ICdsZWZ0JyA6ICdyaWdodCcpO1xuICAgIHRoaXMuZmx5aW5nSXRlbXMucHVzaCh7XG4gICAgICBzcHJpdGVLZXksXG4gICAgICBzdGFydFg6IHRoaXMud2lkdGggKiBzdGFydE54LFxuICAgICAgc3RhcnRZOiB0aGlzLmhlaWdodCAqIHN0YXJ0TnksXG4gICAgICB0YXJnZXRYOiB0aGlzLndpZHRoICogdGFyZ2V0TngsXG4gICAgICB0YXJnZXRZOiB0aGlzLmhlaWdodCAqIHRhcmdldE55LFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICBkdXJhdGlvbjogMC40NCxcbiAgICAgIHJhaW5ib3dUcmFpbDogdGhpcy5jb252ZXlvci5jb21ibyA+PSAyLFxuICAgICAgdHJhaWxBY2N1bTogMCxcbiAgICAgIG9uQXJyaXZlLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJQcm9jZXNzRWZmZWN0KGtpbmQ6ICdpbmNpbmVyYXRlJyB8ICdyZWN5Y2xlJyk6IHZvaWQge1xuICAgIHRoaXMuY29udmV5b3IucHJvY2Vzc0VmZmVjdCA9IHtcbiAgICAgIGtpbmQsXG4gICAgICB0aW1lcjogMCxcbiAgICAgIGR1cmF0aW9uOiAxLjgsXG4gICAgfTtcbiAgICBpZiAoa2luZCA9PT0gJ2luY2luZXJhdGUnKSB7XG4gICAgICB0aGlzLnNwYXduUmluZygwLjIyLCAwLjQ4LCAnI2Q4OGM1NicsIDExMCk7XG4gICAgICB0aGlzLnNwYXduU3RhcnMoMC4yMiwgMC40OCwgMTYsIGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zcGF3blJpbmcoMC43OCwgMC40OCwgJyM3ZGIzODknLCAxMjApO1xuICAgICAgdGhpcy5zcGF3blN0YXJzKDAuNzgsIDAuNDgsIDIwLCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZDtcblxuICAgIC8vIENsb3VkcyBkcmlmdFxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNsb3Vkcykge1xuICAgICAgYy54ICs9IGMuc3BlZWQgKiBjbGFtcGVkO1xuICAgICAgaWYgKGMueCA+IDEuMikgYy54ID0gLTAuMjtcbiAgICB9XG5cbiAgICAvLyBBcm0gc3dpbmcgZGVjYXlcbiAgICBpZiAodGhpcy5hcm1Td2luZ0xlZnQgPiAwKSB0aGlzLmFybVN3aW5nTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMuYXJtU3dpbmdMZWZ0IC0gY2xhbXBlZCAqIDIuMik7XG4gICAgaWYgKHRoaXMuYXJtU3dpbmdSaWdodCA+IDApIHRoaXMuYXJtU3dpbmdSaWdodCA9IE1hdGgubWF4KDAsIHRoaXMuYXJtU3dpbmdSaWdodCAtIGNsYW1wZWQgKiAyLjIpO1xuICAgIGlmICh0aGlzLnJldXNlTWFnaWNUaW1lciA+IDApIHRoaXMucmV1c2VNYWdpY1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5yZXVzZU1hZ2ljVGltZXIgLSBjbGFtcGVkKTtcbiAgICBpZiAodGhpcy5ob3RzcG90Rmxhc2gpIHtcbiAgICAgIHRoaXMuaG90c3BvdEZsYXNoLnRpbWVyIC09IGNsYW1wZWQ7XG4gICAgICBpZiAodGhpcy5ob3RzcG90Rmxhc2gudGltZXIgPD0gMCkgdGhpcy5ob3RzcG90Rmxhc2ggPSBudWxsO1xuICAgIH1cblxuICAgIC8vIFNjZW5lLXNwZWNpZmljIGFtYmllbnQgcGFydGljbGUgc3Bhd25lcnNcbiAgICBjb25zdCBiZ0tleSA9IHRoaXMuZ2V0QmdLZXlGb3JTY3JlZW4oKTtcbiAgICBpZiAoYmdLZXkgPT09ICdmYWNpbGl0eScpIHtcbiAgICAgIHRoaXMuY2hpbW5leVRpbWVyICs9IGNsYW1wZWQ7XG4gICAgICBpZiAodGhpcy5jaGltbmV5VGltZXIgPiAwLjU1KSB7XG4gICAgICAgIHRoaXMuY2hpbW5leVRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuYmdUb1NjcmVlbigwLjY0MiwgMC4yMSk7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IHAueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICAgIHk6IHAueSxcbiAgICAgICAgICB2eDogMTQgKyBNYXRoLnJhbmRvbSgpICogMTYsXG4gICAgICAgICAgdnk6IC0yNiAtIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgICBzaXplOiAxNCArIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgICBjb2xvcjogJ3JnYmEoMjUwLCAyNDcsIDI0MCwgMC43OCknLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMi42LFxuICAgICAgICAgIHNoYXBlOiAnc21va2UnLFxuICAgICAgICAgIHJvdDogMCxcbiAgICAgICAgICB2cm90OiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGJnS2V5ID09PSAncHJvY2Vzc2luZycpIHtcbiAgICAgIHRoaXMuZnVybmFjZUVtYmVyVGltZXIgKz0gY2xhbXBlZDtcbiAgICAgIGlmICh0aGlzLmZ1cm5hY2VFbWJlclRpbWVyID4gMC4zNCkge1xuICAgICAgICB0aGlzLmZ1cm5hY2VFbWJlclRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuYmdUb1NjcmVlbigwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMSwgMC41NSk7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IGYueCxcbiAgICAgICAgICB5OiBmLnksXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgICAgIHZ5OiAtMzYgLSBNYXRoLnJhbmRvbSgpICogMjgsXG4gICAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40ID8gJyNlNWNmOGUnIDogJyNkODkyNWUnLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgICBzaGFwZTogJ3NwYXJrJyxcbiAgICAgICAgICByb3Q6IDAsXG4gICAgICAgICAgdnJvdDogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29udmV5b3IgdXBkYXRlc1xuICAgIGlmICh0aGlzLmNvbnZleW9yLmFjdGl2ZSkge1xuICAgICAgY29uc3QgaXNGZXZlciA9IHRoaXMuY29udmV5b3IuY29tYm8gPj0gMztcbiAgICAgIGNvbnN0IGJlbHRQeFNwZWVkID0gaXNGZXZlciA/IDE2NSA6IHRoaXMuY29udmV5b3IuY29tYm8gPj0gMiA/IDEyOCA6IDk2O1xuICAgICAgY29uc3QgaXNTdG9wcGVkID0gdGhpcy5jb252ZXlvci5tb2RlID09PSAnc29ydCcgJiYgdGhpcy5jb252ZXlvci5pdGVtU3RhdGUgPT09ICdzdG9wcGVkJztcbiAgICAgIGlmICghaXNTdG9wcGVkKSB7XG4gICAgICAgIHRoaXMuYmVsdE9mZnNldCA9ICh0aGlzLmJlbHRPZmZzZXQgKyBiZWx0UHhTcGVlZCAqIGNsYW1wZWQpICUgNDg7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmNvbnZleW9yLnN0b3BwZXJCb3VuY2UgPiAwKSB7XG4gICAgICAgIHRoaXMuY29udmV5b3Iuc3RvcHBlckJvdW5jZSA9IE1hdGgubWF4KDAsIHRoaXMuY29udmV5b3Iuc3RvcHBlckJvdW5jZSAtIGNsYW1wZWQgKiAyLjQpO1xuICAgICAgfVxuXG4gICAgICAvLyBBY3RpdmUgcmlkaW5nIG1vdmVtZW50IGluIHNvcnQgbW9kZSAoTWlzc2lvbnMgMyAmIDQpXG4gICAgICBpZiAodGhpcy5jb252ZXlvci5tb2RlID09PSAnc29ydCcgJiYgdGhpcy5jb252ZXlvci5jdXJyZW50U3ByaXRlS2V5KSB7XG4gICAgICAgIGNvbnN0IGJlbHRTcGFuID0gTWF0aC5tYXgoMzAwLCB0aGlzLndpZHRoICogMC44OCk7XG4gICAgICAgIGNvbnN0IG5vcm1TcGVlZCA9IChiZWx0UHhTcGVlZCAqIDAuODIpIC8gYmVsdFNwYW47XG4gICAgICAgIGlmICh0aGlzLmNvbnZleW9yLml0ZW1TdGF0ZSA9PT0gJ3JpZGluZycpIHtcbiAgICAgICAgICB0aGlzLmNvbnZleW9yLml0ZW1YICs9IG5vcm1TcGVlZCAqIGNsYW1wZWQ7XG4gICAgICAgICAgaWYgKHRoaXMuY29udmV5b3IuaXRlbVggPj0gMC43Nykge1xuICAgICAgICAgICAgdGhpcy5jb252ZXlvci5pdGVtWCA9IDAuNzc7XG4gICAgICAgICAgICB0aGlzLmNvbnZleW9yLml0ZW1TdGF0ZSA9ICdzdG9wcGVkJztcbiAgICAgICAgICAgIHRoaXMuY29udmV5b3Iuc3RvcFBhdXNlVGltZXIgPSAxLjI1O1xuICAgICAgICAgICAgdGhpcy5jb252ZXlvci5zdG9wcGVyQm91bmNlID0gMTtcbiAgICAgICAgICAgIHRoaXMub25TdG9wcGVyQm91bmNlPy4oKTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoMC43NywgMC4zNywgJ1x1MzA3RFx1MzA4OFx1MzA5M1x1RkYwMScsICcjYzQ3ODQyJywgMC45NSk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuY29udmV5b3IuaXRlbVN0YXRlID09PSAnc3RvcHBlZCcpIHtcbiAgICAgICAgICB0aGlzLmNvbnZleW9yLnN0b3BQYXVzZVRpbWVyIC09IGNsYW1wZWQ7XG4gICAgICAgICAgaWYgKHRoaXMuY29udmV5b3Iuc3RvcFBhdXNlVGltZXIgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5jb252ZXlvci5pdGVtU3RhdGUgPSAnbG9vcGluZyc7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuY29udmV5b3IuaXRlbVN0YXRlID09PSAnbG9vcGluZycpIHtcbiAgICAgICAgICAvLyBHZW50bHkgZ2xpZGUgYmFjayB0byB0aGUgc3RhcnQgb2YgdGhlIGJlbHQgKHplcm8gcGVuYWx0eSEpXG4gICAgICAgICAgdGhpcy5jb252ZXlvci5pdGVtWCAtPSBjbGFtcGVkICogMC43MjtcbiAgICAgICAgICBpZiAodGhpcy5jb252ZXlvci5pdGVtWCA8PSAwLjE2KSB7XG4gICAgICAgICAgICB0aGlzLmNvbnZleW9yLml0ZW1YID0gMC4xNjtcbiAgICAgICAgICAgIHRoaXMuY29udmV5b3IuaXRlbVN0YXRlID0gJ3JpZGluZyc7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY29udmV5b3IuaXRlbUVudGVyUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIHRoaXMuY29udmV5b3IuaXRlbUVudGVyUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLmNvbnZleW9yLml0ZW1FbnRlclByb2dyZXNzICsgY2xhbXBlZCAqIDIuOSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWVyaW5nIGZldmVyIHN0YXJzIHJpc2luZyBhcm91bmQgYmVsdCB3aGVuIGNvbWJvID49IDNcbiAgICAgIGlmIChpc0ZldmVyICYmIHRoaXMuY29udmV5b3IubW9kZSA9PT0gJ3NvcnQnKSB7XG4gICAgICAgIHRoaXMuZmV2ZXJTdGFyVGltZXIgKz0gY2xhbXBlZDtcbiAgICAgICAgaWYgKHRoaXMuZmV2ZXJTdGFyVGltZXIgPiAwLjIyKSB7XG4gICAgICAgICAgdGhpcy5mZXZlclN0YXJUaW1lciA9IDA7XG4gICAgICAgICAgY29uc3QgcnggPSB0aGlzLndpZHRoICogKDAuMTIgKyBNYXRoLnJhbmRvbSgpICogMC43Nik7XG4gICAgICAgICAgY29uc3QgcnkgPSB0aGlzLmhlaWdodCAqIDAuNDkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzMjtcbiAgICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICAgIHg6IHJ4LFxuICAgICAgICAgICAgeTogcnksXG4gICAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzUsXG4gICAgICAgICAgICB2eTogLTc1IC0gTWF0aC5yYW5kb20oKSAqIDY1LFxuICAgICAgICAgICAgc2l6ZTogNiArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICAgICAgY29sb3I6IFJBSU5CT1dfQ09MT1JTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIFJBSU5CT1dfQ09MT1JTLmxlbmd0aCldLFxuICAgICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICAgIG1heExpZmU6IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgICAgICAgc2hhcGU6ICdzdGFyJyxcbiAgICAgICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICAgICAgdnJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5jb252ZXlvci5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmNvbnZleW9yLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNvbnZleW9yLnNoYWtlVGltZXIgLSBjbGFtcGVkKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNvbnZleW9yLnByb2Nlc3NFZmZlY3QpIHtcbiAgICAgICAgdGhpcy5jb252ZXlvci5wcm9jZXNzRWZmZWN0LnRpbWVyICs9IGNsYW1wZWQ7XG4gICAgICAgIGlmICh0aGlzLmNvbnZleW9yLnByb2Nlc3NFZmZlY3QudGltZXIgPj0gdGhpcy5jb252ZXlvci5wcm9jZXNzRWZmZWN0LmR1cmF0aW9uKSB7XG4gICAgICAgICAgdGhpcy5jb252ZXlvci5wcm9jZXNzRWZmZWN0ID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBldCBwcmVwIG1pbmktZ2FtZSBhbmltYXRpb25zXG4gICAgaWYgKHRoaXMucGV0UHJlcC5hY3RpdmUpIHtcbiAgICAgIGNvbnN0IHBwID0gdGhpcy5wZXRQcmVwO1xuICAgICAgaWYgKHBwLmVudGVyUHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIHBwLmVudGVyUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBwcC5lbnRlclByb2dyZXNzICsgY2xhbXBlZCAqIDMuMCk7XG4gICAgICB9XG4gICAgICBjb25zdCB0YXJnZXRDYXBTcGluID0gcHAuY2FwVGFwcyAvIE1hdGgubWF4KDEsIHBwLmNhcE1heFRhcHMpO1xuICAgICAgcHAuY2FwU3BpblZpc3VhbCArPSAodGFyZ2V0Q2FwU3BpbiAtIHBwLmNhcFNwaW5WaXN1YWwpICogTWF0aC5taW4oMSwgY2xhbXBlZCAqIDE0KTtcbiAgICAgIGlmIChwcC5zdGVwID49IDEgJiYgcHAuY2FwRmx5UHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIHBwLmNhcEZseVByb2dyZXNzID0gTWF0aC5taW4oMSwgcHAuY2FwRmx5UHJvZ3Jlc3MgKyBjbGFtcGVkICogMi4yKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdGFyZ2V0TGFiZWxQZWVsID0gcHAubGFiZWxUYXBzIC8gTWF0aC5tYXgoMSwgcHAubGFiZWxNYXhUYXBzKTtcbiAgICAgIHBwLmxhYmVsUGVlbFZpc3VhbCArPSAodGFyZ2V0TGFiZWxQZWVsIC0gcHAubGFiZWxQZWVsVmlzdWFsKSAqIE1hdGgubWluKDEsIGNsYW1wZWQgKiAxMik7XG4gICAgICBpZiAocHAuc3RlcCA+PSAyICYmIHBwLmxhYmVsRmx5UHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIHBwLmxhYmVsRmx5UHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBwcC5sYWJlbEZseVByb2dyZXNzICsgY2xhbXBlZCAqIDIuMSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRhcmdldFdhdGVyID0gcHAud2F0ZXJQb3VyZWQgJiYgcHAuc3RlcCA9PT0gMiA/IDAuNTggOiAwO1xuICAgICAgcHAud2F0ZXJMZXZlbCArPSAodGFyZ2V0V2F0ZXIgLSBwcC53YXRlckxldmVsKSAqIE1hdGgubWluKDEsIGNsYW1wZWQgKiA2LjUpO1xuICAgICAgaWYgKHBwLndhdGVyUG91clRpbWVyID4gMCkge1xuICAgICAgICBwcC53YXRlclBvdXJUaW1lciA9IE1hdGgubWF4KDAsIHBwLndhdGVyUG91clRpbWVyIC0gY2xhbXBlZCk7XG4gICAgICB9XG5cbiAgICAgIHBwLmNsZWFuVmlzdWFsICs9IChwcC5jbGVhbk1ldGVyIC0gcHAuY2xlYW5WaXN1YWwpICogTWF0aC5taW4oMSwgY2xhbXBlZCAqIDEwKTtcblxuICAgICAgaWYgKHBwLnNoYWtlSW1wdWxzZSA+IDApIHtcbiAgICAgICAgcHAuc2hha2VJbXB1bHNlID0gTWF0aC5tYXgoMCwgcHAuc2hha2VJbXB1bHNlIC0gY2xhbXBlZCAqIDMuMik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRhcmdldFNxdWFzaCA9IHBwLnNxdWFzaFRhcHMgLyBNYXRoLm1heCgxLCBwcC5zcXVhc2hNYXhUYXBzKTtcbiAgICAgIHBwLnNxdWFzaFZpc3VhbCArPSAodGFyZ2V0U3F1YXNoIC0gcHAuc3F1YXNoVmlzdWFsKSAqIE1hdGgubWluKDEsIGNsYW1wZWQgKiAxMik7XG5cbiAgICAgIGlmIChwcC53aWdnbGVUaW1lciA+IDApIHtcbiAgICAgICAgcHAud2lnZ2xlVGltZXIgPSBNYXRoLm1heCgwLCBwcC53aWdnbGVUaW1lciAtIGNsYW1wZWQpO1xuICAgICAgfVxuICAgICAgaWYgKHBwLnN0ZXAgPT09IDQgJiYgcHAuZXhpdFByb2dyZXNzID4gMCAmJiBwcC5leGl0UHJvZ3Jlc3MgPCAxKSB7XG4gICAgICAgIHBwLmV4aXRQcm9ncmVzcyA9IE1hdGgubWluKDEsIHBwLmV4aXRQcm9ncmVzcyArIGNsYW1wZWQgKiAyLjYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyYW5lIG1pbmktZ2FtZSBhbmltYXRpb25zXG4gICAgaWYgKHRoaXMuY3JhbmUuYWN0aXZlKSB7XG4gICAgICBpZiAodGhpcy5jcmFuZS53b2JibGVUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5jcmFuZS53b2JibGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY3JhbmUud29iYmxlVGltZXIgLSBjbGFtcGVkKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNyYW5lLnBoYXNlID09PSAnYWltJykge1xuICAgICAgICB0aGlzLmNyYW5lLnRyb2xsZXlYICs9IHRoaXMuY3JhbmUudHJvbGxleURpciAqIDAuMjQgKiBjbGFtcGVkO1xuICAgICAgICBpZiAodGhpcy5jcmFuZS50cm9sbGV5WCA+PSAwLjc4KSB7XG4gICAgICAgICAgdGhpcy5jcmFuZS50cm9sbGV5WCA9IDAuNzg7XG4gICAgICAgICAgdGhpcy5jcmFuZS50cm9sbGV5RGlyID0gLTE7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5jcmFuZS50cm9sbGV5WCA8PSAwLjIyKSB7XG4gICAgICAgICAgdGhpcy5jcmFuZS50cm9sbGV5WCA9IDAuMjI7XG4gICAgICAgICAgdGhpcy5jcmFuZS50cm9sbGV5RGlyID0gMTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmNyYW5lLmNsYXdPcGVuICs9ICgwLjc4IC0gdGhpcy5jcmFuZS5jbGF3T3BlbikgKiBNYXRoLm1pbigxLCBjbGFtcGVkICogOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2VsZWJyYXRlQ29uZmV0dGkpIHtcbiAgICAgIHRoaXMuY29uZmV0dGlUaW1lciArPSBjbGFtcGVkO1xuICAgICAgaWYgKHRoaXMuY29uZmV0dGlUaW1lciA+IDAuMzUpIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5zcGF3bkNvbmZldHRpQnVyc3QoOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZseWluZyBpdGVtcyAmIHNwYXduIHBsYXlmdWwgdHJhaWxzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmx5aW5nSXRlbXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGYgPSB0aGlzLmZseWluZ0l0ZW1zW2ldO1xuICAgICAgZi5wcm9ncmVzcyArPSBjbGFtcGVkIC8gZi5kdXJhdGlvbjtcbiAgICAgIGYudHJhaWxBY2N1bSArPSBjbGFtcGVkO1xuICAgICAgaWYgKGYudHJhaWxBY2N1bSA+PSAwLjAyOCAmJiBmLnByb2dyZXNzIDwgMC45NSkge1xuICAgICAgICBmLnRyYWlsQWNjdW0gPSAwO1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgZi5wcm9ncmVzcyk7XG4gICAgICAgIGNvbnN0IHggPSBmLnN0YXJ0WCArIChmLnRhcmdldFggLSBmLnN0YXJ0WCkgKiB0O1xuICAgICAgICBjb25zdCBhcmMgPSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAxMjA7XG4gICAgICAgIGNvbnN0IHkgPSBmLnN0YXJ0WSArIChmLnRhcmdldFkgLSBmLnN0YXJ0WSkgKiB0IC0gYXJjO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyOCxcbiAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjggLSAxMCxcbiAgICAgICAgICBzaXplOiBmLnJhaW5ib3dUcmFpbCA/IDEwIDogNixcbiAgICAgICAgICBjb2xvcjogZi5yYWluYm93VHJhaWxcbiAgICAgICAgICAgID8gUkFJTkJPV19DT0xPUlNbTWF0aC5mbG9vcih0ICogMTQpICUgUkFJTkJPV19DT0xPUlMubGVuZ3RoXVxuICAgICAgICAgICAgOiAnI2U1Y2Y4ZScsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjQyLFxuICAgICAgICAgIHNoYXBlOiAnc3RhcicsXG4gICAgICAgICAgcm90OiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSxcbiAgICAgICAgICB2cm90OiA1LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmIChmLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5mbHlpbmdJdGVtcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGYub25BcnJpdmU/LigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSByaW5nc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaW5nc1tpXTtcbiAgICAgIHIubGlmZSArPSBjbGFtcGVkO1xuICAgICAgaWYgKHIubGlmZSA+PSByLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5yaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBwID0gci5saWZlIC8gci5tYXhMaWZlO1xuICAgICAgICByLnJhZGl1cyA9IDEyICsgKHIubWF4UmFkaXVzIC0gMTIpICogKDEgLSBNYXRoLnBvdygxIC0gcCwgMykpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkO1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogY2xhbXBlZDtcbiAgICAgIHAueSArPSBwLnZ5ICogY2xhbXBlZDtcbiAgICAgIHAucm90ICs9IHAudnJvdCAqIGNsYW1wZWQ7XG4gICAgICBpZiAocC5zaGFwZSA9PT0gJ3N0YXInKSB7XG4gICAgICAgIHAudnkgKz0gMjIwICogY2xhbXBlZDtcbiAgICAgIH0gZWxzZSBpZiAocC5zaGFwZSA9PT0gJ2NvbmZldHRpJykge1xuICAgICAgICBwLnggKz0gTWF0aC5zaW4odGhpcy50aW1lICogNCArIGkpICogMjggKiBjbGFtcGVkO1xuICAgICAgfSBlbHNlIGlmIChwLnNoYXBlID09PSAnc21va2UnKSB7XG4gICAgICAgIHAuc2l6ZSArPSAxMSAqIGNsYW1wZWQ7XG4gICAgICAgIHAueCArPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAyICsgaSkgKiA4ICogY2xhbXBlZDtcbiAgICAgIH0gZWxzZSBpZiAocC5zaGFwZSA9PT0gJ2J1YmJsZScpIHtcbiAgICAgICAgcC54ICs9IE1hdGguc2luKHRoaXMudGltZSAqIDUgKyBpKSAqIDIyICogY2xhbXBlZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZmxvYXRpbmcgdGV4dCBjYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZ0ID0gdGhpcy5mbG9hdGluZ1RleHRzW2ldO1xuICAgICAgZnQubGlmZSArPSBjbGFtcGVkO1xuICAgICAgaWYgKGZ0LmxpZmUgPj0gZnQubWF4TGlmZSkge1xuICAgICAgICB0aGlzLmZsb2F0aW5nVGV4dHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGZ0LnkgKz0gZnQudnkgKiBjbGFtcGVkO1xuICAgICAgZnQudnkgKj0gTWF0aC5wb3coMC4yNSwgY2xhbXBlZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDEuIERyYXcgc2NlbmUgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnS2V5ID0gdGhpcy5nZXRCZ0tleUZvclNjcmVlbigpO1xuICAgIGNvbnN0IGJnSW1nID0gdGhpcy5pbWFnZXMuZ2V0KGBiZzoke2JnS2V5fWApO1xuICAgIGlmIChiZ0ltZyAmJiBiZ0ltZy5jb21wbGV0ZSAmJiBiZ0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICB0aGlzLmRyYXdDb3ZlckltYWdlKGJnSW1nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iZ1JlY3QgPSB7IG94OiAwLCBveTogMCwgZHJhd1c6IHRoaXMud2lkdGgsIGRyYXdIOiB0aGlzLmhlaWdodCB9O1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCB0aGlzLmhlaWdodCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnI2M4ZGRlNicpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyNkY2U4ZDMnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgICB9XG5cbiAgICAvLyAyLiBTY2VuZS1zcGVjaWZpYyBsaXZlbHkgZmFjaWxpdHkgYW5pbWF0aW9ucyFcbiAgICB0aGlzLmRyYXdTY2VuZUFtYmllbnQoYmdLZXkpO1xuXG4gICAgLy8gMy4gQW1iaWVudCBzdW4gbW90ZXMgLyBjaGVlcmZ1bCBhdG1vc3BoZXJlXG4gICAgdGhpcy5kcmF3QW1iaWVudFNwYXJrbGVzKCk7XG5cbiAgICAvLyA0LiBSZXVzZSBtYWdpYyBhdXJhIChNaXNzaW9uIDIpXG4gICAgaWYgKHRoaXMucmV1c2VNYWdpY1RpbWVyID4gMCAmJiB0aGlzLnNjcmVlbiA9PT0gJ21pc3Npb24yJykge1xuICAgICAgdGhpcy5kcmF3UmV1c2VNYWdpY0F1cmEoKTtcbiAgICB9XG5cbiAgICAvLyA1LiBDb252ZXlvciBiZWx0ICYgYWN0aXZlIGl0ZW0gKE1pc3Npb25zIDMsIDQsIDUpXG4gICAgaWYgKHRoaXMuY29udmV5b3IuYWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYXdDb252ZXlvckJlbHQoKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ21pc3Npb24zJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ21pc3Npb240Jykge1xuICAgICAgICB0aGlzLmRyYXdTb3J0aW5nQXJtcygpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3Q29udmV5b3JJdGVtKCk7XG4gICAgICB0aGlzLmRyYXdQcm9jZXNzRWZmZWN0KCk7XG4gICAgfVxuXG4gICAgLy8gNi4gTWluaS1nYW1lIEE6IFBFVCBCb3R0bGUgUHJlcFxuICAgIGlmICh0aGlzLnBldFByZXAuYWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYXdQZXRQcmVwU3RhZ2UoKTtcbiAgICB9XG5cbiAgICAvLyA3LiBNaW5pLWdhbWUgQjogQ3JhbmUgQ2F0Y2hcbiAgICBpZiAodGhpcy5jcmFuZS5hY3RpdmUpIHtcbiAgICAgIHRoaXMuZHJhd0NyYW5lU3RhZ2UoKTtcbiAgICB9XG5cbiAgICAvLyA4LiBGbHlpbmcgaXRlbXNcbiAgICB0aGlzLmRyYXdGbHlpbmdJdGVtcygpO1xuXG4gICAgLy8gOS4gUmluZ3MsIFBhcnRpY2xlcyAmIEZsb2F0aW5nIENhbGxvdXRzXG4gICAgdGhpcy5kcmF3UmluZ3MoKTtcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLmRyYXdGbG9hdGluZ1RleHRzKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEJnS2V5Rm9yU2NyZWVuKCk6IHN0cmluZyB7XG4gICAgc3dpdGNoICh0aGlzLnNjcmVlbikge1xuICAgICAgY2FzZSAndGl0bGUnOlxuICAgICAgY2FzZSAnaHViJzpcbiAgICAgIGNhc2UgJ2Vjb19xdWl6JzpcbiAgICAgIGNhc2UgJ2dvYWwnOlxuICAgICAgICByZXR1cm4gJ2ZhY2lsaXR5JztcbiAgICAgIGNhc2UgJ21pc3Npb24xJzpcbiAgICAgICAgcmV0dXJuICdzaG9wJztcbiAgICAgIGNhc2UgJ21pc3Npb24yJzpcbiAgICAgICAgcmV0dXJuICdob21lJztcbiAgICAgIGNhc2UgJ21pc3Npb24zJzpcbiAgICAgIGNhc2UgJ21pc3Npb240JzpcbiAgICAgIGNhc2UgJ21pbmlnYW1lX3BldCc6XG4gICAgICAgIHJldHVybiAnc29ydGluZyc7XG4gICAgICBjYXNlICdtaXNzaW9uNSc6XG4gICAgICBjYXNlICdtaW5pZ2FtZV9jcmFuZSc6XG4gICAgICAgIHJldHVybiAncHJvY2Vzc2luZyc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q292ZXJJbWFnZShpbWc6IEhUTUxJbWFnZUVsZW1lbnQpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHRoaXMud2lkdGggLyBpbWcubmF0dXJhbFdpZHRoLCB0aGlzLmhlaWdodCAvIGltZy5uYXR1cmFsSGVpZ2h0KTtcbiAgICBjb25zdCBkcmF3VyA9IGltZy5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICBjb25zdCBkcmF3SCA9IGltZy5uYXR1cmFsSGVpZ2h0ICogc2NhbGU7XG4gICAgY29uc3Qgb3ggPSAodGhpcy53aWR0aCAtIGRyYXdXKSAqIDAuNTtcbiAgICBjb25zdCBveSA9ICh0aGlzLmhlaWdodCAtIGRyYXdIKSAqIDAuNTtcbiAgICB0aGlzLmJnUmVjdCA9IHsgb3gsIG95LCBkcmF3VywgZHJhd0ggfTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWx0ZXIgPSAnc2F0dXJhdGUoMC42NCkgY29udHJhc3QoMC45NCkgYnJpZ2h0bmVzcygwLjk4KSc7XG4gICAgY3R4LmRyYXdJbWFnZShpbWcsIG94LCBveSwgZHJhd1csIGRyYXdIKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICAgIC8vIFNvZnQgd2FybSBjcmVhbSB2ZWlsIHRvIGNhbG0gYnVzeSBiYWNrZ3JvdW5kIGRldGFpbHMgYW5kIHJlZHVjZSBleWUgc3RyYWluXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ4LCAyNDQsIDIzNCwgMC4yNCknO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmdUb1NjcmVlbih1OiBudW1iZXIsIHY6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMuYmdSZWN0Lm94ICsgdGhpcy5iZ1JlY3QuZHJhd1cgKiB1LFxuICAgICAgeTogdGhpcy5iZ1JlY3Qub3kgKyB0aGlzLmJnUmVjdC5kcmF3SCAqIHYsXG4gICAgfTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gU0NFTkUtU1BFQ0lGSUMgTElWRUxZIEZBQ0lMSVRZIEFOSU1BVElPTlMgLS0tLS0tLS0tLVxuICBwcml2YXRlIGRyYXdTY2VuZUFtYmllbnQoYmdLZXk6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICBpZiAoYmdLZXkgPT09ICdmYWNpbGl0eScpIHtcbiAgICAgIC8vIDEpIEdlbnRseSBib2JiaW5nICYgZHJpZnRpbmcgY2FydG9vbiBjbG91ZHMgaW4gdGhlIHNreVxuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2xvdWRzKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gYy54ICogdGhpcy53aWR0aDtcbiAgICAgICAgY29uc3QgY3kgPSBjLnkgKiB0aGlzLmhlaWdodCArIE1hdGguc2luKHRoaXMudGltZSAqIDEuMSArIGMucGhhc2UpICogNTtcbiAgICAgICAgdGhpcy5kcmF3Q2FydG9vbkNsb3VkKGN0eCwgY3gsIGN5LCA0MiAqIGMuc2NhbGUpO1xuICAgICAgfVxuXG4gICAgICAvLyAyKSBTaGltbWVyaW5nIGxpZ2h0IHN3ZWVwICYgZW5lcmd5IHB1bHNlcyBhY3Jvc3MgdGhlIHJvb2Ygc29sYXIgcGFuZWxzXG4gICAgICBjb25zdCBzcExlZnQgPSB0aGlzLmJnVG9TY3JlZW4oMC40NTUsIDAuNDMpO1xuICAgICAgY29uc3Qgc3BSaWdodCA9IHRoaXMuYmdUb1NjcmVlbigwLjYyLCAwLjQzKTtcbiAgICAgIGNvbnN0IHNwVyA9IHNwUmlnaHQueCAtIHNwTGVmdC54O1xuICAgICAgY29uc3Qgc3dlZXBQaGFzZSA9ICh0aGlzLnRpbWUgKiAwLjQ1KSAlIDE7XG4gICAgICBjb25zdCBnbGludFggPSBzcExlZnQueCArIHNwVyAqIHN3ZWVwUGhhc2U7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5zaW4oc3dlZXBQaGFzZSAqIE1hdGguUEkpICogMC40MjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjhmMmQ4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCg2LCB0aGlzLmJnUmVjdC5kcmF3VyAqIDAuMDA4KTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oZ2xpbnRYIC0gMTAsIHNwTGVmdC55ICsgMTYpO1xuICAgICAgY3R4LmxpbmVUbyhnbGludFggKyAxMiwgc3BMZWZ0LnkgLSAxNik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBUaW55IGdvbGRlbiBzb2xhciBzcGFya2xlcyBmbG9hdGluZyB1cHdhcmQgZnJvbSBwYW5lbHNcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHAgPSAodGhpcy50aW1lICogMC41NSArIGkgKiAwLjMzKSAlIDE7XG4gICAgICAgIGNvbnN0IHN4ID0gc3BMZWZ0LnggKyBzcFcgKiAoMC4yICsgaSAqIDAuMyk7XG4gICAgICAgIGNvbnN0IHN5ID0gc3BMZWZ0LnkgLSBwICogMzY7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGguc2luKHAgKiBNYXRoLlBJKSAqIDAuNjU7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U1Y2Y4ZSc7XG4gICAgICAgIHRoaXMuZHJhd1N0YXIoY3R4LCBzeCwgc3ksIDQsIDYuNSwgMi42KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gMykgQ2hlZXJmdWwgZmx1dHRlcmluZyBidXR0ZXJmbGllcyBvdmVyIGxlZnQgJiByaWdodCBmbG93ZXJiZWRzXG4gICAgICBjb25zdCBiZjFCYXNlID0gdGhpcy5iZ1RvU2NyZWVuKDAuMTQsIDAuNjcpO1xuICAgICAgY29uc3QgYmYyQmFzZSA9IHRoaXMuYmdUb1NjcmVlbigwLjg2LCAwLjY4KTtcbiAgICAgIHRoaXMuZHJhd0J1dHRlcmZseShcbiAgICAgICAgY3R4LFxuICAgICAgICBiZjFCYXNlLnggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjQpICogMzIsXG4gICAgICAgIGJmMUJhc2UueSArIE1hdGguY29zKHRoaXMudGltZSAqIDIuMikgKiAxNCxcbiAgICAgICAgJyNkZmM0NzQnLFxuICAgICAgICB0aGlzLnRpbWUgKiAxMlxuICAgICAgKTtcbiAgICAgIHRoaXMuZHJhd0J1dHRlcmZseShcbiAgICAgICAgY3R4LFxuICAgICAgICBiZjJCYXNlLnggKyBNYXRoLmNvcyh0aGlzLnRpbWUgKiAxLjIgKyAxKSAqIDMwLFxuICAgICAgICBiZjJCYXNlLnkgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjAgKyAxKSAqIDE0LFxuICAgICAgICAnIzdkYjM4OScsXG4gICAgICAgIHRoaXMudGltZSAqIDExICsgMlxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKGJnS2V5ID09PSAnc2hvcCcpIHtcbiAgICAgIC8vIFdhcm0gc3dheWluZyBzdW5iZWFtcyBmcm9tIHRoZSBzaG9wIHdpbmRvd1xuICAgICAgY29uc3Qgd2luID0gdGhpcy5iZ1RvU2NyZWVuKDAuMjQsIDAuMzYpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAwLjkpICogMTQ7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHdpbi54LCB3aW4ueSAtIDgwLCB3aW4ueCArIDEyMCwgd2luLnkgKyAyMjApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ4LCAyNDIsIDIxNCwgMC4yMiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0OCwgMjQyLCAyMTQsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8od2luLnggLSA3MCwgd2luLnkgLSA3MCk7XG4gICAgICBjdHgubGluZVRvKHdpbi54ICsgNjAsIHdpbi55IC0gNzApO1xuICAgICAgY3R4LmxpbmVUbyh3aW4ueCArIDE2MCArIHN3YXksIHdpbi55ICsgMjQwKTtcbiAgICAgIGN0eC5saW5lVG8od2luLnggLSAxMCArIHN3YXksIHdpbi55ICsgMjQwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBUd2lua2xpbmcgc2hlbGYgZ2xpbnRzIG9uIGNvbG9yZnVsIHByb2R1Y2UgJiBib3R0bGVzXG4gICAgICBjb25zdCBzaGVsZlBvaW50cyA9IFtcbiAgICAgICAgWzAuMTgsIDAuNTZdLFxuICAgICAgICBbMC43NCwgMC40OF0sXG4gICAgICAgIFswLjgzLCAwLjYyXSxcbiAgICAgICAgWzAuNDgsIDAuNDVdLFxuICAgICAgXTtcbiAgICAgIHNoZWxmUG9pbnRzLmZvckVhY2goKFt1LCB2XSwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5iZ1RvU2NyZWVuKHUsIHYpO1xuICAgICAgICBjb25zdCBwdWxzZSA9IE1hdGgubWF4KDAsIE1hdGguc2luKHRoaXMudGltZSAqIDMuMSArIGlkeCAqIDEuNykpO1xuICAgICAgICBpZiAocHVsc2UgPiAwLjE1KSB7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBwdWxzZSAqIDAuNTg7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjZlZmQ0JztcbiAgICAgICAgICB0aGlzLmRyYXdTdGFyKGN0eCwgcHQueCwgcHQueSwgNCwgNyAqIHB1bHNlLCAyLjUgKiBwdWxzZSk7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKGJnS2V5ID09PSAnaG9tZScpIHtcbiAgICAgIC8vIFdhcm0gc3VubGl0IHJheXMgdGhyb3VnaCB0aGUgbGl2aW5nIHJvb20gd2luZG93XG4gICAgICBjb25zdCB3aW4gPSB0aGlzLmJnVG9TY3JlZW4oMC42NywgMC4zNCk7XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy50aW1lICogMC44KSAqIDEyO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCh3aW4ueCwgd2luLnkgLSA5MCwgd2luLnggLSA4MCwgd2luLnkgKyAyNTApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ4LCAyNDMsIDIxOCwgMC4yNCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0OCwgMjQzLCAyMTgsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8od2luLnggLSA5NSwgd2luLnkgLSA4MCk7XG4gICAgICBjdHgubGluZVRvKHdpbi54ICsgOTUsIHdpbi55IC0gODApO1xuICAgICAgY3R4LmxpbmVUbyh3aW4ueCArIDQwICsgc3dheSwgd2luLnkgKyAyNjApO1xuICAgICAgY3R4LmxpbmVUbyh3aW4ueCAtIDE2MCArIHN3YXksIHdpbi55ICsgMjYwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIEdlbnRsZSB0d2lua2xpbmcgc3BhcmtsZXMgbmVhciBwb3R0ZWQgcGxhbnRzXG4gICAgICBjb25zdCBwbGFudFB0cyA9IFtcbiAgICAgICAgWzAuMjQsIDAuMjJdLFxuICAgICAgICBbMC4zNCwgMC4zMV0sXG4gICAgICAgIFswLjIzLCAwLjQwXSxcbiAgICAgIF07XG4gICAgICBwbGFudFB0cy5mb3JFYWNoKChbdSwgdl0sIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMuYmdUb1NjcmVlbih1LCB2KTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSBNYXRoLm1heCgwLCBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjYgKyBpZHggKiAyLjEpKTtcbiAgICAgICAgaWYgKHB1bHNlID4gMC4yKSB7XG4gICAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcHVsc2UgKiAwLjU1O1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2VmZTViOCc7XG4gICAgICAgICAgdGhpcy5kcmF3U3RhcihjdHgsIHB0LngsIHB0LnksIDQsIDYgKiBwdWxzZSwgMi4yICogcHVsc2UpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoYmdLZXkgPT09ICdzb3J0aW5nJykge1xuICAgICAgLy8gMSkgQW5pbWF0ZWQgYWlyZmxvdyBwdWxzZXMgZ2xpZGluZyBhbG9uZyB0aGUgb3ZlcmhlYWQgcGlwZXMhXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBjb25zdCBwID0gKHRoaXMudGltZSAqIDAuNDIgKyBpICogMC4yNSkgJSAxO1xuICAgICAgICAvLyBMZWZ0IHBpcGUgcGF0aFxuICAgICAgICBjb25zdCBseCA9IHRoaXMuYmdSZWN0Lm94ICsgdGhpcy5iZ1JlY3QuZHJhd1cgKiAoMC4wNCArIHAgKiAwLjI2KTtcbiAgICAgICAgY29uc3QgbHkgPSB0aGlzLmJnUmVjdC5veSArIHRoaXMuYmdSZWN0LmRyYXdIICogKDAuMTQgKyBwICogMC4yMik7XG4gICAgICAgIC8vIFJpZ2h0IHBpcGUgcGF0aFxuICAgICAgICBjb25zdCByeCA9IHRoaXMuYmdSZWN0Lm94ICsgdGhpcy5iZ1JlY3QuZHJhd1cgKiAoMC45NiAtIHAgKiAwLjI2KTtcbiAgICAgICAgY29uc3QgcnkgPSB0aGlzLmJnUmVjdC5veSArIHRoaXMuYmdSZWN0LmRyYXdIICogKDAuMTQgKyBwICogMC4yMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNDgsIDI0NCwgMjI0LCAwLjY1KSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhseCwgbHksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmFyYyhyeCwgcnksIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gMikgU3Bpbm5pbmcgY2FydG9vbiB2ZW50aWxhdGlvbiBnZWFycyBvbiB1cHBlciB3YWxsc1xuICAgICAgY29uc3QgZzEgPSB0aGlzLmJnVG9TY3JlZW4oMC4yNiwgMC4yNik7XG4gICAgICBjb25zdCBnMiA9IHRoaXMuYmdUb1NjcmVlbigwLjc0LCAwLjI2KTtcbiAgICAgIHRoaXMuZHJhd0NhcnRvb25HZWFyKGN0eCwgZzEueCwgZzEueSwgMTgsIDcsIHRoaXMudGltZSAqIDEuOCwgJyM3ZGIzODknKTtcbiAgICAgIHRoaXMuZHJhd0NhcnRvb25HZWFyKGN0eCwgZzIueCwgZzIueSwgMTgsIDcsIC10aGlzLnRpbWUgKiAxLjgsICcjZGRhMDZlJyk7XG4gICAgfSBlbHNlIGlmIChiZ0tleSA9PT0gJ3Byb2Nlc3NpbmcnKSB7XG4gICAgICAvLyAxKSBQdWxzaW5nIHdhcm0gaGFsb3MgdW5kZXIgdGhlIDQgb3ZlcmhlYWQgY2VpbGluZyBsYW1wc1xuICAgICAgY29uc3QgbGFtcHMgPSBbXG4gICAgICAgIFswLjI5NSwgMC4wOV0sXG4gICAgICAgIFswLjM2LCAwLjE5XSxcbiAgICAgICAgWzAuNjQsIDAuMTldLFxuICAgICAgICBbMC43MDUsIDAuMDldLFxuICAgICAgXTtcbiAgICAgIGxhbXBzLmZvckVhY2goKFt1LCB2XSwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGxwID0gdGhpcy5iZ1RvU2NyZWVuKHUsIHYpO1xuICAgICAgICBjb25zdCBnbG93UiA9IDQ2ICsgTWF0aC5zaW4odGhpcy50aW1lICogMi40ICsgaWR4KSAqIDY7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQobHAueCwgbHAueSArIDEyLCA0LCBscC54LCBscC55ICsgMTIsIGdsb3dSKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjQ4LCAyNDIsIDIxMCwgMC4zNCknKTtcbiAgICAgICAgZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjQ4LCAyNDIsIDIxMCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhscC54LCBscC55ICsgMTIsIGdsb3dSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9KTtcblxuICAgICAgLy8gMikgTGVmdCBJbmNpbmVyYXRpb24gRnVybmFjZTogbGl2ZWx5IGRhbmNpbmcgY2FydG9vbiBmbGFtZXMgJiB3YXJtIGZsaWNrZXJcbiAgICAgIGNvbnN0IGZ3ID0gdGhpcy5iZ1RvU2NyZWVuKDAuMjEsIDAuNTEpO1xuICAgICAgY29uc3QgZmxhbWVCb29zdCA9IHRoaXMuY29udmV5b3IucHJvY2Vzc0VmZmVjdD8ua2luZCA9PT0gJ2luY2luZXJhdGUnID8gMS40NSA6IDE7XG4gICAgICBjb25zdCBmbGlja2VyUiA9ICg1MiArIE1hdGguc2luKHRoaXMudGltZSAqIDkpICogOCkgKiBmbGFtZUJvb3N0O1xuICAgICAgY29uc3QgZmcgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoZncueCwgZncueSwgNiwgZncueCwgZncueSwgZmxpY2tlclIpO1xuICAgICAgZmcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI0NCwgMjI0LCAxNTgsIDAuNjUpJyk7XG4gICAgICBmZy5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjE4LCAxNDYsIDkwLCAwLjM2KScpO1xuICAgICAgZmcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIxOCwgMTQ2LCA5MCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmZztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZncueCwgZncueSwgZmxpY2tlclIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIERhbmNpbmcgY2FydG9vbiBmbGFtZSB0b25ndWVzIGluc2lkZSBmdXJuYWNlIHdpbmRvd1xuICAgICAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgICAgICBjb25zdCBmeCA9IGZ3LnggKyBpICogMjA7XG4gICAgICAgIGNvbnN0IGZ5ID0gZncueSArIDIyO1xuICAgICAgICBjb25zdCBmaCA9ICgyNiArIE1hdGguc2luKHRoaXMudGltZSAqIDEwICsgaSAqIDIuMSkgKiA4KSAqIGZsYW1lQm9vc3Q7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBpID09PSAwID8gJyNlOGQwODknIDogJyNkODkzNWMnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oZnggLSAxMCwgZnkpO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhmeCAtIDggKyBNYXRoLnNpbih0aGlzLnRpbWUgKiA4ICsgaSkgKiA1LCBmeSAtIGZoICogMC43LCBmeCwgZnkgLSBmaCk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGZ4ICsgOCArIE1hdGguc2luKHRoaXMudGltZSAqIDggKyBpKSAqIDUsIGZ5IC0gZmggKiAwLjcsIGZ4ICsgMTAsIGZ5KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyAzKSBSaWdodCBSZWN5Y2xpbmcgRmFjaWxpdHk6IHNwaW5uaW5nIGdlYXJzICYgYm9iYmluZyBzb3J0aW5nIHByZXNzIVxuICAgICAgY29uc3Qgc3BlZWRNdWx0ID0gdGhpcy5jb252ZXlvci5wcm9jZXNzRWZmZWN0Py5raW5kID09PSAncmVjeWNsZScgPyAzLjIgOiAxO1xuICAgICAgY29uc3QgcmcxID0gdGhpcy5iZ1RvU2NyZWVuKDAuODAsIDAuNTYpO1xuICAgICAgY29uc3QgcmcyID0gdGhpcy5iZ1RvU2NyZWVuKDAuODUsIDAuNTApO1xuICAgICAgdGhpcy5kcmF3Q2FydG9vbkdlYXIoY3R4LCByZzEueCwgcmcxLnksIDIwLCA4LCB0aGlzLnRpbWUgKiAyLjIgKiBzcGVlZE11bHQsICcjN2RiMzg5Jyk7XG4gICAgICB0aGlzLmRyYXdDYXJ0b29uR2VhcihjdHgsIHJnMi54LCByZzIueSwgMTMsIDYsIC10aGlzLnRpbWUgKiAzLjEgKiBzcGVlZE11bHQsICcjZGZjNDc0Jyk7XG5cbiAgICAgIC8vIE1vdmluZyBtaW5pLWNvbnZleW9yIHBlbGxldHMgb24gcmlnaHQgYmFja2dyb3VuZCBtYWNoaW5lXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjb25zdCBwID0gKHRoaXMudGltZSAqIDAuNSAqIHNwZWVkTXVsdCArIGkgKiAwLjMzKSAlIDE7XG4gICAgICAgIGNvbnN0IHB0ID0gdGhpcy5iZ1RvU2NyZWVuKDAuNTggKyBwICogMC4xMSwgMC41NyAtIHAgKiAwLjA4KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IFJBSU5CT1dfQ09MT1JTWyhpICogMikgJSBSQUlOQk9XX0NPTE9SUy5sZW5ndGhdO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZiNWI0ZSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHQueCwgcHQueSwgNS41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIb3RzcG90IGNlbGVicmF0b3J5IGZsYXNoIG92ZXJsYXlcbiAgICBpZiAodGhpcy5ob3RzcG90Rmxhc2gpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmhvdHNwb3RGbGFzaC50aW1lciAvIDAuNzU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gcCAqIDAuNDg7XG4gICAgICBjb25zdCBnciA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy5ob3RzcG90Rmxhc2gueCxcbiAgICAgICAgdGhpcy5ob3RzcG90Rmxhc2gueSxcbiAgICAgICAgNixcbiAgICAgICAgdGhpcy5ob3RzcG90Rmxhc2gueCxcbiAgICAgICAgdGhpcy5ob3RzcG90Rmxhc2gueSxcbiAgICAgICAgNzUgKiAoMS4yIC0gcCAqIDAuNClcbiAgICAgICk7XG4gICAgICBnci5hZGRDb2xvclN0b3AoMCwgJyNmYWY3ZWYnKTtcbiAgICAgIGdyLmFkZENvbG9yU3RvcCgwLjUsIHRoaXMuaG90c3BvdEZsYXNoLmNvbG9yKTtcbiAgICAgIGdyLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTAsMjQ3LDIzOSwwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0aGlzLmhvdHNwb3RGbGFzaC54LCB0aGlzLmhvdHNwb3RGbGFzaC55LCA4MCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcnRvb25DbG91ZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgY3g6IG51bWJlciwgY3k6IG51bWJlciwgcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUwLCAyNDgsIDI0MiwgMC43OCknO1xuICAgIGNvbnN0IHB1ZmZzID0gW1xuICAgICAgeyB4OiBjeCwgeTogY3ksIHJhZDogciAqIDAuNTUgfSxcbiAgICAgIHsgeDogY3ggLSByICogMC40NSwgeTogY3kgKyByICogMC4xMiwgcmFkOiByICogMC40IH0sXG4gICAgICB7IHg6IGN4ICsgciAqIDAuNDgsIHk6IGN5ICsgciAqIDAuMTIsIHJhZDogciAqIDAuNDIgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgcCBvZiBwdWZmcykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgcC5yYWQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCdXR0ZXJmbHkoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBjb2xvcjogc3RyaW5nLFxuICAgIGZsYXBQaGFzZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGZsYXAgPSBNYXRoLmFicyhNYXRoLnNpbihmbGFwUGhhc2UpKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIC8vIExlZnQgd2luZ1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgtNSAqIGZsYXAgLSAyLCAtMiwgNiAqIGZsYXAgKyAyLCA1LCAtMC4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gUmlnaHQgd2luZ1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSg1ICogZmxhcCArIDIsIC0yLCA2ICogZmxhcCArIDIsIDUsIDAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIEJvZHlcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2YjViNGUnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSgwLCAwLCAyLCA1LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FydG9vbkdlYXIoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIHRlZXRoOiBudW1iZXIsXG4gICAgYW5nbGU6IG51bWJlcixcbiAgICBmaWxsQ29sb3I6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmlsbENvbG9yO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRlZXRoICogMjsgaSsrKSB7XG4gICAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyByYWRpdXMgOiByYWRpdXMgKiAwLjc2O1xuICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyB0ZWV0aDtcbiAgICAgIGNvbnN0IHB4ID0gTWF0aC5jb3MoYSkgKiByO1xuICAgICAgY29uc3QgcHkgPSBNYXRoLnNpbihhKSAqIHI7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBDZW50ZXIgaG9sZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZjRlMyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgcmFkaXVzICogMC4zNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZXVzZU1hZ2ljQXVyYSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCBwID0gdGhpcy5yZXVzZU1hZ2ljVGltZXIgLyAxLjQ7XG4gICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LnJvdGF0ZSh0aGlzLnRpbWUgKiAxLjQpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWluKDAuMzYsIHAgKiAwLjQ1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDEyO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IFJBSU5CT1dfQ09MT1JTW2kgJSBSQUlOQk9XX0NPTE9SUy5sZW5ndGhdO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAwKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgTWF0aC5taW4odGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpICogMC40MiwgYSwgYSArIDAuMTYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FtYmllbnRTcGFya2xlcygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gKChpICogMTk3ICsgdGhpcy50aW1lICogMTgpICUgKHRoaXMud2lkdGggKyA2MCkpIC0gMzA7XG4gICAgICBjb25zdCB5ID0gNjAgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjQgKyBpICogMS4zKSAqIDM1ICsgKGkgJSAzKSAqIDcwO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjE2ICsgMC4xMiAqIE1hdGguc2luKHRoaXMudGltZSAqIDIuNSArIGkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI0OCwgMjQyLCAyMTIsICR7YWxwaGEudG9GaXhlZCgyKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoeCwgeSwgNCArIChpICUgMykgKiAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBDT05WRVlPUiBCRUxULCBTT1JUSU5HIEFSTVMgJiBCT1VOQ1kgSVRFTVMgLS0tLS0tLS0tLVxuICBwcml2YXRlIGRyYXdDb252ZXlvckJlbHQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgYmVsdFkgPSB0aGlzLmhlaWdodCAqIDAuNTE7XG4gICAgY29uc3QgYmVsdEggPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oNjgsIHRoaXMuaGVpZ2h0ICogMC4wOTIpKTtcbiAgICBjb25zdCBiZWx0WCA9IHRoaXMud2lkdGggKiAwLjA2O1xuICAgIGNvbnN0IGJlbHRXID0gdGhpcy53aWR0aCAqIDAuODg7XG4gICAgY29uc3QgcmFkaXVzID0gYmVsdEggKiAwLjQ4O1xuICAgIGNvbnN0IGlzRmV2ZXIgPSB0aGlzLmNvbnZleW9yLmNvbWJvID49IDM7XG5cbiAgICBjdHguc2F2ZSgpO1xuXG4gICAgLy8gR3Jvd2luZyB1bmR1bGF0aW5nIHJhaW5ib3cgc3RyZWFrIC8gRmV2ZXIgZ2xvdyBiZWhpbmQgY29udmV5b3Igd2hlbiBjb21ibyA+PSAyIVxuICAgIGlmICh0aGlzLmNvbnZleW9yLmNvbWJvID49IDIpIHtcbiAgICAgIGNvbnN0IHN0cmVha1JhdGlvID0gTWF0aC5taW4oMSwgKHRoaXMuY29udmV5b3IuY29tYm8gLSAxKSAvIDQpO1xuICAgICAgY29uc3QgdHJhaWxXID0gaXNGZXZlciA/IGJlbHRXIDogYmVsdFcgKiAoMC40ICsgMC42ICogc3RyZWFrUmF0aW8pO1xuICAgICAgY29uc3QgdHJhaWxYID0gYmVsdFggKyAoYmVsdFcgLSB0cmFpbFcpICogMC41O1xuICAgICAgY29uc3QgcHVsc2UgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAoaXNGZXZlciA/IDggOiA2KSkgKiAoaXNGZXZlciA/IDYgOiA0KTtcbiAgICAgIGNvbnN0IHJhaW5ib3dHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHRyYWlsWCwgYmVsdFksIHRyYWlsWCArIHRyYWlsVywgYmVsdFkpO1xuICAgICAgUkFJTkJPV19DT0xPUlMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHNoaWZ0ZWQgPSAoaWR4IC8gKFJBSU5CT1dfQ09MT1JTLmxlbmd0aCAtIDEpICsgKGlzRmV2ZXIgPyAodGhpcy50aW1lICogMC4zKSAlIDEgOiAwKSkgJSAxO1xuICAgICAgICByYWluYm93R3JhZC5hZGRDb2xvclN0b3Aoc2hpZnRlZCwgYyk7XG4gICAgICB9KTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGlzRmV2ZXIgPyAwLjQyICsgMC4xICogTWF0aC5zaW4odGhpcy50aW1lICogNikgOiAwLjMyICsgMC4xICogTWF0aC5zaW4odGhpcy50aW1lICogNSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcmFpbmJvd0dyYWQ7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHRyYWlsWCAtIDE0LCBiZWx0WSAtIDIyIC0gcHVsc2UgKiAwLjQsIHRyYWlsVyArIDI4LCBiZWx0SCArIDQ0ICsgcHVsc2UgKiAwLjgsIHJhZGl1cyArIDE2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFN1cHBvcnQgbGVncyArIHNwaW5uaW5nIHVuZGVyLWJlbHQgZHJpdmUgZ2VhcnMhXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNmI1YjRlJztcbiAgICBjb25zdCBsZWdXID0gMTg7XG4gICAgY29uc3QgbGVnSCA9IDU0O1xuICAgIGNvbnN0IGxlZzFYID0gYmVsdFggKyBiZWx0VyAqIDAuMTY7XG4gICAgY29uc3QgbGVnMlggPSBiZWx0WCArIGJlbHRXICogMC44MjtcbiAgICBjdHguZmlsbFJlY3QobGVnMVgsIGJlbHRZICsgYmVsdEggLSA0LCBsZWdXLCBsZWdIKTtcbiAgICBjdHguZmlsbFJlY3QobGVnMlgsIGJlbHRZICsgYmVsdEggLSA0LCBsZWdXLCBsZWdIKTtcblxuICAgIGNvbnN0IGdlYXJTcGVlZCA9IGlzRmV2ZXIgPyA1LjggOiAzLjQ7XG4gICAgdGhpcy5kcmF3Q2FydG9vbkdlYXIoY3R4LCBsZWcxWCArIGxlZ1cgKiAwLjUsIGJlbHRZICsgYmVsdEggKyAyMCwgMTYsIDcsIHRoaXMudGltZSAqIGdlYXJTcGVlZCwgJyNkZGEwNmUnKTtcbiAgICB0aGlzLmRyYXdDYXJ0b29uR2VhcihjdHgsIGxlZzJYICsgbGVnVyAqIDAuNSwgYmVsdFkgKyBiZWx0SCArIDIwLCAxNiwgNywgLXRoaXMudGltZSAqIGdlYXJTcGVlZCwgJyM3ZGIzODknKTtcblxuICAgIC8vIE91dGVyIGZyYW1lXG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzRmV2ZXIgPyAnI2U4ZDQ5NCcgOiAnI2RlYzQ3Nic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYmVsdFgsIGJlbHRZLCBiZWx0VywgYmVsdEgsIHJhZGl1cyk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbm5lciBiZWx0IHRyYWNrXG4gICAgY29uc3QgcGFkID0gODtcbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgYmVsdFggKyBwYWQsIGJlbHRZICsgcGFkLCBiZWx0VyAtIHBhZCAqIDIsIGJlbHRIIC0gcGFkICogMiwgcmFkaXVzIC0gNik7XG4gICAgY3R4LmNsaXAoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSB0aGlzLmNvbnZleW9yLmNsZWFuZWRTcGFya2xlID8gJyM2ZWE4N2YnIDogJyM1ZjZiNzUnO1xuICAgIGN0eC5maWxsUmVjdChiZWx0WCArIHBhZCwgYmVsdFkgKyBwYWQsIGJlbHRXIC0gcGFkICogMiwgYmVsdEggLSBwYWQgKiAyKTtcblxuICAgIC8vIE1vdmluZyBiZWx0IHNsYXRzIHdpdGggc3VidGxlIDNEIGhpZ2hsaWdodFxuICAgIGZvciAobGV0IHggPSBiZWx0WCAtIDQ4ICsgdGhpcy5iZWx0T2Zmc2V0OyB4IDwgYmVsdFggKyBiZWx0VyArIDQ4OyB4ICs9IDQ4KSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5jb252ZXlvci5jbGVhbmVkU3BhcmtsZSA/ICcjOGJjMjlhJyA6ICcjNzA3ZDg4JztcbiAgICAgIGN0eC5maWxsUmVjdCh4LCBiZWx0WSArIHBhZCwgMTgsIGJlbHRIIC0gcGFkICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LDI1NSwyNTUsMC4xMiknO1xuICAgICAgY3R4LmZpbGxSZWN0KHgsIGJlbHRZICsgcGFkLCA1LCBiZWx0SCAtIHBhZCAqIDIpO1xuICAgIH1cblxuICAgIC8vIEdvbGRlbiBcIlx1MzBDQVx1MzBBNFx1MzBCOVx1MzBCRVx1MzBGQ1x1MzBGMyBcdTI3MjhcIiBoaWdobGlnaHQgaW4gY2VudGVyIG9mIGJlbHQgZHVyaW5nIHNvcnQgbW9kZSFcbiAgICBpZiAodGhpcy5jb252ZXlvci5tb2RlID09PSAnc29ydCcgJiYgIXRoaXMuY29udmV5b3IuY2xlYW5lZFNwYXJrbGUpIHtcbiAgICAgIGNvbnN0IG56TGVmdCA9IHRoaXMud2lkdGggKiAwLjM2O1xuICAgICAgY29uc3QgbnpSaWdodCA9IHRoaXMud2lkdGggKiAwLjY0O1xuICAgICAgY29uc3QgaW5OaWNlID1cbiAgICAgICAgdGhpcy5jb252ZXlvci5jdXJyZW50U3ByaXRlS2V5ICE9PSBudWxsICYmXG4gICAgICAgIHRoaXMuY29udmV5b3IuaXRlbVggPj0gMC4zNiAmJlxuICAgICAgICB0aGlzLmNvbnZleW9yLml0ZW1YIDw9IDAuNjQ7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaW5OaWNlXG4gICAgICAgID8gJ3JnYmEoMjMyLCAyMTIsIDE0OCwgMC4zNiknXG4gICAgICAgIDogJ3JnYmEoMjMyLCAyMTIsIDE0OCwgMC4xNCknO1xuICAgICAgY3R4LmZpbGxSZWN0KG56TGVmdCwgYmVsdFkgKyBwYWQsIG56UmlnaHQgLSBuekxlZnQsIGJlbHRIIC0gcGFkICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbk5pY2UgPyAnI2U4ZDQ5NCcgOiAncmdiYSgyMzIsIDIxMiwgMTQ4LCAwLjUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSBpbk5pY2UgPyAzIDogMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNywgNV0pO1xuICAgICAgY3R4LnN0cm9rZVJlY3QobnpMZWZ0LCBiZWx0WSArIHBhZCArIDIsIG56UmlnaHQgLSBuekxlZnQsIGJlbHRIIC0gcGFkICogMiAtIDQpO1xuICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICB9XG5cbiAgICAvLyBNb3ZpbmcgZGlyZWN0aW9uIGNoZXZyb25zXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNGZXZlciA/ICdyZ2JhKDI1MCwgMjQ3LCAyMzksIDAuODUpJyA6ICdyZ2JhKDI0NCwgMjM0LCAxODYsIDAuNzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICBmb3IgKGxldCB4ID0gYmVsdFggLSA0OCArIHRoaXMuYmVsdE9mZnNldDsgeCA8IGJlbHRYICsgYmVsdFcgKyA0ODsgeCArPSA5Nikge1xuICAgICAgY29uc3QgY3kgPSBiZWx0WSArIGJlbHRIICogMC41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4IC0gNiwgY3kgLSA4KTtcbiAgICAgIGN0eC5saW5lVG8oeCArIDYsIGN5KTtcbiAgICAgIGN0eC5saW5lVG8oeCAtIDYsIGN5ICsgOCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBOaWNlIFpvbmUgY3V0ZSBiYWRnZSBiZWxvdyBiZWx0IGNlbnRlciBpbiBzb3J0IG1vZGVcbiAgICBpZiAodGhpcy5jb252ZXlvci5tb2RlID09PSAnc29ydCcgJiYgIXRoaXMuY29udmV5b3IuY2xlYW5lZFNwYXJrbGUpIHtcbiAgICAgIGNvbnN0IGluTmljZSA9XG4gICAgICAgIHRoaXMuY29udmV5b3IuY3VycmVudFNwcml0ZUtleSAhPT0gbnVsbCAmJlxuICAgICAgICB0aGlzLmNvbnZleW9yLml0ZW1YID49IDAuMzYgJiZcbiAgICAgICAgdGhpcy5jb252ZXlvci5pdGVtWCA8PSAwLjY0O1xuICAgICAgY29uc3QgYmFkZ2VXID0gMTMyO1xuICAgICAgY29uc3QgYmFkZ2VIID0gMjQ7XG4gICAgICBjb25zdCBieCA9IHRoaXMud2lkdGggKiAwLjUgLSBiYWRnZVcgKiAwLjU7XG4gICAgICBjb25zdCBieSA9IGJlbHRZICsgYmVsdEggKyA2O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGluTmljZSA/ICcjZWRkODk2JyA6ICdyZ2JhKDI0OSwgMjQ2LCAyMzgsIDAuOTIpJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGJ4LCBieSwgYmFkZ2VXLCBiYWRnZUgsIDEyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzZTMzMmEnO1xuICAgICAgY3R4LmZvbnQgPSAnOTAwIDEycHggXCJWYXJlbGFSb3VuZFwiLCBcIkhpcmFnaW5vIE1hcnUgR290aGljIFByb05cIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoaW5OaWNlID8gJ1x1MjcyOCBcdTMwQ0FcdTMwQTRcdTMwQjlcdTMwQkVcdTMwRkNcdTMwRjNcdUZGMDEnIDogJ1x1MkI1MCBcdTMwQ0FcdTMwQTRcdTMwQjlcdTMwQkVcdTMwRkNcdTMwRjMnLCB0aGlzLndpZHRoICogMC41LCBieSArIGJhZGdlSCAqIDAuNSArIDEpO1xuICAgIH1cblxuICAgIC8vIFNwcmluZ3kgZ2VudGxlIHN0b3BwZXIgYnVtcGVyIGF0IHJpZ2h0IGVuZCBvZiBiZWx0IGluIHNvcnQgbW9kZSFcbiAgICBpZiAodGhpcy5jb252ZXlvci5tb2RlID09PSAnc29ydCcpIHtcbiAgICAgIGNvbnN0IGJ1bXAgPSBNYXRoLnNpbih0aGlzLmNvbnZleW9yLnN0b3BwZXJCb3VuY2UgKiBNYXRoLlBJICogMikgKiA4ICogdGhpcy5jb252ZXlvci5zdG9wcGVyQm91bmNlO1xuICAgICAgY29uc3Qgc3RvcFggPSB0aGlzLndpZHRoICogMC44NCArIGJ1bXA7XG4gICAgICBjb25zdCBzdG9wWSA9IGJlbHRZIC0gNDY7XG4gICAgICAvLyBTcHJpbmcgY29pbFxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oc3RvcFggKyAxNiwgc3RvcFkgKyAyMik7XG4gICAgICBjdHgubGluZVRvKHN0b3BYICsgMjYgLSBidW1wICogMC40LCBzdG9wWSArIDE0KTtcbiAgICAgIGN0eC5saW5lVG8oc3RvcFggKyAzNCAtIGJ1bXAgKiAwLjYsIHN0b3BZICsgMzApO1xuICAgICAgY3R4LmxpbmVUbyhzdG9wWCArIDQyLCBzdG9wWSArIDIyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJvdW5jeSBidW1wZXIgcGFkXG4gICAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5jb252ZXlvci5pdGVtU3RhdGUgPT09ICdzdG9wcGVkJyA/ICcjZGVjNDc2JyA6ICcjZGRhMDZlJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBzdG9wWCwgc3RvcFksIDE4LCA0NiwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFJvbGxlcnMgYXQgYm90aCBlbmRzXG4gICAgY29uc3Qgcm9sbGVyUiA9IGJlbHRIICogMC4yOTtcbiAgICBjb25zdCByb2xsZXJTcGluID0gdGhpcy50aW1lICogKGlzRmV2ZXIgPyA3LjIgOiA0LjUpO1xuICAgIGNvbnN0IGRyYXdSb2xsZXIgPSAoY3g6IG51bWJlciwgY3k6IG51bWJlcikgPT4ge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgIGN0eC5yb3RhdGUocm9sbGVyU3Bpbik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNWVlZDgnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIHJvbGxlclIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1yb2xsZXJSICogMC42NSwgMCk7XG4gICAgICBjdHgubGluZVRvKHJvbGxlclIgKiAwLjY1LCAwKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLXJvbGxlclIgKiAwLjY1KTtcbiAgICAgIGN0eC5saW5lVG8oMCwgcm9sbGVyUiAqIDAuNjUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDg4YzU2JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMCwgMCwgcm9sbGVyUiAqIDAuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH07XG4gICAgZHJhd1JvbGxlcihiZWx0WCArIHJhZGl1cywgYmVsdFkgKyBiZWx0SCAqIDAuNSk7XG4gICAgZHJhd1JvbGxlcihiZWx0WCArIGJlbHRXIC0gcmFkaXVzLCBiZWx0WSArIGJlbHRIICogMC41KTtcblxuICAgIC8vIEJvdW5jaW5nIHJlc291cmNlIGFjY3VtdWxhdGlvbiBnZW1zIGFsb25nIHRoZSByaWdodCBzaWRlIGluIE1pc3Npb24gNFxuICAgIGlmICh0aGlzLmNvbnZleW9yLnJlc291cmNlc0NvbGxlY3RlZCA+IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdtaXNzaW9uNCcpIHtcbiAgICAgIGNvbnN0IGNvdW50ID0gTWF0aC5taW4oMTAsIHRoaXMuY29udmV5b3IucmVzb3VyY2VzQ29sbGVjdGVkKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBneCA9IGJlbHRYICsgYmVsdFcgLSAyOCAtIGkgKiAyNDtcbiAgICAgICAgY29uc3QgZ3kgPSBiZWx0WSAtIDE2ICsgTWF0aC5zaW4odGhpcy50aW1lICogNC41ICsgaSAqIDAuNikgKiA0O1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gUkFJTkJPV19DT0xPUlNbaSAlIFJBSU5CT1dfQ09MT1JTLmxlbmd0aF07XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGd4LCBneSwgOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NvcnRpbmdBcm1zKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IGJlbHRZID0gdGhpcy5oZWlnaHQgKiAwLjUxO1xuICAgIGNvbnN0IGRyYXdBcm0gPSAoc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0Jywgc3dpbmc6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgaXNMZWZ0ID0gc2lkZSA9PT0gJ2xlZnQnO1xuICAgICAgY29uc3QgYmFzZVggPSBpc0xlZnQgPyB0aGlzLndpZHRoICogMC4xMyA6IHRoaXMud2lkdGggKiAwLjg3O1xuICAgICAgY29uc3QgYmFzZVkgPSBiZWx0WSAtIDYyO1xuICAgICAgY29uc3QgaWRsZVdhdmUgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAyLjggKyAoaXNMZWZ0ID8gMCA6IE1hdGguUEkpKSAqIDAuMTI7XG4gICAgICBjb25zdCByZWFjaCA9IE1hdGguc2luKHN3aW5nICogTWF0aC5QSSkgKiAwLjY4O1xuICAgICAgY29uc3QgYW5nbGUgPSAoaXNMZWZ0ID8gMC4zNSA6IC0wLjM1KSArIGlkbGVXYXZlICsgKGlzTGVmdCA/IHJlYWNoIDogLXJlYWNoKTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoYmFzZVgsIGJhc2VZKTtcbiAgICAgIC8vIE1vdW50aW5nIHBpdm90XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNWVlZDgnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIDEyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBBcm0gYmVhbVxuICAgICAgY3R4LnJvdGF0ZShhbmdsZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNMZWZ0ID8gJyM3ZGIzODknIDogJyNkZGEwNmUnO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtNiwgMCwgMTIsIDQyLCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIEZyaWVuZGx5IHBhZGRsZSB0aXBcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc0xlZnQgPyAnI2VkZjVlZScgOiAnI2Y3ZWRlMic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDQ0LCAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfTtcblxuICAgIGRyYXdBcm0oJ2xlZnQnLCB0aGlzLmFybVN3aW5nTGVmdCk7XG4gICAgZHJhd0FybSgncmlnaHQnLCB0aGlzLmFybVN3aW5nUmlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udmV5b3JJdGVtKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IGJlbHRZID0gdGhpcy5oZWlnaHQgKiAwLjUxO1xuXG4gICAgLy8gMS4gVXBjb21pbmcgaXRlbSBwcmV2aWV3IHBlZWtpbmcgb24gdGhlIGZhci1sZWZ0IG9mIHRoZSBiZWx0IGluIHNvcnQgbW9kZSFcbiAgICBpZiAodGhpcy5jb252ZXlvci5tb2RlID09PSAnc29ydCcgJiYgdGhpcy5jb252ZXlvci5uZXh0U3ByaXRlS2V5ICYmIHRoaXMuY29udmV5b3IuaXRlbVggPiAwLjI4KSB7XG4gICAgICBjb25zdCBuZXh0SW1nID0gdGhpcy5pbWFnZXMuZ2V0KGBzcHJpdGU6JHt0aGlzLmNvbnZleW9yLm5leHRTcHJpdGVLZXl9YCk7XG4gICAgICBpZiAobmV4dEltZyAmJiBuZXh0SW1nLmNvbXBsZXRlICYmIG5leHRJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICBjb25zdCBwcmV2aWV3QWxwaGEgPSBNYXRoLm1pbigwLjcyLCAodGhpcy5jb252ZXlvci5pdGVtWCAtIDAuMjgpICogMi40KTtcbiAgICAgICAgY29uc3QgcHggPSB0aGlzLndpZHRoICogMC4xMztcbiAgICAgICAgY29uc3QgcFNpemUgPSBNYXRoLm1heCg1OCwgTWF0aC5taW4oOTIsIHRoaXMuaGVpZ2h0ICogMC4xMjUpKTtcbiAgICAgICAgY29uc3QgcFNjYWxlID0gcFNpemUgLyBNYXRoLm1heChuZXh0SW1nLm5hdHVyYWxXaWR0aCwgbmV4dEltZy5uYXR1cmFsSGVpZ2h0KTtcbiAgICAgICAgY29uc3QgcGR3ID0gbmV4dEltZy5uYXR1cmFsV2lkdGggKiBwU2NhbGU7XG4gICAgICAgIGNvbnN0IHBkaCA9IG5leHRJbWcubmF0dXJhbEhlaWdodCAqIHBTY2FsZTtcbiAgICAgICAgY29uc3QgcGJvYiA9IE1hdGguc2luKHRoaXMudGltZSAqIDUuMiArIDEuMikgKiAzO1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSBwcmV2aWV3QWxwaGE7XG4gICAgICAgIGN0eC50cmFuc2xhdGUocHgsIGJlbHRZIC0gcGRoICogMC40MiArIHBib2IpO1xuICAgICAgICBjdHgucm90YXRlKE1hdGguc2luKHRoaXMudGltZSAqIDMuNSkgKiAwLjA1KTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShuZXh0SW1nLCAtcGR3ICogMC41LCAtcGRoICogMC41LCBwZHcsIHBkaCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQWN0aXZlIGl0ZW1cbiAgICBjb25zdCBrZXkgPSB0aGlzLmNvbnZleW9yLmN1cnJlbnRTcHJpdGVLZXk7XG4gICAgaWYgKCFrZXkpIHJldHVybjtcbiAgICBjb25zdCBpbWcgPSB0aGlzLmltYWdlcy5nZXQoYHNwcml0ZToke2tleX1gKTtcbiAgICBpZiAoIWltZyB8fCAhaW1nLmNvbXBsZXRlIHx8IGltZy5uYXR1cmFsV2lkdGggPT09IDApIHJldHVybjtcblxuICAgIGxldCB4OiBudW1iZXI7XG4gICAgbGV0IHJvdCA9IE1hdGguc2luKHRoaXMudGltZSAqIDUuNSkgKiAwLjA3NTtcbiAgICBsZXQgc3ggPSAxICsgTWF0aC5zaW4odGhpcy50aW1lICogNi4wKSAqIDAuMDQ7XG4gICAgbGV0IHN5ID0gMSAtIE1hdGguc2luKHRoaXMudGltZSAqIDYuMCkgKiAwLjA0O1xuICAgIGxldCBleHRyYUhvcCA9IDA7XG5cbiAgICBpZiAodGhpcy5jb252ZXlvci5tb2RlID09PSAnc29ydCcpIHtcbiAgICAgIHggPSB0aGlzLndpZHRoICogdGhpcy5jb252ZXlvci5pdGVtWDtcbiAgICAgIGlmICh0aGlzLmNvbnZleW9yLml0ZW1TdGF0ZSA9PT0gJ3JpZGluZycpIHtcbiAgICAgICAgLy8gTGl2ZWx5IHJvbGxpbmcvYm9iYmluZyBob3Agc3luY2VkIHRvIGJlbHQgbW92ZW1lbnQhXG4gICAgICAgIGV4dHJhSG9wID0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy50aW1lICogNy41KSkgKiAxMDtcbiAgICAgICAgcm90ID0gTWF0aC5zaW4odGhpcy50aW1lICogNy41KSAqIDAuMDk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY29udmV5b3IuaXRlbVN0YXRlID09PSAnc3RvcHBlZCcpIHtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuY29udmV5b3Iuc3RvcHBlckJvdW5jZTtcbiAgICAgICAgc3ggPSAxIC0gYiAqIDAuMTQ7XG4gICAgICAgIHN5ID0gMSArIGIgKiAwLjE0O1xuICAgICAgICByb3QgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiA0KSAqIDAuMDQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY29udmV5b3IuaXRlbVN0YXRlID09PSAnbG9vcGluZycpIHtcbiAgICAgICAgLy8gUGxheWZ1bCBnZW50bGUgcmV0dXJuIGFyYyBiYWNrIHRvIGxlZnQgc2lkZVxuICAgICAgICBjb25zdCBsb29wTm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsICh0aGlzLmNvbnZleW9yLml0ZW1YIC0gMC4xNikgLyAoMC43NyAtIDAuMTYpKSk7XG4gICAgICAgIGV4dHJhSG9wID0gTWF0aC5zaW4obG9vcE5vcm0gKiBNYXRoLlBJKSAqIDU2O1xuICAgICAgICByb3QgPSAtMC4xODtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcCA9IHRoaXMuY29udmV5b3IuaXRlbUVudGVyUHJvZ3Jlc3M7XG4gICAgICBjb25zdCB0ID0gdGhpcy5lYXNlT3V0QmFjayhwKTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMud2lkdGggKiAwLjE1O1xuICAgICAgY29uc3QgY2VudGVyWCA9IHRoaXMud2lkdGggKiAwLjU7XG4gICAgICB4ID0gc3RhcnRYICsgKGNlbnRlclggLSBzdGFydFgpICogdDtcbiAgICAgIGlmIChwIDwgMSkge1xuICAgICAgICBjb25zdCBob3AgPSBNYXRoLnNpbihwICogTWF0aC5QSSk7XG4gICAgICAgIHN4ID0gMSAtIGhvcCAqIDAuMTI7XG4gICAgICAgIHN5ID0gMSArIGhvcCAqIDAuMTU7XG4gICAgICAgIHJvdCArPSAoMSAtIHApICogLTAuMTg7XG4gICAgICAgIGV4dHJhSG9wID0gaG9wICogMjQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY29udmV5b3Iuc2hha2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmNvbnZleW9yLnNoYWtlVGltZXIgKiAzODtcbiAgICAgIHggKz0gTWF0aC5zaW4ocykgKiAxNTtcbiAgICAgIHJvdCA9IE1hdGguc2luKHMpICogMC4xNztcbiAgICAgIHN4ID0gMS4wODtcbiAgICAgIHN5ID0gMC45MjtcbiAgICB9XG5cbiAgICBjb25zdCBpdGVtU2l6ZSA9IE1hdGgubWF4KDkyLCBNYXRoLm1pbigxNTYsIHRoaXMuaGVpZ2h0ICogMC4yMTUpKTtcbiAgICBjb25zdCBzY2FsZSA9IGl0ZW1TaXplIC8gTWF0aC5tYXgoaW1nLm5hdHVyYWxXaWR0aCwgaW1nLm5hdHVyYWxIZWlnaHQpO1xuICAgIGNvbnN0IGR3ID0gaW1nLm5hdHVyYWxXaWR0aCAqIHNjYWxlO1xuICAgIGNvbnN0IGRoID0gaW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiA0LjUpICogNCAtIGV4dHJhSG9wO1xuICAgIGNvbnN0IHkgPSBiZWx0WSAtIGRoICogMC40NCArIGJvYjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gRHluYW1pYyBzb2Z0IHNoYWRvdyBvbiBiZWx0XG4gICAgY29uc3Qgc2hhZG93U2NhbGUgPSBNYXRoLm1heCgwLjU1LCAxIC0gTWF0aC5tYXgoMCwgLWJvYikgKiAwLjAxMSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQwLCAzMCwgMjAsIDAuMiknO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSh4LCBiZWx0WSArIDEwLCBkdyAqIDAuMzYgKiBzaGFkb3dTY2FsZSwgMTAgKiBzaGFkb3dTY2FsZSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBTdWJ0bGUgZ29sZGVuIGdsb3cgcmluZyB3aGVuIGluc2lkZSBOaWNlIFpvbmUhXG4gICAgaWYgKHRoaXMuY29udmV5b3IubW9kZSA9PT0gJ3NvcnQnICYmIHRoaXMuY29udmV5b3IuaXRlbVggPj0gMC4zNiAmJiB0aGlzLmNvbnZleW9yLml0ZW1YIDw9IDAuNjQpIHtcbiAgICAgIGNvbnN0IGdsb3dSID0gaXRlbVNpemUgKiAwLjU2O1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh4LCB5LCA4LCB4LCB5LCBnbG93Uik7XG4gICAgICBnLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMzgsIDIyNCwgMTU4LCAwLjQpJyk7XG4gICAgICBnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyMzgsIDIyNCwgMTU4LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHgsIHksIGdsb3dSLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gICAgY3R4LnJvdGF0ZShyb3QpO1xuICAgIGN0eC5zY2FsZShzeCwgc3kpO1xuICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAtZHcgKiAwLjUsIC1kaCAqIDAuNSwgZHcsIGRoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJvY2Vzc0VmZmVjdCgpOiB2b2lkIHtcbiAgICBjb25zdCBlZmYgPSB0aGlzLmNvbnZleW9yLnByb2Nlc3NFZmZlY3Q7XG4gICAgaWYgKCFlZmYpIHJldHVybjtcbiAgICBjb25zdCBwID0gZWZmLnRpbWVyIC8gZWZmLmR1cmF0aW9uO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICBpZiAoZWZmLmtpbmQgPT09ICdpbmNpbmVyYXRlJykge1xuICAgICAgY29uc3QgY3ggPSB0aGlzLndpZHRoICogMC4yMjtcbiAgICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjQ2O1xuICAgICAgY29uc3QgciA9IDY4ICsgTWF0aC5zaW4ocCAqIE1hdGguUEkpICogMzg7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgMTAsIGN4LCBjeSwgcik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNDQsIDIyOCwgMTY2LCAwLjg1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjE2LCAxNDAsIDg2LCAwLjUyKScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjE2LCAxNDAsIDg2LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gU2hyaW5raW5nIGN1YmUgYmFyIHZpc3VhbCBzaG93aW5nIHZvbHVtZSByZWR1Y3Rpb25cbiAgICAgIGNvbnN0IHNocmluayA9IE1hdGgubWF4KDAuMTgsIDEgLSBwICogMC43OCk7XG4gICAgICBjb25zdCBiYXJXID0gOTQgKiBzaHJpbms7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGY0ZTMnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGN4IC0gYmFyVyAqIDAuNSwgY3kgLSAxNiwgYmFyVywgMzIsIDEwKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNzg7XG4gICAgICBjb25zdCBjeSA9IHRoaXMuaGVpZ2h0ICogMC40NDtcbiAgICAgIGNvbnN0IHIgPSA3OCArIE1hdGguc2luKHAgKiBNYXRoLlBJKSAqIDQwO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChjeCwgY3ksIDEyLCBjeCwgY3ksIHIpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjE4LCAyNDAsIDIyMiwgMC44OCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNiwgJ3JnYmEoOTEsIDE1NCwgMTA3LCAwLjQ1KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoOTEsIDE1NCwgMTA3LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgY29uc3QgZ29vZHNJbWcgPSB0aGlzLmltYWdlcy5nZXQoJ3Nwcml0ZTpyZWN5Y2xlZF9nb29kcycpO1xuICAgICAgaWYgKGdvb2RzSW1nICYmIGdvb2RzSW1nLmNvbXBsZXRlICYmIGdvb2RzSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgICAgY29uc3QgcG9wU2NhbGUgPSB0aGlzLmVhc2VPdXRCYWNrKE1hdGgubWluKDEsIHAgKiAxLjgpKTtcbiAgICAgICAgY29uc3Qgc2l6ZSA9IDEzNCAqIHBvcFNjYWxlO1xuICAgICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiA4KSAqIDQ7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5ICsgYm9iKTtcbiAgICAgICAgY3R4LnJvdGF0ZShNYXRoLnNpbih0aGlzLnRpbWUgKiA1KSAqIDAuMDgpO1xuICAgICAgICBjdHguZHJhd0ltYWdlKGdvb2RzSW1nLCAtc2l6ZSAqIDAuNSwgLXNpemUgKiAwLjUsIHNpemUsIHNpemUpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNSU5JLUdBTUUgQTogUEVUIEJPVFRMRSBQUkVQIFNUQUdFIC0tLS0tLS0tLS1cbiAgcHJpdmF0ZSBkcmF3UGV0UHJlcFN0YWdlKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHBwID0gdGhpcy5wZXRQcmVwO1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuaGVpZ2h0ICogMC41MjtcbiAgICBjb25zdCBzID0gTWF0aC5tYXgoMTQ1LCBNYXRoLm1pbigyMzAsIHRoaXMuaGVpZ2h0ICogMC4zMikpO1xuXG4gICAgY29uc3QgdGhlbWVzID0gW1xuICAgICAge1xuICAgICAgICBuYW1lOiAnXHUzMDRBXHUzMDYxXHUzMDgzJyxcbiAgICAgICAgY2FwQ29sb3I6ICcjNWI5YTZiJyxcbiAgICAgICAgY2FwU3RyaXBlOiAnIzNkNzA0YicsXG4gICAgICAgIGxhYmVsTWFpbjogJyM3ZGIzODknLFxuICAgICAgICBsYWJlbEFjY2VudDogJyNmNWVjYzgnLFxuICAgICAgICBzdGFpbkNvbG9yOiAncmdiYSgxMzYsIDE2NiwgODIsIDAuNDUpJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIG5hbWU6ICdcdTMwQjhcdTMwRTVcdTMwRkNcdTMwQjknLFxuICAgICAgICBjYXBDb2xvcjogJyNkODhjNTYnLFxuICAgICAgICBjYXBTdHJpcGU6ICcjYTg2MDMwJyxcbiAgICAgICAgbGFiZWxNYWluOiAnI2UwYTI3NCcsXG4gICAgICAgIGxhYmVsQWNjZW50OiAnI2Y3ZWVkMicsXG4gICAgICAgIHN0YWluQ29sb3I6ICdyZ2JhKDIxNiwgMTQ4LCA4MCwgMC40NSknLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbmFtZTogJ1x1MzBCNVx1MzBBNFx1MzBDMFx1MzBGQycsXG4gICAgICAgIGNhcENvbG9yOiAnIzYzOWViNScsXG4gICAgICAgIGNhcFN0cmlwZTogJyM0NDc1OGEnLFxuICAgICAgICBsYWJlbE1haW46ICcjODBiNGM5JyxcbiAgICAgICAgbGFiZWxBY2NlbnQ6ICcjZTZmMGY1JyxcbiAgICAgICAgc3RhaW5Db2xvcjogJ3JnYmEoOTksIDE1OCwgMTgxLCAwLjM4KScsXG4gICAgICB9LFxuICAgIF07XG4gICAgY29uc3QgdGhlbWUgPSB0aGVtZXNbcHAuYm90dGxlSW5kZXggJSB0aGVtZXMubGVuZ3RoXTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBDdXRlIGJyaWdodCB3YXNoaW5nIHRyYXkgcGVkZXN0YWxcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ5LCAyNDYsIDIzOCwgMC45NCknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGN4IC0gcyAqIDEuMTIsIGN5ICsgcyAqIDAuNDIsIHMgKiAyLjI0LCAzNCwgMTcpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gU29mdCBzcGFya2xlIGF1cmEgYmVoaW5kIGJvdHRsZSB3aGVuIDEwMCUgY2xlYW4gb3IgZG9uZSFcbiAgICBpZiAocHAuY2xlYW5WaXN1YWwgPj0gOTUgfHwgcHAuc3RlcCA+PSAzKSB7XG4gICAgICBjb25zdCByID0gcyAqICgwLjgyICsgTWF0aC5zaW4odGhpcy50aW1lICogNikgKiAwLjA2KTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoY3gsIGN5LCAxMiwgY3gsIGN5LCByKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIxNiwgMjM4LCAyNDQsIDAuOCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDEyNSwgMTc5LCAxMzcsIDAuMzIpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxMjUsIDE3OSwgMTM3LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGN4LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBDYXJ0b29uIGZhdWNldCBub3p6bGUgZHVyaW5nIFN0ZXAgMiAoYmVmb3JlL2R1cmluZyB3YXRlciBwb3VyKVxuICAgIGlmIChwcC5zdGVwID09PSAyICYmICghcHAud2F0ZXJQb3VyZWQgfHwgcHAud2F0ZXJQb3VyVGltZXIgPiAwKSkge1xuICAgICAgY29uc3QgZlkgPSBjeSAtIHMgKiAwLjY4O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIC8vIFBpcGUgJiBzcG91dFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZGNlOGVlJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGN4IC0gMTQsIGZZIC0gMzgsIDI4LCAzNCwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjODBiNGM5JztcbiAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY3ggLSAyMiwgZlkgLSAxMCwgNDQsIDE0LCA3KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIC8vIFNwYXJrbGluZyBwb3VyaW5nIHdhdGVyIHN0cmVhbSB3aGVuIHBvdXJpbmchXG4gICAgICBpZiAocHAud2F0ZXJQb3VyVGltZXIgPiAwKSB7XG4gICAgICAgIGNvbnN0IHN0cmVhbVcgPSAxMCArIE1hdGguc2luKHRoaXMudGltZSAqIDI4KSAqIDIuNTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChjeCwgZlkgKyA0LCBjeCwgY3kgKyBzICogMC4yNSk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDE0OCwgMjAwLCAyMTgsIDAuOSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoOTksIDE1OCwgMTgxLCAwLjYpJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoY3ggLSBzdHJlYW1XICogMC41LCBmWSArIDQsIHN0cmVhbVcsIHMgKiAwLjg1KTtcbiAgICAgICAgLy8gV2hpdGUgd2F0ZXIgaGlnaGxpZ2h0c1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUwLCAyNDgsIDI0MiwgMC43MiknO1xuICAgICAgICBjdHguZmlsbFJlY3QoY3ggLSBzdHJlYW1XICogMC4yLCBmWSArIDEwICsgKCh0aGlzLnRpbWUgKiAxODApICUgNDApLCAzLCAxOCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHZW50bGUgaW52aXRpbmcgd2F0ZXIgZHJvcGxldCBoYW5naW5nIGZyb20gZmF1Y2V0XG4gICAgICAgIGNvbnN0IGRyb3BZID0gZlkgKyAxMiArIE1hdGguc2luKHRoaXMudGltZSAqIDYpICogNDtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNzlhZWM0JztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oY3gsIGRyb3BZIC0gOSk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGN4ICsgOSwgZHJvcFkgKyAzLCBjeCwgZHJvcFkgKyA5KTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oY3ggLSA5LCBkcm9wWSArIDMsIGN4LCBkcm9wWSAtIDkpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEVudGVyLCBleGl0LCBzaGFrZSAmIHNxdWFzaCB0cmFuc2Zvcm1zXG4gICAgY29uc3QgZW50ZXJUID0gdGhpcy5lYXNlT3V0QmFjayhwcC5lbnRlclByb2dyZXNzKTtcbiAgICBjb25zdCBleGl0WCA9IHBwLmV4aXRQcm9ncmVzcyAqIHRoaXMud2lkdGggKiAwLjQ1O1xuICAgIGNvbnN0IHNoYWtlU2hpZnRYID0gTWF0aC5zaW4ocHAuc2hha2VJbXB1bHNlICogTWF0aC5QSSAqIDMpICogMTggKiBwcC5zaGFrZUltcHVsc2UgKiBwcC5zaGFrZURpcjtcbiAgICBjb25zdCBzaGFrZVJvdCA9IE1hdGguc2luKHBwLnNoYWtlSW1wdWxzZSAqIE1hdGguUEkgKiAzKSAqIDAuMjIgKiBwcC5zaGFrZUltcHVsc2UgKiBwcC5zaGFrZURpcjtcbiAgICBjb25zdCB3aWdnbGUgPSBwcC53aWdnbGVUaW1lciA+IDAgPyBNYXRoLnNpbihwcC53aWdnbGVUaW1lciAqIDM2KSAqIDAuMSA6IDA7XG4gICAgY29uc3QgYm9iID0gcHAuc3RlcCA9PT0gMyB8fCBwcC5zdGVwID09PSA0ID8gMCA6IE1hdGguc2luKHRoaXMudGltZSAqIDMuOCkgKiA0O1xuXG4gICAgLy8gU3F1YXNoIHRyYW5zZm9ybSAoY29tcHJlc3NlcyB2ZXJ0aWNhbGx5ICYgd2lkZW5zIGhvcml6b250YWxseSwgYW5jaG9yZWQgbmVhciBib3R0b20pXG4gICAgY29uc3Qgc3EgPSBwcC5zcXVhc2hWaXN1YWw7XG4gICAgY29uc3Qgc2NhbGVYID0gZW50ZXJUICogKDEgKyBzcSAqIDAuMjIpO1xuICAgIGNvbnN0IHNjYWxlWSA9IGVudGVyVCAqICgxIC0gc3EgKiAwLjUyKTtcbiAgICBjb25zdCBzcXVhc2hPZmZzZXRZID0gc3EgKiBzICogMC4yMTtcblxuICAgIGNvbnN0IGJ3ID0gcyAqIDAuNDY7IC8vIGJvdHRsZSBib2R5IHdpZHRoXG4gICAgY29uc3QgYmggPSBzICogMC42NjsgLy8gYm90dGxlIGJvZHkgaGVpZ2h0XG4gICAgY29uc3QgbmVja1cgPSBidyAqIDAuMzQ7XG4gICAgY29uc3QgbmVja0ggPSBzICogMC4xNDtcbiAgICBjb25zdCBib2R5VG9wID0gLWJoICogMC4zNTtcbiAgICBjb25zdCBib2R5Qm90ID0gYmggKiAwLjY1O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKGN4ICsgZXhpdFggKyBzaGFrZVNoaWZ0WCwgY3kgKyBib2IgKyBzcXVhc2hPZmZzZXRZKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcHAuZXhpdFByb2dyZXNzICogMC45KTtcbiAgICBjdHgucm90YXRlKHdpZ2dsZSArIHNoYWtlUm90KTtcbiAgICBjdHguc2NhbGUoc2NhbGVYLCBzY2FsZVkpO1xuXG4gICAgLy8gSGVscGVyIHRvIGRlZmluZSBjcmlzcCBjYXJ0b29uIFBFVCBib3R0bGUgc2lsaG91ZXR0ZSBwYXRoXG4gICAgY29uc3QgdHJhY2VCb3R0bGVQYXRoID0gKCkgPT4ge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgLy8gTmVjayB0b3AtbGVmdFxuICAgICAgY3R4Lm1vdmVUbygtbmVja1cgKiAwLjUsIGJvZHlUb3AgLSBuZWNrSCk7XG4gICAgICBjdHgubGluZVRvKG5lY2tXICogMC41LCBib2R5VG9wIC0gbmVja0gpO1xuICAgICAgY3R4LmxpbmVUbyhuZWNrVyAqIDAuNSwgYm9keVRvcCAtIG5lY2tIICogMC4zNSk7XG4gICAgICAvLyBSaWdodCBzaG91bGRlciBjdXJ2ZVxuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oYncgKiAwLjQ4LCBib2R5VG9wIC0gbmVja0ggKiAwLjEsIGJ3ICogMC41LCBib2R5VG9wICsgYmggKiAwLjE0KTtcbiAgICAgIC8vIFJpZ2h0IHNpZGUgZG93biB0byByb3VuZGVkIGJhc2VcbiAgICAgIGN0eC5saW5lVG8oYncgKiAwLjUsIGJvZHlCb3QgLSAxNik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhidyAqIDAuNSwgYm9keUJvdCwgYncgKiAwLjM0LCBib2R5Qm90KTtcbiAgICAgIGN0eC5saW5lVG8oLWJ3ICogMC4zNCwgYm9keUJvdCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygtYncgKiAwLjUsIGJvZHlCb3QsIC1idyAqIDAuNSwgYm9keUJvdCAtIDE2KTtcbiAgICAgIC8vIExlZnQgc2lkZSB1cCB0byBzaG91bGRlclxuICAgICAgY3R4LmxpbmVUbygtYncgKiAwLjUsIGJvZHlUb3AgKyBiaCAqIDAuMTQpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oLWJ3ICogMC40OCwgYm9keVRvcCAtIG5lY2tIICogMC4xLCAtbmVja1cgKiAwLjUsIGJvZHlUb3AgLSBuZWNrSCAqIDAuMzUpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIH07XG5cbiAgICAvLyAxLiBUcmFuc2x1Y2VudCBnbG9zc3kgUEVUIGJvdHRsZSBib2R5IGZpbGxcbiAgICB0cmFjZUJvdHRsZVBhdGgoKTtcbiAgICBjb25zdCBib3R0bGVHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KC1idyAqIDAuNSwgMCwgYncgKiAwLjUsIDApO1xuICAgIGJvdHRsZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIyNCwgMjM4LCAyNDQsIDAuOTIpJyk7XG4gICAgYm90dGxlR3JhZC5hZGRDb2xvclN0b3AoMC4zMiwgJ3JnYmEoMjUwLCAyNDksIDI0NSwgMC45NiknKTtcbiAgICBib3R0bGVHcmFkLmFkZENvbG9yU3RvcCgwLjc1LCAncmdiYSgyMTYsIDIzNCwgMjQyLCAwLjg4KScpO1xuICAgIGJvdHRsZUdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDE5NCwgMjIwLCAyMzIsIDAuOTIpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJvdHRsZUdyYWQ7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIDIuIENsaXBwZWQgaW50ZXJpb3IgY29udGVudHM6IHN0YWlucywgc2xvc2hpbmcgYnViYmx5IHdhdGVyLCBncmlwIHJpYnNcbiAgICBjdHguc2F2ZSgpO1xuICAgIHRyYWNlQm90dGxlUGF0aCgpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBSZW1haW5pbmcgc3RpY2t5IGRyaW5rIHNwb3RzIGluc2lkZSBib3R0bGUgKGZhZGUgb3V0IGFzIGNsZWFuVmlzdWFsIC0+IDEwMClcbiAgICBjb25zdCBkaXJ0QWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcHAuY2xlYW5WaXN1YWwgLyAxMDApO1xuICAgIGlmIChkaXJ0QWxwaGEgPiAwLjAyKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gdGhlbWUuc3RhaW5Db2xvcjtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGRpcnRBbHBoYTtcbiAgICAgIGNvbnN0IHNwb3RzID0gW1xuICAgICAgICBbLWJ3ICogMC4yMiwgYm9keUJvdCAtIDIyLCAxM10sXG4gICAgICAgIFtidyAqIDAuMTgsIGJvZHlCb3QgLSAzNiwgMTFdLFxuICAgICAgICBbLWJ3ICogMC4wOCwgYm9keUJvdCAtIDUyLCA5XSxcbiAgICAgICAgW2J3ICogMC4yNCwgYm9keUJvdCAtIDE0LCAxMF0sXG4gICAgICAgIFstYncgKiAwLjI2LCBib2R5Qm90IC0gNDQsIDhdLFxuICAgICAgXTtcbiAgICAgIGZvciAoY29uc3QgW3N4LCBzeSwgc3JdIG9mIHNwb3RzKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhzeCwgc3ksIHNyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIH1cblxuICAgIC8vIFNsb3NoaW5nIGFuaW1hdGVkIGJ1YmJseSB3YXRlciBpbnNpZGUhXG4gICAgaWYgKHBwLndhdGVyTGV2ZWwgPiAwLjAyKSB7XG4gICAgICBjb25zdCB3YXRlckggPSBiaCAqIHBwLndhdGVyTGV2ZWw7XG4gICAgICBjb25zdCB3YXRlclRvcFkgPSBib2R5Qm90IC0gd2F0ZXJIO1xuICAgICAgY29uc3Qgc2xvc2hUaWx0ID0gTWF0aC5zaW4odGhpcy50aW1lICogMTIgKyBwcC5zaGFrZUltcHVsc2UgKiA4KSAqICg3ICsgcHAuc2hha2VJbXB1bHNlICogMjIpICogcHAuc2hha2VEaXI7XG4gICAgICBjb25zdCB3YXRlckdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgd2F0ZXJUb3BZLCAwLCBib2R5Qm90KTtcbiAgICAgIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTQ4LCAyMDAsIDIxOCwgMC43NiknKTtcbiAgICAgIHdhdGVyR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoOTksIDE1OCwgMTgxLCAwLjg0KScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHdhdGVyR3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLWJ3ICogMC42LCBib2R5Qm90ICsgMTApO1xuICAgICAgY3R4LmxpbmVUbygtYncgKiAwLjYsIHdhdGVyVG9wWSAtIHNsb3NoVGlsdCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygwLCB3YXRlclRvcFkgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAxNikgKiAoNiArIHBwLnNoYWtlSW1wdWxzZSAqIDEwKSwgYncgKiAwLjYsIHdhdGVyVG9wWSArIHNsb3NoVGlsdCk7XG4gICAgICBjdHgubGluZVRvKGJ3ICogMC42LCBib2R5Qm90ICsgMTApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gV2hpdGUgZm9hbSB3YXZlIGNyZXN0ICsgaW50ZXJpb3IgYnViYmxlc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjUwLCAyNDgsIDI0MiwgMC44MiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1idyAqIDAuNTUsIHdhdGVyVG9wWSAtIHNsb3NoVGlsdCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygwLCB3YXRlclRvcFkgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAxNikgKiAoNiArIHBwLnNoYWtlSW1wdWxzZSAqIDEwKSwgYncgKiAwLjU1LCB3YXRlclRvcFkgKyBzbG9zaFRpbHQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCBieCA9IE1hdGguc2luKHRoaXMudGltZSAqIDMuMiArIGkgKiAxLjkpICogYncgKiAwLjMyO1xuICAgICAgICBjb25zdCBieSA9IGJvZHlCb3QgLSAxMiAtICgodGhpcy50aW1lICogNDIgKyBpICogMjMpICUgTWF0aC5tYXgoMjAsIHdhdGVySCAtIDgpKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MCwgMjQ4LCAyNDIsIDAuNzgpJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGJ4LCBieSwgMy41ICsgKGkgJSAzKSAqIDEuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBob3Jpem9udGFsIHBsYXN0aWMgYm90dGxlIHJpYnNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDE3MCwgMTkwLCAwLjQyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDIuNTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IDM7IHIrKykge1xuICAgICAgY29uc3QgcnkgPSBib2R5VG9wICsgYmggKiAoMC4yOCArIHIgKiAwLjIyKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLWJ3ICogMC40MiwgcnkpO1xuICAgICAgY3R4LmxpbmVUbyhidyAqIDAuNDIsIHJ5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBHbG9zc3kgd2hpdGUgaGlnaGxpZ2h0IHN0cmlwIG9uIGxlZnQgc2lkZVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTUsIDI1MywgMjQ4LCAwLjYpJztcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIC1idyAqIDAuMzYsIGJvZHlUb3AgKyBiaCAqIDAuMTYsIGJ3ICogMC4xNCwgYmggKiAwLjcyLCA2KTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gQ3JpbmtsZSB6aWctemFnIGxpbmVzIHdoZW4gc3F1YXNoZWQhXG4gICAgaWYgKHNxID4gMC4xNSkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTA3LCA5MSwgNzgsIDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKC1idyAqIDAuMzgsIGJvZHlUb3AgKyBiaCAqIDAuMzgpO1xuICAgICAgY3R4LmxpbmVUbygtYncgKiAwLjEyLCBib2R5VG9wICsgYmggKiAwLjUyKTtcbiAgICAgIGN0eC5saW5lVG8oYncgKiAwLjE0LCBib2R5VG9wICsgYmggKiAwLjM2KTtcbiAgICAgIGN0eC5saW5lVG8oYncgKiAwLjM2LCBib2R5VG9wICsgYmggKiAwLjU0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDMuIEJvdHRsZSBvdXRlciBjcmlzcCBjYXJ0b29uIG91dGxpbmVcbiAgICB0cmFjZUJvdHRsZVBhdGgoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZiNWI0ZSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuODtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFZpc2libGUgc2NyZXcgdGhyZWFkcyBvbiBvcGVuIG5lY2shXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM4YWE0YjInO1xuICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgZm9yIChsZXQgdCA9IDA7IHQgPCAyOyB0KyspIHtcbiAgICAgIGNvbnN0IHR5ID0gYm9keVRvcCAtIG5lY2tIICsgNiArIHQgKiA3O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygtbmVja1cgKiAwLjQ4LCB0eSk7XG4gICAgICBjdHgubGluZVRvKG5lY2tXICogMC40OCwgdHkgKyAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyA0LiBJbnRlcmFjdGl2ZSBTdHJpcC1ieS1TdHJpcCBQZWVsaW5nIExBQkVMIGJhbmQhXG4gICAgaWYgKHBwLmxhYmVsRmx5UHJvZ3Jlc3MgPCAwLjk5KSB7XG4gICAgICBjb25zdCBwZWVsID0gcHAubGFiZWxQZWVsVmlzdWFsOyAvLyAwIC0+IDFcbiAgICAgIGNvbnN0IGZseSA9IHBwLmxhYmVsRmx5UHJvZ3Jlc3M7XG4gICAgICBjb25zdCBsYWJlbFkgPSBib2R5VG9wICsgYmggKiAwLjI4O1xuICAgICAgY29uc3QgbGFiZWxIID0gYmggKiAwLjM2O1xuICAgICAgY29uc3QgZnVsbFcgPSBidyArIDQ7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gZmx5KTtcbiAgICAgIC8vIFJlbWFpbmluZyBhdHRhY2hlZCBwb3J0aW9uIHNocmlua3MgZnJvbSByaWdodCB0byBsZWZ0XG4gICAgICBjb25zdCByZW1haW5SYXRpbyA9IE1hdGgubWF4KDAsIDEgLSBwZWVsKTtcbiAgICAgIGlmIChyZW1haW5SYXRpbyA+IDAuMDQpIHtcbiAgICAgICAgY29uc3QgcmVtYWluVyA9IGZ1bGxXICogcmVtYWluUmF0aW87XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSB0aGVtZS5sYWJlbE1haW47XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgLWZ1bGxXICogMC41LCBsYWJlbFksIHJlbWFpblcsIGxhYmVsSCwgNik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBEZWNvcmF0aXZlIHN0cmlwZSAmIHRleHQgY2xpcHBlZCB0byByZW1haW5pbmcgbGFiZWxcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtZnVsbFcgKiAwLjUsIGxhYmVsWSwgcmVtYWluVywgbGFiZWxILCA2KTtcbiAgICAgICAgY3R4LmNsaXAoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoZW1lLmxhYmVsQWNjZW50O1xuICAgICAgICBjdHguZmlsbFJlY3QoLWZ1bGxXICogMC41LCBsYWJlbFkgKyBsYWJlbEggKiAwLjI1LCBmdWxsVywgbGFiZWxIICogMC41KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2UzMzJhJztcbiAgICAgICAgY3R4LmZvbnQgPSBgOTAwICR7TWF0aC5yb3VuZChzICogMC4wOTUpfXB4IFwiVmFyZWxhUm91bmRcIiwgXCJIaXJhZ2lubyBNYXJ1IEdvdGhpYyBQcm9OXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KHRoZW1lLm5hbWUsIDAsIGxhYmVsWSArIGxhYmVsSCAqIDAuNTIpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAgIC8vIEdsb3dpbmcgcGVyZm9yYXRlZCB0ZWFyIGxpbmUgb24gcmlnaHQgZWRnZSBvZiByZW1haW5pbmcgbGFiZWwgZHVyaW5nIFN0ZXAgMSFcbiAgICAgICAgaWYgKHBwLnN0ZXAgPT09IDEpIHtcbiAgICAgICAgICBjb25zdCB0ZWFyWCA9IC1mdWxsVyAqIDAuNSArIHJlbWFpblc7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmMmU2YjgnO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKHRlYXJYLCBsYWJlbFkgKyAyKTtcbiAgICAgICAgICBjdHgubGluZVRvKHRlYXJYLCBsYWJlbFkgKyBsYWJlbEggLSAyKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDdXJsZWQtYmFjayBwZWVsZWQgc3RyaXAgZmx1dHRlcmluZyB0byB0aGUgcmlnaHQhXG4gICAgICBpZiAocGVlbCA+IDAuMDUpIHtcbiAgICAgICAgY29uc3QgY3VybFN0YXJ0WCA9IC1mdWxsVyAqIDAuNSArIGZ1bGxXICogcmVtYWluUmF0aW8gKyBmbHkgKiBzICogMC42NTtcbiAgICAgICAgY29uc3QgY3VybFcgPSBNYXRoLm1pbihmdWxsVyAqIDAuNTUsIGZ1bGxXICogcGVlbCAqIDAuNjUpO1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHgudHJhbnNsYXRlKGN1cmxTdGFydFgsIGxhYmVsWSArIGxhYmVsSCAqIDAuNSAtIGZseSAqIDI4KTtcbiAgICAgICAgY3R4LnJvdGF0ZSgwLjE4ICsgcGVlbCAqIDAuMzUgKyBmbHkgKiAxLjEpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmOWY2ZWUnO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZiNWI0ZSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjg7XG4gICAgICAgIHRoaXMucm91bmRSZWN0KGN0eCwgMCwgLWxhYmVsSCAqIDAuNDgsIGN1cmxXLCBsYWJlbEggKiAwLjk2LCA2KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA1LiBJbnRlcmFjdGl2ZSBVbnNjcmV3aW5nICYgUG9wcGluZyBDQVAhXG4gICAgaWYgKHBwLmNhcEZseVByb2dyZXNzIDwgMC45OSkge1xuICAgICAgY29uc3Qgc3BpbiA9IHBwLmNhcFNwaW5WaXN1YWw7IC8vIDAuLjEgYXMgdGFwcyAwLi4zXG4gICAgICBjb25zdCBmbHkgPSBwcC5jYXBGbHlQcm9ncmVzczsgLy8gMC4uMSBwb3BwaW5nIG9mZlxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGNvbnN0IGNhcFcgPSBuZWNrVyAqIDEuMzI7XG4gICAgICBjb25zdCBjYXBIID0gMjI7XG4gICAgICBjb25zdCBsaWZ0WSA9IC1zcGluICogMTI7XG4gICAgICBjb25zdCBmbHlYID0gZmx5ICogcyAqIDAuNjg7XG4gICAgICBjb25zdCBmbHlZID0gLU1hdGguc2luKGZseSAqIE1hdGguUEkpICogODUgLSBmbHkgKiAzNTtcbiAgICAgIGN0eC50cmFuc2xhdGUoZmx5WCwgYm9keVRvcCAtIG5lY2tIIC0gNCArIGxpZnRZICsgZmx5WSk7XG4gICAgICBjdHgucm90YXRlKGZseSA+IDAgPyBmbHkgKiBNYXRoLlBJICogNCA6IE1hdGguc2luKHNwaW4gKiBNYXRoLlBJICogMykgKiAwLjE0KTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBmbHkgKiAwLjg1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB0aGVtZS5jYXBDb2xvcjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCAtY2FwVyAqIDAuNSwgLWNhcEggKiAwLjUsIGNhcFcsIGNhcEgsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFZlcnRpY2FsIGdyaXAgcmlkZ2VzIG9uIGNhcCAoc2hpZnQgaG9yaXpvbnRhbGx5IHRvIGxvb2sgbGlrZSBzcGlubmluZyEpXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGVtZS5jYXBTdHJpcGU7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi4yO1xuICAgICAgY29uc3QgcmlkZ2VTaGlmdCA9IChzcGluICogMTgpICUgODtcbiAgICAgIGZvciAobGV0IHJ4ID0gLWNhcFcgKiAwLjM1ICsgcmlkZ2VTaGlmdDsgcnggPD0gY2FwVyAqIDAuMzU7IHJ4ICs9IDgpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHJ4LCAtY2FwSCAqIDAuMzIpO1xuICAgICAgICBjdHgubGluZVRvKHJ4LCBjYXBIICogMC4zMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNi4gU3BhcmtseSBvcmJpdGluZyBnbGludHMgd2hlbiBjbGVhbiFcbiAgICBpZiAocHAuY2xlYW5WaXN1YWwgPj0gOTUgfHwgcHAuc3RlcCA+PSAzKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy50aW1lICogMi44ICsgKE1hdGguUEkgKiAyICogaSkgLyA0O1xuICAgICAgICBjb25zdCBzeCA9IE1hdGguY29zKGEpICogYncgKiAwLjg1O1xuICAgICAgICBjb25zdCBzeSA9IE1hdGguc2luKGEpICogYmggKiAwLjU1O1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gaSAlIDIgPT09IDAgPyAnI2U4ZDQ5NCcgOiAnI2ZhZjdlZic7XG4gICAgICAgIHRoaXMuZHJhd1N0YXIoY3R4LCBzeCwgc3ksIDQsIDEwLCAzLjgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyA3LiBWZXJ0aWNhbCBDbGVhbmxpbmVzcyBTcGFya2xlIE1ldGVyIGJlc2lkZSB0aGUgYm90dGxlIGR1cmluZyBTdGVwIDIgKGFmdGVyIHdhdGVyIHBvdXJlZCkhXG4gICAgaWYgKHBwLnN0ZXAgPT09IDIgJiYgcHAud2F0ZXJQb3VyZWQpIHtcbiAgICAgIGNvbnN0IG1ldGVyWCA9IGN4ICsgcyAqIDAuNjQ7XG4gICAgICBjb25zdCBtZXRlclRvcCA9IGN5IC0gcyAqIDAuMzQ7XG4gICAgICBjb25zdCBtZXRlckggPSBzICogMC42ODtcbiAgICAgIGNvbnN0IG1ldGVyVyA9IDI4O1xuICAgICAgY29uc3QgZmlsbFJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcHAuY2xlYW5WaXN1YWwgLyAxMDApKTtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIC8vIE1ldGVyIGZyYW1lXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ5LCAyNDYsIDIzOCwgMC45NSknO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICB0aGlzLnJvdW5kUmVjdChjdHgsIG1ldGVyWCwgbWV0ZXJUb3AsIG1ldGVyVywgbWV0ZXJILCAxNCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBGaWxsZWQgc3BhcmtsZSBiYXJcbiAgICAgIGlmIChmaWxsUmF0aW8gPiAwLjAyKSB7XG4gICAgICAgIGNvbnN0IGZoID0gKG1ldGVySCAtIDgpICogZmlsbFJhdGlvO1xuICAgICAgICBjb25zdCBtZyA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCBtZXRlclRvcCArIG1ldGVySCwgMCwgbWV0ZXJUb3ApO1xuICAgICAgICBtZy5hZGRDb2xvclN0b3AoMCwgJyM3OWFlYzQnKTtcbiAgICAgICAgbWcuYWRkQ29sb3JTdG9wKDAuNiwgJyM3ZGIzODknKTtcbiAgICAgICAgbWcuYWRkQ29sb3JTdG9wKDEsICcjZTVjZjhlJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBtZztcbiAgICAgICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBtZXRlclggKyA0LCBtZXRlclRvcCArIG1ldGVySCAtIDQgLSBmaCwgbWV0ZXJXIC0gOCwgZmgsIDEwKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gTGFiZWwgJiAlIHRleHQgd2l0aCBjcmlzcCBjcmVhbSBvdXRsaW5lXG4gICAgICBjdHguZm9udCA9ICc5MDAgMTNweCBcIlZhcmVsYVJvdW5kXCIsIFwiSGlyYWdpbm8gTWFydSBHb3RoaWMgUHJvTlwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmFmN2VmJztcbiAgICAgIGN0eC5zdHJva2VUZXh0KCdcdTMwRDRcdTMwQUJcdTMwRDRcdTMwQUInLCBtZXRlclggKyBtZXRlclcgKiAwLjUsIG1ldGVyVG9wIC0gMTApO1xuICAgICAgY3R4LnN0cm9rZVRleHQoYCR7TWF0aC5yb3VuZChwcC5jbGVhblZpc3VhbCl9JWAsIG1ldGVyWCArIG1ldGVyVyAqIDAuNSwgbWV0ZXJUb3AgKyBtZXRlckggKyAxNik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzZTMzMmEnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdcdTMwRDRcdTMwQUJcdTMwRDRcdTMwQUInLCBtZXRlclggKyBtZXRlclcgKiAwLjUsIG1ldGVyVG9wIC0gMTApO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke01hdGgucm91bmQocHAuY2xlYW5WaXN1YWwpfSVgLCBtZXRlclggKyBtZXRlclcgKiAwLjUsIG1ldGVyVG9wICsgbWV0ZXJIICsgMTYpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyA4LiBIZWxwZnVsIHB1bHNpbmcgdGFwIHRhcmdldCByaW5nICsgYm91bmNpbmcgYXJyb3cgb24gdGhlIGFjdGl2ZSBwYXJ0IVxuICAgIGlmIChwcC5zdGVwIDwgNCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy50aW1lICogNykgKiAwLjE0O1xuICAgICAgY29uc3QgYXJyb3dCb2IgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiA3LjUpICogNjtcbiAgICAgIGNvbnN0IHRhcmdldFggPVxuICAgICAgICBwcC5zdGVwID09PSAwXG4gICAgICAgICAgPyBjeFxuICAgICAgICAgIDogcHAuc3RlcCA9PT0gMVxuICAgICAgICAgICAgPyBjeCArIGJ3ICogMC40NVxuICAgICAgICAgICAgOiBwcC5zdGVwID09PSAyICYmICFwcC53YXRlclBvdXJlZFxuICAgICAgICAgICAgICA/IGN4XG4gICAgICAgICAgICAgIDogY3g7XG4gICAgICBjb25zdCB0YXJnZXRZID1cbiAgICAgICAgcHAuc3RlcCA9PT0gMFxuICAgICAgICAgID8gY3kgLSBiaCAqIDAuNTJcbiAgICAgICAgICA6IHBwLnN0ZXAgPT09IDFcbiAgICAgICAgICAgID8gY3kgKyBiaCAqIDAuMDZcbiAgICAgICAgICAgIDogcHAuc3RlcCA9PT0gMiAmJiAhcHAud2F0ZXJQb3VyZWRcbiAgICAgICAgICAgICAgPyBjeSAtIHMgKiAwLjY4XG4gICAgICAgICAgICAgIDogY3kgKyBiaCAqIDAuMDU7XG5cbiAgICAgIC8vIEdsb3dpbmcgdGFyZ2V0IGhhbG9cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Q4OGM1Nic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC42NTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModGFyZ2V0WCwgdGFyZ2V0WSwgMjIgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gQm91bmNpbmcgcG9pbnRlciB0cmlhbmdsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDg4YzU2JztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgaWYgKHBwLnN0ZXAgPT09IDAgfHwgcHAuc3RlcCA9PT0gMyB8fCAocHAuc3RlcCA9PT0gMiAmJiAhcHAud2F0ZXJQb3VyZWQpKSB7XG4gICAgICAgIGNvbnN0IGF5ID0gdGFyZ2V0WSAtIDM0ICsgYXJyb3dCb2I7XG4gICAgICAgIGN0eC5tb3ZlVG8odGFyZ2V0WCwgYXkgKyAxMik7XG4gICAgICAgIGN0eC5saW5lVG8odGFyZ2V0WCAtIDEyLCBheSAtIDYpO1xuICAgICAgICBjdHgubGluZVRvKHRhcmdldFggKyAxMiwgYXkgLSA2KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGF4ID0gdGFyZ2V0WCArIDM0ICsgYXJyb3dCb2I7XG4gICAgICAgIGN0eC5tb3ZlVG8oYXggLSAxMiwgdGFyZ2V0WSk7XG4gICAgICAgIGN0eC5saW5lVG8oYXggKyA4LCB0YXJnZXRZIC0gMTEpO1xuICAgICAgICBjdHgubGluZVRvKGF4ICsgOCwgdGFyZ2V0WSArIDExKTtcbiAgICAgIH1cbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gTUlOSS1HQU1FIEI6IENSQU5FIENBVENIIFNUQUdFIC0tLS0tLS0tLS1cbiAgcHJpdmF0ZSBkcmF3Q3JhbmVTdGFnZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCByYWlsWSA9IHRoaXMuaGVpZ2h0ICogMC4yODtcbiAgICBjb25zdCBwaXRZID0gdGhpcy5oZWlnaHQgKiAwLjYzO1xuICAgIGNvbnN0IHRyb2xsZXlQeCA9IHRoaXMuY3JhbmUudHJvbGxleVggKiB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGNhYmxlTGVuID0gMzYgKyB0aGlzLmNyYW5lLmRyb3BEZXB0aCAqIChwaXRZIC0gcmFpbFkgLSA3Nik7XG4gICAgY29uc3QgY2xhd1kgPSByYWlsWSArIGNhYmxlTGVuO1xuXG4gICAgY3R4LnNhdmUoKTtcblxuICAgIC8vIDEuIE92ZXJoZWFkIGNyYW5lIHJhaWxcbiAgICBjdHguZmlsbFN0eWxlID0gJyNkZWM0NzYnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICBjdHgubGluZVdpZHRoID0gMy44O1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgdGhpcy53aWR0aCAqIDAuMDgsIHJhaWxZIC0gMTAsIHRoaXMud2lkdGggKiAwLjg0LCAxOCwgOSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyAyLiBQaXQgaXRlbXMgYWxvbmcgdGhlIGZsb29yXG4gICAgZm9yIChjb25zdCBpdGVtIG9mIHRoaXMuY3JhbmUucGl0SXRlbXMpIHtcbiAgICAgIGlmIChpdGVtLmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmltYWdlcy5nZXQoYHNwcml0ZToke2l0ZW0uc3ByaXRlS2V5fWApO1xuICAgICAgaWYgKCFpbWcgfHwgIWltZy5jb21wbGV0ZSB8fCBpbWcubmF0dXJhbFdpZHRoID09PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl4ID0gaXRlbS5ueCAqIHRoaXMud2lkdGg7XG4gICAgICBjb25zdCBpeSA9IHBpdFkgKyBNYXRoLnNpbih0aGlzLnRpbWUgKiAzLjIgKyBpdGVtLnBoYXNlKSAqIDQ7XG4gICAgICBjb25zdCBpdGVtU2l6ZSA9IE1hdGgubWF4KDY2LCBNYXRoLm1pbigxMDQsIHRoaXMuaGVpZ2h0ICogMC4xNDUpKTtcbiAgICAgIGNvbnN0IHNjYWxlID0gaXRlbVNpemUgLyBNYXRoLm1heChpbWcubmF0dXJhbFdpZHRoLCBpbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICBjb25zdCBkdyA9IGltZy5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICAgIGNvbnN0IGRoID0gaW1nLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQwLCAzMCwgMjAsIDAuMTgpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKGl4LCBwaXRZICsgZGggKiAwLjQ0LCBkdyAqIDAuMzQsIDcsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCBpeCAtIGR3ICogMC41LCBpeSAtIGRoICogMC41LCBkdywgZGgpO1xuICAgIH1cblxuICAgIC8vIDMuIENyYW5lIGNhYmxlXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRyb2xsZXlQeCwgcmFpbFkgKyA4KTtcbiAgICBjdHgubGluZVRvKHRyb2xsZXlQeCwgY2xhd1kpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIDQuIFRyb2xsZXkgY2FydCB3aXRoIHNwaW5uaW5nIHdoZWVsc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q4OGM1Nic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2YjViNGUnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjI7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB0cm9sbGV5UHggLSAyOCwgcmFpbFkgLSAxOCwgNTYsIDMwLCAxMCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gTGl0dGxlIHdoZWVsc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZWVkOCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModHJvbGxleVB4IC0gMTQsIHJhaWxZIC0gMiwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5hcmModHJvbGxleVB4ICsgMTQsIHJhaWxZIC0gMiwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gNS4gQm91bmN5IENsYXcgKyBIZWxkIEl0ZW1cbiAgICBjb25zdCB3b2JibGUgPVxuICAgICAgdGhpcy5jcmFuZS53b2JibGVUaW1lciA+IDBcbiAgICAgICAgPyBNYXRoLnNpbih0aGlzLmNyYW5lLndvYmJsZVRpbWVyICogMzYpICogMC4yMlxuICAgICAgICA6IE1hdGguc2luKHRoaXMudGltZSAqIDMuNSkgKiAwLjA0O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh0cm9sbGV5UHgsIGNsYXdZKTtcbiAgICBjdHgucm90YXRlKHdvYmJsZSk7XG5cbiAgICAvLyBIZWxkIGl0ZW0gc3VzcGVuZGVkIGluc2lkZSBjbGF3XG4gICAgaWYgKHRoaXMuY3JhbmUuaGVsZEl0ZW0pIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuaW1hZ2VzLmdldChgc3ByaXRlOiR7dGhpcy5jcmFuZS5oZWxkSXRlbS5zcHJpdGVLZXl9YCk7XG4gICAgICBpZiAoaW1nICYmIGltZy5jb21wbGV0ZSAmJiBpbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgICBjb25zdCBzaXplID0gTWF0aC5tYXgoNzYsIE1hdGgubWluKDExOCwgdGhpcy5oZWlnaHQgKiAwLjE2NSkpO1xuICAgICAgICBjb25zdCBzYyA9IHNpemUgLyBNYXRoLm1heChpbWcubmF0dXJhbFdpZHRoLCBpbWcubmF0dXJhbEhlaWdodCk7XG4gICAgICAgIGNvbnN0IGR3ID0gaW1nLm5hdHVyYWxXaWR0aCAqIHNjO1xuICAgICAgICBjb25zdCBkaCA9IGltZy5uYXR1cmFsSGVpZ2h0ICogc2M7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoaW1nLCAtZHcgKiAwLjUsIDE2LCBkdywgZGgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsYXcgaHViXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZGVjNDc2JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzZiNWI0ZSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDMuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCAxNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGVmdCAmIHJpZ2h0IGNsYXcgcHJvbmdzXG4gICAgY29uc3Qgc3ByZWFkID0gMC4yMiArIHRoaXMuY3JhbmUuY2xhd09wZW4gKiAwLjU4O1xuICAgIGNvbnN0IGRyYXdQcm9uZyA9IChkaXI6IC0xIHwgMSkgPT4ge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5yb3RhdGUoZGlyICogc3ByZWFkKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA3O1xuICAgICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCA4KTtcbiAgICAgIGN0eC5saW5lVG8oZGlyICogMjAsIDI2KTtcbiAgICAgIGN0eC5saW5lVG8oZGlyICogMTAsIDQ2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZThkNDk0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH07XG4gICAgZHJhd1Byb25nKC0xKTtcbiAgICBkcmF3UHJvbmcoMSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGbHlpbmdJdGVtcygpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbHlpbmdJdGVtcykge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5pbWFnZXMuZ2V0KGBzcHJpdGU6JHtmLnNwcml0ZUtleX1gKTtcbiAgICAgIGlmICghaW1nIHx8ICFpbWcuY29tcGxldGUgfHwgaW1nLm5hdHVyYWxXaWR0aCA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgZi5wcm9ncmVzcyk7XG4gICAgICBjb25zdCB4ID0gZi5zdGFydFggKyAoZi50YXJnZXRYIC0gZi5zdGFydFgpICogdDtcbiAgICAgIGNvbnN0IGFyYyA9IE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIDExNTtcbiAgICAgIGNvbnN0IHkgPSBmLnN0YXJ0WSArIChmLnRhcmdldFkgLSBmLnN0YXJ0WSkgKiB0IC0gYXJjO1xuICAgICAgY29uc3QgcyA9IDEgLSB0ICogMC40MjtcbiAgICAgIGNvbnN0IHNpemUgPSAxMTggKiBzO1xuICAgICAgY29uc3Qgc2NhbGUgPSBzaXplIC8gTWF0aC5tYXgoaW1nLm5hdHVyYWxXaWR0aCwgaW1nLm5hdHVyYWxIZWlnaHQpO1xuICAgICAgY29uc3QgZHcgPSBpbWcubmF0dXJhbFdpZHRoICogc2NhbGU7XG4gICAgICBjb25zdCBkaCA9IGltZy5uYXR1cmFsSGVpZ2h0ICogc2NhbGU7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgICAgY3R4LnJvdGF0ZSh0ICogTWF0aC5QSSAqIDEuMzUpO1xuICAgICAgLy8gU2xpZ2h0IHN0cmV0Y2ggYXQgcGVhayBvZiBhcmNcbiAgICAgIGNvbnN0IHN0cmV0Y2ggPSAxICsgTWF0aC5zaW4odCAqIE1hdGguUEkpICogMC4xNDtcbiAgICAgIGN0eC5zY2FsZShzdHJldGNoLCAxIC8gc3RyZXRjaCk7XG4gICAgICBjdHguZHJhd0ltYWdlKGltZywgLWR3ICogMC41LCAtZGggKiAwLjUsIGR3LCBkaCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpbmdzKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJpbmdzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSByLmxpZmUgLyByLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhICogMC42MjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHIuY29sb3I7XG4gICAgICBjdHgubGluZVdpZHRoID0gNC41ICogYWxwaGEgKyAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHIueCwgci55LCByLnJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IHAuc2hhcGUgPT09ICdzbW9rZScgPyBhbHBoYSAqIDAuNTUgOiBhbHBoYSAqIDAuODY7XG4gICAgICBjdHgudHJhbnNsYXRlKHAueCwgcC55KTtcbiAgICAgIGN0eC5yb3RhdGUocC5yb3QpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG5cbiAgICAgIGlmIChwLnNoYXBlID09PSAnc3RhcicpIHtcbiAgICAgICAgdGhpcy5kcmF3U3RhcihjdHgsIDAsIDAsIDUsIHAuc2l6ZSwgcC5zaXplICogMC40Nik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIGlmIChwLnNoYXBlID09PSAnY29uZmV0dGknKSB7XG4gICAgICAgIGN0eC5maWxsUmVjdCgtcC5zaXplICogMC42LCAtcC5zaXplICogMC4zNSwgcC5zaXplICogMS4yLCBwLnNpemUgKiAwLjcpO1xuICAgICAgfSBlbHNlIGlmIChwLnNoYXBlID09PSAnYnViYmxlJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjE2LCAyMzYsIDI0NCwgMC41NSknO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzc5YWVjNCc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgcC5zaXplICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgLy8gQ3V0ZSBidWJibGUgaGlnaGxpZ2h0XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZhZjhmMic7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygtcC5zaXplICogMC4xNiwgLXAuc2l6ZSAqIDAuMTYsIHAuc2l6ZSAqIDAuMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSBpZiAocC5zaGFwZSA9PT0gJ3Ntb2tlJykge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWY4ZjInO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgcC5zaXplICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgcC5zaXplICogMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Zsb2F0aW5nVGV4dHMoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgZm9yIChjb25zdCBmdCBvZiB0aGlzLmZsb2F0aW5nVGV4dHMpIHtcbiAgICAgIGNvbnN0IHAgPSBmdC5saWZlIC8gZnQubWF4TGlmZTtcbiAgICAgIGNvbnN0IGFscGhhID0gcCA8IDAuNyA/IDEgOiBNYXRoLm1heCgwLCAxIC0gKHAgLSAwLjcpIC8gMC4zKTtcbiAgICAgIGNvbnN0IHBvcCA9IHAgPCAwLjE4ID8gMC42NSArIChwIC8gMC4xOCkgKiAwLjUgOiAxLjE1IC0gTWF0aC5taW4oMC4xNSwgKHAgLSAwLjE4KSAqIDAuNSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHgudHJhbnNsYXRlKGZ0LngsIGZ0LnkpO1xuICAgICAgY3R4LnNjYWxlKGZ0LnNjYWxlICogcG9wLCBmdC5zY2FsZSAqIHBvcCk7XG4gICAgICBjdHguZm9udCA9ICc5MDAgMjZweCBcIlZhcmVsYVJvdW5kXCIsIFwiSGlyYWdpbm8gTWFydSBHb3RoaWMgUHJvTlwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmFmN2VmJztcbiAgICAgIGN0eC5zdHJva2VUZXh0KGZ0LnRleHQsIDAsIDApO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuODtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmI1YjRlJztcbiAgICAgIGN0eC5zdHJva2VUZXh0KGZ0LnRleHQsIDAsIDApO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGZ0LmNvbG9yO1xuICAgICAgY3R4LmZpbGxUZXh0KGZ0LnRleHQsIDAsIDApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFyKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBzcGlrZXM6IG51bWJlcixcbiAgICBvdXRlclI6IG51bWJlcixcbiAgICBpbm5lclI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBsZXQgcm90ID0gKE1hdGguUEkgLyAyKSAqIDM7XG4gICAgY29uc3Qgc3RlcCA9IE1hdGguUEkgLyBzcGlrZXM7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIGN5IC0gb3V0ZXJSKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwaWtlczsgaSsrKSB7XG4gICAgICBjdHgubGluZVRvKGN4ICsgTWF0aC5jb3Mocm90KSAqIG91dGVyUiwgY3kgKyBNYXRoLnNpbihyb3QpICogb3V0ZXJSKTtcbiAgICAgIHJvdCArPSBzdGVwO1xuICAgICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKHJvdCkgKiBpbm5lclIsIGN5ICsgTWF0aC5zaW4ocm90KSAqIGlubmVyUik7XG4gICAgICByb3QgKz0gc3RlcDtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCByYWQgPSBNYXRoLm1pbihyLCB3ICogMC41LCBoICogMC41KTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgcmFkLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcmFkKTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgcmFkKTtcbiAgICBjdHguYXJjVG8oeCwgeSArIGgsIHgsIHksIHJhZCk7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByYWQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZWFzZU91dEJhY2soeDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBjMSA9IDEuNzAxNTg7XG4gICAgY29uc3QgYzMgPSBjMSArIDE7XG4gICAgcmV0dXJuIDEgKyBjMyAqIE1hdGgucG93KHggLSAxLCAzKSArIGMxICogTWF0aC5wb3coeCAtIDEsIDIpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2F2ZVByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2dvbWlfdGFua2VuX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVQcm9ncmVzcyA9IHtcbiAgc3RhbXBzOiBbXSxcbiAgY2FyZHM6IFtdLFxuICBkaXNjb3ZlcmllczogW10sXG4gIGZhdm9yaXRlQ3JhZnRzOiBbXSxcbiAgcGV0UHJlcENsZWFyZWQ6IGZhbHNlLFxuICBjcmFuZUNsZWFyZWQ6IGZhbHNlLFxuICBlY29RdWl6Q2xlYXJlZDogZmFsc2UsXG4gIGVjb1F1aXpCZXN0U2NvcmU6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlUHJvZ3Jlc3M+IHtcbiAgdHJ5IHtcbiAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LmdldEl0ZW0pIHtcbiAgICAgIGNvbnN0IHJlcyA9IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBQcm9taXNlLnJlc29sdmUocmVzKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgMzUwKSksXG4gICAgICBdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNBVkVfS0VZKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXcgPSBtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpID8/IG51bGw7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghcmF3KSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICAgIHN0YW1wczogW10sXG4gICAgICAgIGNhcmRzOiBbXSxcbiAgICAgICAgZGlzY292ZXJpZXM6IFtdLFxuICAgICAgICBmYXZvcml0ZUNyYWZ0czogW10sXG4gICAgICB9O1xuICAgIH1cbiAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlUHJvZ3Jlc3M+O1xuICAgIHJldHVybiB7XG4gICAgICBzdGFtcHM6IEFycmF5LmlzQXJyYXkocGFyc2VkLnN0YW1wcykgPyBwYXJzZWQuc3RhbXBzIDogW10sXG4gICAgICBjYXJkczogQXJyYXkuaXNBcnJheShwYXJzZWQuY2FyZHMpID8gcGFyc2VkLmNhcmRzIDogW10sXG4gICAgICBkaXNjb3ZlcmllczogQXJyYXkuaXNBcnJheShwYXJzZWQuZGlzY292ZXJpZXMpID8gcGFyc2VkLmRpc2NvdmVyaWVzIDogW10sXG4gICAgICBmYXZvcml0ZUNyYWZ0czogQXJyYXkuaXNBcnJheShwYXJzZWQuZmF2b3JpdGVDcmFmdHMpID8gcGFyc2VkLmZhdm9yaXRlQ3JhZnRzIDogW10sXG4gICAgICBwZXRQcmVwQ2xlYXJlZDogQm9vbGVhbihwYXJzZWQucGV0UHJlcENsZWFyZWQpLFxuICAgICAgY3JhbmVDbGVhcmVkOiBCb29sZWFuKHBhcnNlZC5jcmFuZUNsZWFyZWQpLFxuICAgICAgZWNvUXVpekNsZWFyZWQ6IEJvb2xlYW4ocGFyc2VkLmVjb1F1aXpDbGVhcmVkKSxcbiAgICAgIGVjb1F1aXpCZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuZWNvUXVpekJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuZWNvUXVpekJlc3RTY29yZSA6IDAsXG4gICAgICBtdXRlZDogQm9vbGVhbihwYXJzZWQubXV0ZWQpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICBzdGFtcHM6IFtdLFxuICAgICAgY2FyZHM6IFtdLFxuICAgICAgZGlzY292ZXJpZXM6IFtdLFxuICAgICAgZmF2b3JpdGVDcmFmdHM6IFtdLFxuICAgIH07XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhwcm9ncmVzczogU2F2ZVByb2dyZXNzKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShwcm9ncmVzcyk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTQVZFX0tFWSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICB2b2lkIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgc3RvcmFnZSBhY2Nlc3M7IGluLW1lbW9yeSBmYWxsYmFjayBhbHJlYWR5IHNhdmVkLlxuICB9XG59XG4iLCAiaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDYW52YXNSZW5kZXJlciwgQ3JhbmVQaXRJdGVtIH0gZnJvbSAnLi9jYW52YXNSZW5kZXJlcic7XG5pbXBvcnQge1xuICBDQVJEU180UixcbiAgQ1JBRlRfSURFQVMsXG4gIEVDT19RVUlaX1FVRVNUSU9OUyxcbiAgRkFDSUxJVFlfSE9UU1BPVFMsXG4gIEZPVVJfUl9QUklOQ0lQTEVfSFRNTCxcbiAgTUlTU0lPTlMsXG4gIE1VTklDSVBBTElUWV9OT1RJQ0VfSFRNTCxcbiAgU1BSSVRFX1BBVEhTLFxuICBidWlsZFZhcmllZFNvcnRRdWV1ZSxcbn0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcywgc2F2ZVByb2dyZXNzIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDYXJkSWQsIEdhbWVTdGF0ZVNuYXBzaG90LCBNaXNzaW9uSWQsIFNjcmVlbklkLCBTb3J0Q2F0ZWdvcnksIFNvcnRJdGVtRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNsYXNzIEVjb0FkdmVudHVyZUdhbWUge1xuICBwcml2YXRlIHVpTGF5ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsTGF5ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlbmRlcmVyOiBDYW52YXNSZW5kZXJlcjtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoKTtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuSWQgPSAndGl0bGUnO1xuICBwcml2YXRlIHN0YW1wcyA9IG5ldyBTZXQ8TWlzc2lvbklkPigpO1xuICBwcml2YXRlIGNhcmRzID0gbmV3IFNldDxDYXJkSWQ+KCk7XG4gIHByaXZhdGUgZGlzY292ZXJpZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBmYXZvcml0ZUNyYWZ0cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHBldFByZXBDbGVhcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgY3JhbmVDbGVhcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgZWNvUXVpekNsZWFyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlY29RdWl6QmVzdFNjb3JlID0gMDtcblxuICAvLyBBY3RpdmUgbWlzc2lvbiBzdGF0ZVxuICBwcml2YXRlIG0xU3RlcCA9IDA7IC8vIDA6IGJhZywgMTogc2hhbXBvb1xuICBwcml2YXRlIG0xRmVlZGJhY2sgPSAnJztcbiAgcHJpdmF0ZSBtMVJlc29sdmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBtMlN0ZXAgPSAwOyAvLyAwOiBnbGFzcyBqYXIsIDE6IGNhcmRib2FyZCBib3gsIDI6IHVzYWJsZSBzaGlydFxuICBwcml2YXRlIG0yVHJhbnNmb3JtZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtMkZlZWRiYWNrID0gJyc7XG5cbiAgcHJpdmF0ZSBzb3J0UXVldWU6IFNvcnRJdGVtRGVmW10gPSBbXTtcbiAgcHJpdmF0ZSBzb3J0SW5kZXggPSAwO1xuICBwcml2YXRlIHNvcnRMb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb21ibyA9IDA7XG4gIHByaXZhdGUgbWF4Q29tYm8gPSAwO1xuICBwcml2YXRlIHNvcnRlZFRvdGFsID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGludEh0bWwgPSAnJztcbiAgcHJpdmF0ZSBwZXRUaXBTaG93biA9IGZhbHNlO1xuICBwcml2YXRlIHByb2Nlc3NNZXNzYWdlID0gJyc7XG4gIHByaXZhdGUgYWN0aXZlRGlzY292ZXJ5SHRtbCA9ICcnO1xuICBwcml2YXRlIGFsbDRSQ2VsZWJyYXRlZCA9IGZhbHNlO1xuXG4gIC8vIE1pbmktZ2FtZSBBOiBQRVQgYm90dGxlIHByZXBcbiAgcHJpdmF0ZSBwZXRQcmVwVG90YWwgPSAzO1xuICBwcml2YXRlIHBldFByZXBMb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZXRQcmVwTXNnID0gJyc7XG4gIHByaXZhdGUgcGV0UHJlcFN0YXJzID0gMDtcbiAgcHJpdmF0ZSBwZXRQcmVwU3BhcmtsZVNjb3JlID0gMDtcblxuICAvLyBNaW5pLWdhbWUgQjogQ3JhbmUgY2F0Y2hcbiAgcHJpdmF0ZSBjcmFuZUNhdWdodENvdW50ID0gMDtcbiAgcHJpdmF0ZSBjcmFuZVRvdGFsID0gNTtcbiAgcHJpdmF0ZSBjcmFuZU1zZyA9ICcnO1xuICBwcml2YXRlIGNyYW5lSGludCA9ICcnO1xuXG4gIC8vIE1pbmktZ2FtZSBDOiBFY28gUXVpelxuICBwcml2YXRlIHF1aXpJbmRleCA9IDA7XG4gIHByaXZhdGUgcXVpelJlc29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgcXVpekZlZWRiYWNrID0gJyc7XG4gIHByaXZhdGUgcXVpekZpcnN0VHJ5Q29ycmVjdCA9IDA7XG4gIHByaXZhdGUgcXVpekhhZFdyb25nT25DdXJyZW50ID0gZmFsc2U7XG4gIHByaXZhdGUgcXVpelN0cmVhayA9IDA7XG4gIHByaXZhdGUgcXVpelRyaWVkV3JvbmcgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICBwcml2YXRlIGxhc3RGcmFtZVRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY2VuZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3QgdWlMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1sYXllcicpO1xuICAgIGNvbnN0IG1vZGFsTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtbGF5ZXInKTtcbiAgICBpZiAoIWNhbnZhcyB8fCAhdWlMYXllciB8fCAhbW9kYWxMYXllcikge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdSZXF1aXJlZCBET00gY29udGFpbmVycyBtaXNzaW5nJyk7XG4gICAgfVxuICAgIHRoaXMudWlMYXllciA9IHVpTGF5ZXI7XG4gICAgdGhpcy5tb2RhbExheWVyID0gbW9kYWxMYXllcjtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IENhbnZhc1JlbmRlcmVyKGNhbnZhcyk7XG4gICAgdGhpcy5yZW5kZXJlci5vblN0b3BwZXJCb3VuY2UgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdG9wcGVyQm9pbmcoKTtcbiAgICB9O1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIC8vIFVubG9jayBhdWRpbyBvbiBhbnkgZmlyc3QgZ2VzdHVyZVxuICAgIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcblxuICAgIC8vIFBsYXlmdWwgdGFwIHNwYXJrbGUgYnVyc3QgYW55d2hlcmUgKyBkaXJlY3QgY2FudmFzIGludGVyYWN0aW9uIGZvciBtaW5pLWdhbWVzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25UYXBCdXJzdChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICh0aGlzLm1vZGFsTGF5ZXIuaW5uZXJIVE1MICE9PSAnJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnbWluaWdhbWVfcGV0Jykge1xuICAgICAgICB0aGlzLmhhbmRsZVBldFByZXBBY3Rpb24oKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdtaW5pZ2FtZV9jcmFuZScgJiYgdGhpcy5yZW5kZXJlci5jcmFuZS5waGFzZSA9PT0gJ2FpbScpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ3JhbmVEcm9wKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGFjY2Vzc2liaWxpdHkgLyBQQyBwbGF5XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24pO1xuXG4gICAgdGhpcy5sYXN0RnJhbWVUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFByb2dyZXNzKCk7XG4gICAgc2F2ZWQuc3RhbXBzLmZvckVhY2goKHMpID0+IHRoaXMuc3RhbXBzLmFkZChzKSk7XG4gICAgc2F2ZWQuY2FyZHMuZm9yRWFjaCgoYykgPT4gdGhpcy5jYXJkcy5hZGQoYykpO1xuICAgIHNhdmVkLmRpc2NvdmVyaWVzLmZvckVhY2goKGQpID0+IHRoaXMuZGlzY292ZXJpZXMuYWRkKGQpKTtcbiAgICBzYXZlZC5mYXZvcml0ZUNyYWZ0cy5mb3JFYWNoKChmKSA9PiB0aGlzLmZhdm9yaXRlQ3JhZnRzLmFkZChmKSk7XG4gICAgdGhpcy5wZXRQcmVwQ2xlYXJlZCA9IHNhdmVkLnBldFByZXBDbGVhcmVkO1xuICAgIHRoaXMuY3JhbmVDbGVhcmVkID0gc2F2ZWQuY3JhbmVDbGVhcmVkO1xuICAgIHRoaXMuZWNvUXVpekNsZWFyZWQgPSBzYXZlZC5lY29RdWl6Q2xlYXJlZDtcbiAgICB0aGlzLmVjb1F1aXpCZXN0U2NvcmUgPSBzYXZlZC5lY29RdWl6QmVzdFNjb3JlID8/IDA7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChzYXZlZC5tdXRlZCk7XG4gICAgaWYgKHRoaXMuY2FyZHMuc2l6ZSA9PT0gNCkge1xuICAgICAgdGhpcy5hbGw0UkNlbGVicmF0ZWQgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0KCk6IHZvaWQge1xuICAgIHNhdmVQcm9ncmVzcyh7XG4gICAgICBzdGFtcHM6IEFycmF5LmZyb20odGhpcy5zdGFtcHMpLFxuICAgICAgY2FyZHM6IEFycmF5LmZyb20odGhpcy5jYXJkcyksXG4gICAgICBkaXNjb3ZlcmllczogQXJyYXkuZnJvbSh0aGlzLmRpc2NvdmVyaWVzKSxcbiAgICAgIGZhdm9yaXRlQ3JhZnRzOiBBcnJheS5mcm9tKHRoaXMuZmF2b3JpdGVDcmFmdHMpLFxuICAgICAgcGV0UHJlcENsZWFyZWQ6IHRoaXMucGV0UHJlcENsZWFyZWQsXG4gICAgICBjcmFuZUNsZWFyZWQ6IHRoaXMuY3JhbmVDbGVhcmVkLFxuICAgICAgZWNvUXVpekNsZWFyZWQ6IHRoaXMuZWNvUXVpekNsZWFyZWQsXG4gICAgICBlY29RdWl6QmVzdFNjb3JlOiB0aGlzLmVjb1F1aXpCZXN0U2NvcmUsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgfSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IG1hcHBlZFNjcmVlbiA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/ICd0aXRsZScgOiB0aGlzLnNjcmVlbiA9PT0gJ2dvYWwnID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJztcbiAgICBjb25zdCBtaXNzaW9uTnVtID0gdGhpcy5zY3JlZW4uc3RhcnRzV2l0aCgnbWlzc2lvbicpXG4gICAgICA/IE51bWJlcih0aGlzLnNjcmVlbi5yZXBsYWNlKCdtaXNzaW9uJywgJycpKVxuICAgICAgOiAwO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IG1hcHBlZFNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDk5LFxuICAgICAgbWlzc2lvbjogbWlzc2lvbk51bSxcbiAgICAgIHN0YW1wc0NvdW50OiB0aGlzLnN0YW1wcy5zaXplLFxuICAgICAgY2FyZHNDb3VudDogdGhpcy5jYXJkcy5zaXplLFxuICAgICAgZGlzY292ZXJpZXNDb3VudDogdGhpcy5kaXNjb3Zlcmllcy5zaXplLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBtYXhDb21ibzogdGhpcy5tYXhDb21ibyxcbiAgICAgIHNvcnRlZENvdW50OiB0aGlzLnNvcnRlZFRvdGFsLFxuICAgICAgZWNvUXVpekNsZWFyZWQ6IHRoaXMuZWNvUXVpekNsZWFyZWQsXG4gICAgICBxdWl6SW5kZXg6IHRoaXMucXVpekluZGV4LFxuICAgICAgcXVpelRvdGFsOiBFQ09fUVVJWl9RVUVTVElPTlMubGVuZ3RoLFxuICAgICAgcGxheWVyOiB7IHg6IDAuNSwgeTogMC41IH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5nZXRTbmFwc2hvdCgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjAxNikpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy51cGRhdGVDcmFuZShkdCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcigpO1xuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBnb1RvU2NyZWVuOiAoc2NyZWVuOiBTY3JlZW5JZCkgPT4ge1xuICAgICAgICB0aGlzLmdvVG9TY3JlZW4oc2NyZWVuKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigobm93IC0gdGhpcy5sYXN0RnJhbWVUaW1lKSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMubGFzdEZyYW1lVGltZSA9IG5vdztcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnVwZGF0ZUNyYW5lKGR0KTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3RlcChkdCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR3VpZGVKdW1wKCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gdGhpcy51aUxheWVyLnF1ZXJ5U2VsZWN0b3IoJy5ndWlkZS1taW5pJyk7XG4gICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2d1aWRlLWp1bXAnKTtcbiAgICB2b2lkIChlbCBhcyBIVE1MRWxlbWVudCkub2Zmc2V0V2lkdGg7XG4gICAgZWwuY2xhc3NMaXN0LmFkZCgnZ3VpZGUtanVtcCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQmluQ2VsZWJyYXRlKHNlbGVjdG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IHRoaXMudWlMYXllci5xdWVyeVNlbGVjdG9yKHNlbGVjdG9yKTtcbiAgICBpZiAoIWVsKSByZXR1cm47XG4gICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgnYmluLWNlbGVicmF0ZScpO1xuICAgIHZvaWQgKGVsIGFzIEhUTUxFbGVtZW50KS5vZmZzZXRXaWR0aDtcbiAgICBlbC5jbGFzc0xpc3QuYWRkKCdiaW4tY2VsZWJyYXRlJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUtleURvd24gPSAoZTogS2V5Ym9hcmRFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICh0aGlzLm1vZGFsTGF5ZXIuaW5uZXJIVE1MICE9PSAnJykge1xuICAgICAgaWYgKGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLmNsb3NlTW9kYWwoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdvVG9TY3JlZW4oJ2h1YicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdtaXNzaW9uMycgfHwgdGhpcy5zY3JlZW4gPT09ICdtaXNzaW9uNCcpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICcxJykge1xuICAgICAgICB0aGlzLmhhbmRsZVNvcnRDaG9pY2UoJ3Jlc291cmNlJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICcyJykge1xuICAgICAgICB0aGlzLmhhbmRsZVNvcnRDaG9pY2UoJ2J1cm5hYmxlJyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ21pc3Npb241Jykge1xuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJzEnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlUHJvY2Vzc0Nob2ljZSgnYnVybmFibGUnKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJzInKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlUHJvY2Vzc0Nob2ljZSgncmVzb3VyY2UnKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnbWluaWdhbWVfcGV0JyAmJiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuaGFuZGxlUGV0UHJlcEFjdGlvbigpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdtaW5pZ2FtZV9jcmFuZScpIHtcbiAgICAgIGlmICh0aGlzLnJlbmRlcmVyLmNyYW5lLnBoYXNlID09PSAnYWltJyAmJiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJ0Fycm93RG93bicpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyQ3JhbmVEcm9wKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucmVuZGVyZXIuY3JhbmUucGhhc2UgPT09ICdjaG9vc2UnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5rZXkgPT09ICcxJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlQ3JhbmVDaHV0ZUNob2ljZSgnYnVybmFibGUnKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnMicpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZUNyYW5lQ2h1dGVDaG9pY2UoJ3Jlc291cmNlJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZWNvX3F1aXonKSB7XG4gICAgICBpZiAodGhpcy5xdWl6UmVzb2x2ZWQgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlRWNvUXVpeigpO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy5xdWl6UmVzb2x2ZWQpIHtcbiAgICAgICAgY29uc3Qga2V5TWFwOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0geyAnMSc6ICdhJywgYTogJ2EnLCBBOiAnYScsICcyJzogJ2InLCBiOiAnYicsIEI6ICdiJywgJzMnOiAnYycsIGM6ICdjJywgQzogJ2MnIH07XG4gICAgICAgIGNvbnN0IGNob2ljZUlkID0ga2V5TWFwW2Uua2V5XTtcbiAgICAgICAgaWYgKGNob2ljZUlkKSB7XG4gICAgICAgICAgY29uc3QgYnRuID0gdGhpcy51aUxheWVyLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1xdWl6LWNob2ljZT1cIiR7Y2hvaWNlSWR9XCJdYCk7XG4gICAgICAgICAgaWYgKGJ0bikge1xuICAgICAgICAgICAgdGhpcy5oYW5kbGVFY29RdWl6Q2hvaWNlKGNob2ljZUlkLCBidG4pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBwdWJsaWMgZ29Ub1NjcmVlbihuZXh0OiBTY3JlZW5JZCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dDtcbiAgICB0aGlzLmFjdGl2ZURpc2NvdmVyeUh0bWwgPSAnJztcbiAgICB0aGlzLmhpbnRIdG1sID0gJyc7XG4gICAgdGhpcy5wcm9jZXNzTWVzc2FnZSA9ICcnO1xuICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2NyZWVuKG5leHQpO1xuXG4gICAgaWYgKG5leHQgPT09ICdtaXNzaW9uMScpIHtcbiAgICAgIHRoaXMubTFTdGVwID0gMDtcbiAgICAgIHRoaXMubTFSZXNvbHZlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5tMUZlZWRiYWNrID0gJyc7XG4gICAgfSBlbHNlIGlmIChuZXh0ID09PSAnbWlzc2lvbjInKSB7XG4gICAgICB0aGlzLm0yU3RlcCA9IDA7XG4gICAgICB0aGlzLm0yVHJhbnNmb3JtZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMubTJGZWVkYmFjayA9ICcnO1xuICAgIH0gZWxzZSBpZiAobmV4dCA9PT0gJ21pc3Npb24zJykge1xuICAgICAgdGhpcy5zZXR1cFNvcnRpbmdNaXNzaW9uKGJ1aWxkVmFyaWVkU29ydFF1ZXVlKDYsIHsgaW5jbHVkZVBldDogdHJ1ZSB9KSwgJ3NvcnQnKTtcbiAgICB9IGVsc2UgaWYgKG5leHQgPT09ICdtaXNzaW9uNCcpIHtcbiAgICAgIHRoaXMuc2V0dXBTb3J0aW5nTWlzc2lvbihidWlsZFZhcmllZFNvcnRRdWV1ZSgxMCksICdzb3J0Jyk7XG4gICAgfSBlbHNlIGlmIChuZXh0ID09PSAnbWlzc2lvbjUnKSB7XG4gICAgICB0aGlzLnNldHVwU29ydGluZ01pc3Npb24oYnVpbGRWYXJpZWRTb3J0UXVldWUoNiksICdwcm9jZXNzJyk7XG4gICAgfSBlbHNlIGlmIChuZXh0ID09PSAnbWluaWdhbWVfcGV0Jykge1xuICAgICAgdGhpcy5zZXR1cFBldFByZXBNaW5pR2FtZSgpO1xuICAgIH0gZWxzZSBpZiAobmV4dCA9PT0gJ21pbmlnYW1lX2NyYW5lJykge1xuICAgICAgdGhpcy5zZXR1cENyYW5lTWluaUdhbWUoKTtcbiAgICB9IGVsc2UgaWYgKG5leHQgPT09ICdlY29fcXVpeicpIHtcbiAgICAgIHRoaXMuc2V0dXBFY29RdWl6KCk7XG4gICAgfSBlbHNlIGlmIChuZXh0ID09PSAnZ29hbCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZhbmZhcmUoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25Db25mZXR0aUJ1cnN0KDYwKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFNvcnRpbmdNaXNzaW9uKHF1ZXVlOiBTb3J0SXRlbURlZltdLCBtb2RlOiAnc29ydCcgfCAncHJvY2VzcycpOiB2b2lkIHtcbiAgICB0aGlzLnNvcnRRdWV1ZSA9IFsuLi5xdWV1ZV07XG4gICAgdGhpcy5zb3J0SW5kZXggPSAwO1xuICAgIHRoaXMuc29ydExvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuaGludEh0bWwgPSAnJztcbiAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLmFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5tb2RlID0gbW9kZTtcbiAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLmNvbWJvID0gMDtcbiAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLnJlc291cmNlc0NvbGxlY3RlZCA9IDA7XG4gICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5jbGVhbmVkU3BhcmtsZSA9IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3IucHJvY2Vzc0VmZmVjdCA9IG51bGw7XG4gICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5jdXJyZW50U3ByaXRlS2V5ID0gdGhpcy5zb3J0UXVldWVbMF0/LnNwcml0ZUtleSA/PyBudWxsO1xuICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3IubmV4dFNwcml0ZUtleSA9IHRoaXMuc29ydFF1ZXVlWzFdPy5zcHJpdGVLZXkgPz8gbnVsbDtcbiAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLml0ZW1YID0gMC4xNjtcbiAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLml0ZW1TdGF0ZSA9ICdyaWRpbmcnO1xuICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3Iuc3RvcFBhdXNlVGltZXIgPSAwO1xuICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3Iuc3RvcHBlckJvdW5jZSA9IDA7XG4gICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5pdGVtRW50ZXJQcm9ncmVzcyA9IDA7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFRPUCBIVUQgLS0tLS0tLS0tLVxuICBwcml2YXRlIHJlbmRlclRvcEh1ZCh0aXRsZUh0bWw6IHN0cmluZywgc2hvd0JhY2tUb0h1YiA9IHRydWUpOiBzdHJpbmcge1xuICAgIGNvbnN0IG11dGVJY29uID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwidG9wLWh1ZFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwXCI+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHNob3dCYWNrVG9IdWJcbiAgICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc20gYnRuLXllbGxvd1wiIGRhdGEtYWN0aW9uPVwiZ28taHViXCI+XHVEODNEXHVEREZBXHVGRTBGIFx1MzBERVx1MzBDM1x1MzBEN1x1MzA3ODwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXRpdGxlLWJhZGdlXCI+JHt0aXRsZUh0bWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWdyb3VwXCI+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc21cIiBkYXRhLWFjdGlvbj1cIm9wZW4tc3RhbXBzXCI+XG4gICAgICAgICAgICBcdUQ4M0RcdURDQUUgXHUzMEI5XHUzMEJGXHUzMEYzXHUzMEQ3ICR7dGhpcy5zdGFtcHMuc2l6ZX0vNVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNtIGJ0bi1ncmVlblwiIGRhdGEtYWN0aW9uPVwib3Blbi1jYXJkc1wiPlxuICAgICAgICAgICAgXHVEODNDXHVEQ0NGIDRSXHUzMEFCXHUzMEZDXHUzMEM5ICR7dGhpcy5jYXJkcy5zaXplfS80XG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc20gYnRuLW9yYW5nZVwiIGRhdGEtYWN0aW9uPVwib3Blbi1jcmFmdHNcIj5cbiAgICAgICAgICAgIFx1MjcwMlx1RkUwRiA8cnVieT5cdTVERTVcdTRGNUM8cnQ+XHUzMDUzXHUzMDQ2XHUzMDU1XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDVBXHUzMDRCXHUzMDkzXG4gICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc20gYnRuLXllbGxvd1wiIGRhdGEtYWN0aW9uPVwidG9nZ2xlLW11dGVcIiBhcmlhLWxhYmVsPVwiXHUzMDRBXHUzMDY4XHUzMDZFXHUzMDREXHUzMDhBXHUzMDRCXHUzMDQ4XCI+XG4gICAgICAgICAgICAke211dGVJY29ufVxuICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhvdHNwb3RzKHNjcmVlbktleTogJ2h1YicgfCAnc29ydGluZycgfCAncHJvY2Vzc2luZycpOiBzdHJpbmcge1xuICAgIGNvbnN0IHNwb3RzID0gRkFDSUxJVFlfSE9UU1BPVFMuZmlsdGVyKChoKSA9PiBoLnNjcmVlbiA9PT0gc2NyZWVuS2V5KTtcbiAgICByZXR1cm4gYFxuICAgICAgPGRpdiBjbGFzcz1cImhvdHNwb3QtbGF5ZXJcIj5cbiAgICAgICAgJHtzcG90c1xuICAgICAgICAgIC5tYXAoKGgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGZvdW5kID0gdGhpcy5kaXNjb3Zlcmllcy5oYXMoaC5pZCk7XG4gICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICA8YnV0dG9uXG4gICAgICAgICAgICAgICAgY2xhc3M9XCJob3RzcG90LXBpbiAke2ZvdW5kID8gJ2ZvdW5kJyA6ICcnfVwiXG4gICAgICAgICAgICAgICAgc3R5bGU9XCJsZWZ0OiR7aC54UGN0fSU7IHRvcDoke2gueVBjdH0lO1wiXG4gICAgICAgICAgICAgICAgZGF0YS1ob3RzcG90PVwiJHtoLmlkfVwiXG4gICAgICAgICAgICAgID5cbiAgICAgICAgICAgICAgICAke2ZvdW5kID8gJ1x1MjcyOCcgOiAnXHVEODNEXHVERDBEJ30gJHtoLmxhYmVsSHRtbH1cbiAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICBgO1xuICAgICAgICAgIH0pXG4gICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ3VycmVudFNjcmVlbigpOiB2b2lkIHtcbiAgICBzd2l0Y2ggKHRoaXMuc2NyZWVuKSB7XG4gICAgICBjYXNlICd0aXRsZSc6XG4gICAgICAgIHRoaXMucmVuZGVyVGl0bGUoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdodWInOlxuICAgICAgICB0aGlzLnJlbmRlckh1YigpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pc3Npb24xJzpcbiAgICAgICAgdGhpcy5yZW5kZXJNaXNzaW9uMSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pc3Npb24yJzpcbiAgICAgICAgdGhpcy5yZW5kZXJNaXNzaW9uMigpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pc3Npb24zJzpcbiAgICAgICAgdGhpcy5yZW5kZXJTb3J0aW5nU2NyZWVuKDMpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pc3Npb240JzpcbiAgICAgICAgdGhpcy5yZW5kZXJTb3J0aW5nU2NyZWVuKDQpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pc3Npb241JzpcbiAgICAgICAgdGhpcy5yZW5kZXJNaXNzaW9uNSgpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ21pbmlnYW1lX3BldCc6XG4gICAgICAgIHRoaXMucmVuZGVyUGV0UHJlcE1pbmlHYW1lKCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnbWluaWdhbWVfY3JhbmUnOlxuICAgICAgICB0aGlzLnJlbmRlckNyYW5lTWluaUdhbWUoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdlY29fcXVpeic6XG4gICAgICAgIHRoaXMucmVuZGVyRWNvUXVpeigpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2dvYWwnOlxuICAgICAgICB0aGlzLnJlbmRlckdvYWwoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuICAgIHRoaXMuYmluZFVpRXZlbnRzKCk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIFRJVExFIFNDUkVFTiAtLS0tLS0tLS0tXG4gIHByaXZhdGUgcmVuZGVyVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy51aUxheWVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJ0b3AtaHVkXCIgc3R5bGU9XCJqdXN0aWZ5LWNvbnRlbnQ6ZmxleC1lbmQ7XCI+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXNtIGJ0bi15ZWxsb3dcIiBkYXRhLWFjdGlvbj1cInRvZ2dsZS1tdXRlXCI+XG4gICAgICAgICAgJHt0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcgXHUzMDRBXHUzMDY4T0ZGJyA6ICdcdUQ4M0RcdUREMEEgXHUzMDRBXHUzMDY4T04nfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXNjcmVlblwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYmFubmVyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXRhZ1wiPjxydWJ5Plx1NUMwRlx1NUI2NjxydD5cdTMwNTdcdTMwODdcdTMwNDZcdTMwNENcdTMwNEY8L3J0PjwvcnVieT40PHJ1Ynk+XHU1RTc0XHU3NTFGPHJ0Plx1MzA2RFx1MzA5M1x1MzA1Qlx1MzA0NDwvcnQ+PC9ydWJ5PiA8cnVieT5cdTc5M0VcdTRGMUFcdTc5RDE8cnQ+XHUzMDU3XHUzMDgzXHUzMDRCXHUzMDQ0XHUzMDRCPC9ydD48L3J1Ynk+IFx1MzA3Q1x1MzA0Nlx1MzA1MVx1MzA5M1x1MzBCMlx1MzBGQ1x1MzBFMDwvZGl2PlxuICAgICAgICAgIDxoMSBjbGFzcz1cInRpdGxlLW1haW5cIj5cdTMwQjRcdTMwREY8cnVieT5cdTUxRTZcdTc0MDZcdTU4MzQ8cnQ+XHUzMDU3XHUzMDg3XHUzMDhBXHUzMDU4XHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDVGXHUzMDkzXHUzMDUxXHUzMDkzPC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YlwiPlx1RkY1RVx1MzBCNFx1MzBERlx1MzA2RVx1MzA4Nlx1MzA0Rlx1MzA0OFx1MzA5MjxydWJ5Plx1OEZGRDxydD5cdTMwNEE8L3J0PjwvcnVieT5cdTMwNDRcdTMwNEJcdTMwNTFcdTMwODhcdTMwNDZcdUZGMDFcdUZGNUU8L3A+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtaGVyby1yb3dcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwiZ3VpZGUtYXZhdGFyXCIgc3JjPVwiJHtTUFJJVEVfUEFUSFMuZ3VpZGV9XCIgYWx0PVwiXHUzMDVGXHUzMDkzXHUzMDUxXHUzMDkzXHUzMEFDXHUzMEE0XHUzMEM5XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWN0YS1ib3hcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWdyZWVuIGJ0bi1sZ1wiIGRhdGEtYWN0aW9uPVwic3RhcnQtZ2FtZVwiPlxuICAgICAgICAgICAgICBcdUQ4M0RcdURFODAgXHUzMDVGXHUzMDkzXHUzMDUxXHUzMDkzXHUzMDkyXHUzMDZGXHUzMDU4XHUzMDgxXHUzMDhCXG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdW5pY2lwYWxpdHktbm90ZVwiPiR7TVVOSUNJUEFMSVRZX05PVElDRV9IVE1MfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdj48L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBIVUIgLyBGQUNJTElUWSBNQVAgLS0tLS0tLS0tLVxuICBwcml2YXRlIHJlbmRlckh1YigpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0TWlzc2lvbiA9IE1JU1NJT05TLmZpbmQoKG0pID0+ICF0aGlzLnN0YW1wcy5oYXMobS5pZCkpPy5pZCA/PyA1O1xuICAgIGNvbnN0IGFsbENsZWFyZWQgPSB0aGlzLnN0YW1wcy5zaXplID49IDU7XG5cbiAgICBjb25zdCBndWlkZU1zZyA9IHRoaXMuYWN0aXZlRGlzY292ZXJ5SHRtbFxuICAgICAgPyBgXHVEODNEXHVEQ0ExIDxzdHJvbmc+XHUzMDZGXHUzMDYzXHUzMDUxXHUzMDkzXHVGRjAxPC9zdHJvbmc+ICR7dGhpcy5hY3RpdmVEaXNjb3ZlcnlIdG1sfWBcbiAgICAgIDogYWxsQ2xlYXJlZFxuICAgICAgICA/ICdcdUQ4M0NcdURGODkgNVx1MzA2NFx1MzA2RVx1MzBCOVx1MzBCRlx1MzBGM1x1MzBEN1x1MzA0Q1x1MzA1Q1x1MzA5M1x1MzA3Nlx1MzA1RFx1MzA4RFx1MzA2M1x1MzA1Rlx1MzA4OFx1RkYwMVx1MzAwQ1x1MzBCNFx1MzBERjxydWJ5Plx1NTFFNlx1NzQwNjxydD5cdTMwNTdcdTMwODdcdTMwOEE8L3J0PjwvcnVieT5cdTMwREVcdTMwQjlcdTMwQkZcdTMwRkNcdTMwMERcdTMwNkVcdTMwQjRcdTMwRkNcdTMwRUJcdTMwNzhcdTMwNDRcdTMwNTNcdTMwNDZcdUZGMDEnXG4gICAgICAgIDogJ1x1MzA4OFx1MzA0Nlx1MzA1M1x1MzA1RFx1MzBCNFx1MzBERjxydWJ5Plx1NTFFNlx1NzQwNlx1NTgzNDxydD5cdTMwNTdcdTMwODdcdTMwOEFcdTMwNThcdTMwODdcdTMwNDY8L3J0PjwvcnVieT5cdTMwNzhcdUZGMDE1XHUzMDY0XHUzMDZFXHUzMERGXHUzMEMzXHUzMEI3XHUzMEU3XHUzMEYzXHUzMDg0XHUzMERGXHUzMENCXHUzMEIyXHUzMEZDXHUzMEUwXHUzMDAxXHUzMEE4XHUzMEIzXHUzMEFGXHUzMEE0XHUzMEJBXHUzMDkyXHU2OTdEXHUzMDU3XHUzMDgyXHUzMDQ2XHVGRjAxPHJ1Ynk+XHU2NUJEXHU4QTJEPHJ0Plx1MzA1N1x1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA2RVx1RDgzRFx1REQwRFx1MzBERVx1MzBGQ1x1MzBBRlx1MzA4Mlx1MzBCRlx1MzBDM1x1MzBEN1x1MzA1N1x1MzA2Nlx1MzA3Rlx1MzA2Nlx1MzA2RFx1RkYwMSc7XG5cbiAgICB0aGlzLnVpTGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgJHt0aGlzLnJlbmRlclRvcEh1ZCgnXHVEODNDXHVERkVEIFx1MzBCNFx1MzBERjxydWJ5Plx1NTFFNlx1NzQwNlx1NTgzNDxydD5cdTMwNTdcdTMwODdcdTMwOEFcdTMwNThcdTMwODdcdTMwNDY8L3J0PjwvcnVieT5cdTMwREVcdTMwQzNcdTMwRDcnLCBmYWxzZSl9XG4gICAgICA8ZGl2IGNsYXNzPVwiaHViLWxheW91dFwiPlxuICAgICAgICAke3RoaXMucmVuZGVySG90c3BvdHMoJ2h1YicpfVxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtYmFyXCIgc3R5bGU9XCJ6LWluZGV4OjEyOyBtYXJnaW4tdG9wOjZweDtcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwiZ3VpZGUtbWluaVwiIHNyYz1cIiR7U1BSSVRFX1BBVEhTLmd1aWRlfVwiIGFsdD1cIlx1MzBBQ1x1MzBBNFx1MzBDOVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS10ZXh0XCI+JHtndWlkZU1zZ308L2Rpdj5cbiAgICAgICAgICAke1xuICAgICAgICAgICAgYWxsQ2xlYXJlZFxuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1vcmFuZ2UgYnRuLXNtXCIgZGF0YS1hY3Rpb249XCJnby1nb2FsXCI+XHVEODNEXHVEQzUxIFx1MzBCNFx1MzBGQ1x1MzBFQlx1MzA3OFx1RkYwMTwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWItYm90dG9tLWRlY2tcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWlzc2lvbi1ncmlkXCI+XG4gICAgICAgICAgICAke01JU1NJT05TLm1hcCgobSkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBjbGVhcmVkID0gdGhpcy5zdGFtcHMuaGFzKG0uaWQpO1xuICAgICAgICAgICAgICBjb25zdCBpc05leHQgPSAhYWxsQ2xlYXJlZCAmJiBtLmlkID09PSBuZXh0TWlzc2lvbjtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibWlzc2lvbi1jYXJkICR7Y2xlYXJlZCA/ICdjbGVhcmVkJyA6ICcnfSAke2lzTmV4dCA/ICduZXh0LW1pc3Npb24nIDogJyd9XCIgZGF0YS1taXNzaW9uPVwiJHttLmlkfVwiPlxuICAgICAgICAgICAgICAgICAgJHtjbGVhcmVkID8gYDxzcGFuIGNsYXNzPVwic3RhbXAtYmFkZ2VcIiB0aXRsZT1cIlx1MzBBRlx1MzBFQVx1MzBBMlwiPlx1RDgzRFx1RENBRTwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pc3Npb24tbnVtXCI+XHUzMERGXHUzMEMzXHUzMEI3XHUzMEU3XHUzMEYzICR7bS5pZH08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pc3Npb24taWNvblwiPiR7bS5pY29ufTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWlzc2lvbi1uYW1lXCI+JHttLnRpdGxlSHRtbH08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cIm1pc3Npb24tc3ViXCI+JHttLnN1YnRpdGxlSHRtbH08L3NwYW4+XG4gICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICB9KS5qb2luKCcnKX1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZXh0cmEtYmFyXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImV4dHJhLWJhci1sYWJlbFwiPlx1RDgzQ1x1REZBRSBcdTMwNEFcdTMwNUZcdTMwNkVcdTMwNTdcdTMwN0ZcdUZGMUE8L3NwYW4+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiZXh0cmEtY2hpcC1idG4gJHt0aGlzLnBldFByZXBDbGVhcmVkID8gJ2NsZWFyZWQtY2hpcCcgOiAnJ31cIiBkYXRhLWFjdGlvbj1cImdvLXBldC1wcmVwXCI+XG4gICAgICAgICAgICAgIFx1RDgzRVx1RERGNCBcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUJcdTMwNzRcdTMwNEJcdTMwNzRcdTMwNEIke3RoaXMucGV0UHJlcENsZWFyZWQgPyAnIFx1MkI1MCcgOiAnJ31cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImV4dHJhLWNoaXAtYnRuICR7dGhpcy5jcmFuZUNsZWFyZWQgPyAnY2xlYXJlZC1jaGlwJyA6ICcnfVwiIGRhdGEtYWN0aW9uPVwiZ28tY3JhbmVcIj5cbiAgICAgICAgICAgICAgXHVEODNFXHVERTlEIFx1MzA1NFx1MzA3Rlx1MzBBRlx1MzBFQ1x1MzBGQ1x1MzBGMyBcdTMwQURcdTMwRTNcdTMwQzNcdTMwQzEke3RoaXMuY3JhbmVDbGVhcmVkID8gJyBcdTJCNTAnIDogJyd9XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJleHRyYS1jaGlwLWJ0biBxdWl6LWNoaXAgJHt0aGlzLmVjb1F1aXpDbGVhcmVkID8gJ2NsZWFyZWQtY2hpcCcgOiAnZmVhdHVyZWQtcXVpei1jaGlwJ31cIiBkYXRhLWFjdGlvbj1cImdvLWVjby1xdWl6XCI+XG4gICAgICAgICAgICAgIFx1Mjc1MyBcdTMwQThcdTMwQjNcdTMwQUZcdTMwQTRcdTMwQkEgPHNwYW4gY2xhc3M9XCJxdWl6LWNoaXAtdGFnXCI+JHt0aGlzLmVjb1F1aXpDbGVhcmVkID8gJ1x1RDgzRFx1RENBRSBcdTMwREVcdTMwQjlcdTMwQkZcdTMwRkMnIDogYFx1NTE2OCR7RUNPX1FVSVpfUVVFU1RJT05TLmxlbmd0aH1cdTMwODJcdTMwOTNgfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImV4dHJhLWNoaXAtYnRuIGNyYWZ0LWNoaXBcIiBkYXRhLWFjdGlvbj1cIm9wZW4tY3JhZnRzXCI+XG4gICAgICAgICAgICAgIFx1MjcwMlx1RkUwRiBcdTMwNEFcdTMwNDZcdTMwNjE8cnVieT5cdTVERTVcdTRGNUM8cnQ+XHUzMDUzXHUzMDQ2XHUzMDU1XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDVBXHUzMDRCXHUzMDkzXHVGRjA4JHtDUkFGVF9JREVBUy5sZW5ndGh9XHUzMDUzXHVGRjA5XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibXVuaWNpcGFsaXR5LW5vdGVcIj4ke01VTklDSVBBTElUWV9OT1RJQ0VfSFRNTH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNSVNTSU9OIDE6IFJFRlVTRSAmIFJFRFVDRSAtLS0tLS0tLS0tXG4gIHByaXZhdGUgcmVuZGVyTWlzc2lvbjEoKTogdm9pZCB7XG4gICAgY29uc3QgaXNTdGVwMSA9IHRoaXMubTFTdGVwID09PSAwO1xuICAgIGNvbnN0IHByb21wdEh0bWwgPSBpc1N0ZXAxXG4gICAgICA/ICdcdUQ4M0RcdURFRDIgXHUzMDRBPHJ1Ynk+XHU1RTk3PHJ0Plx1MzA3Rlx1MzA1QjwvcnQ+PC9ydWJ5Plx1MzA2N1x1MzA0QTxydWJ5Plx1OENCNzxydD5cdTMwNEI8L3J0PjwvcnVieT5cdTMwNDQ8cnVieT5cdTcyNjk8cnQ+XHUzMDgyXHUzMDZFPC9ydD48L3J1Ynk+XHVGRjAxPHJ1Ynk+XHU1RTk3XHU1NEUxPHJ0Plx1MzA2Nlx1MzA5M1x1MzA0NFx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA1NVx1MzA5M1x1MzA2Qlx1MzAwQ1x1MzBFQ1x1MzBCODxydWJ5Plx1ODg4QjxydD5cdTMwNzZcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT5cdTMwNkZcdTMwNDRcdTMwOEFcdTMwN0VcdTMwNTlcdTMwNEJcdUZGMUZcdTMwMERcdTMwNjhcdTMwNERcdTMwNEJcdTMwOENcdTMwNUZcdTMwODhcdTMwMDJcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5XHUzMDZCXHUzMDZGXHUzMDY5XHUzMDYzXHUzMDYxXHUzMDkyXHUzMDQ4XHUzMDg5XHUzMDc2XHVGRjFGJ1xuICAgICAgOiAnXHVEODNFXHVEREY0IFx1MzBCN1x1MzBFM1x1MzBGM1x1MzBEN1x1MzBGQ1x1MzA0Q1x1MzA2QVx1MzA0Rlx1MzA2QVx1MzA2M1x1MzA1Rlx1MzA4OFx1RkYwMTxydWJ5Plx1NUJCOVx1NTY2ODxydD5cdTMwODhcdTMwNDZcdTMwNEQ8L3J0PjwvcnVieT5cdTMwNkVcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5XHUzMDZCXHUzMDZGXHUzMDAxXHUzMDY5XHUzMDYzXHUzMDYxXHUzMDkyXHUzMDQ4XHUzMDg5XHUzMDc2XHUzMDY4XHUzMDQ0XHUzMDQ0XHUzMDRCXHUzMDZBXHVGRjFGJztcblxuICAgIGNvbnN0IGxlZnRDYXJkID0gaXNTdGVwMVxuICAgICAgPyB7XG4gICAgICAgICAgaWQ6ICdjb3JyZWN0JyxcbiAgICAgICAgICBzcHJpdGU6IFNQUklURV9QQVRIUy5teWJhZyxcbiAgICAgICAgICBsYWJlbDogJ1x1MzBERVx1MzBBNFx1MzBEMFx1MzBDM1x1MzBCMFx1MzA5MjxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDYnLFxuICAgICAgICAgIGRlc2M6ICdcdTMwMENcdTMwRUNcdTMwQjg8cnVieT5cdTg4OEI8cnQ+XHUzMDc2XHUzMDRGXHUzMDhEPC9ydD48L3J1Ynk+XHUzMDZGXHUzMDQ0XHUzMDhBXHUzMDdFXHUzMDVCXHUzMDkzXHVGRjAxXHUzMDBEXHUzMDY4PHJ1Ynk+XHU2NUFEPHJ0Plx1MzA1M1x1MzA2OFx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA4QicsXG4gICAgICAgIH1cbiAgICAgIDoge1xuICAgICAgICAgIGlkOiAnY29ycmVjdCcsXG4gICAgICAgICAgc3ByaXRlOiBTUFJJVEVfUEFUSFMucmVmaWxsLFxuICAgICAgICAgIGxhYmVsOiAnXHUzMDY0XHUzMDgxXHUzMDRCXHUzMDQ4PHJ1Ynk+XHU3NTI4PHJ0Plx1MzA4OFx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA0OFx1MzA4OVx1MzA3NicsXG4gICAgICAgICAgZGVzYzogJ1x1MzA0NFx1MzA3RVx1MzA2RVx1MzBEQ1x1MzBDOFx1MzBFQlx1MzA2QjxydWJ5Plx1NTE2NTxydD5cdTMwNDQ8L3J0PjwvcnVieT5cdTMwOENcdTMwNEJcdTMwNDhcdTMwNjZcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5JyxcbiAgICAgICAgfTtcblxuICAgIGNvbnN0IHJpZ2h0Q2FyZCA9IGlzU3RlcDFcbiAgICAgID8ge1xuICAgICAgICAgIGlkOiAnd3JvbmcnLFxuICAgICAgICAgIHNwcml0ZTogU1BSSVRFX1BBVEhTLnBsYXN0aWNfYmFnLFxuICAgICAgICAgIGxhYmVsOiAnXHUzMEVDXHUzMEI4PHJ1Ynk+XHU4ODhCPHJ0Plx1MzA3Nlx1MzA0Rlx1MzA4RDwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA4Mlx1MzA4OVx1MzA0NicsXG4gICAgICAgICAgZGVzYzogJ1x1MzA0Mlx1MzA1Rlx1MzA4OVx1MzA1N1x1MzA0NFx1MzBFQ1x1MzBCODxydWJ5Plx1ODg4QjxydD5cdTMwNzZcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT5cdTMwOTJcdTMwNDZcdTMwNTFcdTMwNjhcdTMwOEInLFxuICAgICAgICB9XG4gICAgICA6IHtcbiAgICAgICAgICBpZDogJ3dyb25nJyxcbiAgICAgICAgICBzcHJpdGU6IFNQUklURV9QQVRIUy5zaGFtcG9vX2JvdHRsZSxcbiAgICAgICAgICBsYWJlbDogJzxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDQ8cnVieT5cdTVCQjlcdTU2NjhcdTUxNjU8cnQ+XHUzMDg4XHUzMDQ2XHUzMDREXHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDhBJyxcbiAgICAgICAgICBkZXNjOiAnXHUzMDRBXHUzMDRBXHUzMDREXHUzMDZBXHUzMEQ3XHUzMEU5XHUzMEI5XHUzMEMxXHUzMEMzXHUzMEFGXHUzMERDXHUzMEM4XHUzMEVCXHUzMDU0XHUzMDY4PHJ1Ynk+XHU4Q0I3PHJ0Plx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0NicsXG4gICAgICAgIH07XG5cbiAgICBjb25zdCBjYXJkcyA9IGlzU3RlcDEgPyBbbGVmdENhcmQsIHJpZ2h0Q2FyZF0gOiBbcmlnaHRDYXJkLCBsZWZ0Q2FyZF07XG5cbiAgICB0aGlzLnVpTGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgJHt0aGlzLnJlbmRlclRvcEh1ZCgnXHVEODNEXHVERUNEXHVGRTBGIFx1MzBERlx1MzBDM1x1MzBCN1x1MzBFN1x1MzBGMzFcdUZGMUFcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDVEXHUzMDQ2XHVGRjA4JyArICh0aGlzLm0xU3RlcCArIDEpICsgJy8yXHVGRjA5Jyl9XG4gICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLXN0YWdlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1iYXJcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwiZ3VpZGUtbWluaVwiIHNyYz1cIiR7U1BSSVRFX1BBVEhTLmd1aWRlfVwiIGFsdD1cIlx1MzBBQ1x1MzBBNFx1MzBDOVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS10ZXh0XCI+JHt0aGlzLm0xRmVlZGJhY2sgfHwgcHJvbXB0SHRtbH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtY2FyZHMtcm93XCI+XG4gICAgICAgICAgJHtjYXJkc1xuICAgICAgICAgICAgLm1hcChcbiAgICAgICAgICAgICAgKGMpID0+IGBcbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNob2ljZS1jYXJkICR7dGhpcy5tMVJlc29sdmVkICYmIGMuaWQgPT09ICdjb3JyZWN0JyA/ICdjb3JyZWN0LXBpY2tlZCcgOiAnJ31cIiBkYXRhLW0xPVwiJHtjLmlkfVwiPlxuICAgICAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJjaG9pY2Utc3ByaXRlXCIgc3JjPVwiJHtjLnNwcml0ZX1cIiBhbHQ9XCJcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2hvaWNlLWxhYmVsXCI+JHtjLmxhYmVsfTwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPiR7Yy5kZXNjfTwvZGl2PlxuICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIGBcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5qb2luKCcnKX1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgICR7XG4gICAgICAgICAgdGhpcy5tMVJlc29sdmVkXG4gICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1ncmVlbiBidG4tbGdcIiBkYXRhLWFjdGlvbj1cIm0xLW5leHRcIj5cbiAgICAgICAgICAgICAgICAke2lzU3RlcDEgPyAnXHUzMDY0XHUzMDRFXHUzMDZFXHUzMDcwXHUzMDgxXHUzMDkzXHUzMDc4IFx1Mjc5NCcgOiAnXHUzMEFCXHUzMEZDXHUzMEM5XHUzMDY4XHUzMEI5XHUzMEJGXHUzMEYzXHUzMEQ3XHUzMDkyXHUzMDgyXHUzMDg5XHUzMDQ2XHVGRjAxIFx1MjcyOCd9XG4gICAgICAgICAgICAgICA8L2J1dHRvbj5gXG4gICAgICAgICAgICA6ICcnXG4gICAgICAgIH1cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdj48L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNaXNzaW9uMUNob2ljZShjaG9pY2U6IHN0cmluZywgYnRuOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm0xUmVzb2x2ZWQpIHJldHVybjtcbiAgICBpZiAoY2hvaWNlID09PSAnY29ycmVjdCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcCgpO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLm0xUmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blN0YXJzKDAuNSwgMC40NSwgMjIsIHRydWUpO1xuICAgICAgaWYgKHRoaXMubTFTdGVwID09PSAwKSB7XG4gICAgICAgIHRoaXMubTFGZWVkYmFjayA9XG4gICAgICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1MzA1Qlx1MzA0NFx1MzA0Qlx1MzA0NFx1RkYwMVx1MzBFQVx1MzBENVx1MzBFNVx1MzBGQ1x1MzBCQVx1RkYwODxydWJ5Plx1NjVBRDxydD5cdTMwNTNcdTMwNjhcdTMwOEY8L3J0PjwvcnVieT5cdTMwOEJcdUZGMDlcdUZGMDE8L3N0cm9uZz4gXHUzMERFXHUzMEE0XHUzMEQwXHUzMEMzXHUzMEIwXHUzMDkyPHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0Nlx1MzA2OFx1MzAwMVx1MzA0NFx1MzA4OVx1MzA2QVx1MzA0NFx1MzBFQ1x1MzBCODxydWJ5Plx1ODg4QjxydD5cdTMwNzZcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT5cdTMwNkVcdTMwQjRcdTMwREZcdTMwOTJcdTMwNzVcdTMwODRcdTMwNTVcdTMwNUFcdTMwNkJcdTMwNTlcdTMwODBcdTMwNkRcdUZGMDEnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5tMUZlZWRiYWNrID1cbiAgICAgICAgICAnXHVEODNDXHVERjFGIDxzdHJvbmc+XHUzMDVCXHUzMDQ0XHUzMDRCXHUzMDQ0XHVGRjAxXHUzMEVBXHUzMEM3XHUzMEU1XHUzMEZDXHUzMEI5XHVGRjA4PHJ1Ynk+XHU2RTFCPHJ0Plx1MzA3ODwvcnQ+PC9ydWJ5Plx1MzA4OVx1MzA1OVx1RkYwOVx1RkYwMTwvc3Ryb25nPiBcdTMwNjRcdTMwODFcdTMwNEJcdTMwNDg8cnVieT5cdTc1Mjg8cnQ+XHUzMDg4XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDkyXHUzMDQ4XHUzMDg5XHUzMDc2XHUzMDY4XHUzMDAxXHUzMEQ3XHUzMEU5XHUzMEI5XHUzMEMxXHUzMEMzXHUzMEFGPHJ1Ynk+XHU1QkI5XHU1NjY4PHJ0Plx1MzA4OFx1MzA0Nlx1MzA0RDwvcnQ+PC9ydWJ5Plx1MzA2RVx1MzBCNFx1MzBERlx1MzA5Mlx1MzA1MFx1MzA5M1x1MzA2ODxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNUJcdTMwOEJcdTMwODhcdUZGMDEnO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJNaXNzaW9uMSgpO1xuICAgICAgdGhpcy5iaW5kVWlFdmVudHMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5R2VudGxlU2hha2UoKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZScpO1xuICAgICAgdm9pZCBidG4ub2Zmc2V0V2lkdGg7XG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgnc2hha2UnKTtcbiAgICAgIHRoaXMubTFGZWVkYmFjayA9XG4gICAgICAgIHRoaXMubTFTdGVwID09PSAwXG4gICAgICAgICAgPyAnXHVEODNEXHVEQ0ExIFx1MzA0QVx1MzA1N1x1MzA0NFx1RkYwMVx1MzBFQ1x1MzBCODxydWJ5Plx1ODg4QjxydD5cdTMwNzZcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT5cdTMwOTJcdTMwODJcdTMwODlcdTMwNDZcdTMwNjhcdTMwQjRcdTMwREZcdTMwNENcdTMwNzVcdTMwNDhcdTMwNjZcdTMwNTdcdTMwN0VcdTMwNDZcdTMwODhcdTMwMDJcdTMwNEFcdTMwNDZcdTMwNjFcdTMwNEJcdTMwODk8cnVieT5cdTYzMDE8cnQ+XHUzMDgyPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDREXHUzMDVGPHN0cm9uZz5cdTMwREVcdTMwQTRcdTMwRDBcdTMwQzNcdTMwQjA8L3N0cm9uZz5cdTMwOTJcdTMwNDhcdTMwODlcdTMwOTNcdTMwNjdcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnXG4gICAgICAgICAgOiAnXHVEODNEXHVEQ0ExIFx1MzA0QVx1MzA1N1x1MzA0NFx1RkYwMTxydWJ5Plx1NjVCMDxydD5cdTMwNDJcdTMwNUZcdTMwODk8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDRcdTMwRENcdTMwQzhcdTMwRUJcdTMwNTRcdTMwNjg8cnVieT5cdThDQjc8cnQ+XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ2XHUzMDY4PHJ1Ynk+XHU1QkI5XHU1NjY4PHJ0Plx1MzA4OFx1MzA0Nlx1MzA0RDwvcnQ+PC9ydWJ5Plx1MzA2RVx1MzBCNFx1MzBERlx1MzA0Q1x1MzA3NVx1MzA0OFx1MzA4Qlx1MzA4OFx1MzAwMjxzdHJvbmc+XHUzMDY0XHUzMDgxXHUzMDRCXHUzMDQ4PHJ1Ynk+XHU3NTI4PHJ0Plx1MzA4OFx1MzA0NjwvcnQ+PC9ydWJ5Pjwvc3Ryb25nPlx1MzA5Mlx1MzA0OFx1MzA4OVx1MzA5M1x1MzA2N1x1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMSc7XG4gICAgICBjb25zdCBndWlkZUVsID0gdGhpcy51aUxheWVyLnF1ZXJ5U2VsZWN0b3IoJy5ndWlkZS10ZXh0Jyk7XG4gICAgICBpZiAoZ3VpZGVFbCkgZ3VpZGVFbC5pbm5lckhUTUwgPSB0aGlzLm0xRmVlZGJhY2s7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNSVNTSU9OIDI6IFJFVVNFIC0tLS0tLS0tLS1cbiAgcHJpdmF0ZSByZW5kZXJNaXNzaW9uMigpOiB2b2lkIHtcbiAgICBjb25zdCBzY2VuZXMgPSBbXG4gICAgICB7XG4gICAgICAgIHRpdGxlOiAnXHUzMEI4XHUzMEUzXHUzMEUwXHUzMDZFPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RFx1MzA3M1x1MzA5M1x1MzA0Q1x1MzA0Mlx1MzA4Qlx1MzA4OFx1RkYwMScsXG4gICAgICAgIGJlZm9yZVNwcml0ZTogU1BSSVRFX1BBVEhTLmdsYXNzX2phcixcbiAgICAgICAgYWZ0ZXJTcHJpdGU6IFNQUklURV9QQVRIUy5yZXVzZWRfamFyLFxuICAgICAgICBhZnRlclRleHQ6ICdcdTI3MjggXHUzMEQ0XHUzMEFCXHUzMEQ0XHUzMEFCXHUzMDZCPHJ1Ynk+XHU2RDE3PHJ0Plx1MzA0Mlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA2M1x1MzA2Nlx1MzAwMVx1MzA1OVx1MzA2Nlx1MzA0RFx1MzA2QTxydWJ5Plx1ODJCMTxydD5cdTMwNkZcdTMwNkE8L3J0PjwvcnVieT5cdTMwNzNcdTMwOTNcdTMwNkJcdTMwNDZcdTMwN0VcdTMwOENcdTMwNEJcdTMwOEZcdTMwNjNcdTMwNUZcdTMwODhcdUZGMDEnLFxuICAgICAgICBjb3JyZWN0TGFiZWw6ICdcdUQ4M0RcdURDQTcgXHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZCPHJ1Ynk+XHU2RDE3PHJ0Plx1MzA0Mlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA2M1x1MzA2Nlx1MzA4Mlx1MzA0NjxydWJ5Plx1NEUwMFx1NUVBNjxydD5cdTMwNDRcdTMwNjFcdTMwNjk8L3J0PjwvcnVieT48cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ2JyxcbiAgICAgICAgd3JvbmdMYWJlbDogJ1x1RDgzRFx1REREMVx1RkUwRiBcdTMwNURcdTMwNkVcdTMwN0VcdTMwN0VcdTMwQjRcdTMwREZcdTMwNzBcdTMwNTNcdTMwNkI8cnVieT5cdTYzNjg8cnQ+XHUzMDU5PC9ydD48L3J1Ynk+XHUzMDY2XHUzMDhCJyxcbiAgICAgICAgd3JvbmdIaW50OiAnXHVEODNEXHVEQ0ExIFx1MzA3RVx1MzA2MFx1MzA1OFx1MzA4N1x1MzA0Nlx1MzA3Nlx1MzA2QVx1MzA3M1x1MzA5M1x1MzA2MFx1MzA4OFx1RkYwMVx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2QjxydWJ5Plx1NkQxNzxydD5cdTMwNDJcdTMwODk8L3J0PjwvcnVieT5cdTMwNjNcdTMwNjZcdTMwMDFcdTMwODJcdTMwNDY8cnVieT5cdTRFMDBcdTVFQTY8cnQ+XHUzMDQ0XHUzMDYxXHUzMDY5PC9ydD48L3J1Ynk+PHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA2M1x1MzA2Nlx1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ1x1MzA0QVx1MzA0Qlx1MzA1N1x1MzA4NDxydWJ5Plx1ODM3N1x1NzI2OTxydD5cdTMwNkJcdTMwODJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTdBN0E8cnQ+XHUzMDQyPC9ydD48L3J1Ynk+XHUzMDREPHJ1Ynk+XHU3QkIxPHJ0Plx1MzA3MFx1MzA1MzwvcnQ+PC9ydWJ5Plx1MzA0Q1x1MzA0Mlx1MzA4Qlx1MzA4OFx1RkYwMScsXG4gICAgICAgIGJlZm9yZVNwcml0ZTogU1BSSVRFX1BBVEhTLmNhcmRib2FyZF9ib3gsXG4gICAgICAgIGFmdGVyU3ByaXRlOiBTUFJJVEVfUEFUSFMuY3JhZnRfcm9ib3QsXG4gICAgICAgIGFmdGVyVGV4dDogJ1x1RDgzRVx1REQxNiBcdTMwNEJcdTMwNjNcdTMwNTNcdTMwNDRcdTMwNDRcdTMwRURcdTMwRENcdTMwQzNcdTMwQzhcdTMwNkVcdTMwNDhcdTMwOTNcdTMwNzRcdTMwNjRcdTMwNUZcdTMwNjZcdTMwNkI8cnVieT5cdTU5MjdcdTU5MDlcdThFQUI8cnQ+XHUzMDYwXHUzMDQ0XHUzMDc4XHUzMDkzXHUzMDU3XHUzMDkzPC9ydD48L3J1Ynk+XHVGRjAxJyxcbiAgICAgICAgY29ycmVjdExhYmVsOiAnXHUyNzAyXHVGRTBGIDxydWJ5Plx1NURFNVx1NEY1QzxydD5cdTMwNTNcdTMwNDZcdTMwNTVcdTMwNEY8L3J0PjwvcnVieT5cdTMwNkI8cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2PHJ1Ynk+XHU5MDUzXHU1MTc3XHU1MTY1PHJ0Plx1MzA2OVx1MzA0Nlx1MzA1MFx1MzA0NDwvcnQ+PC9ydWJ5Plx1MzA4Q1x1MzA2Qlx1MzA1OVx1MzA4QicsXG4gICAgICAgIHdyb25nTGFiZWw6ICdcdUQ4M0RcdURERDFcdUZFMEYgXHUzMDU5XHUzMDUwXHUzMDZCPHJ1Ynk+XHU2MzY4PHJ0Plx1MzA1OTwvcnQ+PC9ydWJ5Plx1MzA2Nlx1MzA2Nlx1MzA1N1x1MzA3RVx1MzA0NicsXG4gICAgICAgIHdyb25nSGludDogJ1x1RDgzRFx1RENBMSBcdTMwNThcdTMwODdcdTMwNDZcdTMwNzZcdTMwNkE8cnVieT5cdTdBN0E8cnQ+XHUzMDQyPC9ydD48L3J1Ynk+XHUzMDREPHJ1Ynk+XHU3QkIxPHJ0Plx1MzA3MFx1MzA1MzwvcnQ+PC9ydWJ5Plx1MzA2RjxydWJ5Plx1NURFNVx1NEY1QzxydD5cdTMwNTNcdTMwNDZcdTMwNTVcdTMwNEY8L3J0PjwvcnVieT5cdTMwNkJcdTMwNzRcdTMwNjNcdTMwNUZcdTMwOEFcdUZGMDE8cnVieT5cdTYzNjg8cnQ+XHUzMDU5PC9ydD48L3J1Ynk+XHUzMDY2XHUzMDVBXHUzMDZCPHJ1Ynk+XHU2RDNCXHU3NTI4PHJ0Plx1MzA0Qlx1MzA2NFx1MzA4OFx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA2Nlx1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0aXRsZTogJ1x1NUMwRlx1MzA1NVx1MzA0Rlx1MzA2QVx1MzA2M1x1MzA1Rlx1MzA1MVx1MzA2OVx1MzAwMVx1MzA3RVx1MzA2MFx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2QTxydWJ5Plx1NjcwRDxydD5cdTMwNzVcdTMwNEY8L3J0PjwvcnVieT5cdTMwNENcdTMwNDJcdTMwOEJcdTMwODhcdUZGMDEnLFxuICAgICAgICBiZWZvcmVTcHJpdGU6IFNQUklURV9QQVRIUy5zaGlydCxcbiAgICAgICAgYWZ0ZXJTcHJpdGU6IFNQUklURV9QQVRIUy5teWJhZyxcbiAgICAgICAgYWZ0ZXJUZXh0OiAnXHVEODNDXHVERjNGIFx1MzA4Nlx1MzA1QVx1MzA2M1x1MzA1Rlx1MzA4QVx1MzBFQVx1MzBFMVx1MzBBNFx1MzBBRlx1MzA1N1x1MzA1Rlx1MzA4QVx1MzA1N1x1MzA2Nlx1MzAwMVx1MzA3RVx1MzA2MFx1MzA3RVx1MzA2MDxydWJ5Plx1NkQzQlx1OEU4RDxydD5cdTMwNEJcdTMwNjRcdTMwODRcdTMwNEY8L3J0PjwvcnVieT5cdTMwNjdcdTMwNERcdTMwOEJcdTMwNkRcdUZGMDEnLFxuICAgICAgICBjb3JyZWN0TGFiZWw6ICdcdUQ4M0VcdUREMUQgPHJ1Ynk+XHU1RkM1XHU4OTgxPHJ0Plx1MzA3Mlx1MzA2NFx1MzA4OFx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA2QTxydWJ5Plx1NEVCQTxydD5cdTMwNzJcdTMwNjg8L3J0PjwvcnVieT5cdTMwNkJcdTMwODZcdTMwNUFcdTMwOEJcdTMwRkJcdTMwRUFcdTMwRTFcdTMwQTRcdTMwQUZcdTMwNTlcdTMwOEInLFxuICAgICAgICB3cm9uZ0xhYmVsOiAnXHVEODNEXHVEREQxXHVGRTBGIFx1MzA3RVx1MzA2MFx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2MFx1MzA1MVx1MzA2OTxydWJ5Plx1NjM2ODxydD5cdTMwNTk8L3J0PjwvcnVieT5cdTMwNjZcdTMwOEInLFxuICAgICAgICB3cm9uZ0hpbnQ6ICdcdUQ4M0RcdURDQTEgXHUzMDdFXHUzMDYwPHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0OFx1MzA4Qlx1MzA4Mlx1MzA2RVx1MzA2Rlx1MzAwMVx1MzA1OVx1MzA1MFx1MzA2QjxydWJ5Plx1NjM2ODxydD5cdTMwNTk8L3J0PjwvcnVieT5cdTMwNjZcdTMwNUFcdTMwNkI8cnVieT5cdTZEM0JcdTc1Mjg8cnQ+XHUzMDRCXHUzMDY0XHUzMDg4XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDU5XHUzMDhCXHUzMDZFXHUzMDRDPHN0cm9uZz5cdTMwRUFcdTMwRTZcdTMwRkNcdTMwQjk8L3N0cm9uZz5cdTMwNjBcdTMwODhcdUZGMDEnLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgY29uc3Qgc2MgPSBzY2VuZXNbdGhpcy5tMlN0ZXBdO1xuICAgIGNvbnN0IHNwcml0ZVNyYyA9IHRoaXMubTJUcmFuc2Zvcm1lZCA/IHNjLmFmdGVyU3ByaXRlIDogc2MuYmVmb3JlU3ByaXRlO1xuXG4gICAgdGhpcy51aUxheWVyLmlubmVySFRNTCA9IGBcbiAgICAgICR7dGhpcy5yZW5kZXJUb3BIdWQoJ1x1MjcyOCBcdTMwREZcdTMwQzNcdTMwQjdcdTMwRTdcdTMwRjMyXHVGRjFBXHUzMDgyXHUzMDQ2PHJ1Ynk+XHU0RTAwXHU1RUE2PHJ0Plx1MzA0NFx1MzA2MVx1MzA2OTwvcnQ+PC9ydWJ5PjxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNEFcdTMwNDZcdUZGMDgnICsgKHRoaXMubTJTdGVwICsgMSkgKyAnLzNcdUZGMDknKX1cbiAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2Utc3RhZ2VcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWJhclwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJndWlkZS1taW5pXCIgc3JjPVwiJHtTUFJJVEVfUEFUSFMuZ3VpZGV9XCIgYWx0PVwiXHUzMEFDXHUzMEE0XHUzMEM5XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXRleHRcIj4ke3RoaXMubTJGZWVkYmFjayB8fCBzYy50aXRsZSArICcgXHUzMDY5XHUzMDQ2XHUzMDU3XHUzMDg4XHUzMDQ2XHUzMDRCXHUzMDZBXHVGRjFGJ308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJyZXVzZS1oZXJvLWNhcmRcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwicmV1c2UtaGVyby1zcHJpdGUgJHt0aGlzLm0yVHJhbnNmb3JtZWQgPyAncG9wJyA6ICcnfVwiIHNyYz1cIiR7c3ByaXRlU3JjfVwiIGFsdD1cIlwiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICB0aGlzLm0yVHJhbnNmb3JtZWRcbiAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImNob2ljZS1sYWJlbFwiIHN0eWxlPVwiY29sb3I6dmFyKC0tZ3JlZW4tZGFyayk7XCI+JHtzYy5hZnRlclRleHR9PC9kaXY+YFxuICAgICAgICAgICAgICA6IGA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBmbGV4LWRpcmVjdGlvbjpjb2x1bW47IGdhcDoxMnB4O1wiPlxuICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWdyZWVuXCIgZGF0YS1tMj1cImNvcnJlY3RcIj4ke3NjLmNvcnJlY3RMYWJlbH08L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi15ZWxsb3dcIiBkYXRhLW0yPVwid3JvbmdcIj4ke3NjLndyb25nTGFiZWx9PC9idXR0b24+XG4gICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICB9XG4gICAgICAgIDwvZGl2PlxuICAgICAgICAke1xuICAgICAgICAgIHRoaXMubTJUcmFuc2Zvcm1lZFxuICAgICAgICAgICAgPyBgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tb3JhbmdlIGJ0bi1sZ1wiIGRhdGEtYWN0aW9uPVwibTItbmV4dFwiPlxuICAgICAgICAgICAgICAgICR7dGhpcy5tMlN0ZXAgPCAyID8gJ1x1MzA2NFx1MzA0RVx1MzA2RVx1MzBBMlx1MzBBNFx1MzBDNlx1MzBFMFx1MzA3OCBcdTI3OTQnIDogJ1x1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOVx1MzBBQlx1MzBGQ1x1MzBDOVx1MzA5Mlx1MzA4Mlx1MzA4OVx1MzA0Nlx1RkYwMSBcdTI3MjgnfVxuICAgICAgICAgICAgICAgPC9idXR0b24+YFxuICAgICAgICAgICAgOiAnJ1xuICAgICAgICB9XG4gICAgICA8L2Rpdj5cbiAgICAgIDxkaXY+PC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWlzc2lvbjJDaG9pY2UoY2hvaWNlOiBzdHJpbmcsIGJ0bjogSFRNTEVsZW1lbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tMlRyYW5zZm9ybWVkKSByZXR1cm47XG4gICAgY29uc3Qgd3JvbmdIaW50cyA9IFtcbiAgICAgICdcdUQ4M0RcdURDQTEgXHUzMDdFXHUzMDYwXHUzMDU4XHUzMDg3XHUzMDQ2XHUzMDc2XHUzMDZBXHUzMDczXHUzMDkzXHUzMDYwXHUzMDg4XHVGRjAxXHUzMDREXHUzMDhDXHUzMDQ0XHUzMDZCPHJ1Ynk+XHU2RDE3PHJ0Plx1MzA0Mlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA2M1x1MzA2Nlx1MzAwMVx1MzA4Mlx1MzA0NjxydWJ5Plx1NEUwMFx1NUVBNjxydD5cdTMwNDRcdTMwNjFcdTMwNjk8L3J0PjwvcnVieT48cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDdGXHUzMDg4XHUzMDQ2XHVGRjAxJyxcbiAgICAgICdcdUQ4M0RcdURDQTEgXHUzMDU4XHUzMDg3XHUzMDQ2XHUzMDc2XHUzMDZBPHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RDxydWJ5Plx1N0JCMTxydD5cdTMwNzBcdTMwNTM8L3J0PjwvcnVieT5cdTMwNkY8cnVieT5cdTVERTVcdTRGNUM8cnQ+XHUzMDUzXHUzMDQ2XHUzMDU1XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDZCXHUzMDc0XHUzMDYzXHUzMDVGXHUzMDhBXHVGRjAxPHJ1Ynk+XHU2MzY4PHJ0Plx1MzA1OTwvcnQ+PC9ydWJ5Plx1MzA2Nlx1MzA1QVx1MzA2QjxydWJ5Plx1NkQzQlx1NzUyODxydD5cdTMwNEJcdTMwNjRcdTMwODhcdTMwNDY8L3J0PjwvcnVieT5cdTMwNTdcdTMwNjZcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnLFxuICAgICAgJ1x1RDgzRFx1RENBMSBcdTMwN0VcdTMwNjA8cnVieT5cdTRGN0Y8cnQ+XHUzMDY0XHUzMDRCPC9ydD48L3J1Ynk+XHUzMDQ4XHUzMDhCXHUzMDgyXHUzMDZFXHUzMDZGXHUzMDAxXHUzMDU5XHUzMDUwXHUzMDZCPHJ1Ynk+XHU2MzY4PHJ0Plx1MzA1OTwvcnQ+PC9ydWJ5Plx1MzA2Nlx1MzA1QVx1MzA2QjxydWJ5Plx1NkQzQlx1NzUyODxydD5cdTMwNEJcdTMwNjRcdTMwODhcdTMwNDY8L3J0PjwvcnVieT5cdTMwNTlcdTMwOEJcdTMwNkVcdTMwNEM8c3Ryb25nPlx1MzBFQVx1MzBFNlx1MzBGQ1x1MzBCOTwvc3Ryb25nPlx1MzA2MFx1MzA4OFx1RkYwMScsXG4gICAgXTtcbiAgICBpZiAoY2hvaWNlID09PSAnY29ycmVjdCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheU1hY2hpbmUoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBvcCgpO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLm0yVHJhbnNmb3JtZWQgPSB0cnVlO1xuICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyUmV1c2VNYWdpYygpO1xuICAgICAgdGhpcy5tMkZlZWRiYWNrID1cbiAgICAgICAgJ1x1RDgzQ1x1REYxRiA8c3Ryb25nPlx1MzBDQVx1MzBBNFx1MzBCOSBcdTMwRUFcdTMwRTZcdTMwRkNcdTMwQjlcdUZGMDE8L3N0cm9uZz4gXHUzMDdFXHUzMDYwPHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0OFx1MzA4Qlx1MzA4Mlx1MzA2RVx1MzA5MjxydWJ5Plx1N0U3MDxydD5cdTMwNEY8L3J0PjwvcnVieT5cdTMwOEE8cnVieT5cdThGRDQ8cnQ+XHUzMDRCXHUzMDQ4PC9ydD48L3J1Ynk+XHUzMDU3PHJ1Ynk+XHU0RjdGPHJ0Plx1MzA2NFx1MzA0QjwvcnQ+PC9ydWJ5Plx1MzA0Nlx1MzA2OFx1MzAwMVx1MzBCNFx1MzBERlx1MzA0Q1x1MzA1MFx1MzA2M1x1MzA2ODxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwOEJcdTMwNkRcdUZGMDEnO1xuICAgICAgdGhpcy5yZW5kZXJNaXNzaW9uMigpO1xuICAgICAgdGhpcy5iaW5kVWlFdmVudHMoKTtcbiAgICAgIHRoaXMudHJpZ2dlckd1aWRlSnVtcCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHZW50bGVTaGFrZSgpO1xuICAgICAgYnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3NoYWtlJyk7XG4gICAgICB2b2lkIGJ0bi5vZmZzZXRXaWR0aDtcbiAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICAgICAgdGhpcy5tMkZlZWRiYWNrID0gd3JvbmdIaW50c1t0aGlzLm0yU3RlcF07XG4gICAgICBjb25zdCBndWlkZUVsID0gdGhpcy51aUxheWVyLnF1ZXJ5U2VsZWN0b3IoJy5ndWlkZS10ZXh0Jyk7XG4gICAgICBpZiAoZ3VpZGVFbCkgZ3VpZGVFbC5pbm5lckhUTUwgPSB0aGlzLm0yRmVlZGJhY2s7XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNSVNTSU9OUyAzICYgNDogQ09OVkVZT1IgU09SVElORyAtLS0tLS0tLS0tXG4gIHByaXZhdGUgcmVuZGVyU29ydGluZ1NjcmVlbihtaXNzaW9uTnVtOiAzIHwgNCk6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLnNvcnRRdWV1ZVt0aGlzLnNvcnRJbmRleF07XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLnNvcnRRdWV1ZS5sZW5ndGg7XG4gICAgY29uc3QgZG9uZSA9IHRoaXMuc29ydEluZGV4O1xuICAgIGNvbnN0IGlzQ2hhbGxlbmdlID0gbWlzc2lvbk51bSA9PT0gNDtcbiAgICBjb25zdCBpc0ZldmVyID0gdGhpcy5jb21ibyA+PSAzO1xuICAgIGNvbnN0IGdhdWdlUGN0ID0gTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKCh0aGlzLmNvbWJvIC8gMykgKiAxMDApKTtcblxuICAgIGNvbnN0IGhlYWRlclRpdGxlID0gaXNDaGFsbGVuZ2VcbiAgICAgID8gYFx1RDgzQ1x1REYwOCBcdTMwREZcdTMwQzNcdTMwQjdcdTMwRTdcdTMwRjM0XHVGRjFBPHJ1Ynk+XHU0RUQ1XHU1MjA2PHJ0Plx1MzA1N1x1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA1MVx1MzBDMVx1MzBFM1x1MzBFQ1x1MzBGM1x1MzBCOFx1RkYwOCR7TWF0aC5taW4oZG9uZSArIDEsIHRvdGFsKX0vJHt0b3RhbH1cdUZGMDlgXG4gICAgICA6IGBcdTI2N0JcdUZFMEYgXHUzMERGXHUzMEMzXHUzMEI3XHUzMEU3XHUzMEYzM1x1RkYxQTxydWJ5Plx1NTIwNlx1NTIyNTxydD5cdTMwNzZcdTMwOTNcdTMwNzlcdTMwNjQ8L3J0PjwvcnVieT5cdTMwQjlcdTMwQzZcdTMwRkNcdTMwQjdcdTMwRTdcdTMwRjNcdUZGMDgke01hdGgubWluKGRvbmUgKyAxLCB0b3RhbCl9LyR7dG90YWx9XHVGRjA5YDtcblxuICAgIGNvbnN0IGd1aWRlTXNnID0gdGhpcy5hY3RpdmVEaXNjb3ZlcnlIdG1sXG4gICAgICA/IGBcdUQ4M0RcdURDQTEgPHN0cm9uZz5cdTMwNkZcdTMwNjNcdTMwNTFcdTMwOTNcdUZGMDE8L3N0cm9uZz4gJHt0aGlzLmFjdGl2ZURpc2NvdmVyeUh0bWx9YFxuICAgICAgOiBpdGVtXG4gICAgICAgID8gaXNGZXZlclxuICAgICAgICAgID8gJ1x1RDgzQ1x1REYwOCA8c3Ryb25nPlx1MzBENVx1MzBBM1x1MzBGQ1x1MzBEMFx1MzBGQ1x1NEUyRFx1RkYwMTwvc3Ryb25nPiBcdTMwRDlcdTMwRUJcdTMwQzhcdTMwNENcdTMwNkJcdTMwNThcdTMwNDRcdTMwOERcdTMwNkJcdTMwNEJcdTMwNENcdTMwODRcdTMwNDRcdTMwNjZcdTMwNDRcdTMwOEJcdTMwODhcdUZGMDFcdTMwNURcdTMwNkVcdTMwNjFcdTMwODdcdTMwNDZcdTMwNTdcdTMwNjdcdTMwNjlcdTMwOTNcdTMwNjlcdTMwOTM8cnVieT5cdTRFRDVcdTUyMDY8cnQ+XHUzMDU3XHUzMDhGPC9ydD48L3J1Ynk+XHUzMDUxXHUzMDg4XHUzMDQ2XHVGRjAxJ1xuICAgICAgICAgIDogaXNDaGFsbGVuZ2VcbiAgICAgICAgICAgID8gJ1x1MzBEOVx1MzBFQlx1MzBDOFx1MzBCM1x1MzBGM1x1MzBEOVx1MzBBMlx1MzA2RVx1MzBCNFx1MzBERlx1MzA5MjxydWJ5Plx1NkI2MzxydD5cdTMwNUZcdTMwNjA8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDRcdTMwRENcdTMwQzNcdTMwQUZcdTMwQjlcdTMwNzhcdUZGMDFcdTJCNTA8c3Ryb25nPlx1MzBDQVx1MzBBNFx1MzBCOVx1MzBCRVx1MzBGQ1x1MzBGMzwvc3Ryb25nPlx1MzA2N1x1MzA4Rlx1MzA1MVx1MzA4Qlx1MzA2OFx1MzBEQ1x1MzBGQ1x1MzBDQVx1MzBCOVx1MzA2MFx1MzA4OFx1RkYwMSdcbiAgICAgICAgICAgIDogJ1x1MzA0Nlx1MzA1NFx1MzA0Rlx1MzBEOVx1MzBFQlx1MzBDOFx1MzA2RVx1MzBCNFx1MzBERlx1MzA5Mlx1MzA3Rlx1MzA2Nlx1MzAwMTxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwNEIgXHUzMDgyXHUzMDg0XHUzMDU5XHUzMEI0XHUzMERGXHUzMDRCXHUzMDAxXHUzMERDXHUzMEMzXHUzMEFGXHUzMEI5XHUzMDkyXHUzMEJGXHUzMEMzXHUzMEQ3XHUzMDU3XHUzMDg4XHUzMDQ2XHVGRjAxJ1xuICAgICAgICA6ICdcdTI3MjggXHUzMEIzXHUzMEYzXHUzMEQ5XHUzMEEyXHUzMDRDXHUzMEQ0XHUzMEFCXHUzMEQ0XHUzMEFCXHUzMDZCXHUzMDZBXHUzMDYzXHUzMDVGXHUzMDg4XHVGRjAxJztcblxuICAgIHRoaXMudWlMYXllci5pbm5lckhUTUwgPSBgXG4gICAgICAke3RoaXMucmVuZGVyVG9wSHVkKGhlYWRlclRpdGxlKX1cbiAgICAgICR7dGhpcy5yZW5kZXJIb3RzcG90cygnc29ydGluZycpfVxuICAgICAgPGRpdiBjbGFzcz1cImNvbnZleW9yLWh1ZC1taWRkbGVcIj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZmxleC1kaXJlY3Rpb246Y29sdW1uOyBhbGlnbi1pdGVtczpjZW50ZXI7IGdhcDo1cHg7IHdpZHRoOjEwMCU7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWJhclwiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cImd1aWRlLW1pbmlcIiBzcmM9XCIke1NQUklURV9QQVRIUy5ndWlkZX1cIiBhbHQ9XCJcdTMwQUNcdTMwQTRcdTMwQzlcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS10ZXh0XCI+JHtndWlkZU1zZ308L2Rpdj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIGlzQ2hhbGxlbmdlXG4gICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cImh1ZC1waWxsXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiNlZGY1ZWU7XCI+XHUyNjdCXHVGRTBGIDxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT4gJHt0aGlzLnJlbmRlcmVyLmNvbnZleW9yLnJlc291cmNlc0NvbGxlY3RlZH08L2Rpdj5gXG4gICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzb3J0LXN0YXR1cy1zdHJpcFwiPlxuICAgICAgICAgICAgJHtpdGVtID8gYDxkaXYgY2xhc3M9XCJzb3J0LWl0ZW0tdGFnXCI+JHtpdGVtLm5hbWVIdG1sfTwvZGl2PmAgOiAnJ31cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb21iby1nYXVnZS13cmFwICR7aXNGZXZlciA/ICdmZXZlcicgOiAnJ31cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjb21iby1nYXVnZS1sYWJlbFwiPlxuICAgICAgICAgICAgICAgICR7aXNGZXZlciA/IGBcdUQ4M0NcdURGMDggXHUzMEQ1XHUzMEEzXHUzMEZDXHUzMEQwXHUzMEZDXHVGRjAxICR7dGhpcy5jb21ib31cdTMwOENcdTMwOTNcdTMwNUVcdTMwNEZcdUZGMDFgIDogYFx1MjZBMSBcdTMwQjNcdTMwRjNcdTMwREMgJHt0aGlzLmNvbWJvfS8zYH1cbiAgICAgICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tYm8tZ2F1Z2UtdHJhY2tcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29tYm8tZ2F1Z2UtZmlsbFwiIHN0eWxlPVwid2lkdGg6JHtnYXVnZVBjdH0lO1wiPjwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBmbGV4LWRpcmVjdGlvbjpjb2x1bW47IGFsaWduLWl0ZW1zOmNlbnRlcjsgZ2FwOjZweDsgd2lkdGg6MTAwJTtcIj5cbiAgICAgICAgICAke3RoaXMuaGludEh0bWwgPyBgPGRpdiBjbGFzcz1cImhpbnQtYnViYmxlXCI+JHt0aGlzLmhpbnRIdG1sfTwvZGl2PmAgOiAnJ31cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmlucy1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzb3J0LWJpbi1idG4gYmluLXJlc291cmNlXCIgZGF0YS1zb3J0PVwicmVzb3VyY2VcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi1pY29uLWNpcmNsZVwiPlx1MjY3Qlx1RkUwRjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXRleHQtY29sXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi10aXRsZVwiPjxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQjRcdTMwREY8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXN1YlwiPlx1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlx1MzBGQlx1MzA0Qlx1MzA5M1x1MzBGQlx1MzA3M1x1MzA5M1x1MzBGQjxydWJ5Plx1N0QxOTxydD5cdTMwNEJcdTMwN0Y8L3J0PjwvcnVieT5cdTMwNkFcdTMwNjk8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzb3J0LWJpbi1idG4gYmluLWJ1cm5hYmxlXCIgZGF0YS1zb3J0PVwiYnVybmFibGVcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi1pY29uLWNpcmNsZVwiPlx1RDgzRFx1REQyNTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXRleHQtY29sXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi10aXRsZVwiPlx1MzA4Mlx1MzA4NFx1MzA1OVx1MzBCNFx1MzBERjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiaW4tc3ViXCI+PHJ1Ynk+XHU3NTFGPHJ0Plx1MzA2QVx1MzA3RTwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERlx1MzBGQlx1MzA0QVx1MzA2MVx1MzA3MFx1MzBGQlx1MzA4OFx1MzA1NFx1MzA4Q1x1MzA1RjxydWJ5Plx1N0QxOTxydD5cdTMwNEJcdTMwN0Y8L3J0PjwvcnVieT5cdTMwNkFcdTMwNjk8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibXVuaWNpcGFsaXR5LW5vdGVcIj4ke01VTklDSVBBTElUWV9OT1RJQ0VfSFRNTH08L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTb3J0Q2hvaWNlKGNob3NlbjogU29ydENhdGVnb3J5KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc29ydExvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLnNvcnRRdWV1ZVt0aGlzLnNvcnRJbmRleF07XG4gICAgaWYgKCFpdGVtKSByZXR1cm47XG5cbiAgICBpZiAoaXRlbS5jYXRlZ29yeSA9PT0gY2hvc2VuKSB7XG4gICAgICB0aGlzLnNvcnRMb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5oaW50SHRtbCA9ICcnO1xuICAgICAgY29uc3QgY3VycmVudFggPSB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLml0ZW1YO1xuICAgICAgY29uc3QgaW5OaWNlWm9uZSA9IGN1cnJlbnRYID49IDAuMzYgJiYgY3VycmVudFggPD0gMC42NDtcblxuICAgICAgdGhpcy5jb21ibyArPSAxO1xuICAgICAgdGhpcy5tYXhDb21ibyA9IE1hdGgubWF4KHRoaXMubWF4Q29tYm8sIHRoaXMuY29tYm8pO1xuICAgICAgdGhpcy5zb3J0ZWRUb3RhbCArPSAxO1xuICAgICAgY29uc3QgYm9udXMgPSBpbk5pY2Vab25lID8gNTAgOiAwO1xuICAgICAgdGhpcy5zY29yZSArPSAxMDAgKyBib251cyArIE1hdGgubWluKDUwLCB0aGlzLmNvbWJvICogMTApO1xuICAgICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5jb21ibyA9IHRoaXMuY29tYm87XG4gICAgICBpZiAoY2hvc2VuID09PSAncmVzb3VyY2UnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3IucmVzb3VyY2VzQ29sbGVjdGVkICs9IDE7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmNvbWJvID09PSAzKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUZldmVyKCk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25GbG9hdGluZ1RleHQoMC41LCAwLjM0LCAnXHVEODNDXHVERjA4IFx1MzBENVx1MzBBM1x1MzBGQ1x1MzBEMFx1MzBGQ1x1RkYwMScsICcjYzg2ZDY4JywgMS4yNSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY29tYm8gPj0gMikge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDb21ibyh0aGlzLmNvbWJvKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBvcCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoaW5OaWNlWm9uZSkge1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduRmxvYXRpbmdUZXh0KGN1cnJlbnRYLCAwLjM5LCAnXHUyNzI4IFx1MzBDQVx1MzBBNFx1MzBCOVx1RkYwMSs1MCcsICcjYzQ3ODQyJywgMS4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25GbG9hdGluZ1RleHQoY3VycmVudFgsIDAuMzksICdcdTMwNUJcdTMwNDRcdTMwNEJcdTMwNDRcdUZGMDFcdTI3MjgnLCAnIzRhOGE1YicsIDEuMCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRhcmdldE54ID0gY2hvc2VuID09PSAncmVzb3VyY2UnID8gMC4zMiA6IDAuNjg7XG4gICAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLmN1cnJlbnRTcHJpdGVLZXkgPSBudWxsO1xuICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blN0YXJzKGN1cnJlbnRYLCAwLjQ2LCBpbk5pY2Vab25lIHx8IHRoaXMuY29tYm8gPj0gMiA/IDI0IDogMTUsIHRoaXMuY29tYm8gPj0gMiB8fCBpbk5pY2Vab25lKTtcblxuICAgICAgY29uc3Qgd2FzUGV0ID0gQm9vbGVhbihpdGVtLmlzUGV0Qm90dGxlICYmICF0aGlzLnBldFRpcFNob3duICYmIHRoaXMuc2NyZWVuID09PSAnbWlzc2lvbjMnKTtcbiAgICAgIGlmICh3YXNQZXQpIHRoaXMucGV0VGlwU2hvd24gPSB0cnVlO1xuXG4gICAgICB0aGlzLnJlbmRlcmVyLmxhdW5jaEZseWluZ0l0ZW0oXG4gICAgICAgIGl0ZW0uc3ByaXRlS2V5LFxuICAgICAgICB0YXJnZXROeCxcbiAgICAgICAgMC44NCxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TdGFycyh0YXJnZXROeCwgMC44MiwgMTQsIHRoaXMuY29tYm8gPj0gMik7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyQmluQ2VsZWJyYXRlKGNob3NlbiA9PT0gJ3Jlc291cmNlJyA/ICcuYmluLXJlc291cmNlJyA6ICcuYmluLWJ1cm5hYmxlJyk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyR3VpZGVKdW1wKCk7XG4gICAgICAgICAgdGhpcy5zb3J0SW5kZXggKz0gMTtcbiAgICAgICAgICB0aGlzLnNvcnRMb2NrZWQgPSBmYWxzZTtcblxuICAgICAgICAgIGlmICh3YXNQZXQpIHtcbiAgICAgICAgICAgIHRoaXMuc2hvd1BldEJvdHRsZVRpcCgoKSA9PiB0aGlzLmFkdmFuY2VTb3J0aW5nT3JDb21wbGV0ZSgpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5hZHZhbmNlU29ydGluZ09yQ29tcGxldGUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIGN1cnJlbnRYLFxuICAgICAgICAwLjQ3XG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgbm9uLXB1bml0aXZlIGZlZWRiYWNrIHdpdGggaWNvbiBoaW50XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHZW50bGVTaGFrZSgpO1xuICAgICAgdGhpcy5jb21ibyA9IDA7XG4gICAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLmNvbWJvID0gMDtcbiAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3Iuc2hha2VUaW1lciA9IDAuNDU7XG4gICAgICB0aGlzLmhpbnRIdG1sID0gaXRlbS5oaW50SHRtbDtcbiAgICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU29ydGluZ09yQ29tcGxldGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc29ydEluZGV4ID49IHRoaXMuc29ydFF1ZXVlLmxlbmd0aCkge1xuICAgICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5jdXJyZW50U3ByaXRlS2V5ID0gbnVsbDtcbiAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3IubmV4dFNwcml0ZUtleSA9IG51bGw7XG4gICAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLmNsZWFuZWRTcGFya2xlID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TdGFycygwLjMsIDAuNTQsIDE2LCB0cnVlKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TdGFycygwLjcsIDAuNTQsIDE2LCB0cnVlKTtcbiAgICAgIGNvbnN0IG1JZDogTWlzc2lvbklkID0gdGhpcy5zY3JlZW4gPT09ICdtaXNzaW9uMycgPyAzIDogNDtcbiAgICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKFxuICAgICAgICBtSWQsXG4gICAgICAgIFtdLFxuICAgICAgICBtSWQgPT09IDNcbiAgICAgICAgICA/ICc8cnVieT5cdTdBMkVcdTk4NUU8cnQ+XHUzMDU3XHUzMDg1XHUzMDhCXHUzMDQ0PC9ydD48L3J1Ynk+XHUzMDU0XHUzMDY4XHUzMDZCPHJ1Ynk+XHU2QjYzPHJ0Plx1MzA1Rlx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0RjxydWJ5Plx1NTIwNjxydD5cdTMwOEY8L3J0PjwvcnVieT5cdTMwNTFcdTMwOEJcdTMwNTNcdTMwNjhcdTMwNjdcdTMwMDE8cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMDY4XHUzMDU3XHUzMDY2PHJ1Ynk+XHU1MThEXHU1MjI5XHU3NTI4PHJ0Plx1MzA1NVx1MzA0NFx1MzA4QVx1MzA4OFx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA4NFx1MzA1OVx1MzA0Rlx1MzA2QVx1MzA4Qlx1MzA4OFx1RkYwMSdcbiAgICAgICAgICA6IGBcdTMwQjNcdTMwRjNcdTMwRDlcdTMwQTJcdTMwNENcdTMwRDRcdTMwQUJcdTMwRDRcdTMwQUJcdTMwNkJcdTMwNkFcdTMwNjNcdTMwNUZcdTMwODhcdUZGMDE8cnVieT5cdTY3MDBcdTlBRDg8cnQ+XHUzMDU1XHUzMDQ0XHUzMDUzXHUzMDQ2PC9ydD48L3J1Ynk+XHUzMEIzXHUzMEYzXHUzMERDXHUzMDZGICR7dGhpcy5tYXhDb21ib30gPHJ1Ynk+XHU5MDIzXHU3RDlBPHJ0Plx1MzA4Q1x1MzA5M1x1MzA1RVx1MzA0RjwvcnQ+PC9ydWJ5Plx1RkYwMTxydWJ5Plx1NTkyN1x1NTIwNzxydD5cdTMwNUZcdTMwNDRcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNkE8cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDVGXHUzMDRGXHUzMDU1XHUzMDkzPHJ1Ynk+XHU5NkM2PHJ0Plx1MzA0Mlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA4MVx1MzA4OVx1MzA4Q1x1MzA1Rlx1MzA2RFx1RkYwMWBcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3IuY3VycmVudFNwcml0ZUtleSA9IHRoaXMuc29ydFF1ZXVlW3RoaXMuc29ydEluZGV4XS5zcHJpdGVLZXk7XG4gICAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLm5leHRTcHJpdGVLZXkgPSB0aGlzLnNvcnRRdWV1ZVt0aGlzLnNvcnRJbmRleCArIDFdPy5zcHJpdGVLZXkgPz8gbnVsbDtcbiAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3IuaXRlbVggPSAwLjE2O1xuICAgICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5pdGVtU3RhdGUgPSAncmlkaW5nJztcbiAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3Iuc3RvcFBhdXNlVGltZXIgPSAwO1xuICAgICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5zdG9wcGVyQm91bmNlID0gMDtcbiAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3IuaXRlbUVudGVyUHJvZ3Jlc3MgPSAwO1xuICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93UGV0Qm90dGxlVGlwKG9uQ2xvc2U6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlEaXNjb3ZlcigpO1xuICAgIHRoaXMubW9kYWxMYXllci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXBhbmVsXCIgc3R5bGU9XCJtYXgtd2lkdGg6NTYwcHg7XCI+XG4gICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIj5cdUQ4M0RcdURDQTEgXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCXHUzMDZFPHJ1Ynk+XHU1MUZBPHJ0Plx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1NzxydWJ5Plx1NjVCOTxydD5cdTMwNEJcdTMwNUY8L3J0PjwvcnVieT5cdTMwRERcdTMwQTRcdTMwRjNcdTMwQzhcdUZGMDE8L2gyPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJjaG9pY2Utc3ByaXRlXCIgc3JjPVwiJHtTUFJJVEVfUEFUSFMucGV0fVwiIGFsdD1cIlx1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlwiPlxuICAgICAgICAgIDxwIGNsYXNzPVwiZ3VpZGUtdGV4dFwiIHN0eWxlPVwibWFyZ2luOjA7XCI+XG4gICAgICAgICAgICBcdTMwREFcdTMwQzNcdTMwQzhcdTMwRENcdTMwQzhcdTMwRUJcdTMwNkZcdTMwMDE8c3Ryb25nPlx1MzBBRFx1MzBFM1x1MzBDM1x1MzBEN1x1MzA4NFx1MzBFOVx1MzBEOVx1MzBFQlx1MzA5MjxydWJ5Plx1NTkxNjxydD5cdTMwNkZcdTMwNUE8L3J0PjwvcnVieT5cdTMwNTdcdTMwMDE8cnVieT5cdTRFMkQ8cnQ+XHUzMDZBXHUzMDRCPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDU5XHUzMDU5XHUzMDQ0XHUzMDY3PC9zdHJvbmc+PHJ1Ynk+XHU1MUZBPHJ0Plx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1OVx1MzA1M1x1MzA2OFx1MzA0QzxydWJ5Plx1NTkxQTxydD5cdTMwNEFcdTMwNEE8L3J0PjwvcnVieT5cdTMwNDRcdTMwODhcdUZGMDE8YnI+XG4gICAgICAgICAgICBcdTMwNERcdTMwOENcdTMwNDRcdTMwNkJcdTMwNTlcdTMwOEJcdTMwNjhcdTMwMDFcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdTMwNTdcdTMwODRcdTMwNTlcdTMwNEZcdTMwNkFcdTMwOEJcdTMwOTNcdTMwNjBcdUZGMDFcbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm11bmljaXBhbGl0eS1ub3RlXCI+JHtNVU5JQ0lQQUxJVFlfTk9USUNFX0hUTUx9PC9kaXY+XG4gICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tZ3JlZW4gYnRuLWxnXCIgaWQ9XCJwZXQtdGlwLW9rXCI+XHUzMDhGXHUzMDRCXHUzMDYzXHUzMDVGXHVGRjAxXHUzMDY0XHUzMDRFXHUzMDc4IFx1Mjc5NDwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BldC10aXAtb2snKTtcbiAgICBidG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgb25DbG9zZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNSVNTSU9OIDU6IElOQ0lORVJBVElPTiAmIFJFQ1lDTElORyAtLS0tLS0tLS0tXG4gIHByaXZhdGUgcmVuZGVyTWlzc2lvbjUoKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbSA9IHRoaXMuc29ydFF1ZXVlW3RoaXMuc29ydEluZGV4XTtcbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuc29ydFF1ZXVlLmxlbmd0aDtcbiAgICBjb25zdCBndWlkZU1zZyA9IHRoaXMuYWN0aXZlRGlzY292ZXJ5SHRtbFxuICAgICAgPyBgXHVEODNEXHVEQ0ExIDxzdHJvbmc+XHUzMDZGXHUzMDYzXHUzMDUxXHUzMDkzXHVGRjAxPC9zdHJvbmc+ICR7dGhpcy5hY3RpdmVEaXNjb3ZlcnlIdG1sfWBcbiAgICAgIDogdGhpcy5wcm9jZXNzTWVzc2FnZSB8fFxuICAgICAgICAnXHUzMDhGXHUzMDRCXHUzMDhDXHUzMDVGXHUzMEI0XHUzMERGXHUzMDkyXHUzMDAxPHJ1Ynk+XHU2QjYzPHJ0Plx1MzA1Rlx1MzA2MDwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0NDxydWJ5Plx1NTFFNlx1NzQwNlx1NjVCRFx1OEEyRDxydD5cdTMwNTdcdTMwODdcdTMwOEFcdTMwNTdcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNzg8cnVieT5cdTkwMDE8cnQ+XHUzMDRBXHUzMDRGPC9ydD48L3J1Ynk+XHUzMDhEXHUzMDQ2XHVGRjAxXHUzMDY5XHUzMDYxXHUzMDg5XHUzMDZFPHJ1Ynk+XHU2NUJEXHU4QTJEPHJ0Plx1MzA1N1x1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA3OFx1MzA0NFx1MzA0Rlx1MzA0Qlx1MzA2QVx1RkYxRic7XG5cbiAgICB0aGlzLnVpTGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgJHt0aGlzLnJlbmRlclRvcEh1ZChgXHVEODNDXHVERkVEIFx1MzBERlx1MzBDM1x1MzBCN1x1MzBFN1x1MzBGMzVcdUZGMUFcdTMwQjRcdTMwREZcdTMwNkVcdTMwODZcdTMwNEZcdTMwNDhcdUZGMDgke01hdGgubWluKHRoaXMuc29ydEluZGV4ICsgMSwgdG90YWwpfS8ke3RvdGFsfVx1RkYwOWApfVxuICAgICAgJHt0aGlzLnJlbmRlckhvdHNwb3RzKCdwcm9jZXNzaW5nJyl9XG4gICAgICA8ZGl2IGNsYXNzPVwiY29udmV5b3ItaHVkLW1pZGRsZVwiPlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBmbGV4LWRpcmVjdGlvbjpjb2x1bW47IGFsaWduLWl0ZW1zOmNlbnRlcjsgZ2FwOjZweDsgd2lkdGg6MTAwJTtcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtYmFyXCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwiZ3VpZGUtbWluaVwiIHNyYz1cIiR7U1BSSVRFX1BBVEhTLmd1aWRlfVwiIGFsdD1cIlx1MzBBQ1x1MzBBNFx1MzBDOVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXRleHRcIj4ke2d1aWRlTXNnfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7aXRlbSA/IGA8ZGl2IGNsYXNzPVwic29ydC1pdGVtLXRhZ1wiPiR7aXRlbS5uYW1lSHRtbH08L2Rpdj5gIDogJyd9XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGZsZXgtZGlyZWN0aW9uOmNvbHVtbjsgYWxpZ24taXRlbXM6Y2VudGVyOyBnYXA6OHB4OyB3aWR0aDoxMDAlO1wiPlxuICAgICAgICAgICR7dGhpcy5oaW50SHRtbCA/IGA8ZGl2IGNsYXNzPVwiaGludC1idWJibGVcIj4ke3RoaXMuaGludEh0bWx9PC9kaXY+YCA6ICcnfVxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJiaW5zLXJvd1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInNvcnQtYmluLWJ0biBiaW4tYnVybmFibGVcIiBkYXRhLXByb2Nlc3M9XCJidXJuYWJsZVwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLWljb24tY2lyY2xlXCI+XHVEODNEXHVERDI1PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiaW4tdGV4dC1jb2xcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXRpdGxlXCI+PHJ1Ynk+XHU3MTNDXHU1Mzc0XHU2NUJEXHU4QTJEPHJ0Plx1MzA1N1x1MzA4N1x1MzA0Nlx1MzA0RFx1MzA4M1x1MzA0Rlx1MzA1N1x1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA3ODxydWJ5Plx1OTAwMTxydD5cdTMwNEFcdTMwNEY8L3J0PjwvcnVieT5cdTMwOEI8L2Rpdj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXN1YlwiPlx1MzA4Mlx1MzA4NFx1MzA1OVx1MzBCNFx1MzBERlx1MzA5MjxydWJ5Plx1NTFFNlx1NzQwNjxydD5cdTMwNTdcdTMwODdcdTMwOEE8L3J0PjwvcnVieT5cdTMwNTlcdTMwOEJcdTMwODg8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzb3J0LWJpbi1idG4gYmluLXJlc291cmNlXCIgZGF0YS1wcm9jZXNzPVwicmVzb3VyY2VcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi1pY29uLWNpcmNsZVwiPlx1MjY3Qlx1RkUwRjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXRleHQtY29sXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi10aXRsZVwiPlx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQjxydWJ5Plx1NjVCRFx1OEEyRDxydD5cdTMwNTdcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNzg8cnVieT5cdTkwMDE8cnQ+XHUzMDRBXHUzMDRGPC9ydD48L3J1Ynk+XHUzMDhCPC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi1zdWJcIj48cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGXHUzMDkyPHJ1Ynk+XHU1MThEXHU3NTFGXHU1MjI5XHU3NTI4PHJ0Plx1MzA1NVx1MzA0NFx1MzA1Qlx1MzA0NFx1MzA4QVx1MzA4OFx1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA1OVx1MzA4Qlx1MzA4ODwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdW5pY2lwYWxpdHktbm90ZVwiPiR7TVVOSUNJUEFMSVRZX05PVElDRV9IVE1MfTwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVByb2Nlc3NDaG9pY2UoZGVzdDogU29ydENhdGVnb3J5KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc29ydExvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLnNvcnRRdWV1ZVt0aGlzLnNvcnRJbmRleF07XG4gICAgaWYgKCFpdGVtKSByZXR1cm47XG5cbiAgICBpZiAoaXRlbS5jYXRlZ29yeSA9PT0gZGVzdCkge1xuICAgICAgdGhpcy5zb3J0TG9ja2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMuaGludEh0bWwgPSAnJztcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTIwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5TWFjaGluZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5UG9wKCk7XG5cbiAgICAgIGNvbnN0IHRhcmdldE54ID0gZGVzdCA9PT0gJ2J1cm5hYmxlJyA/IDAuMjIgOiAwLjc4O1xuICAgICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5jdXJyZW50U3ByaXRlS2V5ID0gbnVsbDtcblxuICAgICAgdGhpcy5yZW5kZXJlci5sYXVuY2hGbHlpbmdJdGVtKGl0ZW0uc3ByaXRlS2V5LCB0YXJnZXROeCwgMC40NSwgKCkgPT4ge1xuICAgICAgICBpZiAoZGVzdCA9PT0gJ2J1cm5hYmxlJykge1xuICAgICAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlclByb2Nlc3NFZmZlY3QoJ2luY2luZXJhdGUnKTtcbiAgICAgICAgICB0aGlzLnByb2Nlc3NNZXNzYWdlID1cbiAgICAgICAgICAgICdcdUQ4M0RcdUREMjUgPHN0cm9uZz48cnVieT5cdTcxM0NcdTUzNzRcdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDg3XHUzMDQ2XHUzMDREXHUzMDgzXHUzMDRGXHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDY3PHJ1Ynk+XHU1MUU2XHU3NDA2XHU0RTJEPHJ0Plx1MzA1N1x1MzA4N1x1MzA4QVx1MzA2MVx1MzA4NVx1MzA0NjwvcnQ+PC9ydWJ5Plx1RkYwMTwvc3Ryb25nPiBcdTcxM0NcdTUzNzRcdTcwODlcdTMwNjdcdTMwODJcdTMwODRcdTMwNTlcdTMwNTNcdTMwNjhcdTMwNjdcdTMwMDFcdTMwQjRcdTMwREZcdTMwNkU8cnVieT5cdTkxQ0Y8cnQ+XHUzMDhBXHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDRDXHUzMDUwXHUzMDkzXHUzMDY4PHJ1Ynk+XHU2RTFCPHJ0Plx1MzA3ODwvcnQ+PC9ydWJ5Plx1MzA4Qlx1MzA4OFx1RkYwMSc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyUHJvY2Vzc0VmZmVjdCgncmVjeWNsZScpO1xuICAgICAgICAgIHRoaXMucHJvY2Vzc01lc3NhZ2UgPVxuICAgICAgICAgICAgJ1x1MjY3Qlx1RkUwRiA8c3Ryb25nPlx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQjxydWJ5Plx1NjVCRFx1OEEyRDxydD5cdTMwNTdcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNjc8cnVieT5cdTUyQTBcdTVERTVcdTRFMkQ8cnQ+XHUzMDRCXHUzMDUzXHUzMDQ2XHUzMDYxXHUzMDg1XHUzMDQ2PC9ydD48L3J1Ynk+XHVGRjAxPC9zdHJvbmc+IDxydWJ5Plx1OTA3OFx1NTIyNTxydD5cdTMwNUJcdTMwOTNcdTMwNzlcdTMwNjQ8L3J0PjwvcnVieT5cdTMwRkI8cnVieT5cdTUyQTBcdTVERTU8cnQ+XHUzMDRCXHUzMDUzXHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDU1XHUzMDhDXHUzMDY2XHUzMDAxPHJ1Ynk+XHU2NUIwPHJ0Plx1MzA0Mlx1MzA1Rlx1MzA4OTwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA0NDxydWJ5Plx1ODhGRFx1NTRDMTxydD5cdTMwNUJcdTMwNDRcdTMwNzJcdTMwOTM8L3J0PjwvcnVieT5cdTMwNkU8cnVieT5cdTY3NTBcdTY1OTk8cnQ+XHUzMDU2XHUzMDQ0XHUzMDhBXHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDZCXHUzMDZBXHUzMDhCXHUzMDg4XHVGRjAxJztcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbmRlck1pc3Npb241KCk7XG4gICAgICAgIHRoaXMuYmluZFVpRXZlbnRzKCk7XG5cbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zb3J0SW5kZXggKz0gMTtcbiAgICAgICAgICB0aGlzLnNvcnRMb2NrZWQgPSBmYWxzZTtcbiAgICAgICAgICBpZiAodGhpcy5zb3J0SW5kZXggPj0gdGhpcy5zb3J0UXVldWUubGVuZ3RoKSB7XG4gICAgICAgICAgICB0aGlzLmNvbXBsZXRlTWlzc2lvbihcbiAgICAgICAgICAgICAgNSxcbiAgICAgICAgICAgICAgWydyZWN5Y2xlJ10sXG4gICAgICAgICAgICAgICdcdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREZcdTMwNkY8cnVieT5cdTcxM0NcdTUzNzRcdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDg3XHUzMDQ2XHUzMDREXHUzMDgzXHUzMDRGXHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDY3XHUzMDAxPHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERlx1MzA2Rlx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQjxydWJ5Plx1NjVCRFx1OEEyRDxydD5cdTMwNTdcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNjdcdTMwMDFcdTMwNURcdTMwOENcdTMwNUVcdTMwOENcdTMwNkI8cnVieT5cdTU0MDg8cnQ+XHUzMDQyPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDVGPHJ1Ynk+XHU1MUU2XHU3NDA2PHJ0Plx1MzA1N1x1MzA4N1x1MzA4QTwvcnQ+PC9ydWJ5Plx1MzA0QzxydWJ5Plx1ODg0QzxydD5cdTMwNEFcdTMwNTNcdTMwNkE8L3J0PjwvcnVieT5cdTMwOEZcdTMwOENcdTMwOEJcdTMwOTNcdTMwNjBcdTMwNkRcdUZGMDEnXG4gICAgICAgICAgICApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcmVyLmNvbnZleW9yLmN1cnJlbnRTcHJpdGVLZXkgPSB0aGlzLnNvcnRRdWV1ZVt0aGlzLnNvcnRJbmRleF0uc3ByaXRlS2V5O1xuICAgICAgICAgICAgdGhpcy5yZW5kZXJlci5jb252ZXlvci5pdGVtRW50ZXJQcm9ncmVzcyA9IDA7XG4gICAgICAgICAgICB0aGlzLnJlbmRlck1pc3Npb241KCk7XG4gICAgICAgICAgICB0aGlzLmJpbmRVaUV2ZW50cygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSwgMTI1MCk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5R2VudGxlU2hha2UoKTtcbiAgICAgIHRoaXMucmVuZGVyZXIuY29udmV5b3Iuc2hha2VUaW1lciA9IDAuNDU7XG4gICAgICB0aGlzLmhpbnRIdG1sID1cbiAgICAgICAgaXRlbS5jYXRlZ29yeSA9PT0gJ2J1cm5hYmxlJ1xuICAgICAgICAgID8gJ1x1RDgzRFx1REQyNSBcdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREZcdTMwNkZcdTMwMDFcdTMwNzJcdTMwNjBcdTMwOEFcdTMwNkU8c3Ryb25nPjxydWJ5Plx1NzEzQ1x1NTM3NFx1NjVCRFx1OEEyRDxydD5cdTMwNTdcdTMwODdcdTMwNDZcdTMwNERcdTMwODNcdTMwNEZcdTMwNTdcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT48L3N0cm9uZz5cdTMwNzg8cnVieT5cdTkwMDE8cnQ+XHUzMDRBXHUzMDRGPC9ydD48L3J1Ynk+XHUzMDYzXHUzMDY2XHUzMDdGXHUzMDg4XHUzMDQ2XHVGRjAxJ1xuICAgICAgICAgIDogJ1x1MjY3Qlx1RkUwRiA8cnVieT5cdThDQzdcdTZFOTA8cnQ+XHUzMDU3XHUzMDUyXHUzMDkzPC9ydD48L3J1Ynk+XHUzMEI0XHUzMERGXHUzMDZGXHUzMDAxXHUzMDdGXHUzMDRFXHUzMDZFPHN0cm9uZz5cdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUI8cnVieT5cdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+PC9zdHJvbmc+XHUzMDc4PHJ1Ynk+XHU5MDAxPHJ0Plx1MzA0QVx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA2M1x1MzA2Nlx1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMSc7XG4gICAgICB0aGlzLnJlbmRlck1pc3Npb241KCk7XG4gICAgICB0aGlzLmJpbmRVaUV2ZW50cygpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBNSVNTSU9OIENPTVBMRVRFICYgUkVXQVJEUyAtLS0tLS0tLS0tXG4gIHByaXZhdGUgY29tcGxldGVNaXNzaW9uKFxuICAgIG1pc3Npb25JZDogTWlzc2lvbklkLFxuICAgIG5ld0NhcmRzOiBDYXJkSWRbXSxcbiAgICBzdW1tYXJ5SHRtbDogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc3RhbXBzLmFkZChtaXNzaW9uSWQpO1xuICAgIGNvbnN0IHVubG9ja2VkQ2FyZHM6IENhcmRJZFtdID0gW107XG4gICAgbmV3Q2FyZHMuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgaWYgKCF0aGlzLmNhcmRzLmhhcyhjKSkge1xuICAgICAgICB0aGlzLmNhcmRzLmFkZChjKTtcbiAgICAgICAgdW5sb2NrZWRDYXJkcy5wdXNoKGMpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVN0YW1wKCk7XG4gICAgdGhpcy5yZW5kZXJlci5zcGF3bkNvbmZldHRpQnVyc3QoMzUpO1xuXG4gICAgY29uc3QgY2FyZEh0bWwgPSBuZXdDYXJkcy5sZW5ndGhcbiAgICAgID8gYFxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBnYXA6MTJweDsganVzdGlmeS1jb250ZW50OmNlbnRlcjsgZmxleC13cmFwOndyYXA7XCI+XG4gICAgICAgICAgJHtuZXdDYXJkc1xuICAgICAgICAgICAgLm1hcCgoY2lkKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IGNhcmQgPSBDQVJEU180Ui5maW5kKChjKSA9PiBjLmlkID09PSBjaWQpITtcbiAgICAgICAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC00clwiIHN0eWxlPVwid2lkdGg6MTkwcHg7XCI+XG4gICAgICAgICAgICAgICAgICA8aW1nIGNsYXNzPVwiY2FyZC00ci1pbWdcIiBzcmM9XCIke1NQUklURV9QQVRIU1tjYXJkLnNwcml0ZUtleV19XCIgYWx0PVwiXCI+XG4gICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNhcmQtNHItZW5cIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjYXJkLmNvbG9yfTtcIj4ke2NhcmQuZW59PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtNHItamFcIj4ke2NhcmQua2FuYX1cdUZGMUEke2NhcmQuYWN0aW9uSHRtbH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLTRyLWRlc2NcIj4ke2NhcmQuZGVzY0h0bWx9PC9kaXY+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cbiAgICAgIGBcbiAgICAgIDogJyc7XG5cbiAgICBjb25zdCBhbGw0Ukp1c3RDb21wbGV0ZWQgPSB0aGlzLmNhcmRzLnNpemUgPT09IDQgJiYgIXRoaXMuYWxsNFJDZWxlYnJhdGVkO1xuICAgIGlmIChhbGw0Ukp1c3RDb21wbGV0ZWQpIHtcbiAgICAgIHRoaXMuYWxsNFJDZWxlYnJhdGVkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBjb25zdCBhbGw1RG9uZSA9IHRoaXMuc3RhbXBzLnNpemUgPj0gNTtcbiAgICBjb25zdCBuZXh0TWlzc2lvbklkID0gTUlTU0lPTlMuZmluZCgobSkgPT4gIXRoaXMuc3RhbXBzLmhhcyhtLmlkKSk/LmlkO1xuXG4gICAgdGhpcy5tb2RhbExheWVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWxcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtdGFnXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOnZhcigtLW9yYW5nZS1tYWluKTtcIj5cdUQ4M0RcdURDQUUgXHUzMERGXHUzMEMzXHUzMEI3XHUzMEU3XHUzMEYzJHttaXNzaW9uSWR9IFx1MzBBRlx1MzBFQVx1MzBBMlx1RkYwMTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+XHUzMEI5XHUzMEJGXHUzMEYzXHUzMEQ3XHUzMDkyXHUzMEIyXHUzMEMzXHUzMEM4XHUzMDU3XHUzMDVGXHUzMDg4XHVGRjAxPC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cImd1aWRlLXRleHRcIiBzdHlsZT1cIm1hcmdpbjowO1wiPiR7c3VtbWFyeUh0bWx9PC9wPlxuICAgICAgICAgICR7Y2FyZEh0bWx9XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIGFsbDRSSnVzdENvbXBsZXRlZFxuICAgICAgICAgICAgICA/IGA8ZGl2IGNsYXNzPVwiaGludC1idWJibGVcIiBzdHlsZT1cImJvcmRlci1jb2xvcjp2YXIoLS1ncmVlbi1tYWluKTsgYmFja2dyb3VuZDp2YXIoLS1ncmVlbi1saWdodCk7XCI+XG4gICAgICAgICAgICAgICAgICAgXHVEODNDXHVERjhBIDxzdHJvbmc+NFJcdTMwQUJcdTMwRkNcdTMwQzlcdTMwNEM0XHUzMDdFXHUzMDQ0XHUzMDVDXHUzMDkzXHUzMDc2XHUzMDVEXHUzMDhEXHUzMDYzXHUzMDVGXHUzMDg4XHVGRjAxPC9zdHJvbmc+ICR7Rk9VUl9SX1BSSU5DSVBMRV9IVE1MfVxuICAgICAgICAgICAgICAgICA8L2Rpdj5gXG4gICAgICAgICAgICAgIDogJydcbiAgICAgICAgICB9XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjEycHg7IGZsZXgtd3JhcDp3cmFwOyBqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO1wiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgYWxsNURvbmVcbiAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1vcmFuZ2UgYnRuLWxnXCIgaWQ9XCJtYy1nb2FsXCI+XHVEODNEXHVEQzUxIFx1MzBCNFx1MzBERjxydWJ5Plx1NTFFNlx1NzQwNjxydD5cdTMwNTdcdTMwODdcdTMwOEE8L3J0PjwvcnVieT5cdTMwREVcdTMwQjlcdTMwQkZcdTMwRkNcdTMwNkVcdTMwQjRcdTMwRkNcdTMwRUJcdTMwNzhcdUZGMDE8L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgOiBuZXh0TWlzc2lvbklkXG4gICAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1ncmVlbiBidG4tbGdcIiBpZD1cIm1jLW5leHRcIj5cdTMwREZcdTMwQzNcdTMwQjdcdTMwRTdcdTMwRjMke25leHRNaXNzaW9uSWR9XHUzMDc4XHUzMDU5XHUzMDU5XHUzMDgwIFx1Mjc5NDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXllbGxvd1wiIGlkPVwibWMtaHViXCI+XHVEODNEXHVEREZBXHVGRTBGIFx1MzBERVx1MzBDM1x1MzBEN1x1MzA3OFx1MzA4Mlx1MzA2OVx1MzA4QjwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWMtZ29hbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdvVG9TY3JlZW4oJ2dvYWwnKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWMtbmV4dCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBpZiAobmV4dE1pc3Npb25JZCkge1xuICAgICAgICB0aGlzLmdvVG9TY3JlZW4oYG1pc3Npb24ke25leHRNaXNzaW9uSWR9YCBhcyBTY3JlZW5JZCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21jLWh1YicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdvVG9TY3JlZW4oJ2h1YicpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBHT0FMIFNDUkVFTiAtLS0tLS0tLS0tXG4gIHByaXZhdGUgcmVuZGVyR29hbCgpOiB2b2lkIHtcbiAgICB0aGlzLnVpTGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgJHt0aGlzLnJlbmRlclRvcEh1ZCgnXHVEODNEXHVEQzUxIFx1MzBCNFx1MzBERjxydWJ5Plx1NTFFNlx1NzQwNjxydD5cdTMwNTdcdTMwODdcdTMwOEE8L3J0PjwvcnVieT5cdTMwREVcdTMwQjlcdTMwQkZcdTMwRkMnLCB0cnVlKX1cbiAgICAgIDxkaXYgY2xhc3M9XCJnb2FsLXBhbmVsXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtYXN0ZXItY3Jvd25cIj5cdUQ4M0RcdURDNTEgPHJ1Ynk+XHU3OUYwXHU1M0Y3PHJ0Plx1MzA1N1x1MzA4N1x1MzA0Nlx1MzA1NFx1MzA0NjwvcnQ+PC9ydWJ5Plx1RkYxQVx1MzBCNFx1MzBERjxydWJ5Plx1NTFFNlx1NzQwNjxydD5cdTMwNTdcdTMwODdcdTMwOEE8L3J0PjwvcnVieT5cdTMwREVcdTMwQjlcdTMwQkZcdTMwRkMgXHVEODNEXHVEQzUxPC9kaXY+XG4gICAgICAgIDxwIGNsYXNzPVwiZ29hbC1tZXNzYWdlXCI+XG4gICAgICAgICAgXHUzMDg0XHUzMDYzXHUzMDVGXHUzMDZEXHVGRjAxIFx1MzBCNFx1MzBERlx1MzA5MjxydWJ5Plx1NkUxQjxydD5cdTMwNzg8L3J0PjwvcnVieT5cdTMwODlcdTMwNTdcdTMwMDE8cnVieT5cdTZCNjM8cnQ+XHUzMDVGXHUzMDYwPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDRGPHJ1Ynk+XHU1MjA2PHJ0Plx1MzA4RjwvcnQ+PC9ydWJ5Plx1MzA1MVx1MzA2Nlx1MzAwMVx1MzA3RVx1MzA2MVx1MzA5Mlx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2Qlx1MzA1OVx1MzA4Qlx1MzA1M1x1MzA2OFx1MzA0Q1x1MzA2N1x1MzA0RFx1MzA1Rlx1MzA4OFx1RkYwMVxuICAgICAgICA8L3A+XG5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgYWxpZ24taXRlbXM6Y2VudGVyOyBqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyOyBnYXA6MTZweDsgZmxleC13cmFwOndyYXA7XCI+XG4gICAgICAgICAgPGltZyBjbGFzcz1cImNob2ljZS1zcHJpdGVcIiBzdHlsZT1cImhlaWdodDoxMDRweDtcIiBzcmM9XCIke1NQUklURV9QQVRIUy5ndWlkZX1cIiBhbHQ9XCJcdTMwREVcdTMwQjlcdTMwQkZcdTMwRkNcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwiY2hvaWNlLXNwcml0ZVwiIHN0eWxlPVwiaGVpZ2h0OjEwNHB4O1wiIHNyYz1cIiR7U1BSSVRFX1BBVEhTLnJlY3ljbGVkX2dvb2RzfVwiIGFsdD1cIlx1NTE4RFx1NzUxRlx1MzA1NVx1MzA4Q1x1MzA1Rlx1ODhGRFx1NTRDMVwiPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJ0ZXh0LWFsaWduOmxlZnQ7IG1heC13aWR0aDozNDBweDtcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtbGFiZWxcIiBzdHlsZT1cImZvbnQtc2l6ZToxN3B4OyBjb2xvcjp2YXIoLS1ncmVlbi1kYXJrKTtcIj5cdTI3MjggPHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA0Q1x1MzA0Nlx1MzA3RVx1MzA4Q1x1MzA0Qlx1MzA4Rlx1MzA2M1x1MzA1Rlx1MzA4OFx1RkYwMTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+XG4gICAgICAgICAgICAgIDxydWJ5Plx1NjVCRFx1OEEyRDxydD5cdTMwNTdcdTMwNUJcdTMwNjQ8L3J0PjwvcnVieT5cdTMwNjc8cnVieT5cdTZCNjM8cnQ+XHUzMDVGXHUzMDYwPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDRGPHJ1Ynk+XHU1MUU2XHU3NDA2PHJ0Plx1MzA1N1x1MzA4N1x1MzA4QTwvcnQ+PC9ydWJ5Plx1MzA1NVx1MzA4Q1x1MzA1RjxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwNENcdTMwMDFcdTMwQ0VcdTMwRkNcdTMwQzhcdTMwODRcdTMwRDVcdTMwRUFcdTMwRkNcdTMwQjlcdTMwMDFcdTMwNDJcdTMwNUZcdTMwODlcdTMwNTdcdTMwNDRcdTMwRENcdTMwQzhcdTMwRUJcdTMwNkJcdTMwNkFcdTMwNjNcdTMwNjY8cnVieT5cdTZEM0JcdThFOEQ8cnQ+XHUzMDRCXHUzMDY0XHUzMDg0XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDU3XHUzMDY2XHUzMDQ0XHUzMDhCXHUzMDg4XHVGRjAxXG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YW1wcy1yb3dcIj5cbiAgICAgICAgICAke01JU1NJT05TLm1hcChcbiAgICAgICAgICAgIChtKSA9PiBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhbXAtc2xvdCBlYXJuZWRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YW1wLWNpcmNsZVwiPlx1RDgzRFx1RENBRTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7IGZvbnQtd2VpZ2h0OjkwMDtcIj5NJHttLmlkfTogJHttLnN0YW1wTGFiZWxIdG1sfTwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgYFxuICAgICAgICAgICkuam9pbignJyl9XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHRoaXMuZWNvUXVpekNsZWFyZWRcbiAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cInN0YW1wLXNsb3Qgc3BlY2lhbC1zdGFtcCBlYXJuZWRcIj5cbiAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhbXAtY2lyY2xlXCI+XHVEODNDXHVERkM1PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4OyBmb250LXdlaWdodDo5MDA7XCI+XHUzMEE4XHUzMEIzXHUzMEFGXHUzMEE0XHUzMEJBPC9kaXY+XG4gICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhcmRzLTRyLWdyaWRcIj5cbiAgICAgICAgICAke0NBUkRTXzRSLm1hcChcbiAgICAgICAgICAgIChjYXJkKSA9PiBgXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC00clwiPlxuICAgICAgICAgICAgICA8aW1nIGNsYXNzPVwiY2FyZC00ci1pbWdcIiBzdHlsZT1cImhlaWdodDo2NHB4O1wiIHNyYz1cIiR7U1BSSVRFX1BBVEhTW2NhcmQuc3ByaXRlS2V5XX1cIiBhbHQ9XCJcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJkLTRyLWVuXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2FyZC5jb2xvcn07XCI+JHtjYXJkLmVufTwvc3Bhbj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmQtNHItamFcIj4ke2NhcmQua2FuYX1cdUZGMUEke2NhcmQuYWN0aW9uSHRtbH08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGBcbiAgICAgICAgICApLmpvaW4oJycpfVxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwibXVuaWNpcGFsaXR5LW5vdGVcIj4ke0ZPVVJfUl9QUklOQ0lQTEVfSFRNTH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm11bmljaXBhbGl0eS1ub3RlXCI+JHtNVU5JQ0lQQUxJVFlfTk9USUNFX0hUTUx9PC9kaXY+XG5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjEycHg7IGZsZXgtd3JhcDp3cmFwOyBqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO1wiPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLW9yYW5nZVwiIGRhdGEtYWN0aW9uPVwib3Blbi1jcmFmdHNcIj5cdTI3MDJcdUZFMEYgXHUzMDRBXHUzMDQ2XHUzMDYxPHJ1Ynk+XHU1REU1XHU0RjVDPHJ0Plx1MzA1M1x1MzA0Nlx1MzA1NVx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA1QVx1MzA0Qlx1MzA5M1x1MzA5Mlx1MzA3Rlx1MzA4QjwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWdyZWVuXCIgZGF0YS1hY3Rpb249XCJnby1odWJcIj5cdUQ4M0RcdURERkFcdUZFMEYgXHUzMDgyXHUzMDQ2XHUzMDQ0XHUzMDYxXHUzMDY5PHJ1Ynk+XHU2NUJEXHU4QTJEPHJ0Plx1MzA1N1x1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA1Rlx1MzA5M1x1MzA1MVx1MzA5M1x1MzA1OVx1MzA4QjwvYnV0dG9uPlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXllbGxvd1wiIGRhdGEtYWN0aW9uPVwicmVzZXQtYWxsXCI+XHVEODNEXHVERDA0IFx1MzA2Rlx1MzA1OFx1MzA4MVx1MzA0Qlx1MzA4OVx1MzA0Mlx1MzA1RFx1MzA3NjwvYnV0dG9uPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIE1JTkktR0FNRSBBOiBQRVQgQk9UVExFIFBSRVAgLS0tLS0tLS0tLVxuICBwcml2YXRlIHNldHVwUGV0UHJlcE1pbmlHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGV0UHJlcExvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMucGV0UHJlcE1zZyA9ICcnO1xuICAgIHRoaXMucGV0UHJlcFN0YXJzID0gMDtcbiAgICB0aGlzLnBldFByZXBTcGFya2xlU2NvcmUgPSAwO1xuICAgIHRoaXMucmVzZXRQZXRCb3R0bGVTdGF0ZSgwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRQZXRCb3R0bGVTdGF0ZShib3R0bGVJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5wZXRQcmVwID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgYm90dGxlSW5kZXgsXG4gICAgICBzdGVwOiAwLFxuICAgICAgY2FwVGFwczogMCxcbiAgICAgIGNhcE1heFRhcHM6IDMsXG4gICAgICBjYXBTcGluVmlzdWFsOiAwLFxuICAgICAgY2FwRmx5UHJvZ3Jlc3M6IDAsXG4gICAgICBsYWJlbFRhcHM6IDAsXG4gICAgICBsYWJlbE1heFRhcHM6IDMsXG4gICAgICBsYWJlbFBlZWxWaXN1YWw6IDAsXG4gICAgICBsYWJlbEZseVByb2dyZXNzOiAwLFxuICAgICAgd2F0ZXJQb3VyZWQ6IGZhbHNlLFxuICAgICAgd2F0ZXJMZXZlbDogMCxcbiAgICAgIHdhdGVyUG91clRpbWVyOiAwLFxuICAgICAgY2xlYW5NZXRlcjogMCxcbiAgICAgIGNsZWFuVmlzdWFsOiAwLFxuICAgICAgc2hha2VJbXB1bHNlOiAwLFxuICAgICAgc2hha2VEaXI6IDEsXG4gICAgICBzcXVhc2hUYXBzOiAwLFxuICAgICAgc3F1YXNoTWF4VGFwczogMixcbiAgICAgIHNxdWFzaFZpc3VhbDogMCxcbiAgICAgIHdpZ2dsZVRpbWVyOiAwLFxuICAgICAgZW50ZXJQcm9ncmVzczogMCxcbiAgICAgIGV4aXRQcm9ncmVzczogMCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQZXRQcmVwTWluaUdhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgcHAgPSB0aGlzLnJlbmRlcmVyLnBldFByZXA7XG4gICAgY29uc3QgYm90dGxlTmFtZXMgPSBbJ1x1RDgzQ1x1REY3NSBcdTMwNEFcdTMwNjFcdTMwODNcdTMwRENcdTMwQzhcdTMwRUInLCAnXHVEODNDXHVERjRBIFx1MzBBQVx1MzBFQ1x1MzBGM1x1MzBCOFx1MzBCOFx1MzBFNVx1MzBGQ1x1MzBCOScsICdcdUQ4M0VcdURFRTcgXHUzMEI1XHUzMEE0XHUzMEMwXHUzMEZDXHUzMERDXHUzMEM4XHUzMEVCJ107XG4gICAgY29uc3QgYm90dGxlTGFiZWwgPSBib3R0bGVOYW1lc1twcC5ib3R0bGVJbmRleCAlIGJvdHRsZU5hbWVzLmxlbmd0aF07XG5cbiAgICBjb25zdCBzdGVwTGFiZWxzID0gW1xuICAgICAgeyBpZHg6IDAsIGljb246ICdcdUQ4M0RcdUREMzQnLCB0ZXh0OiAnMS4gXHUzMEFEXHUzMEUzXHUzMEMzXHUzMEQ3JyB9LFxuICAgICAgeyBpZHg6IDEsIGljb246ICdcdUQ4M0NcdURGRjdcdUZFMEYnLCB0ZXh0OiAnMi4gXHUzMEU5XHUzMEQ5XHUzMEVCJyB9LFxuICAgICAgeyBpZHg6IDIsIGljb246ICdcdUQ4M0RcdURDQTcnLCB0ZXh0OiAnMy4gXHUzMDU5XHUzMDU5XHUzMDUwJyB9LFxuICAgICAgeyBpZHg6IDMsIGljb246ICdcdUQ4M0RcdURDQTUnLCB0ZXh0OiAnNC4gXHUzMDdBXHUzMDU3XHUzMDgzXHUzMDkzXHUzMDUzJyB9LFxuICAgIF07XG5cbiAgICBsZXQgYnRuTGFiZWwgPSAnJztcbiAgICBsZXQgYnRuQ2xzID0gJ2J0bi1vcmFuZ2UnO1xuICAgIGlmIChwcC5zdGVwID09PSAwKSB7XG4gICAgICBjb25zdCByZW0gPSBwcC5jYXBNYXhUYXBzIC0gcHAuY2FwVGFwcztcbiAgICAgIGJ0bkxhYmVsID0gYFx1RDgzRFx1REQzNCBcdTMwNEZcdTMwOEJcdTMwNEZcdTMwOEJcdTU2REVcdTMwNTdcdTMwNjZcdTMwNkZcdTMwNUFcdTMwNTlcdUZGMDFcdUZGMDhcdTMwNDJcdTMwNjgke3JlbX1cdTMwNEJcdTMwNDRcdUZGMDlgO1xuICAgICAgYnRuQ2xzID0gJ2J0bi1vcmFuZ2UnO1xuICAgIH0gZWxzZSBpZiAocHAuc3RlcCA9PT0gMSkge1xuICAgICAgY29uc3QgcmVtID0gcHAubGFiZWxNYXhUYXBzIC0gcHAubGFiZWxUYXBzO1xuICAgICAgYnRuTGFiZWwgPSBgXHVEODNDXHVERkY3XHVGRTBGIFx1MzBEQVx1MzBFQVx1MzBEQVx1MzBFQVx1MzA2Rlx1MzA0Q1x1MzA1OVx1RkYwMVx1RkYwOFx1MzA0Mlx1MzA2OCR7cmVtfVx1MzA0Qlx1MzA0NFx1RkYwOWA7XG4gICAgICBidG5DbHMgPSAnYnRuLXNreSc7XG4gICAgfSBlbHNlIGlmIChwcC5zdGVwID09PSAyKSB7XG4gICAgICBpZiAoIXBwLndhdGVyUG91cmVkKSB7XG4gICAgICAgIGJ0bkxhYmVsID0gJ1x1RDgzRFx1REVCMCBcdTMwNEFcdTZDMzRcdTMwOTJcdTMwNDRcdTMwOENcdTMwOEJcdUZGMDEnO1xuICAgICAgICBidG5DbHMgPSAnYnRuLXNreSc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBidG5MYWJlbCA9IGBcdUQ4M0VcdURFRTcgXHUzMEI3XHUzMEUzXHUzMEFCXHUzMEI3XHUzMEUzXHUzMEFCXHUzMDc1XHUzMDhCXHVGRjAxXHVGRjA4XHUzMEQ0XHUzMEFCXHUzMEQ0XHUzMEFCICR7cHAuY2xlYW5NZXRlcn0lXHVGRjA5YDtcbiAgICAgICAgYnRuQ2xzID0gJ2J0bi1ncmVlbic7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwcC5zdGVwID09PSAzKSB7XG4gICAgICBjb25zdCByZW0gPSBwcC5zcXVhc2hNYXhUYXBzIC0gcHAuc3F1YXNoVGFwcztcbiAgICAgIGJ0bkxhYmVsID0gYFx1RDgzRFx1RENBNSBcdTMwNEVcdTMwODVcdTMwNjNcdTMwNjhcdTMwN0FcdTMwNTdcdTMwODNcdTMwOTNcdTMwNTNcdUZGMDFcdUZGMDhcdTMwNDJcdTMwNjgke3JlbX1cdTMwNEJcdTMwNDRcdUZGMDlgO1xuICAgICAgYnRuQ2xzID0gJ2J0bi15ZWxsb3cnO1xuICAgIH1cblxuICAgIGNvbnN0IGRlZmF1bHRHdWlkZSA9XG4gICAgICBwcC5zdGVwID09PSAwXG4gICAgICAgID8gYCR7Ym90dGxlTGFiZWx9XHUzMDkyXHUzMEQ0XHUzMEFCXHUzMEQ0XHUzMEFCXHUzMDZCXHUzMDU3XHUzMDg4XHUzMDQ2XHVGRjAxXHUzMDdFXHUzMDVBXHUzMDZGPHN0cm9uZz5cdTMwQURcdTMwRTNcdTMwQzNcdTMwRDc8L3N0cm9uZz5cdTMwOTJcdTMwNkFcdTMwOTNcdTMwNEJcdTMwNDRcdTMwODJcdTMwQkZcdTMwQzNcdTMwRDdcdTMwNTdcdTMwNjZcdTMwNEZcdTMwOEJcdTMwNEZcdTMwOEJcdTMwNkZcdTMwNUFcdTMwNURcdTMwNDZcdUZGMDFgXG4gICAgICAgIDogcHAuc3RlcCA9PT0gMVxuICAgICAgICAgID8gJ1x1MzBERFx1MzBGM1x1MzBDM1x1RkYwMVx1MzBBRFx1MzBFM1x1MzBDM1x1MzBEN1x1MzA0Q1x1MzA2Rlx1MzA1QVx1MzA4Q1x1MzA1Rlx1MzA4OFx1RkYwMVx1MzA2NFx1MzA0RVx1MzA2RjxzdHJvbmc+XHUzMEU5XHUzMEQ5XHUzMEVCPC9zdHJvbmc+XHUzMDkyXHUzMEJGXHUzMEMzXHUzMEQ3XHUzMDU3XHUzMDY2XHUzMERBXHUzMEVBXHUzMERBXHUzMEVBXHUzMDZGXHUzMDRDXHUzMDVEXHUzMDQ2XHVGRjAxJ1xuICAgICAgICAgIDogcHAuc3RlcCA9PT0gMiAmJiAhcHAud2F0ZXJQb3VyZWRcbiAgICAgICAgICAgID8gJ1x1MzBCOVx1MzBDM1x1MzBBRFx1MzBFQVx1RkYwMVx1MzA2NFx1MzA0RVx1MzA2RjxzdHJvbmc+XHUzMDU4XHUzMDgzXHUzMDUwXHUzMDYxPC9zdHJvbmc+XHUzMDRCXHUzMDg5XHUzMDRBPHJ1Ynk+XHU2QzM0PHJ0Plx1MzA3Rlx1MzA1QTwvcnQ+PC9ydWJ5Plx1MzA5Mlx1MzA0NFx1MzA4Q1x1MzA2Nlx1MzA1OVx1MzA1OVx1MzA1NFx1MzA0Nlx1RkYwMSdcbiAgICAgICAgICAgIDogcHAuc3RlcCA9PT0gMlxuICAgICAgICAgICAgICA/ICdcdTMwRENcdTMwQzhcdTMwRUJcdTMwOTJcdTMwQkZcdTMwQzNcdTMwRDdcdTMwNTdcdTMwNjY8c3Ryb25nPlx1MzBCN1x1MzBFM1x1MzBBQlx1MzBCN1x1MzBFM1x1MzBBQjwvc3Ryb25nPlx1MzA3NVx1MzA4RFx1MzA0Nlx1RkYwMVx1MzBENFx1MzBBQlx1MzBENFx1MzBBQjEwMCVcdTMwOTJcdTMwODFcdTMwNTZcdTMwNTdcdTMwNjZcdTMwNkRcdUZGMDEnXG4gICAgICAgICAgICAgIDogcHAuc3RlcCA9PT0gM1xuICAgICAgICAgICAgICAgID8gJ1x1MjcyOCBcdTMwRDRcdTMwQUJcdTMwRDRcdTMwQUIxMDAlXHVGRjAxXHUzMDU1XHUzMDQ0XHUzMDU0XHUzMDZCPHN0cm9uZz5cdTMwNEVcdTMwODVcdTMwNjNcdTMwNjhcdTMwN0FcdTMwNTdcdTMwODNcdTMwOTNcdTMwNTM8L3N0cm9uZz5cdTMwNkJcdTMwNTdcdTMwNjZcdTMwNEJcdTMwNTVcdTMwNzBcdTMwODlcdTMwNkFcdTMwNDRcdTMwODhcdTMwNDZcdTMwNkJcdTMwNTdcdTMwODhcdTMwNDZcdUZGMDEnXG4gICAgICAgICAgICAgICAgOiAnXHVEODNDXHVERjFGIFx1MzA3QVx1MzA1N1x1MzA4M1x1MzA5M1x1MzA1MzxydWJ5Plx1NUI4Q1x1NjIxMDxydD5cdTMwNEJcdTMwOTNcdTMwNUJcdTMwNDQ8L3J0PjwvcnVieT5cdUZGMDFcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdTMwNzhcdTMwNTdcdTMwODVcdTMwNjNcdTMwNzFcdTMwNjRcdUZGMDEnO1xuXG4gICAgY29uc3Qgc3RhcnNIdG1sID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogdGhpcy5wZXRQcmVwVG90YWwgfSwgKF8sIGkpID0+XG4gICAgICBpIDwgdGhpcy5wZXRQcmVwU3RhcnMgPyAnXHUyQjUwJyA6ICdcdTI2MDYnXG4gICAgKS5qb2luKCcnKTtcblxuICAgIHRoaXMudWlMYXllci5pbm5lckhUTUwgPSBgXG4gICAgICAke3RoaXMucmVuZGVyVG9wSHVkKGBcdUQ4M0VcdURERjQgXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCIFx1MzA3NFx1MzA0Qlx1MzA3NFx1MzA0QjxydWJ5Plx1NTkyN1x1NEY1Q1x1NjIyNjxydD5cdTMwNjBcdTMwNDRcdTMwNTVcdTMwNEZcdTMwNUJcdTMwOTM8L3J0PjwvcnVieT5cdUZGMDgke01hdGgubWluKHBwLmJvdHRsZUluZGV4ICsgMSwgdGhpcy5wZXRQcmVwVG90YWwpfS8ke3RoaXMucGV0UHJlcFRvdGFsfVx1RkYwOWApfVxuICAgICAgPGRpdiBjbGFzcz1cImNvbnZleW9yLWh1ZC1taWRkbGVcIj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZmxleC1kaXJlY3Rpb246Y29sdW1uOyBhbGlnbi1pdGVtczpjZW50ZXI7IGdhcDo1cHg7IHdpZHRoOjEwMCU7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLWJhclwiPlxuICAgICAgICAgICAgPGltZyBjbGFzcz1cImd1aWRlLW1pbmlcIiBzcmM9XCIke1NQUklURV9QQVRIUy5ndWlkZX1cIiBhbHQ9XCJcdTMwQUNcdTMwQTRcdTMwQzlcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS10ZXh0XCI+JHt0aGlzLnBldFByZXBNc2cgfHwgZGVmYXVsdEd1aWRlfTwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1waWxsXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiNmOGY0ZTM7IHdoaXRlLXNwYWNlOm5vd3JhcDtcIj4ke3N0YXJzSHRtbH0gJHt0aGlzLnBldFByZXBTcGFya2xlU2NvcmV9cHQ8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGV0LXN0ZXBzLXJvd1wiPlxuICAgICAgICAgICAgJHtzdGVwTGFiZWxzXG4gICAgICAgICAgICAgIC5tYXAoKHMpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBzdGF0ZUNscyA9IHBwLnN0ZXAgPiBzLmlkeCA/ICdkb25lJyA6IHBwLnN0ZXAgPT09IHMuaWR4ID8gJ2FjdGl2ZScgOiAnJztcbiAgICAgICAgICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwicGV0LXN0ZXAtcGlsbCAke3N0YXRlQ2xzfVwiPiR7cHAuc3RlcCA+IHMuaWR4ID8gJ1x1MjcwNScgOiBzLmljb259ICR7cy50ZXh0fTwvc3Bhbj5gO1xuICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuXG4gICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGZsZXgtZGlyZWN0aW9uOmNvbHVtbjsgYWxpZ24taXRlbXM6Y2VudGVyOyBnYXA6NnB4OyB3aWR0aDoxMDAlO1wiPlxuICAgICAgICAgICR7XG4gICAgICAgICAgICBwcC5zdGVwIDwgNFxuICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuICR7YnRuQ2xzfSBwZXQtYWN0aW9uLWJ0blwiIGRhdGEtYWN0aW9uPVwicGV0LWFjdGlvblwiPiR7YnRuTGFiZWx9PC9idXR0b24+YFxuICAgICAgICAgICAgICA6IGA8ZGl2IGNsYXNzPVwiY29tYm8tYmFubmVyXCI+XHUyNzI4IFx1MzBENFx1MzBBQlx1MzBENFx1MzBBQlx1RkYwNlx1MzA3QVx1MzA1N1x1MzA4M1x1MzA5M1x1MzA1M1x1RkYwMVx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQk9LXHVGRjAxIFx1MjcyODwvZGl2PmBcbiAgICAgICAgICB9XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm11bmljaXBhbGl0eS1ub3RlXCI+JHtNVU5JQ0lQQUxJVFlfTk9USUNFX0hUTUx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUGV0UHJlcEFjdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBwcCA9IHRoaXMucmVuZGVyZXIucGV0UHJlcDtcbiAgICBpZiAoIXBwLmFjdGl2ZSB8fCB0aGlzLnBldFByZXBMb2NrZWQgfHwgcHAuc3RlcCA+PSA0KSByZXR1cm47XG5cbiAgICBpZiAocHAuc3RlcCA9PT0gMCkge1xuICAgICAgLy8gU3RlcCAxOiBVbnNjcmV3IGNhcCAoMyB0YXBzIC0+IHBvcCEpXG4gICAgICBwcC5jYXBUYXBzICs9IDE7XG4gICAgICBwcC53aWdnbGVUaW1lciA9IDAuMjI7XG4gICAgICB0aGlzLnBldFByZXBTcGFya2xlU2NvcmUgKz0gMjA7XG4gICAgICB0aGlzLnNjb3JlICs9IDIwO1xuICAgICAgaWYgKHBwLmNhcFRhcHMgPCBwcC5jYXBNYXhUYXBzKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNhcFR3aXN0KHBwLmNhcFRhcHMpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduU3RhcnMoMC41LCAwLjM0LCA4LCBmYWxzZSk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgICAgMC41ICsgKHBwLmNhcFRhcHMgJSAyID09PSAwID8gMC4wOCA6IC0wLjA4KSxcbiAgICAgICAgICAwLjMyLFxuICAgICAgICAgIHBwLmNhcFRhcHMgPT09IDEgPyAnXHUzMDRGXHUzMDhCXHUzMDYzXHVGRjAxJyA6ICdcdTMwODJcdTMwNDZcdTMwNjFcdTMwODdcdTMwNjNcdTMwNjhcdUZGMDEnLFxuICAgICAgICAgICcjYzQ3ODQyJyxcbiAgICAgICAgICAwLjk1XG4gICAgICAgICk7XG4gICAgICAgIHRoaXMucGV0UHJlcE1zZyA9IGBcdUQ4M0RcdUREMzQgXHUzMDRGXHUzMDhCXHUzMDRGXHUzMDhCXHUyMDI2XHUzMDQyXHUzMDY4PHN0cm9uZz4ke3BwLmNhcE1heFRhcHMgLSBwcC5jYXBUYXBzfVx1MzA0Qlx1MzA0NDwvc3Ryb25nPlx1MzBCRlx1MzBDM1x1MzBEN1x1MzA2N1x1MzA2Rlx1MzA1QVx1MzA4Q1x1MzA4Qlx1MzA4OFx1RkYwMWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwcC5zdGVwID0gMTtcbiAgICAgICAgdGhpcy5wZXRQcmVwU3BhcmtsZVNjb3JlICs9IDQwO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDQwO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDYXBQb3AoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blN0YXJzKDAuNSwgMC4zMiwgMjAsIHRydWUpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduRmxvYXRpbmdUZXh0KDAuNSwgMC4yOCwgJ1x1MzBERFx1MzBGM1x1MzBDM1x1RkYwMVx1MjcyOCcsICcjYzg2ZDY4JywgMS4yKTtcbiAgICAgICAgdGhpcy5wZXRQcmVwTXNnID0gJ1x1RDgzRFx1REQzNCBcdTMwRERcdTMwRjNcdTMwQzNcdUZGMDFcdTMwQURcdTMwRTNcdTMwQzNcdTMwRDdcdTMwNENcdTMwNkZcdTMwNUFcdTMwOENcdTMwNUZcdTMwODhcdUZGMDFcdTMwNjRcdTMwNEVcdTMwNkY8c3Ryb25nPlx1MzBFOVx1MzBEOVx1MzBFQjwvc3Ryb25nPlx1MzA5Mlx1MzBEQVx1MzBFQVx1MzBEQVx1MzBFQVx1MzA2Rlx1MzA0Q1x1MzA1RFx1MzA0Nlx1RkYwMSc7XG4gICAgICAgIHRoaXMudHJpZ2dlckd1aWRlSnVtcCgpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgfSBlbHNlIGlmIChwcC5zdGVwID09PSAxKSB7XG4gICAgICAvLyBTdGVwIDI6IFBlZWwgbGFiZWwgc3RyaXAtYnktc3RyaXAgKDMgdGFwcylcbiAgICAgIHBwLmxhYmVsVGFwcyArPSAxO1xuICAgICAgcHAud2lnZ2xlVGltZXIgPSAwLjI0O1xuICAgICAgdGhpcy5wZXRQcmVwU3BhcmtsZVNjb3JlICs9IDIwO1xuICAgICAgdGhpcy5zY29yZSArPSAyMDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUxhYmVsUGVlbChwcC5sYWJlbFRhcHMpO1xuICAgICAgaWYgKHBwLmxhYmVsVGFwcyA8IHBwLmxhYmVsTWF4VGFwcykge1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduU3RhcnMoMC41NCwgMC41MiwgOSwgZmFsc2UpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgIDAuNTYsXG4gICAgICAgICAgMC40NixcbiAgICAgICAgICBwcC5sYWJlbFRhcHMgPT09IDEgPyAnXHUzMERBXHUzMEVBXHUzMEMzXHVGRjAxJyA6ICdcdTMwREFcdTMwRUFcdTMwREFcdTMwRUFcdUZGMDEnLFxuICAgICAgICAgICcjNTQ4ZGEzJyxcbiAgICAgICAgICAxLjBcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5wZXRQcmVwTXNnID0gYFx1RDgzQ1x1REZGN1x1RkUwRiBcdTMwNDRcdTMwNDRcdTMwNUVcdUZGMDFcdTMwNDJcdTMwNjg8c3Ryb25nPiR7cHAubGFiZWxNYXhUYXBzIC0gcHAubGFiZWxUYXBzfVx1MzA0Qlx1MzA0NDwvc3Ryb25nPlx1MzBCRlx1MzBDM1x1MzBEN1x1MzA2N1x1MzA2Rlx1MzA0Q1x1MzA1N1x1MzA0RFx1MzA4RFx1MzA0Nlx1RkYwMWA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwcC5zdGVwID0gMjtcbiAgICAgICAgdGhpcy5wZXRQcmVwU3BhcmtsZVNjb3JlICs9IDQwO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDQwO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQb3AoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blN0YXJzKDAuNSwgMC41LCAyMiwgdHJ1ZSk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25GbG9hdGluZ1RleHQoMC41LCAwLjQ0LCAnXHUzMEI5XHUzMEMzXHUzMEFEXHUzMEVBXHVGRjAxXHUyNzI4JywgJyM0YThhNWInLCAxLjE1KTtcbiAgICAgICAgdGhpcy5wZXRQcmVwTXNnID0gJ1x1RDgzQ1x1REZGN1x1RkUwRiBcdTMwRTlcdTMwRDlcdTMwRUJcdTMwNENcdTMwNERcdTMwOENcdTMwNDRcdTMwNkJcdTMwNkZcdTMwNENcdTMwOENcdTMwNUZcdTMwODhcdUZGMDFcdTMwNjRcdTMwNEVcdTMwNkZcdTMwNEE8cnVieT5cdTZDMzQ8cnQ+XHUzMDdGXHUzMDVBPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDQ0XHUzMDhDXHUzMDY2XHUzMDU5XHUzMDU5XHUzMDU0XHUzMDQ2XHVGRjAxJztcbiAgICAgICAgdGhpcy50cmlnZ2VyR3VpZGVKdW1wKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckN1cnJlbnRTY3JlZW4oKTtcbiAgICB9IGVsc2UgaWYgKHBwLnN0ZXAgPT09IDIpIHtcbiAgICAgIC8vIFN0ZXAgMzogUG91ciB3YXRlciAoMSB0YXApIC0+IFNoYWtlIGJvdHRsZSAoNCB0YXBzIHRvIDEwMCUpXG4gICAgICBpZiAoIXBwLndhdGVyUG91cmVkKSB7XG4gICAgICAgIHBwLndhdGVyUG91cmVkID0gdHJ1ZTtcbiAgICAgICAgcHAud2F0ZXJQb3VyVGltZXIgPSAwLjY1O1xuICAgICAgICB0aGlzLnBldFByZXBTcGFya2xlU2NvcmUgKz0gMjU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMjU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVdhdGVyUG91cigpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduQnViYmxlcygwLjUsIDAuNDgsIDE2KTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3bkZsb2F0aW5nVGV4dCgwLjUsIDAuMzQsICdcdTMwNThcdTMwODNcdTMwRkNcdTMwNjNcdUZGMDFcdUQ4M0RcdURDQTcnLCAnIzU0OGRhMycsIDEuMSk7XG4gICAgICAgIHRoaXMucGV0UHJlcE1zZyA9ICdcdUQ4M0RcdURDQTcgXHUzMDRBPHJ1Ynk+XHU2QzM0PHJ0Plx1MzA3Rlx1MzA1QTwvcnQ+PC9ydWJ5Plx1MzA0Q1x1MzA2Rlx1MzA0NFx1MzA2M1x1MzA1Rlx1MzA4OFx1RkYwMVx1MzBEQ1x1MzBDOFx1MzBFQlx1MzA5Mlx1MzBCRlx1MzBDM1x1MzBEN1x1MzA1N1x1MzA2NjxzdHJvbmc+XHUzMEI3XHUzMEUzXHUzMEFCXHUzMEI3XHUzMEUzXHUzMEFCPC9zdHJvbmc+XHUzMDc1XHUzMDhEXHUzMDQ2XHVGRjAxJztcbiAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwcC5zaGFrZURpciA9IHBwLnNoYWtlRGlyICogLTE7XG4gICAgICAgIHBwLnNoYWtlSW1wdWxzZSA9IDE7XG4gICAgICAgIHBwLmNsZWFuTWV0ZXIgPSBNYXRoLm1pbigxMDAsIHBwLmNsZWFuTWV0ZXIgKyAyNSk7XG4gICAgICAgIGNvbnN0IHNoYWtlSWR4ID0gTWF0aC5yb3VuZChwcC5jbGVhbk1ldGVyIC8gMjUpO1xuICAgICAgICB0aGlzLnBldFByZXBTcGFya2xlU2NvcmUgKz0gMjU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMjU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVdhdGVyU2hha2Uoc2hha2VJZHgpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduQnViYmxlcygwLjUsIDAuNSwgMTQpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduU3RhcnMoMC41ICsgcHAuc2hha2VEaXIgKiAwLjA4LCAwLjQ2LCAxMCwgcHAuY2xlYW5NZXRlciA+PSA3NSk7XG5cbiAgICAgICAgaWYgKHBwLmNsZWFuTWV0ZXIgPCAxMDApIHtcbiAgICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgICAgMC41ICsgcHAuc2hha2VEaXIgKiAwLjA5LFxuICAgICAgICAgICAgMC4zOCxcbiAgICAgICAgICAgIHNoYWtlSWR4ICUgMiA9PT0gMSA/ICdcdTMwQjdcdTMwRTNcdTMwQUJcdTMwQjdcdTMwRTNcdTMwQUJcdUZGMDEnIDogJ1x1MzA0Mlx1MzA4Rlx1MzA0Mlx1MzA4Rlx1RkYwMVx1RDgzRVx1REVFNycsXG4gICAgICAgICAgICAnIzU0OGRhMycsXG4gICAgICAgICAgICAxLjBcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMucGV0UHJlcE1zZyA9IGBcdUQ4M0VcdURFRTcgXHUzMEI3XHUzMEUzXHUzMEFCXHUzMEI3XHUzMEUzXHUzMEFCXHVGRjAxXHUzMEQ0XHUzMEFCXHUzMEQ0XHUzMEFCXHU1RUE2IDxzdHJvbmc+JHtwcC5jbGVhbk1ldGVyfSU8L3N0cm9uZz5cdUZGMDFcdTMwODJcdTMwNjNcdTMwNjhcdTMwNzVcdTMwOERcdTMwNDZcdUZGMDFgO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHBwLnN0ZXAgPSAzO1xuICAgICAgICAgIHRoaXMucGV0UHJlcFNwYXJrbGVTY29yZSArPSA1MDtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IDUwO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheURpc2NvdmVyKCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blN0YXJzKDAuNSwgMC40OCwgMjYsIHRydWUpO1xuICAgICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25GbG9hdGluZ1RleHQoMC41LCAwLjM2LCAnXHUzMEQ0XHUzMEFCXHUzMEQ0XHUzMEFCMTAwJVx1MjcyOCcsICcjNGE4YTViJywgMS4yKTtcbiAgICAgICAgICB0aGlzLnBldFByZXBNc2cgPSAnXHUyNzI4IFx1MzA2QVx1MzA0Qlx1MzA0Q1x1MzBENFx1MzBBQlx1MzBENFx1MzBBQjEwMCVcdTMwNkJcdTMwNkFcdTMwNjNcdTMwNUZcdTMwODhcdUZGMDFcdTMwNTVcdTMwNDRcdTMwNTRcdTMwNkI8c3Ryb25nPlx1MzA0RVx1MzA4NVx1MzA2M1x1MzA2OFx1MzA3QVx1MzA1N1x1MzA4M1x1MzA5M1x1MzA1Mzwvc3Ryb25nPlx1MzA2Qlx1MzA1N1x1MzA4OFx1MzA0Nlx1RkYwMSc7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyR3VpZGVKdW1wKCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChwcC5zdGVwID09PSAzKSB7XG4gICAgICAvLyBTdGVwIDQ6IEJvbnVzIFx1MzA3QVx1MzA1N1x1MzA4M1x1MzA5M1x1MzA1MyBzcXVhc2ggKDIgdGFwcyEpXG4gICAgICBwcC5zcXVhc2hUYXBzICs9IDE7XG4gICAgICBwcC53aWdnbGVUaW1lciA9IDAuMjU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCb3R0bGVDcnVzaChwcC5zcXVhc2hUYXBzKTtcbiAgICAgIGlmIChwcC5zcXVhc2hUYXBzIDwgcHAuc3F1YXNoTWF4VGFwcykge1xuICAgICAgICB0aGlzLnBldFByZXBTcGFya2xlU2NvcmUgKz0gMzA7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMzA7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TdGFycygwLjUsIDAuNTQsIDEyLCBmYWxzZSk7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25GbG9hdGluZ1RleHQoMC41LCAwLjQyLCAnXHUzMEQ5XHUzMEIzXHUzMEMzXHVGRjAxJywgJyNjNDc4NDInLCAxLjEpO1xuICAgICAgICB0aGlzLnBldFByZXBNc2cgPSAnXHVEODNEXHVEQ0E1IFx1MzBEOVx1MzBCM1x1MzBDM1x1RkYwMVx1MzA4Mlx1MzA0NjFcdTMwNEJcdTMwNDRcdTMwNEVcdTMwODVcdTMwNjNcdTMwNjhcdTMwNEFcdTMwNTdcdTMwNjY8c3Ryb25nPlx1MzA3QVx1MzA1N1x1MzA4M1x1MzA5M1x1MzA1Mzwvc3Ryb25nPlx1MzA2Qlx1MzA1N1x1MzA4OFx1MzA0Nlx1RkYwMSc7XG4gICAgICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcHAuc3RlcCA9IDQ7XG4gICAgICAgIHRoaXMucGV0UHJlcExvY2tlZCA9IHRydWU7XG4gICAgICAgIHRoaXMucGV0UHJlcFN0YXJzICs9IDE7XG4gICAgICAgIHRoaXMucGV0UHJlcFNwYXJrbGVTY29yZSArPSA4MDtcbiAgICAgICAgdGhpcy5zY29yZSArPSA4MDtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blN0YXJzKDAuNSwgMC41MiwgMjgsIHRydWUpO1xuICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduRmxvYXRpbmdUZXh0KDAuNSwgMC40LCAnXHUzMERBXHUzMEI3XHUzMEUzXHUzMEYzXHUzMEIzXHVGRjAxXHUyQjUwJywgJyNjODZkNjgnLCAxLjI1KTtcbiAgICAgICAgdGhpcy5wZXRQcmVwTXNnID0gJ1x1RDgzQ1x1REYxRiBcdTMwREFcdTMwQjdcdTMwRTNcdTMwRjNcdTMwQjNcdTU5MjdcdTMwNUJcdTMwNDRcdTMwNTNcdTMwNDZcdUZGMDFcdTMwNEJcdTMwNTVcdTMwNzBcdTMwODlcdTMwNUFcdTMwNkJcdTMwRUFcdTMwQjVcdTMwQTRcdTMwQUZcdTMwRUJcdTMwNjdcdTMwNERcdTMwOEJcdTMwNkRcdUZGMDEnO1xuICAgICAgICB0aGlzLnJlbmRlckN1cnJlbnRTY3JlZW4oKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyR3VpZGVKdW1wKCk7XG5cbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnbWluaWdhbWVfcGV0JykgcmV0dXJuO1xuICAgICAgICAgIHBwLmV4aXRQcm9ncmVzcyA9IDAuMDE7XG4gICAgICAgIH0sIDU1MCk7XG5cbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnbWluaWdhbWVfcGV0JykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IG5leHRJZHggPSBwcC5ib3R0bGVJbmRleCArIDE7XG4gICAgICAgICAgaWYgKG5leHRJZHggPj0gdGhpcy5wZXRQcmVwVG90YWwpIHtcbiAgICAgICAgICAgIHRoaXMucGV0UHJlcENsZWFyZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgICAgICAgICBjb25zdCBzdGFyc0JpZyA9ICdcdTJCNTAnLnJlcGVhdCh0aGlzLnBldFByZXBTdGFycyk7XG4gICAgICAgICAgICB0aGlzLnNob3dNaW5pR2FtZUNsZWFyTW9kYWwoXG4gICAgICAgICAgICAgICdcdUQ4M0VcdURERjQgXHUzMERBXHUzMEMzXHUzMEM4XHUzMERDXHUzMEM4XHUzMEVCIFx1MzA3NFx1MzA0Qlx1MzA3NFx1MzA0Qlx1MzBERVx1MzBCOVx1MzBCRlx1MzBGQ1x1RkYwMScsXG4gICAgICAgICAgICAgIGA8ZGl2IGNsYXNzPVwicGV0LXRhbGx5LWJveFwiPlxuICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicGV0LXRhbGx5LXN0YXJzXCI+JHtzdGFyc0JpZ308L2Rpdj5cbiAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBldC10YWxseS1zY29yZVwiPlx1MzBBRFx1MzBFOVx1MzBBRFx1MzBFOSBcdTMwQjlcdTMwQjNcdTMwQTJcdUZGMUE8c3Ryb25nPiR7dGhpcy5wZXRQcmVwU3BhcmtsZVNjb3JlfSBcdTMwNjZcdTMwOTM8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgM1x1MzA3Qlx1MzA5M1x1MzA1Q1x1MzA5M1x1MzA3Nlx1MzAwMVx1MzBBRFx1MzBFM1x1MzBDM1x1MzBEN1x1MzA2OFx1MzBFOVx1MzBEOVx1MzBFQlx1MzA5Mlx1MzA2Rlx1MzA1QVx1MzA1N1x1MzA2Nlx1MzBENFx1MzBBQlx1MzBENFx1MzBBQlx1RkYwNlx1MzA3QVx1MzA1N1x1MzA4M1x1MzA5M1x1MzA1M1x1MzA2Qlx1MzA2N1x1MzA0RFx1MzA1Rlx1MzA2RFx1RkYwMVx1MzA0RFx1MzA4Q1x1MzA0NFx1MzA2Qlx1MzA1OVx1MzA4Qlx1MzA2OFx1MzAwMVx1MzA0Mlx1MzA1Rlx1MzA4OVx1MzA1N1x1MzA0NFx1MzBEQVx1MzBDM1x1MzBDOFx1MzBEQ1x1MzBDOFx1MzBFQlx1MzA4NDxydWJ5Plx1NjcwRDxydD5cdTMwNzVcdTMwNEY8L3J0PjwvcnVieT5cdTMwNkJcdTMwNDZcdTMwN0VcdTMwOENcdTMwNEJcdTMwOEZcdTMwOEFcdTMwODRcdTMwNTlcdTMwNEZcdTMwNkFcdTMwOEJcdTMwODhcdUZGMDFgLFxuICAgICAgICAgICAgICAnbWluaWdhbWVfcGV0J1xuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5yZXNldFBldEJvdHRsZVN0YXRlKG5leHRJZHgpO1xuICAgICAgICAgICAgdGhpcy5wZXRQcmVwTG9ja2VkID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnBldFByZXBNc2cgPSAnJztcbiAgICAgICAgICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSwgMTE1MCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIE1JTkktR0FNRSBCOiBDUkFORSBDQVRDSCAtLS0tLS0tLS0tXG4gIHByaXZhdGUgc2V0dXBDcmFuZU1pbmlHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuY3JhbmVDYXVnaHRDb3VudCA9IDA7XG4gICAgdGhpcy5jcmFuZU1zZyA9ICcnO1xuICAgIHRoaXMuY3JhbmVIaW50ID0gJyc7XG4gICAgY29uc3QgY3JhbmVJdGVtcyA9IGJ1aWxkVmFyaWVkU29ydFF1ZXVlKHRoaXMuY3JhbmVUb3RhbCk7XG4gICAgY29uc3QgcGl0SXRlbXM6IENyYW5lUGl0SXRlbVtdID0gY3JhbmVJdGVtcy5tYXAoKGRlZiwgaWR4KSA9PiAoe1xuICAgICAgaWQ6IGlkeCxcbiAgICAgIHNwcml0ZUtleTogZGVmLnNwcml0ZUtleSxcbiAgICAgIGNhdGVnb3J5OiBkZWYuY2F0ZWdvcnksXG4gICAgICBuYW1lSHRtbDogZGVmLm5hbWVIdG1sLFxuICAgICAgaGludEh0bWw6IGRlZi5oaW50SHRtbCxcbiAgICAgIG54OiAwLjIyICsgaWR4ICogMC4xNCxcbiAgICAgIHBoYXNlOiBpZHggKiAxLjMsXG4gICAgICBjb2xsZWN0ZWQ6IGZhbHNlLFxuICAgIH0pKTtcbiAgICB0aGlzLnJlbmRlcmVyLmNyYW5lID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgcGhhc2U6ICdhaW0nLFxuICAgICAgdHJvbGxleVg6IDAuNSxcbiAgICAgIHRyb2xsZXlEaXI6IDEsXG4gICAgICBkcm9wRGVwdGg6IDAsXG4gICAgICBjbGF3T3BlbjogMC43OCxcbiAgICAgIGhlbGRJdGVtOiBudWxsLFxuICAgICAgdGFyZ2V0Q2h1dGU6IG51bGwsXG4gICAgICB3b2JibGVUaW1lcjogMCxcbiAgICAgIHBpdEl0ZW1zLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNyYW5lTWluaUdhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgY3IgPSB0aGlzLnJlbmRlcmVyLmNyYW5lO1xuICAgIGNvbnN0IGRlZmF1bHRHdWlkZSA9XG4gICAgICBjci5waGFzZSA9PT0gJ2Nob29zZScgJiYgY3IuaGVsZEl0ZW1cbiAgICAgICAgPyBgXHVEODNFXHVERTlEIDxzdHJvbmc+JHtjci5oZWxkSXRlbS5uYW1lSHRtbH08L3N0cm9uZz5cdTMwOTJcdTMwNjRcdTMwNEJcdTMwOTNcdTMwNjBcdTMwODhcdUZGMDFcdTMwNjlcdTMwNjFcdTMwODlcdTMwNkU8cnVieT5cdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDc4XHUzMDZGXHUzMDUzXHUzMDc2XHVGRjFGYFxuICAgICAgICA6IGNyLnBoYXNlID09PSAnZGVsaXZlcidcbiAgICAgICAgICA/ICdcdUQ4M0RcdURFOUEgXHUzMEFGXHUzMEVDXHUzMEZDXHUzMEYzXHUzMDY3PHJ1Ynk+XHU1MUU2XHU3NDA2XHU2NUJEXHU4QTJEPHJ0Plx1MzA1N1x1MzA4N1x1MzA4QVx1MzA1N1x1MzA1Qlx1MzA2NDwvcnQ+PC9ydWJ5Plx1MzA3OFx1MzA2Rlx1MzA1M1x1MzA5M1x1MzA2N1x1MzA0NFx1MzA4Qlx1MzA4OFx1RkYwMSdcbiAgICAgICAgICA6ICdcdTMwQUZcdTMwRUNcdTMwRkNcdTMwRjNcdTMwNENcdTMwNDZcdTMwNTRcdTMwNDRcdTMwNjZcdTMwNDRcdTMwOEJcdTMwODhcdUZGMDFcdTMwQjRcdTMwREZcdTMwNkVcdTMwNDZcdTMwNDhcdTMwNjdcdTMwQkZcdTMwQzNcdTMwRDdcdTMwNTdcdTMwNjY8c3Ryb25nPlx1MzA2NFx1MzA0Qlx1MzA3RVx1MzA0OFx1MzA4OFx1MzA0Njwvc3Ryb25nPlx1RkYwMSc7XG5cbiAgICB0aGlzLnVpTGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgJHt0aGlzLnJlbmRlclRvcEh1ZChgXHVEODNFXHVERTlEIFx1MzA1NFx1MzA3Rlx1MzBBRlx1MzBFQ1x1MzBGQ1x1MzBGMyBcdTMwQURcdTMwRTNcdTMwQzNcdTMwQzFcdUZGMDgke3RoaXMuY3JhbmVDYXVnaHRDb3VudH0vJHt0aGlzLmNyYW5lVG90YWx9XHVGRjA5YCl9XG4gICAgICA8ZGl2IGNsYXNzPVwiY29udmV5b3ItaHVkLW1pZGRsZVwiPlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBmbGV4LWRpcmVjdGlvbjpjb2x1bW47IGFsaWduLWl0ZW1zOmNlbnRlcjsgZ2FwOjZweDsgd2lkdGg6MTAwJTtcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtYmFyXCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwiZ3VpZGUtbWluaVwiIHNyYz1cIiR7U1BSSVRFX1BBVEhTLmd1aWRlfVwiIGFsdD1cIlx1MzBBQ1x1MzBBNFx1MzBDOVwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXRleHRcIj4ke3RoaXMuY3JhbmVNc2cgfHwgZGVmYXVsdEd1aWRlfTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICR7Y3IuaGVsZEl0ZW0gPyBgPGRpdiBjbGFzcz1cInNvcnQtaXRlbS10YWdcIj4ke2NyLmhlbGRJdGVtLm5hbWVIdG1sfTwvZGl2PmAgOiAnJ31cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZmxleC1kaXJlY3Rpb246Y29sdW1uOyBhbGlnbi1pdGVtczpjZW50ZXI7IGdhcDo4cHg7IHdpZHRoOjEwMCU7XCI+XG4gICAgICAgICAgJHt0aGlzLmNyYW5lSGludCA/IGA8ZGl2IGNsYXNzPVwiaGludC1idWJibGVcIj4ke3RoaXMuY3JhbmVIaW50fTwvZGl2PmAgOiAnJ31cbiAgICAgICAgICAke1xuICAgICAgICAgICAgY3IucGhhc2UgPT09ICdjaG9vc2UnXG4gICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJiaW5zLXJvd1wiPlxuICAgICAgICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJzb3J0LWJpbi1idG4gYmluLWJ1cm5hYmxlXCIgZGF0YS1jcmFuZS1jaHV0ZT1cImJ1cm5hYmxlXCI+XG4gICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLWljb24tY2lyY2xlXCI+XHVEODNEXHVERDI1PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXRleHQtY29sXCI+XG4gICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiaW4tdGl0bGVcIj48cnVieT5cdTcxM0NcdTUzNzRcdTcwODk8cnQ+XHUzMDU3XHUzMDg3XHUzMDQ2XHUzMDREXHUzMDgzXHUzMDRGXHUzMDhEPC9ydD48L3J1Ynk+XHUzMDc4XHUzMDZGXHUzMDUzXHUzMDc2PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiaW4tc3ViXCI+XHUzMDgyXHUzMDg0XHUzMDU5XHUzMEI0XHUzMERGPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwic29ydC1iaW4tYnRuIGJpbi1yZXNvdXJjZVwiIGRhdGEtY3JhbmUtY2h1dGU9XCJyZXNvdXJjZVwiPlxuICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi1pY29uLWNpcmNsZVwiPlx1MjY3Qlx1RkUwRjwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImJpbi10ZXh0LWNvbFwiPlxuICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmluLXRpdGxlXCI+XHUzMEVBXHUzMEI1XHUzMEE0XHUzMEFGXHUzMEVCXHUzMDc4XHUzMDZGXHUzMDUzXHUzMDc2PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiaW4tc3ViXCI+PHJ1Ynk+XHU4Q0M3XHU2RTkwPHJ0Plx1MzA1N1x1MzA1Mlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzBCNFx1MzBERjwvZGl2PlxuICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICAgICAgIDwvZGl2PmBcbiAgICAgICAgICAgICAgOiBgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tb3JhbmdlIGJ0bi1sZ1wiIGRhdGEtYWN0aW9uPVwiY3JhbmUtZHJvcFwiICR7Y3IucGhhc2UgIT09ICdhaW0nID8gJ2Rpc2FibGVkIHN0eWxlPVwib3BhY2l0eTowLjY1O1wiJyA6ICcnfT5cbiAgICAgICAgICAgICAgICAgICBcdUQ4M0VcdURFOUQgXHUzMEFGXHUzMEVDXHUzMEZDXHUzMEYzXHUzMDkyXHUzMDRBXHUzMDhEXHUzMDU5XHVGRjAxXG4gICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICB9XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm11bmljaXBhbGl0eS1ub3RlXCI+JHtNVU5JQ0lQQUxJVFlfTk9USUNFX0hUTUx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNyYW5lRHJvcCgpOiB2b2lkIHtcbiAgICBjb25zdCBjciA9IHRoaXMucmVuZGVyZXIuY3JhbmU7XG4gICAgaWYgKCFjci5hY3RpdmUgfHwgY3IucGhhc2UgIT09ICdhaW0nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBjci5waGFzZSA9ICdkcm9wJztcbiAgICB0aGlzLmNyYW5lTXNnID0gJ1x1MkIwN1x1RkUwRiBcdTMwQUZcdTMwRUNcdTMwRkNcdTMwRjNcdTMwNENcdTMwNEFcdTMwNjFcdTMwNjZcdTMwNDRcdTMwNEZcdTMwODhcdTIwMjZcdUZGMDEnO1xuICAgIHRoaXMuY3JhbmVIaW50ID0gJyc7XG4gICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNyYW5lKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjciA9IHRoaXMucmVuZGVyZXIuY3JhbmU7XG4gICAgaWYgKCFjci5hY3RpdmUpIHJldHVybjtcblxuICAgIGlmIChjci5waGFzZSA9PT0gJ2Ryb3AnKSB7XG4gICAgICBjci5kcm9wRGVwdGggPSBNYXRoLm1pbigxLCBjci5kcm9wRGVwdGggKyBkdCAqIDIuNCk7XG4gICAgICBpZiAoY3IuZHJvcERlcHRoID49IDEpIHtcbiAgICAgICAgLy8gRm9yZ2l2aW5nIGtpZC1mcmllbmRseSBncmFiOiBncmFiIG5lYXJlc3QgdW5jb2xsZWN0ZWQgaXRlbVxuICAgICAgICBsZXQgYmVzdDogQ3JhbmVQaXRJdGVtIHwgbnVsbCA9IG51bGw7XG4gICAgICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgICAgICBmb3IgKGNvbnN0IGl0IG9mIGNyLnBpdEl0ZW1zKSB7XG4gICAgICAgICAgaWYgKGl0LmNvbGxlY3RlZCkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguYWJzKGl0Lm54IC0gY3IudHJvbGxleVgpO1xuICAgICAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICAgIGJlc3QgPSBpdDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGJlc3QgJiYgYmVzdERpc3QgPCAwLjIyKSB7XG4gICAgICAgICAgYmVzdC5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgIGNyLmhlbGRJdGVtID0gYmVzdDtcbiAgICAgICAgICBjci50cm9sbGV5WCA9IGJlc3Qubng7XG4gICAgICAgICAgY3IuY2xhd09wZW4gPSAwLjA4O1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVBvcCgpO1xuICAgICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TdGFycyhjci50cm9sbGV5WCwgMC42MiwgMTQsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmNyYW5lTXNnID0gJyc7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3IuY2xhd09wZW4gPSAwLjEyO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUdlbnRsZVNoYWtlKCk7XG4gICAgICAgICAgdGhpcy5jcmFuZU1zZyA9ICdcdUQ4M0RcdURDQTEgXHUzMDRBXHUzMDU3XHUzMDQ0XHVGRjAxXHUzMDgyXHUzMDQ2XHUzMDQ0XHUzMDYxXHUzMDY5XHUzMEI0XHUzMERGXHUzMDZFXHUzMDQ2XHUzMDQ4XHUzMDY3XHUzMEFGXHUzMEVDXHUzMEZDXHUzMEYzXHUzMDkyXHUzMDRBXHUzMDhEXHUzMDU3XHUzMDY2XHUzMDdGXHUzMDg4XHUzMDQ2XHVGRjAxJztcbiAgICAgICAgfVxuICAgICAgICBjci5waGFzZSA9ICdsaWZ0JztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNyLnBoYXNlID09PSAnbGlmdCcpIHtcbiAgICAgIGNyLmRyb3BEZXB0aCA9IE1hdGgubWF4KDAsIGNyLmRyb3BEZXB0aCAtIGR0ICogMi4yKTtcbiAgICAgIGlmIChjci5kcm9wRGVwdGggPD0gMCkge1xuICAgICAgICBpZiAoY3IuaGVsZEl0ZW0pIHtcbiAgICAgICAgICBjci5waGFzZSA9ICdjaG9vc2UnO1xuICAgICAgICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckd1aWRlSnVtcCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNyLnBoYXNlID0gJ2FpbSc7XG4gICAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNyLnBoYXNlID09PSAnZGVsaXZlcicgJiYgY3IudGFyZ2V0Q2h1dGUpIHtcbiAgICAgIGNvbnN0IGRlc3RYID0gY3IudGFyZ2V0Q2h1dGUgPT09ICdidXJuYWJsZScgPyAwLjIyIDogMC43ODtcbiAgICAgIGNvbnN0IGRpZmYgPSBkZXN0WCAtIGNyLnRyb2xsZXlYO1xuICAgICAgY29uc3Qgc3RlcCA9IE1hdGguc2lnbihkaWZmKSAqIE1hdGgubWluKE1hdGguYWJzKGRpZmYpLCBkdCAqIDAuODUpO1xuICAgICAgY3IudHJvbGxleVggKz0gc3RlcDtcbiAgICAgIGlmIChNYXRoLmFicyhkZXN0WCAtIGNyLnRyb2xsZXlYKSA8IDAuMDEpIHtcbiAgICAgICAgY29uc3QgZGVzdCA9IGNyLnRhcmdldENodXRlO1xuICAgICAgICBjci5jbGF3T3BlbiA9IDAuODg7XG4gICAgICAgIGNyLmhlbGRJdGVtID0gbnVsbDtcbiAgICAgICAgY3IudGFyZ2V0Q2h1dGUgPSBudWxsO1xuICAgICAgICB0aGlzLmNyYW5lQ2F1Z2h0Q291bnQgKz0gMTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheU1hY2hpbmUoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyUHJvY2Vzc0VmZmVjdChkZXN0ID09PSAnYnVybmFibGUnID8gJ2luY2luZXJhdGUnIDogJ3JlY3ljbGUnKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zcGF3blN0YXJzKGRlc3RYLCAwLjQ1LCAyMCwgZGVzdCA9PT0gJ3Jlc291cmNlJyk7XG5cbiAgICAgICAgaWYgKHRoaXMuY3JhbmVDYXVnaHRDb3VudCA+PSB0aGlzLmNyYW5lVG90YWwpIHtcbiAgICAgICAgICBjci5waGFzZSA9ICdkb25lJztcbiAgICAgICAgICB0aGlzLmNyYW5lQ2xlYXJlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdtaW5pZ2FtZV9jcmFuZScpIHtcbiAgICAgICAgICAgICAgdGhpcy5zaG93TWluaUdhbWVDbGVhck1vZGFsKFxuICAgICAgICAgICAgICAgICdcdUQ4M0VcdURFOUQgXHUzMEFGXHUzMEVDXHUzMEZDXHUzMEYzXHUzMDgxXHUzMDQ0XHUzMDU4XHUzMDkzXHVGRjAxJyxcbiAgICAgICAgICAgICAgICAnNVx1MzA2NFx1MzA2RVx1MzBCNFx1MzBERlx1MzA5Mlx1MzBBRlx1MzBFQ1x1MzBGQ1x1MzBGM1x1MzA2N1x1MzA1OFx1MzA4N1x1MzA0Nlx1MzA1QVx1MzA2Qlx1MzA2NFx1MzA0Qlx1MzA5M1x1MzA2N1x1MzAwMTxydWJ5Plx1NkI2MzxydD5cdTMwNUZcdTMwNjA8L3J0PjwvcnVieT5cdTMwNTdcdTMwNDQ8cnVieT5cdTY1QkRcdThBMkQ8cnQ+XHUzMDU3XHUzMDVCXHUzMDY0PC9ydD48L3J1Ynk+XHUzMDc4XHUzMDZGXHUzMDUzXHUzMDc5XHUzMDVGXHUzMDZEXHVGRjAxPHJ1Ynk+XHU1MUU2XHU3NDA2XHU1ODM0PHJ0Plx1MzA1N1x1MzA4N1x1MzA4QVx1MzA1OFx1MzA4N1x1MzA0NjwvcnQ+PC9ydWJ5Plx1MzA2N1x1MzA4Mlx1NTkyN1x1MzA0RFx1MzA2QVx1MzBBRlx1MzBFQ1x1MzBGQ1x1MzBGM1x1MzA0Q1x1MzBCNFx1MzBERlx1MzA5Mlx1MzA3RVx1MzA1Q1x1MzA1Rlx1MzA4QVx1MzA2Rlx1MzA1M1x1MzA5M1x1MzA2MFx1MzA4QVx1MzA1N1x1MzA2Nlx1NTkyN1x1MzA0Qlx1MzA2NFx1MzA4NFx1MzA0Rlx1MzA1N1x1MzA2Nlx1MzA0NFx1MzA4Qlx1MzA4OFx1RkYwMScsXG4gICAgICAgICAgICAgICAgJ21pbmlnYW1lX2NyYW5lJ1xuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0sIDcwMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3IucGhhc2UgPSAnYWltJztcbiAgICAgICAgICB0aGlzLmNyYW5lTXNnID0gJ1x1RDgzQ1x1REYxRiBcdTMwQ0FcdTMwQTRcdTMwQjlcdTMwQURcdTMwRTNcdTMwQzNcdTMwQzFcdUZGMDFcdTMwNjRcdTMwNEVcdTMwNkVcdTMwQjRcdTMwREZcdTMwODJcdTMwNjRcdTMwNEJcdTMwN0VcdTMwNDhcdTMwODhcdTMwNDZcdUZGMDEnO1xuICAgICAgICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICAgICAgICAgIHRoaXMudHJpZ2dlckd1aWRlSnVtcCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDcmFuZUNodXRlQ2hvaWNlKGRlc3Q6IFNvcnRDYXRlZ29yeSk6IHZvaWQge1xuICAgIGNvbnN0IGNyID0gdGhpcy5yZW5kZXJlci5jcmFuZTtcbiAgICBpZiAoIWNyLmFjdGl2ZSB8fCBjci5waGFzZSAhPT0gJ2Nob29zZScgfHwgIWNyLmhlbGRJdGVtKSByZXR1cm47XG4gICAgaWYgKGNyLmhlbGRJdGVtLmNhdGVnb3J5ID09PSBkZXN0KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlQb3AoKTtcbiAgICAgIHRoaXMuY3JhbmVIaW50ID0gJyc7XG4gICAgICB0aGlzLmNyYW5lTXNnID0gJyc7XG4gICAgICBjci50YXJnZXRDaHV0ZSA9IGRlc3Q7XG4gICAgICBjci5waGFzZSA9ICdkZWxpdmVyJztcbiAgICAgIHRoaXMucmVuZGVyQ3VycmVudFNjcmVlbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHZW50bGVTaGFrZSgpO1xuICAgICAgY3Iud29iYmxlVGltZXIgPSAwLjQ1O1xuICAgICAgdGhpcy5jcmFuZUhpbnQgPVxuICAgICAgICBjci5oZWxkSXRlbS5jYXRlZ29yeSA9PT0gJ2J1cm5hYmxlJ1xuICAgICAgICAgID8gJ1x1RDgzRFx1REQyNSBcdTMwODJcdTMwODRcdTMwNTlcdTMwQjRcdTMwREZcdTMwNkZcdTMwMDFcdTMwNzJcdTMwNjBcdTMwOEFcdTMwNkU8c3Ryb25nPjxydWJ5Plx1NzEzQ1x1NTM3NFx1NzA4OTxydD5cdTMwNTdcdTMwODdcdTMwNDZcdTMwNERcdTMwODNcdTMwNEZcdTMwOEQ8L3J0PjwvcnVieT48L3N0cm9uZz5cdTMwNzhcdTMwNkZcdTMwNTNcdTMwOTNcdTMwNjdcdTMwN0ZcdTMwODhcdTMwNDZcdUZGMDEnXG4gICAgICAgICAgOiAnXHUyNjdCXHVGRTBGIDxydWJ5Plx1OENDN1x1NkU5MDxydD5cdTMwNTdcdTMwNTJcdTMwOTM8L3J0PjwvcnVieT5cdTMwQjRcdTMwREZcdTMwNkZcdTMwMDFcdTMwN0ZcdTMwNEVcdTMwNkU8c3Ryb25nPlx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQjwvc3Ryb25nPlx1MzA3OFx1MzA2Rlx1MzA1M1x1MzA5M1x1MzA2N1x1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMSc7XG4gICAgICB0aGlzLnJlbmRlckN1cnJlbnRTY3JlZW4oKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIE1JTkktR0FNRSBDOiBFQ08gUVVJWiBDT1JORVIgLS0tLS0tLS0tLVxuICBwcml2YXRlIHNldHVwRWNvUXVpeigpOiB2b2lkIHtcbiAgICB0aGlzLnF1aXpJbmRleCA9IDA7XG4gICAgdGhpcy5xdWl6UmVzb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnF1aXpGZWVkYmFjayA9ICcnO1xuICAgIHRoaXMucXVpekZpcnN0VHJ5Q29ycmVjdCA9IDA7XG4gICAgdGhpcy5xdWl6SGFkV3JvbmdPbkN1cnJlbnQgPSBmYWxzZTtcbiAgICB0aGlzLnF1aXpTdHJlYWsgPSAwO1xuICAgIHRoaXMucXVpelRyaWVkV3JvbmcuY2xlYXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRWNvUXVpeigpOiB2b2lkIHtcbiAgICBjb25zdCBxID0gRUNPX1FVSVpfUVVFU1RJT05TW3RoaXMucXVpekluZGV4XTtcbiAgICBjb25zdCB0b3RhbCA9IEVDT19RVUlaX1FVRVNUSU9OUy5sZW5ndGg7XG4gICAgaWYgKCFxKSByZXR1cm47XG5cbiAgICBjb25zdCBndWlkZU1zZyA9XG4gICAgICB0aGlzLnF1aXpGZWVkYmFjayB8fFxuICAgICAgJ1x1MzA4Mlx1MzA5M1x1MzA2MFx1MzA0NFx1MzA5Mlx1MzA4OFx1MzA5M1x1MzA2N1x1MzAwMVx1MzA1Qlx1MzA0NFx1MzA0Qlx1MzA0NFx1MzA2MFx1MzA2OFx1NjAxRFx1MzA0Nlx1MzBEQ1x1MzBCRlx1MzBGM1x1MzA5Mlx1MzBCRlx1MzBDM1x1MzBEN1x1MzA1N1x1MzA2Nlx1MzA2RFx1RkYwMVx1RkYwOFx1MzA3RVx1MzA2MVx1MzA0Q1x1MzA0OFx1MzA2Nlx1MzA4Mlx1MzA2QVx1MzA5M1x1MzA0Qlx1MzA0NFx1MzA2N1x1MzA4Mlx1MzA2MVx1MzA4N1x1MzA0Nlx1MzA1Qlx1MzA5M1x1MzA2N1x1MzA0RFx1MzA4Qlx1MzA4OFx1RkYwMVx1RkYwOSc7XG5cbiAgICBjb25zdCBwcm9ncmVzc0RvdHNIdG1sID0gRUNPX1FVSVpfUVVFU1RJT05TLm1hcCgoXywgaSkgPT4ge1xuICAgICAgY29uc3QgZG9uZSA9IGkgPCB0aGlzLnF1aXpJbmRleCB8fCAoaSA9PT0gdGhpcy5xdWl6SW5kZXggJiYgdGhpcy5xdWl6UmVzb2x2ZWQpO1xuICAgICAgY29uc3QgaXNDdXJyZW50ID0gaSA9PT0gdGhpcy5xdWl6SW5kZXggJiYgIXRoaXMucXVpelJlc29sdmVkO1xuICAgICAgY29uc3QgY2xzID0gZG9uZSA/ICdkb25lJyA6IGlzQ3VycmVudCA/ICdjdXJyZW50JyA6ICcnO1xuICAgICAgY29uc3Qgc3ltYm9sID0gZG9uZSA/ICdcdTI2MDUnIDogU3RyaW5nKGkgKyAxKTtcbiAgICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJxdWl6LWRvdCAke2Nsc31cIiB0aXRsZT1cIiR7aSArIDF9XHUzMDgyXHUzMDkzXHUzMDgxXCI+JHtzeW1ib2x9PC9zcGFuPmA7XG4gICAgfSkuam9pbignJyk7XG5cbiAgICB0aGlzLnVpTGF5ZXIuaW5uZXJIVE1MID0gYFxuICAgICAgJHt0aGlzLnJlbmRlclRvcEh1ZChgXHUyNzUzIFx1MzBBOFx1MzBCM1x1MzBBRlx1MzBBNFx1MzBCQSBcdTMwQjNcdTMwRkNcdTMwQ0FcdTMwRkNcdUZGMDgke3RoaXMucXVpekluZGV4ICsgMX0vJHt0b3RhbH1cdUZGMDlgKX1cbiAgICAgIDxkaXYgY2xhc3M9XCJxdWl6LXN0YWdlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1iYXJcIj5cbiAgICAgICAgICA8aW1nIGNsYXNzPVwiZ3VpZGUtbWluaVwiIHNyYz1cIiR7U1BSSVRFX1BBVEhTLmd1aWRlfVwiIGFsdD1cIlx1MzBBQ1x1MzBBNFx1MzBDOVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS10ZXh0XCI+JHtndWlkZU1zZ308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJxdWl6LWNhcmRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1wcm9ncmVzcy1yb3dcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJxdWl6LXByb2dyZXNzLWRvdHNcIiBhcmlhLWxhYmVsPVwiXHUzMDU3XHUzMDkzXHUzMDYxXHUzMDg3XHUzMDRGXCI+JHtwcm9ncmVzc0RvdHNIdG1sfTwvZGl2PlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgdGhpcy5xdWl6U3RyZWFrID49IDJcbiAgICAgICAgICAgICAgICA/IGA8c3BhbiBjbGFzcz1cInF1aXotc3RyZWFrLXBpbGxcIj5cdUQ4M0RcdUREMjUgJHt0aGlzLnF1aXpTdHJlYWt9XHUzMDhDXHUzMDkzXHUzMDVFXHUzMDRGIFx1MzA1Qlx1MzA0NFx1MzA0Qlx1MzA0NFx1RkYwMTwvc3Bhbj5gXG4gICAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgICAgfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJxdWl6LWhlYWRlci1yb3dcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJxdWl6LXNwcml0ZS1mcmFtZVwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3EuYmFkZ2VDb2xvcn0yMjsgYm9yZGVyLWNvbG9yOiR7cS5iYWRnZUNvbG9yfTtcIj5cbiAgICAgICAgICAgICAgPGltZyBjbGFzcz1cInF1aXotc3ByaXRlICR7dGhpcy5xdWl6UmVzb2x2ZWQgPyAnY2VsZWJyYXRlJyA6ICcnfVwiIHNyYz1cIiR7U1BSSVRFX1BBVEhTW3Euc3ByaXRlS2V5XX1cIiBhbHQ9XCJcIj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInF1aXotcS1jb2xcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJxdWl6LWJhZGdlXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7cS5iYWRnZUNvbG9yfTtcIj4ke3EuYmFkZ2V9PC9zcGFuPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1xdWVzdGlvblwiPiR7cS5xdWVzdGlvbkh0bWx9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1jaG9pY2VzLWNvbFwiPlxuICAgICAgICAgICAgJHtxLmNob2ljZXNcbiAgICAgICAgICAgICAgLm1hcCgoYywgaWR4KSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgbGV0dGVycyA9IFsnQScsICdCJywgJ0MnXTtcbiAgICAgICAgICAgICAgICBjb25zdCBwaWNrZWRDb3JyZWN0ID0gdGhpcy5xdWl6UmVzb2x2ZWQgJiYgYy5pc0NvcnJlY3Q7XG4gICAgICAgICAgICAgICAgY29uc3QgdHJpZWRXcm9uZyA9IHRoaXMucXVpelRyaWVkV3JvbmcuaGFzKGMuaWQpO1xuICAgICAgICAgICAgICAgIGNvbnN0IHN0YXRlQ2xzID0gcGlja2VkQ29ycmVjdCA/ICdjb3JyZWN0LXBpY2tlZCcgOiB0cmllZFdyb25nID8gJ3dyb25nLXRyaWVkJyA6ICcnO1xuICAgICAgICAgICAgICAgIGNvbnN0IGRpc2FibGVkQXR0ciA9IHRoaXMucXVpelJlc29sdmVkICYmICFjLmlzQ29ycmVjdCA/ICdkaXNhYmxlZCBzdHlsZT1cIm9wYWNpdHk6MC41MjtcIicgOiAnJztcbiAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cInF1aXotY2hvaWNlLWJ0biAke3N0YXRlQ2xzfVwiIGRhdGEtcXVpei1jaG9pY2U9XCIke2MuaWR9XCIgJHtkaXNhYmxlZEF0dHJ9PlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInF1aXotY2hvaWNlLWxldHRlclwiPiR7cGlja2VkQ29ycmVjdCA/ICdcdTI3MTMnIDogbGV0dGVyc1tpZHhdID8/IGlkeCArIDF9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInF1aXotY2hvaWNlLWxhYmVsXCI+JHtjLmxhYmVsSHRtbH08L3NwYW4+XG4gICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICBgO1xuICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAuam9pbignJyl9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgJHtcbiAgICAgICAgICAgIHRoaXMucXVpelJlc29sdmVkXG4gICAgICAgICAgICAgID8gYDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWdyZWVuXCIgZGF0YS1hY3Rpb249XCJxdWl6LW5leHRcIj5cbiAgICAgICAgICAgICAgICAgICR7dGhpcy5xdWl6SW5kZXggPCB0b3RhbCAtIDEgPyAnXHUzMDY0XHUzMDRFXHUzMDZFXHUzMDgyXHUzMDkzXHUzMDYwXHUzMDQ0XHUzMDc4IFx1Mjc5NCcgOiAnXHVEODNEXHVEQ0FFIFx1MzBERVx1MzBCOVx1MzBCRlx1MzBGQ1x1MzBCOVx1MzBCRlx1MzBGM1x1MzBEN1x1MzA5Mlx1MzA4Mlx1MzA4OVx1MzA0Nlx1RkYwMSd9XG4gICAgICAgICAgICAgICAgIDwvYnV0dG9uPmBcbiAgICAgICAgICAgICAgOiAnJ1xuICAgICAgICAgIH1cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtdW5pY2lwYWxpdHktbm90ZVwiPiR7TVVOSUNJUEFMSVRZX05PVElDRV9IVE1MfTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRWNvUXVpekNob2ljZShjaG9pY2VJZDogc3RyaW5nLCBidG46IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMucXVpelJlc29sdmVkKSByZXR1cm47XG4gICAgY29uc3QgcSA9IEVDT19RVUlaX1FVRVNUSU9OU1t0aGlzLnF1aXpJbmRleF07XG4gICAgaWYgKCFxKSByZXR1cm47XG4gICAgY29uc3QgcGlja2VkID0gcS5jaG9pY2VzLmZpbmQoKGMpID0+IGMuaWQgPT09IGNob2ljZUlkKTtcbiAgICBpZiAoIXBpY2tlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHBpY2tlZC5pc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMucXVpelJlc29sdmVkID0gdHJ1ZTtcbiAgICAgIGlmICghdGhpcy5xdWl6SGFkV3JvbmdPbkN1cnJlbnQpIHtcbiAgICAgICAgdGhpcy5xdWl6Rmlyc3RUcnlDb3JyZWN0ICs9IDE7XG4gICAgICAgIHRoaXMucXVpelN0cmVhayArPSAxO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5xdWl6U3RyZWFrID0gMDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2NvcmUgKz0gODAgKyAodGhpcy5xdWl6U3RyZWFrID49IDIgPyAyMCA6IDApO1xuICAgICAgaWYgKHRoaXMucXVpelN0cmVhayA+PSAzKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNvbWJvKHRoaXMucXVpelN0cmVhayk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQb3AoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TdGFycygwLjUsIDAuNDQsIHRoaXMucXVpelN0cmVhayA+PSAyID8gMjggOiAyMiwgdHJ1ZSk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAwLjUsXG4gICAgICAgIDAuMzQsXG4gICAgICAgIHRoaXMucXVpelN0cmVhayA+PSAyID8gYFx1RDgzQ1x1REYxRiAke3RoaXMucXVpelN0cmVha31cdTMwOENcdTMwOTNcdTMwNUVcdTMwNEZcdTMwNUJcdTMwNDRcdTMwNEJcdTMwNDRcdUZGMDFgIDogJ1x1MzA1Qlx1MzA0NFx1MzA0Qlx1MzA0NFx1RkYwMVx1MjcyOCcsXG4gICAgICAgICcjNGE4YTViJyxcbiAgICAgICAgMS4xNVxuICAgICAgKTtcbiAgICAgIHRoaXMucXVpekZlZWRiYWNrID0gcS5jb3JyZWN0RmVlZGJhY2tIdG1sO1xuICAgICAgdGhpcy5yZW5kZXJFY29RdWl6KCk7XG4gICAgICB0aGlzLmJpbmRVaUV2ZW50cygpO1xuICAgICAgdGhpcy50cmlnZ2VyR3VpZGVKdW1wKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucXVpekhhZFdyb25nT25DdXJyZW50ID0gdHJ1ZTtcbiAgICAgIHRoaXMucXVpelN0cmVhayA9IDA7XG4gICAgICB0aGlzLnF1aXpUcmllZFdyb25nLmFkZChjaG9pY2VJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHZW50bGVTaGFrZSgpO1xuICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nLXRyaWVkJyk7XG4gICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnc2hha2UnKTtcbiAgICAgIHZvaWQgYnRuLm9mZnNldFdpZHRoO1xuICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NoYWtlJyk7XG4gICAgICB0aGlzLnF1aXpGZWVkYmFjayA9IHEud3JvbmdIaW50SHRtbDtcbiAgICAgIGNvbnN0IGd1aWRlRWwgPSB0aGlzLnVpTGF5ZXIucXVlcnlTZWxlY3RvcignLmd1aWRlLXRleHQnKTtcbiAgICAgIGlmIChndWlkZUVsKSBndWlkZUVsLmlubmVySFRNTCA9IHRoaXMucXVpekZlZWRiYWNrO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlRWNvUXVpeigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIGlmICh0aGlzLnF1aXpJbmRleCA8IEVDT19RVUlaX1FVRVNUSU9OUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnF1aXpJbmRleCArPSAxO1xuICAgICAgdGhpcy5xdWl6UmVzb2x2ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucXVpekZlZWRiYWNrID0gJyc7XG4gICAgICB0aGlzLnF1aXpIYWRXcm9uZ09uQ3VycmVudCA9IGZhbHNlO1xuICAgICAgdGhpcy5xdWl6VHJpZWRXcm9uZy5jbGVhcigpO1xuICAgICAgdGhpcy5yZW5kZXJFY29RdWl6KCk7XG4gICAgICB0aGlzLmJpbmRVaUV2ZW50cygpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG93RWNvUXVpekNsZWFyTW9kYWwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dFY29RdWl6Q2xlYXJNb2RhbCgpOiB2b2lkIHtcbiAgICBjb25zdCB0b3RhbCA9IEVDT19RVUlaX1FVRVNUSU9OUy5sZW5ndGg7XG4gICAgdGhpcy5lY29RdWl6Q2xlYXJlZCA9IHRydWU7XG4gICAgdGhpcy5lY29RdWl6QmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5lY29RdWl6QmVzdFNjb3JlLCB0aGlzLnF1aXpGaXJzdFRyeUNvcnJlY3QpO1xuICAgIHRoaXMucGVyc2lzdCgpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5U3RhbXAoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlGYW5mYXJlKCk7XG4gICAgdGhpcy5yZW5kZXJlci5zcGF3bkNvbmZldHRpQnVyc3QoNjUpO1xuICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TdGFycygwLjUsIDAuMzYsIDI4LCB0cnVlKTtcblxuICAgIGNvbnN0IHJhbmtUZXh0ID1cbiAgICAgIHRoaXMucXVpekZpcnN0VHJ5Q29ycmVjdCA9PT0gdG90YWxcbiAgICAgICAgPyAnXHUyQjUwXHUyQjUwXHUyQjUwIFx1MzBEMVx1MzBGQ1x1MzBENVx1MzBBN1x1MzBBRlx1MzBDOFx1MzA2Rlx1MzA0Qlx1MzA1Qlx1RkYwMSdcbiAgICAgICAgOiB0aGlzLnF1aXpGaXJzdFRyeUNvcnJlY3QgPj0gTWF0aC5jZWlsKHRvdGFsICogMC43NSlcbiAgICAgICAgICA/ICdcdTJCNTBcdTJCNTAgXHUzMDU5XHUzMDU0XHUzMDQ0XHVGRjAxXHUzMEE4XHUzMEIzXHUzMEFGXHUzMEE0XHUzMEJBXHUzMDZGXHUzMDRCXHUzMDVCXHVGRjAxJ1xuICAgICAgICAgIDogJ1x1MkI1MCBcdTMwNUNcdTMwOTNcdTMwODJcdTMwOTNcdTMwQUZcdTMwRUFcdTMwQTJcdUZGMDFcdTMwNEFcdTMwODFcdTMwNjdcdTMwNjhcdTMwNDZcdUZGMDEnO1xuXG4gICAgdGhpcy5tb2RhbExheWVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWwgcXVpei1jbGVhci1tb2RhbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS10YWdcIiBzdHlsZT1cImJhY2tncm91bmQ6I2E4NjY4NDtcIj5cdUQ4M0RcdURDQUUgXHUzMDY4XHUzMDRGXHUzMDc5XHUzMDY0XHUzMEI5XHUzMEJGXHUzMEYzXHUzMEQ3IFx1MzBCMlx1MzBDM1x1MzBDOFx1RkYwMTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+XHVEODNDXHVERkM1IFx1MzBBOFx1MzBCM1x1MzBBRlx1MzBBNFx1MzBCQSBcdTMwREVcdTMwQjlcdTMwQkZcdTMwRkNcdUZGMDE8L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJxdWl6LW1hc3Rlci1zdGFtcC13cmFwXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1tYXN0ZXItc3RhbXBcIiBhcmlhLWxhYmVsPVwiXHUzMEE4XHUzMEIzXHUzMEFGXHUzMEE0XHUzMEJBIFx1MzBERVx1MzBCOVx1MzBCRlx1MzBGQ1x1MzBCOVx1MzBCRlx1MzBGM1x1MzBEN1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1tYXN0ZXItc3RhbXAtaWNvblwiPlx1RDgzQ1x1REZDNTwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicXVpei1tYXN0ZXItc3RhbXAtdGV4dFwiPlx1MzBBOFx1MzBCM1x1MzBBRlx1MzBBNFx1MzBCQTxicj5cdTMwREVcdTMwQjlcdTMwQkZcdTMwRkM8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBldC10YWxseS1ib3hcIiBzdHlsZT1cIm1hcmdpbi1ib3R0b206MDsgZmxleDoxOyBtaW4td2lkdGg6MjIwcHg7XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwZXQtdGFsbHktc3RhcnNcIiBzdHlsZT1cImZvbnQtc2l6ZTpjbGFtcCgxN3B4LDIuMXZ3LDIzcHgpO1wiPiR7cmFua1RleHR9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwZXQtdGFsbHktc2NvcmVcIj4xXHUzMDRCXHUzMDQ0XHUzMDgxXHUzMDVCXHUzMDQ0XHUzMDRCXHUzMDQ0XHVGRjFBPHN0cm9uZz4ke3RoaXMucXVpekZpcnN0VHJ5Q29ycmVjdH0vJHt0b3RhbH0gXHUzMDgyXHUzMDkzPC9zdHJvbmc+PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaG9pY2UtZGVzY1wiPlx1MzBCOVx1MzBCRlx1MzBGM1x1MzBEN1x1MzA2MVx1MzA4N1x1MzA0Nlx1MzA2QiBcdTMwNjhcdTMwNEZcdTMwNzlcdTMwNjRcdTMwQjlcdTMwQkZcdTMwRjNcdTMwRDdcdTMwNENcdTMwNzVcdTMwNDhcdTMwNUZcdTMwODhcdUZGMDE8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwiZ3VpZGUtdGV4dFwiIHN0eWxlPVwibWFyZ2luOjA7XCI+XG4gICAgICAgICAgICBcdTMwQjRcdTMwREZcdTMwNkU8cnVieT5cdTUyMDZcdTUyMjU8cnQ+XHUzMDc2XHUzMDkzXHUzMDc5XHUzMDY0PC9ydD48L3J1Ynk+XHUzMDg0NFJcdTMwMDE8cnVieT5cdTUxRTZcdTc0MDZcdTU4MzQ8cnQ+XHUzMDU3XHUzMDg3XHUzMDhBXHUzMDU4XHUzMDg3XHUzMDQ2PC9ydD48L3J1Ynk+XHUzMDZFXHUzMDU3XHUzMDRGXHUzMDdGXHUzMDkyXHUzMDVGXHUzMDRGXHUzMDU1XHUzMDkzXHUzMDdFXHUzMDZBXHUzMDc5XHUzMDVGXHUzMDZEXHVGRjAxXHUzMDRBXHUzMDQ2XHUzMDYxXHUzMDY3XHUzMDgyXHUzMDVDXHUzMDcyPHJ1Ynk+XHU1QjlGXHU4REY1PHJ0Plx1MzA1OFx1MzA2M1x1MzA1Qlx1MzA5MzwvcnQ+PC9ydWJ5Plx1MzA1N1x1MzA2Nlx1MzA3Rlx1MzA4OFx1MzA0Nlx1RkYwMVxuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibXVuaWNpcGFsaXR5LW5vdGVcIj4ke01VTklDSVBBTElUWV9OT1RJQ0VfSFRNTH08L2Rpdj5cbiAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyBnYXA6MTJweDsgZmxleC13cmFwOndyYXA7IGp1c3RpZnktY29udGVudDpjZW50ZXI7XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1ncmVlblwiIGlkPVwiZXEtcmVwbGF5XCI+XHVEODNEXHVERDA0IFx1MzA4Mlx1MzA0Nlx1MzA0NFx1MzA2MVx1MzA2OVx1MzA2MVx1MzA4N1x1MzA0Nlx1MzA1Qlx1MzA5MzwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4teWVsbG93XCIgaWQ9XCJlcS1odWJcIj5cdUQ4M0RcdURERkFcdUZFMEYgXHUzMERFXHUzMEMzXHUzMEQ3XHUzMDc4XHUzMDgyXHUzMDY5XHUzMDhCPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ29Ub1NjcmVlbignZWNvX3F1aXonKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXEtaHViJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ29Ub1NjcmVlbignaHViJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dNaW5pR2FtZUNsZWFyTW9kYWwodGl0bGVIdG1sOiBzdHJpbmcsIGJvZHlIdG1sOiBzdHJpbmcsIHJlcGxheVNjcmVlbjogU2NyZWVuSWQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlGYW5mYXJlKCk7XG4gICAgdGhpcy5yZW5kZXJlci5zcGF3bkNvbmZldHRpQnVyc3QoNTApO1xuICAgIHRoaXMubW9kYWxMYXllci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXBhbmVsXCIgc3R5bGU9XCJtYXgtd2lkdGg6NjAwcHg7XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXRhZ1wiIHN0eWxlPVwiYmFja2dyb3VuZDp2YXIoLS1ncmVlbi1tYWluKTtcIj5cdUQ4M0NcdURGODkgXHUzMERGXHUzMENCXHUzMEIyXHUzMEZDXHUzMEUwIFx1MzBBRlx1MzBFQVx1MzBBMlx1RkYwMTwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+JHt0aXRsZUh0bWx9PC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cImd1aWRlLXRleHRcIiBzdHlsZT1cIm1hcmdpbjowO1wiPiR7Ym9keUh0bWx9PC9wPlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGdhcDoxMnB4OyBmbGV4LXdyYXA6d3JhcDsganVzdGlmeS1jb250ZW50OmNlbnRlcjtcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLWdyZWVuIGJ0bi1sZ1wiIGlkPVwibWctcmVwbGF5XCI+XHVEODNEXHVERDA0IFx1MzA4Mlx1MzA0Nlx1MzA0NFx1MzA2MVx1MzA2OVx1MzA0Mlx1MzA1RFx1MzA3NjwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4teWVsbG93XCIgaWQ9XCJtZy1odWJcIj5cdUQ4M0RcdURERkFcdUZFMEYgXHUzMERFXHUzMEMzXHUzMEQ3XHUzMDc4XHUzMDgyXHUzMDY5XHUzMDhCPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWctcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuZ29Ub1NjcmVlbihyZXBsYXlTY3JlZW4pO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZy1odWInKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5nb1RvU2NyZWVuKCdodWInKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gTU9EQUxTOiBTVEFNUFMsIDRSIENBUkRTICYgXHU1REU1XHU0RjVDXHUzMDVBXHUzMDRCXHUzMDkzIC0tLS0tLS0tLS1cbiAgcHJpdmF0ZSBvcGVuQ3JhZnRCb29rTW9kYWwoc2VsZWN0ZWRJZD86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBzZWxlY3RlZElkID8gQ1JBRlRfSURFQVMuZmluZCgoYykgPT4gYy5pZCA9PT0gc2VsZWN0ZWRJZCkgOiB1bmRlZmluZWQ7XG5cbiAgICBpZiAoc2VsZWN0ZWQpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBDQVJEU180Ui5maW5kKChjKSA9PiBjLmlkID09PSBzZWxlY3RlZC5jYXJkSWQpITtcbiAgICAgIGNvbnN0IG93bmVkID0gdGhpcy5jYXJkcy5oYXMoY2FyZC5pZCk7XG4gICAgICBjb25zdCBpc0ZhdiA9IHRoaXMuZmF2b3JpdGVDcmFmdHMuaGFzKHNlbGVjdGVkLmlkKTtcbiAgICAgIHRoaXMubW9kYWxMYXllci5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGRhdGEtY2xvc2UtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLXBhbmVsXCI+XG4gICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZGlzcGxheTpmbGV4OyB3aWR0aDoxMDAlOyBqdXN0aWZ5LWNvbnRlbnQ6c3BhY2UtYmV0d2VlbjsgYWxpZ24taXRlbXM6Y2VudGVyOyBnYXA6OHB4OyBmbGV4LXdyYXA6d3JhcDtcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4tc20gYnRuLXllbGxvd1wiIGRhdGEtY3JhZnQtYmFjaz1cInRydWVcIj5cdTJCMDVcdUZFMEYgXHUzMDQ0XHUzMDYxXHUzMDg5XHUzMDkzXHUzMDc4PC9idXR0b24+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY3JhZnQtdGFnXCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7Y2FyZC5jb2xvcn07IGZvbnQtc2l6ZToxM3B4OyBwYWRkaW5nOjRweCAxMnB4O1wiPlxuICAgICAgICAgICAgICAgICR7b3duZWQgPyAnXHVEODNDXHVERjFGJyA6ICdcdUQ4M0NcdURDQ0YnfSAke2NhcmQuZW59XHVGRjA4JHtjYXJkLmthbmF9XHVGRjA5XG4gICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNyYWZ0LWRldGFpbC1ib3hcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNyYWZ0LWRldGFpbC1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgICA8aW1nIGNsYXNzPVwiY3JhZnQtY2FyZC1pbWdcIiBzdHlsZT1cImhlaWdodDo4OHB4O1wiIHNyYz1cIiR7U1BSSVRFX1BBVEhTW3NlbGVjdGVkLnNwcml0ZUtleV19XCIgYWx0PVwiXCI+XG4gICAgICAgICAgICAgICAgPGRpdiBzdHlsZT1cImZsZXg6MTsgbWluLXdpZHRoOjIwMHB4O1wiPlxuICAgICAgICAgICAgICAgICAgPGgyIGNsYXNzPVwibW9kYWwtdGl0bGVcIiBzdHlsZT1cInRleHQtYWxpZ246bGVmdDsgZm9udC1zaXplOmNsYW1wKDE4cHgsMi40dncsMjZweCk7XCI+XG4gICAgICAgICAgICAgICAgICAgICR7c2VsZWN0ZWQuaWNvbn0gJHtzZWxlY3RlZC50aXRsZUh0bWx9XG4gICAgICAgICAgICAgICAgICA8L2gyPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNob2ljZS1kZXNjXCI+JHtzZWxlY3RlZC5zdWJ0aXRsZUh0bWx9XHVGRjA4JHtzZWxlY3RlZC5kaWZmaWN1bHR5fVx1RkYwOTwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICA8aDMgY2xhc3M9XCJjcmFmdC1zZWN0aW9uLXRpdGxlXCI+XHVEODNFXHVEREZBIFx1MzA4OFx1MzA0Nlx1MzA0NFx1MzA1OVx1MzA4Qlx1MzA4Mlx1MzA2RVx1RkYwOFx1MzA1Nlx1MzA0NFx1MzA4QVx1MzA4N1x1MzA0Nlx1RkYwOTwvaDM+XG4gICAgICAgICAgICAgICAgPHVsIGNsYXNzPVwiY3JhZnQtbGlzdFwiPlxuICAgICAgICAgICAgICAgICAgJHtzZWxlY3RlZC5tYXRlcmlhbHNIdG1sLm1hcCgobSkgPT4gYDxsaT4ke219PC9saT5gKS5qb2luKCcnKX1cbiAgICAgICAgICAgICAgICA8L3VsPlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICA8aDMgY2xhc3M9XCJjcmFmdC1zZWN0aW9uLXRpdGxlXCI+XHUyNzAyXHVGRTBGIFx1MzA2NFx1MzA0Rlx1MzA4QVx1MzA0Qlx1MzA1RjwvaDM+XG4gICAgICAgICAgICAgICAgPG9sIGNsYXNzPVwiY3JhZnQtbGlzdFwiPlxuICAgICAgICAgICAgICAgICAgJHtzZWxlY3RlZC5zdGVwc0h0bWwubWFwKChzKSA9PiBgPGxpPiR7c308L2xpPmApLmpvaW4oJycpfVxuICAgICAgICAgICAgICAgIDwvb2w+XG4gICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3JhZnQtc2FmZXR5LWJveFwiPlx1MjZBMFx1RkUwRiA8c3Ryb25nPlx1MzA0Mlx1MzA5M1x1MzA1Q1x1MzA5M1x1MzBERFx1MzBBNFx1MzBGM1x1MzBDOFx1RkYxQTwvc3Ryb25nPiAke3NlbGVjdGVkLnNhZmV0eVRpcEh0bWx9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdW5pY2lwYWxpdHktbm90ZVwiIHN0eWxlPVwid2lkdGg6MTAwJTtcIj5cdUQ4M0NcdURGMzEgJHtzZWxlY3RlZC5lY29Qb2ludEh0bWx9PC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGdhcDoxMHB4OyBmbGV4LXdyYXA6d3JhcDsganVzdGlmeS1jb250ZW50OmNlbnRlcjtcIj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biAke2lzRmF2ID8gJ2J0bi1vcmFuZ2UnIDogJ2J0bi1ncmVlbid9XCIgZGF0YS1jcmFmdC1mYXY9XCIke3NlbGVjdGVkLmlkfVwiPlxuICAgICAgICAgICAgICAgICR7aXNGYXYgPyAnXHUyNzY0XHVGRTBGIFx1MzA2NFx1MzA0Rlx1MzA2M1x1MzA2Nlx1MzA3Rlx1MzA1Rlx1MzA0NFx1MzBFQVx1MzBCOVx1MzBDOFx1MzA1QVx1MzA3Rlx1RkYwMScgOiAnXHVEODNFXHVERDBEIFx1MzA2NFx1MzA0Rlx1MzA2M1x1MzA2Nlx1MzA3Rlx1MzA1Rlx1MzA0NFx1RkYwMSd9XG4gICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi15ZWxsb3dcIiBkYXRhLWNsb3NlLW1vZGFsPVwidHJ1ZVwiPlx1MzA2OFx1MzA1OFx1MzA4QjwvYnV0dG9uPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb2RhbExheWVyLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWJhY2tkcm9wXCIgZGF0YS1jbG9zZS1tb2RhbD1cInRydWVcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWxcIj5cbiAgICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+XHUyNzAyXHVGRTBGIFx1MzA0QVx1MzA0Nlx1MzA2MVx1MzBFQVx1MzBCNVx1MzBBNFx1MzBBRlx1MzBFQjxydWJ5Plx1NURFNVx1NEY1QzxydD5cdTMwNTNcdTMwNDZcdTMwNTVcdTMwNEY8L3J0PjwvcnVieT5cdTMwNUFcdTMwNEJcdTMwOTM8L2gyPlxuICAgICAgICAgICAgPHAgY2xhc3M9XCJjaG9pY2UtZGVzY1wiIHN0eWxlPVwibWFyZ2luOjA7XCI+XG4gICAgICAgICAgICAgIFx1MzA0Mlx1MzA2NFx1MzA4MVx1MzA1RjRSXHUzMEFCXHUzMEZDXHUzMEM5XHUzMDg0PHJ1Ynk+XHU3QTdBPHJ0Plx1MzA0MjwvcnQ+PC9ydWJ5Plx1MzA0RDxydWJ5Plx1NUJCOVx1NTY2ODxydD5cdTMwODhcdTMwNDZcdTMwNEQ8L3J0PjwvcnVieT5cdTMwOTJcdTMwNjRcdTMwNEJcdTMwNjNcdTMwNjZcdTMwMDFcdTMwNEFcdTMwNDZcdTMwNjFcdTMwNjdcdTMwNjdcdTMwNERcdTMwOEI8cnVieT5cdTVERTVcdTRGNUM8cnQ+XHUzMDUzXHUzMDQ2XHUzMDU1XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDkyXHUzMDQ4XHUzMDg5XHUzMDkzXHUzMDY3XHUzMDdGXHUzMDY2XHUzMDZEXHVGRjAxXG4gICAgICAgICAgICA8L3A+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY3JhZnQtZ3JpZFwiPlxuICAgICAgICAgICAgICAke0NSQUZUX0lERUFTLm1hcCgoY3JhZnQpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBjYXJkID0gQ0FSRFNfNFIuZmluZCgoYykgPT4gYy5pZCA9PT0gY3JhZnQuY2FyZElkKSE7XG4gICAgICAgICAgICAgICAgY29uc3Qgb3duZWQgPSB0aGlzLmNhcmRzLmhhcyhjYXJkLmlkKTtcbiAgICAgICAgICAgICAgICBjb25zdCBpc0ZhdiA9IHRoaXMuZmF2b3JpdGVDcmFmdHMuaGFzKGNyYWZ0LmlkKTtcbiAgICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImNyYWZ0LWNhcmRcIiBkYXRhLWNyYWZ0LW9wZW49XCIke2NyYWZ0LmlkfVwiPlxuICAgICAgICAgICAgICAgICAgICAke2lzRmF2ID8gYDxzcGFuIGNsYXNzPVwiY3JhZnQtZmF2LWJhZGdlXCI+XHUyNzY0XHVGRTBGIFx1MzA0RFx1MzA2Qlx1MzA2QVx1MzA4Qjwvc3Bhbj5gIDogJyd9XG4gICAgICAgICAgICAgICAgICAgIDxpbWcgY2xhc3M9XCJjcmFmdC1jYXJkLWltZ1wiIHNyYz1cIiR7U1BSSVRFX1BBVEhTW2NyYWZ0LnNwcml0ZUtleV19XCIgYWx0PVwiXCI+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjcmFmdC1jYXJkLXRpdGxlXCI+JHtjcmFmdC5pY29ufSAke2NyYWZ0LnRpdGxlSHRtbH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNyYWZ0LWNhcmQtc3ViXCI+JHtjcmFmdC5zdWJ0aXRsZUh0bWx9PC9kaXY+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjcmFmdC1iYWRnZXMtcm93XCI+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjcmFmdC10YWdcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjYXJkLmNvbG9yfTtcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgICR7b3duZWQgPyAnXHVEODNDXHVERjFGICcgOiAnJ30ke2NhcmQua2FuYX1cbiAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjcmFmdC10YWdcIiBzdHlsZT1cImJhY2tncm91bmQ6IzdlNzA2MztcIj4ke2NyYWZ0LmRpZmZpY3VsdHl9PC9zcGFuPlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi15ZWxsb3dcIiBkYXRhLWNsb3NlLW1vZGFsPVwidHJ1ZVwiPlx1MzA2OFx1MzA1OFx1MzA4QjwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgfVxuXG4gICAgdGhpcy5iaW5kTW9kYWxFdmVudHMoKTtcbiAgICB0aGlzLm1vZGFsTGF5ZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWNyYWZ0LW9wZW5dJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLm9wZW5DcmFmdEJvb2tNb2RhbChlbC5kYXRhc2V0LmNyYWZ0T3Blbik7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsTGF5ZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLWNyYWZ0LWJhY2tdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLm9wZW5DcmFmdEJvb2tNb2RhbCgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbExheWVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1jcmFmdC1mYXZdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBjaWQgPSBlbC5kYXRhc2V0LmNyYWZ0RmF2ITtcbiAgICAgICAgaWYgKHRoaXMuZmF2b3JpdGVDcmFmdHMuaGFzKGNpZCkpIHtcbiAgICAgICAgICB0aGlzLmZhdm9yaXRlQ3JhZnRzLmRlbGV0ZShjaWQpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5mYXZvcml0ZUNyYWZ0cy5hZGQoY2lkKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQb3AoKTtcbiAgICAgICAgICB0aGlzLnJlbmRlcmVyLnNwYXduU3RhcnMoMC41LCAwLjUsIDE2LCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgICAgdGhpcy5vcGVuQ3JhZnRCb29rTW9kYWwoY2lkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU3RhbXBzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBjb25zdCBxdWl6VG90YWwgPSBFQ09fUVVJWl9RVUVTVElPTlMubGVuZ3RoO1xuICAgIHRoaXMubW9kYWxMYXllci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIiBkYXRhLWNsb3NlLW1vZGFsPVwidHJ1ZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtcGFuZWxcIj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJtb2RhbC10aXRsZVwiPlx1RDgzRFx1RENBRSBcdTMwREZcdTMwQzNcdTMwQjdcdTMwRTdcdTMwRjNcdTMwQjlcdTMwQkZcdTMwRjNcdTMwRDdcdTMwNjFcdTMwODdcdTMwNDZcdUZGMDgke3RoaXMuc3RhbXBzLnNpemV9LzVcdUZGMDk8L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFtcHMtcm93XCI+XG4gICAgICAgICAgICAke01JU1NJT05TLm1hcCgobSkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBlYXJuZWQgPSB0aGlzLnN0YW1wcy5oYXMobS5pZCk7XG4gICAgICAgICAgICAgIHJldHVybiBgXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YW1wLXNsb3QgJHtlYXJuZWQgPyAnZWFybmVkJyA6ICcnfVwiPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YW1wLWNpcmNsZVwiPiR7ZWFybmVkID8gJ1x1RDgzRFx1RENBRScgOiAnXHVGRjFGJ308L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTNweDsgZm9udC13ZWlnaHQ6OTAwO1wiPlx1MzBERlx1MzBDM1x1MzBCN1x1MzBFN1x1MzBGMyR7bS5pZH08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTJweDsgY29sb3I6dmFyKC0taW5rLXNvZnQpO1wiPiR7bS50aXRsZUh0bWx9PC9kaXY+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgIGA7XG4gICAgICAgICAgICB9KS5qb2luKCcnKX1cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGFtcC1zbG90IHNwZWNpYWwtc3RhbXAgJHt0aGlzLmVjb1F1aXpDbGVhcmVkID8gJ2Vhcm5lZCcgOiAnJ31cIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YW1wLWNpcmNsZVwiPiR7dGhpcy5lY29RdWl6Q2xlYXJlZCA/ICdcdUQ4M0NcdURGQzUnIDogJ1x1Mjc1Myd9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXNpemU6MTNweDsgZm9udC13ZWlnaHQ6OTAwO1wiPlx1MzA2OFx1MzA0Rlx1MzA3OVx1MzA2NDwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7IGNvbG9yOnZhcigtLWluay1zb2Z0KTsgbGluZS1oZWlnaHQ6MS4zNTtcIj5cbiAgICAgICAgICAgICAgICAke1xuICAgICAgICAgICAgICAgICAgdGhpcy5lY29RdWl6Q2xlYXJlZFxuICAgICAgICAgICAgICAgICAgICA/IGBcdTMwQThcdTMwQjNcdTMwQUZcdTMwQTRcdTMwQkE8YnI+XHUzMERFXHUzMEI5XHUzMEJGXHUzMEZDJHt0aGlzLmVjb1F1aXpCZXN0U2NvcmUgPiAwID8gYDxicj4oJHt0aGlzLmVjb1F1aXpCZXN0U2NvcmV9LyR7cXVpelRvdGFsfSlgIDogJyd9YFxuICAgICAgICAgICAgICAgICAgICA6ICdcdTMwQThcdTMwQjNcdTMwQUZcdTMwQTRcdTMwQkE8YnI+XHUzMEFGXHUzMEVBXHUzMEEyXHUzMDY3XHUzMEIyXHUzMEMzXHUzMEM4XHVGRjAxJ1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cImNob2ljZS1kZXNjXCIgc3R5bGU9XCJtYXJnaW46MDtcIj5cbiAgICAgICAgICAgIDVcdTMwNjRcdTMwNkVcdTMwQjlcdTMwQkZcdTMwRjNcdTMwRDdcdTMwOTJcdTMwNUNcdTMwOTNcdTMwNzZcdTMwNDJcdTMwNjRcdTMwODFcdTMwOEJcdTMwNjhcdTMwMDFcdTMwMENcdTMwQjRcdTMwREY8cnVieT5cdTUxRTZcdTc0MDY8cnQ+XHUzMDU3XHUzMDg3XHUzMDhBPC9ydD48L3J1Ynk+XHUzMERFXHUzMEI5XHUzMEJGXHUzMEZDXHUzMDBEXHUzMDZCXHUzMDZBXHUzMDhDXHUzMDhCXHUzMDg4XHVGRjAxXHUzMEE4XHUzMEIzXHUzMEFGXHUzMEE0XHUzMEJBXHUzMEFGXHUzMEVBXHUzMEEyXHUzMDY3PHN0cm9uZz5cdTMwNjhcdTMwNEZcdTMwNzlcdTMwNjRcdTMwQjlcdTMwQkZcdTMwRjNcdTMwRDc8L3N0cm9uZz5cdTMwODJcdTMwQjJcdTMwQzNcdTMwQzhcdUZGMDFcbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cImRpc3BsYXk6ZmxleDsgZ2FwOjEwcHg7IGZsZXgtd3JhcDp3cmFwOyBqdXN0aWZ5LWNvbnRlbnQ6Y2VudGVyO1wiPlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgIXRoaXMuZWNvUXVpekNsZWFyZWRcbiAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuIGJ0bi1ncmVlblwiIGlkPVwic3RhbXBzLXRvLXF1aXpcIj5cdTI3NTMgXHUzMEE4XHUzMEIzXHUzMEFGXHUzMEE0XHUzMEJBXHUzMDZCXHUzMDYxXHUzMDg3XHUzMDQ2XHUzMDVCXHUzMDkzXHVGRjAxPC9idXR0b24+YFxuICAgICAgICAgICAgICAgIDogJydcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLXllbGxvd1wiIGRhdGEtY2xvc2UtbW9kYWw9XCJ0cnVlXCI+XHUzMDY4XHUzMDU4XHUzMDhCPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgICB0aGlzLmJpbmRNb2RhbEV2ZW50cygpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFtcHMtdG8tcXVpeicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmdvVG9TY3JlZW4oJ2Vjb19xdWl6Jyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5DYXJkc01vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5tb2RhbExheWVyLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1iYWNrZHJvcFwiIGRhdGEtY2xvc2UtbW9kYWw9XCJ0cnVlXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJtb2RhbC1wYW5lbFwiPlxuICAgICAgICAgIDxoMiBjbGFzcz1cIm1vZGFsLXRpdGxlXCI+XHVEODNDXHVEQ0NGIDRSXHUzMEFCXHUzMEZDXHUzMEM5XHUzMEIzXHUzMEVDXHUzMEFGXHUzMEI3XHUzMEU3XHUzMEYzXHVGRjA4JHt0aGlzLmNhcmRzLnNpemV9LzRcdUZGMDk8L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkcy00ci1ncmlkXCI+XG4gICAgICAgICAgICAke0NBUkRTXzRSLm1hcCgoY2FyZCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBvd25lZCA9IHRoaXMuY2FyZHMuaGFzKGNhcmQuaWQpO1xuICAgICAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLTRyICR7b3duZWQgPyAnJyA6ICdsb2NrZWQnfVwiPlxuICAgICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgICAgb3duZWRcbiAgICAgICAgICAgICAgICAgICAgICA/IGA8aW1nIGNsYXNzPVwiY2FyZC00ci1pbWdcIiBzcmM9XCIke1NQUklURV9QQVRIU1tjYXJkLnNwcml0ZUtleV19XCIgYWx0PVwiXCI+YFxuICAgICAgICAgICAgICAgICAgICAgIDogYDxkaXYgc3R5bGU9XCJoZWlnaHQ6NzZweDsgZGlzcGxheTpmbGV4OyBhbGlnbi1pdGVtczpjZW50ZXI7IGp1c3RpZnktY29udGVudDpjZW50ZXI7IGZvbnQtc2l6ZTozNnB4O1wiPlx1Mjc1MzwvZGl2PmBcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC00ci1lblwiIHN0eWxlPVwiYmFja2dyb3VuZDoke293bmVkID8gY2FyZC5jb2xvciA6ICcjOWI5Mzg4J307XCI+JHtjYXJkLmVufTwvc3Bhbj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLTRyLWphXCI+JHtjYXJkLmthbmF9XHVGRjFBJHtjYXJkLmFjdGlvbkh0bWx9PC9kaXY+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiY2FyZC00ci1kZXNjXCI+JHtvd25lZCA/IGNhcmQuZGVzY0h0bWwgOiAnXHUzMERGXHUzMEMzXHUzMEI3XHUzMEU3XHUzMEYzXHUzMDkyXHUzMEFGXHUzMEVBXHUzMEEyXHUzMDU3XHUzMDY2XHUzMEIyXHUzMEMzXHUzMEM4XHUzMDU3XHUzMDg4XHUzMDQ2XHVGRjAxJ308L2Rpdj5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgYDtcbiAgICAgICAgICAgIH0pLmpvaW4oJycpfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdW5pY2lwYWxpdHktbm90ZVwiPiR7Rk9VUl9SX1BSSU5DSVBMRV9IVE1MfTwvZGl2PlxuICAgICAgICAgIDxkaXYgc3R5bGU9XCJkaXNwbGF5OmZsZXg7IGdhcDoxMHB4OyBmbGV4LXdyYXA6d3JhcDsganVzdGlmeS1jb250ZW50OmNlbnRlcjtcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4gYnRuLW9yYW5nZVwiIGlkPVwiY2FyZHMtdG8tY3JhZnRzXCI+XHUyNzAyXHVGRTBGIDRSPHJ1Ynk+XHU1REU1XHU0RjVDPHJ0Plx1MzA1M1x1MzA0Nlx1MzA1NVx1MzA0RjwvcnQ+PC9ydWJ5Plx1MzA1QVx1MzA0Qlx1MzA5M1x1MzA5Mlx1MzA3Rlx1MzA4QjwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0biBidG4teWVsbG93XCIgZGF0YS1jbG9zZS1tb2RhbD1cInRydWVcIj5cdTMwNjhcdTMwNThcdTMwOEI8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMuYmluZE1vZGFsRXZlbnRzKCk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcmRzLXRvLWNyYWZ0cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3BlbkNyYWZ0Qm9va01vZGFsKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbExheWVyLmlubmVySFRNTCA9ICcnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kTW9kYWxFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbExheWVyLnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLWNsb3NlLW1vZGFsXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLnRhcmdldCA9PT0gZWwgfHwgZWwudGFnTmFtZSA9PT0gJ0JVVFRPTicpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFVpRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMudWlMYXllci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtYWN0aW9uXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgYWN0ID0gZWwuZGF0YXNldC5hY3Rpb247XG4gICAgICAgIGlmIChhY3QgPT09ICdzdGFydC1nYW1lJykge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUZhbmZhcmUoKTtcbiAgICAgICAgICB0aGlzLmdvVG9TY3JlZW4oJ2h1YicpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdCA9PT0gJ2dvLWh1YicpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuZ29Ub1NjcmVlbignaHViJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0ID09PSAnZ28tZ29hbCcpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuZ29Ub1NjcmVlbignZ29hbCcpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdCA9PT0gJ2dvLXBldC1wcmVwJykge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5nb1RvU2NyZWVuKCdtaW5pZ2FtZV9wZXQnKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3QgPT09ICdnby1jcmFuZScpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuZ29Ub1NjcmVlbignbWluaWdhbWVfY3JhbmUnKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3QgPT09ICdnby1lY28tcXVpeicpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuZ29Ub1NjcmVlbignZWNvX3F1aXonKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3QgPT09ICdxdWl6LW5leHQnKSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlRWNvUXVpeigpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdCA9PT0gJ3BldC1hY3Rpb24nKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVQZXRQcmVwQWN0aW9uKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0ID09PSAnY3JhbmUtZHJvcCcpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJDcmFuZURyb3AoKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3QgPT09ICdvcGVuLXN0YW1wcycpIHtcbiAgICAgICAgICB0aGlzLm9wZW5TdGFtcHNNb2RhbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdCA9PT0gJ29wZW4tY2FyZHMnKSB7XG4gICAgICAgICAgdGhpcy5vcGVuQ2FyZHNNb2RhbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdCA9PT0gJ29wZW4tY3JhZnRzJykge1xuICAgICAgICAgIHRoaXMub3BlbkNyYWZ0Qm9va01vZGFsKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0ID09PSAndG9nZ2xlLW11dGUnKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0ID09PSAnbTEtbmV4dCcpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIGlmICh0aGlzLm0xU3RlcCA9PT0gMCkge1xuICAgICAgICAgICAgdGhpcy5tMVN0ZXAgPSAxO1xuICAgICAgICAgICAgdGhpcy5tMVJlc29sdmVkID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLm0xRmVlZGJhY2sgPSAnJztcbiAgICAgICAgICAgIHRoaXMucmVuZGVyTWlzc2lvbjEoKTtcbiAgICAgICAgICAgIHRoaXMuYmluZFVpRXZlbnRzKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKFxuICAgICAgICAgICAgICAxLFxuICAgICAgICAgICAgICBbJ3JlZnVzZScsICdyZWR1Y2UnXSxcbiAgICAgICAgICAgICAgJ1x1MzA0NFx1MzA4OVx1MzA2QVx1MzA0NFx1MzA4Mlx1MzA2RVx1MzA5MjxydWJ5Plx1NjVBRDxydD5cdTMwNTNcdTMwNjhcdTMwOEY8L3J0PjwvcnVieT5cdTMwOEJcdTMwMENcdTMwRUFcdTMwRDVcdTMwRTVcdTMwRkNcdTMwQkFcdTMwMERcdTMwNjhcdTMwMDFcdTMwQjRcdTMwREZcdTMwOTI8cnVieT5cdTZFMUI8cnQ+XHUzMDc4PC9ydD48L3J1Ynk+XHUzMDg5XHUzMDU5XHUzMDBDXHUzMEVBXHUzMEM3XHUzMEU1XHUzMEZDXHUzMEI5XHUzMDBEXHUzMDkyXHUzMDdFXHUzMDZBXHUzMDkzXHUzMDYwXHUzMDg4XHVGRjAxJ1xuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoYWN0ID09PSAnbTItbmV4dCcpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIGlmICh0aGlzLm0yU3RlcCA8IDIpIHtcbiAgICAgICAgICAgIHRoaXMubTJTdGVwICs9IDE7XG4gICAgICAgICAgICB0aGlzLm0yVHJhbnNmb3JtZWQgPSBmYWxzZTtcbiAgICAgICAgICAgIHRoaXMubTJGZWVkYmFjayA9ICcnO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXJNaXNzaW9uMigpO1xuICAgICAgICAgICAgdGhpcy5iaW5kVWlFdmVudHMoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5jb21wbGV0ZU1pc3Npb24oXG4gICAgICAgICAgICAgIDIsXG4gICAgICAgICAgICAgIFsncmV1c2UnXSxcbiAgICAgICAgICAgICAgJ1x1MzA3RVx1MzA2MDxydWJ5Plx1NEY3RjxydD5cdTMwNjRcdTMwNEI8L3J0PjwvcnVieT5cdTMwNDhcdTMwOEJcdTMwODJcdTMwNkVcdTMwOTI8cnVieT5cdTdFNzA8cnQ+XHUzMDRGPC9ydD48L3J1Ynk+XHUzMDhBPHJ1Ynk+XHU4RkQ0PHJ0Plx1MzA0Qlx1MzA0ODwvcnQ+PC9ydWJ5Plx1MzA1NzxydWJ5Plx1NkQzQlx1NzUyODxydD5cdTMwNEJcdTMwNjRcdTMwODhcdTMwNDY8L3J0PjwvcnVieT5cdTMwNTlcdTMwOEJcdTMwMENcdTMwRUFcdTMwRTZcdTMwRkNcdTMwQjlcdTMwMERcdTMwOTJcdTMwN0VcdTMwNkFcdTMwOTNcdTMwNjBcdTMwODhcdUZGMDEnXG4gICAgICAgICAgICApO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChhY3QgPT09ICdyZXNldC1hbGwnKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnN0YW1wcy5jbGVhcigpO1xuICAgICAgICAgIHRoaXMuY2FyZHMuY2xlYXIoKTtcbiAgICAgICAgICB0aGlzLmRpc2NvdmVyaWVzLmNsZWFyKCk7XG4gICAgICAgICAgdGhpcy5mYXZvcml0ZUNyYWZ0cy5jbGVhcigpO1xuICAgICAgICAgIHRoaXMucGV0UHJlcENsZWFyZWQgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmNyYW5lQ2xlYXJlZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZWNvUXVpekNsZWFyZWQgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmVjb1F1aXpCZXN0U2NvcmUgPSAwO1xuICAgICAgICAgIHRoaXMuYWxsNFJDZWxlYnJhdGVkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5zY29yZSA9IDA7XG4gICAgICAgICAgdGhpcy5tYXhDb21ibyA9IDA7XG4gICAgICAgICAgdGhpcy5zb3J0ZWRUb3RhbCA9IDA7XG4gICAgICAgICAgdGhpcy5wZXJzaXN0KCk7XG4gICAgICAgICAgdGhpcy5nb1RvU2NyZWVuKCdodWInKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpTGF5ZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLW1pc3Npb25dJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBjb25zdCBpZCA9IE51bWJlcihlbC5kYXRhc2V0Lm1pc3Npb24pIGFzIE1pc3Npb25JZDtcbiAgICAgICAgdGhpcy5nb1RvU2NyZWVuKGBtaXNzaW9uJHtpZH1gIGFzIFNjcmVlbklkKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aUxheWVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1ob3RzcG90XScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgaGlkID0gZWwuZGF0YXNldC5ob3RzcG90ITtcbiAgICAgICAgY29uc3Qgc3BvdCA9IEZBQ0lMSVRZX0hPVFNQT1RTLmZpbmQoKGgpID0+IGguaWQgPT09IGhpZCk7XG4gICAgICAgIGlmICghc3BvdCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlEaXNjb3ZlcigpO1xuICAgICAgICB0aGlzLmRpc2NvdmVyaWVzLmFkZChoaWQpO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDMwO1xuICAgICAgICB0aGlzLnBlcnNpc3QoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJlci50cmlnZ2VySG90c3BvdEVmZmVjdChoaWQsIHNwb3QueFBjdCAvIDEwMCwgc3BvdC55UGN0IC8gMTAwKTtcbiAgICAgICAgdGhpcy5hY3RpdmVEaXNjb3ZlcnlIdG1sID0gc3BvdC5mYWN0SHRtbDtcbiAgICAgICAgdGhpcy5yZW5kZXJDdXJyZW50U2NyZWVuKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlckd1aWRlSnVtcCgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpTGF5ZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLW0xXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5oYW5kbGVNaXNzaW9uMUNob2ljZShlbC5kYXRhc2V0Lm0xISwgZWwpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpTGF5ZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLW0yXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5oYW5kbGVNaXNzaW9uMkNob2ljZShlbC5kYXRhc2V0Lm0yISwgZWwpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpTGF5ZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXNvcnRdJykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmhhbmRsZVNvcnRDaG9pY2UoZWwuZGF0YXNldC5zb3J0IGFzIFNvcnRDYXRlZ29yeSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlMYXllci5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtcHJvY2Vzc10nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlUHJvY2Vzc0Nob2ljZShlbC5kYXRhc2V0LnByb2Nlc3MgYXMgU29ydENhdGVnb3J5KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aUxheWVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1jcmFuZS1jaHV0ZV0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlQ3JhbmVDaHV0ZUNob2ljZShlbC5kYXRhc2V0LmNyYW5lQ2h1dGUgYXMgU29ydENhdGVnb3J5KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy51aUxheWVyLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1xdWl6LWNob2ljZV0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlRWNvUXVpekNob2ljZShlbC5kYXRhc2V0LnF1aXpDaG9pY2UhLCBlbCk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IEVjb0FkdmVudHVyZUdhbWUoKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFBTyxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNoQixNQUEyQjtBQUFBLElBQzNCLFdBQW9DO0FBQUEsSUFDcEMsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBQ1gsYUFBYTtBQUFBLElBRWQsVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBUyxPQUFzQjtBQUNwQyxXQUFLLFFBQVE7QUFDYixVQUFJLEtBQUssVUFBVTtBQUNqQixhQUFLLFNBQVMsUUFBUTtBQUN0QixZQUFJLENBQUMsU0FBUyxLQUFLLFlBQVksS0FBSyxTQUFTLFFBQVE7QUFDbkQsZUFBSyxTQUFTLEtBQUssRUFBRSxNQUFNLE1BQU07QUFBQSxVQUFDLENBQUM7QUFBQSxRQUNyQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFzQjtBQUMzQixXQUFLLFNBQVMsQ0FBQyxLQUFLLEtBQUs7QUFDekIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBZTtBQUNwQixVQUFJLENBQUMsS0FBSyxLQUFLO0FBQ2IsY0FBTSxXQUFXLE9BQU8sZ0JBQWlCLE9BQW1FO0FBQzVHLFlBQUksVUFBVTtBQUNaLGNBQUk7QUFDRixpQkFBSyxNQUFNLElBQUksU0FBUztBQUFBLFVBQzFCLFFBQVE7QUFDTixpQkFBSyxNQUFNO0FBQUEsVUFDYjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxLQUFLLE9BQU8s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WjtBQUFBLElBQ0EsS0FBSztBQUFBLE1BQ0gsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQSxjQUFjO0FBQUEsTUFDWixJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQSxhQUFhO0FBQUEsTUFDWCxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsVUFBVTtBQUFBLElBQ1o7QUFBQTtBQUFBLElBR0EsTUFBTTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsV0FBVztBQUFBLE1BQ1gsVUFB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
