import { AudioManager } from './audio';
import { CanvasRenderer, CranePitItem } from './canvasRenderer';
import {
  CARDS_4R,
  CRAFT_IDEAS,
  ECO_QUIZ_QUESTIONS,
  FACILITY_HOTSPOTS,
  FOUR_R_PRINCIPLE_HTML,
  M4_WHY_QUESTIONS,
  MISSIONS,
  MUNICIPALITY_NOTICE_HTML,
  NAVI_CLEAR_LINES,
  NAVI_GUIDES,
  NAVI_NAMES,
  NAVI_PATHS,
  SPRITE_PATHS,
  buildVariedSortQueue,
} from './data';
import { loadProgress, saveProgress } from './platform';
import { CardId, GameStateSnapshot, MissionId, NaviId, ScreenId, SortCategory, SortItemDef, WhyQuestion } from './types';

class EcoAdventureGame {
  private uiLayer: HTMLElement;
  private modalLayer: HTMLElement;
  private renderer: CanvasRenderer;
  private audio = new AudioManager();

  private screen: ScreenId = 'title';
  private stamps = new Set<MissionId>();
  private cards = new Set<CardId>();
  private discoveries = new Set<string>();
  private favoriteCrafts = new Set<string>();
  private petPrepCleared = false;
  private craneCleared = false;
  private ecoQuizCleared = false;
  private ecoQuizBestScore = 0;

  // Active mission state
  private m1Step = 0; // 0: bag, 1: shampoo
  private m1Feedback = '';
  private m1Resolved = false;

  private m2Step = 0; // 0: glass jar, 1: cardboard box, 2: usable shirt
  private m2Transformed = false;
  private m2Feedback = '';

  private sortQueue: SortItemDef[] = [];
  private sortIndex = 0;
  private sortLocked = false;
  private combo = 0;
  private maxCombo = 0;
  private sortedTotal = 0;
  private score = 0;
  private hintHtml = '';
  private petTipShown = false;
  private processMessage = '';
  private activeDiscoveryHtml = '';
  private all4RCelebrated = false;

  // Mini-game A: PET bottle prep
  private petPrepTotal = 3;
  private petPrepLocked = false;
  private petPrepMsg = '';
  private petPrepStars = 0;
  private petPrepSparkleScore = 0;

  // Mini-game B: Crane catch
  private craneCaughtCount = 0;
  private craneTotal = 5;
  private craneMsg = '';
  private craneHint = '';

  // Save loading guard: persist() stays off until the save has loaded
  // (so a timed-out Pillowfort read can never overwrite a real save
  // with the initial empty state).
  private saveReady = false;

  // Mission 5: 'sorting' = 6品目の仕分け / 'after' = 処理のその先の学習画面
  private m5Phase: 'sorting' | 'after' = 'sorting';

  // Mission 4: 「どうして？」ミニ問題（シャッフル済み・重複なし）
  private m4WhyPool: WhyQuestion[] = [];
  private m4WhyIndex = 0;
  private blockingModalOpen = false;

  // Mini-game C: Eco Quiz
  private quizIndex = 0;
  private quizResolved = false;
  private quizFeedback = '';
  private quizFirstTryCorrect = 0;
  private quizHadWrongOnCurrent = false;
  private quizStreak = 0;
  private quizTriedWrong = new Set<string>();

  private lastFrameTime = 0;
  private paused = false;

  constructor() {
    const canvas = document.getElementById('scene-canvas') as HTMLCanvasElement | null;
    const uiLayer = document.getElementById('ui-layer');
    const modalLayer = document.getElementById('modal-layer');
    if (!canvas || !uiLayer || !modalLayer) {
      throw new Error('Required DOM containers missing');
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

    // Unlock audio on any first gesture
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);

    // Playful tap sparkle burst anywhere + direct canvas interaction for mini-games
    window.addEventListener('pointerdown', (e) => {
      this.renderer.spawnTapBurst(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerdown', () => {
      this.audio.unlock();
      if (this.modalLayer.innerHTML !== '') return;
      if (this.screen === 'minigame_pet') {
        this.handlePetPrepAction();
      } else if (this.screen === 'minigame_crane' && this.renderer.crane.phase === 'aim') {
        this.triggerCraneDrop();
      }
    });

    // Keyboard shortcuts for accessibility / PC play
    window.addEventListener('keydown', this.handleKeyDown);

    this.lastFrameTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  private applySave(saved: Parameters<typeof saveProgress>[0]): void {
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
  }

  private async hydrateSave(): Promise<void> {
    const { progress: saved, timedOut } = await loadProgress();
    this.applySave(saved);
    if (timedOut) {
      // 読み込みがタイムアウトした場合は初期状態のまま保存しない。
      // 2秒後にもう一度だけ読み直し、読めれば適用する。
      setTimeout(async () => {
        const retry = await loadProgress();
        if (!retry.timedOut) {
          this.applySave(retry.progress);
          this.saveReady = true;
          this.syncWindowState();
          if (this.screen !== 'title') {
            this.renderCurrentScreen();
          }
        } else {
          // それでも読めない場合は端末内に保存がないものとして進める
          this.saveReady = true;
        }
      }, 2000);
    } else {
      this.saveReady = true;
    }
    this.syncWindowState();
    if (this.screen !== 'title') {
      this.renderCurrentScreen();
    }
  }

  private persist(): void {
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
    });
    this.syncWindowState();
  }

  private getSnapshot(): GameStateSnapshot {
    const mappedScreen =
      this.screen === 'title' ? 'title' : this.screen === 'goal' ? 'gameover' : 'playing';
    const missionNum = this.screen.startsWith('mission')
      ? Number(this.screen.replace('mission', ''))
      : 0;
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
      player: { x: 0.5, y: 0.5 },
    };
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.getSnapshot(),
      sim: (seconds: number) => {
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
      goToScreen: (screen: ScreenId) => {
        this.goToScreen(screen);
      },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.getSnapshot();
    }
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;
    if (!this.paused) {
      this.updateCrane(dt);
      this.renderer.step(dt);
    }
    this.renderer.render();
    requestAnimationFrame(this.loop);
  };

  /** 現在の画面の担当ナビの顔画像（ハブでは次に進むミッションの担当ナビ） */
  private guideImg(): string {
    if (this.screen === 'hub') {
      const next = MISSIONS.find((m) => !this.stamps.has(m.id))?.id ?? 5;
      return NAVI_PATHS[NAVI_GUIDES[`mission${next}`]];
    }
    const navi = NAVI_GUIDES[this.screen];
    return navi ? NAVI_PATHS[navi] : SPRITE_PATHS.guide;
  }

  private triggerGuideJump(): void {
    const el = this.uiLayer.querySelector('.guide-mini');
    if (!el) return;
    el.classList.remove('guide-jump');
    void (el as HTMLElement).offsetWidth;
    el.classList.add('guide-jump');
  }

  private triggerBinCelebrate(selector: string): void {
    const el = this.uiLayer.querySelector(selector);
    if (!el) return;
    el.classList.remove('bin-celebrate');
    void (el as HTMLElement).offsetWidth;
    el.classList.add('bin-celebrate');
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    // 「どうして？」モーダルは答えてからしか閉じられない（流れが止まらないように）
    if (this.blockingModalOpen) return;
    if (this.modalLayer.innerHTML !== '') {
      if (e.key === 'Escape') {
        this.closeModal();
      }
      return;
    }
    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.audio.unlock();
      this.audio.playClick();
      this.goToScreen('hub');
    } else if (this.screen === 'mission3' || this.screen === 'mission4') {
      if (e.key === 'ArrowLeft' || e.key === '1') {
        this.handleSortChoice('resource');
      } else if (e.key === 'ArrowRight' || e.key === '2') {
        this.handleSortChoice('burnable');
      }
    } else if (this.screen === 'mission5') {
      if (e.key === 'ArrowLeft' || e.key === '1') {
        this.handleProcessChoice('burnable');
      } else if (e.key === 'ArrowRight' || e.key === '2') {
        this.handleProcessChoice('resource');
      }
    } else if (this.screen === 'minigame_pet' && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      this.handlePetPrepAction();
    } else if (this.screen === 'minigame_crane') {
      if (this.renderer.crane.phase === 'aim' && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown')) {
        e.preventDefault();
        this.triggerCraneDrop();
      } else if (this.renderer.crane.phase === 'choose') {
        if (e.key === 'ArrowLeft' || e.key === '1') {
          this.handleCraneChuteChoice('burnable');
        } else if (e.key === 'ArrowRight' || e.key === '2') {
          this.handleCraneChuteChoice('resource');
        }
      }
    } else if (this.screen === 'eco_quiz') {
      if (this.quizResolved && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceEcoQuiz();
      } else if (!this.quizResolved) {
        const keyMap: Record<string, string> = { '1': 'a', a: 'a', A: 'a', '2': 'b', b: 'b', B: 'b', '3': 'c', c: 'c', C: 'c' };
        const choiceId = keyMap[e.key];
        if (choiceId) {
          const btn = this.uiLayer.querySelector<HTMLElement>(`[data-quiz-choice="${choiceId}"]`);
          if (btn) {
            this.handleEcoQuizChoice(choiceId, btn);
          }
        }
      }
    }
  };

  public goToScreen(next: ScreenId): void {
    this.screen = next;
    this.activeDiscoveryHtml = '';
    this.hintHtml = '';
    this.processMessage = '';
    this.closeModal();
    this.renderer.setScreen(next);

    if (next === 'mission1') {
      this.m1Step = 0;
      this.m1Resolved = false;
      this.m1Feedback = '';
    } else if (next === 'mission2') {
      this.m2Step = 0;
      this.m2Transformed = false;
      this.m2Feedback = '';
    } else if (next === 'mission3') {
      this.setupSortingMission(buildVariedSortQueue(6, { includePet: true }), 'sort');
    } else if (next === 'mission4') {
      // 「どうして？」ミニ問題をシャッフル（1回の挑戦中に重複しない）
      this.m4WhyPool = this.shuffleCopy(M4_WHY_QUESTIONS);
      this.m4WhyIndex = 0;
      this.setupSortingMission(buildVariedSortQueue(10), 'sort');
    } else if (next === 'mission5') {
      this.m5Phase = 'sorting';
      this.setupSortingMission(buildVariedSortQueue(6), 'process');
    } else if (next === 'minigame_pet') {
      this.setupPetPrepMiniGame();
    } else if (next === 'minigame_crane') {
      this.setupCraneMiniGame();
    } else if (next === 'eco_quiz') {
      this.setupEcoQuiz();
    } else if (next === 'goal') {
      this.audio.playFanfare();
      this.renderer.spawnConfettiBurst(60);
    }

    this.syncWindowState();
    this.renderCurrentScreen();
  }

  private setupSortingMission(queue: SortItemDef[], mode: 'sort' | 'process'): void {
    this.sortQueue = [...queue];
    this.sortIndex = 0;
    this.sortLocked = false;
    this.combo = 0;
    this.hintHtml = '';
    this.renderer.conveyor.active = true;
    this.renderer.conveyor.mode = mode;
    this.renderer.conveyor.combo = 0;
    this.renderer.conveyor.resourcesCollected = 0;
    this.renderer.conveyor.cleanedSparkle = false;
    this.renderer.conveyor.processEffect = null;
    this.renderer.conveyor.currentSpriteKey = this.sortQueue[0]?.spriteKey ?? null;
    this.renderer.conveyor.nextSpriteKey = this.sortQueue[1]?.spriteKey ?? null;
    this.renderer.conveyor.itemX = 0.16;
    this.renderer.conveyor.itemState = 'riding';
    this.renderer.conveyor.stopPauseTimer = 0;
    this.renderer.conveyor.stopperBounce = 0;
    this.renderer.conveyor.itemEnterProgress = 0;
  }

  // ---------- TOP HUD ----------
  private renderTopHud(titleHtml: string, showBackToHub = true): string {
    const muteIcon = this.audio.isMuted() ? '🔇' : '🔊';
    return `
      <div class="top-hud">
        <div class="hud-group">
          ${
            showBackToHub
              ? `<button class="btn btn-sm btn-yellow" data-action="go-hub">🗺️ マップへ</button>`
              : ''
          }
          <div class="hud-title-badge">${titleHtml}</div>
        </div>
        <div class="hud-group">
          <button class="btn btn-sm" data-action="open-stamps">
            💮 スタンプ ${this.stamps.size}/5
          </button>
          <button class="btn btn-sm btn-green" data-action="open-cards">
            🃏 4Rカード ${this.cards.size}/4
          </button>
          <button class="btn btn-sm btn-orange" data-action="open-crafts">
            ✂️ <ruby>工作<rt>こうさく</rt></ruby>ずかん
          </button>
          <button class="btn btn-sm btn-yellow" data-action="toggle-mute" aria-label="おとのきりかえ">
            ${muteIcon}
          </button>
        </div>
      </div>
    `;
  }

  private renderHotspots(screenKey: 'hub' | 'sorting' | 'processing'): string {
    const spots = FACILITY_HOTSPOTS.filter((h) => h.screen === screenKey);
    return `
      <div class="hotspot-layer">
        ${spots
          .map((h) => {
            const found = this.discoveries.has(h.id);
            return `
              <button
                class="hotspot-pin ${found ? 'found' : ''}"
                style="left:${h.xPct}%; top:${h.yPct}%;"
                data-hotspot="${h.id}"
              >
                ${found ? '✨' : '🔍'} ${h.labelHtml}
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  }

  private renderCurrentScreen(): void {
    switch (this.screen) {
      case 'title':
        this.renderTitle();
        break;
      case 'hub':
        this.renderHub();
        break;
      case 'mission1':
        this.renderMission1();
        break;
      case 'mission2':
        this.renderMission2();
        break;
      case 'mission3':
        this.renderSortingScreen(3);
        break;
      case 'mission4':
        this.renderSortingScreen(4);
        break;
      case 'mission5':
        this.renderMission5();
        break;
      case 'minigame_pet':
        this.renderPetPrepMiniGame();
        break;
      case 'minigame_crane':
        this.renderCraneMiniGame();
        break;
      case 'eco_quiz':
        this.renderEcoQuiz();
        break;
      case 'goal':
        this.renderGoal();
        break;
    }
    this.bindUiEvents();
  }

  // ---------- TITLE SCREEN ----------
  private renderTitle(): void {
    this.uiLayer.innerHTML = `
      <div class="top-hud" style="justify-content:flex-end;">
        <button class="btn btn-sm btn-yellow" data-action="toggle-mute">
          ${this.audio.isMuted() ? '🔇 おとOFF' : '🔊 おとON'}
        </button>
      </div>
      <div class="title-screen">
        <div class="title-banner">
          <div class="title-tag"><ruby>小学<rt>しょうがく</rt></ruby>4<ruby>年生<rt>ねんせい</rt></ruby> <ruby>社会科<rt>しゃかいか</rt></ruby> ぼうけんゲーム</div>
          <h1 class="title-main">ゴミ<ruby>処理場<rt>しょりじょう</rt></ruby>たんけん</h1>
          <p class="title-sub">～ゴミのゆくえを<ruby>追<rt>お</rt></ruby>いかけよう！～</p>
        </div>
        <img class="title-group-img" src="${NAVI_PATHS.groupStart}" alt="6人のナビ">
        <div class="title-navi-line">6<ruby>人<rt>にん</rt></ruby>のナビといっしょに、たんけんしよう！</div>
        <div class="title-hero-row">
          <div class="title-cta-box">
            <button class="btn btn-green btn-lg" data-action="start-game">
              🚀 たんけんをはじめる
            </button>
            <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          </div>
        </div>
      </div>
      <div></div>
    `;
  }

  // ---------- HUB / FACILITY MAP ----------
  private renderHub(): void {
    const nextMission = MISSIONS.find((m) => !this.stamps.has(m.id))?.id ?? 5;
    const allCleared = this.stamps.size >= 5;

    const guideMsg = this.activeDiscoveryHtml
      ? `💡 <strong>はっけん！</strong> ${this.activeDiscoveryHtml}`
      : allCleared
        ? '🎉 5つのスタンプがぜんぶそろったよ！「ゴミ<ruby>処理<rt>しょり</rt></ruby>マスター」のゴールへいこう！'
        : 'ようこそゴミ<ruby>処理場<rt>しょりじょう</rt></ruby>へ！5つのミッションやミニゲーム、エコクイズを楽しもう！<ruby>施設<rt>しせつ</rt></ruby>の🔍マークもタップしてみてね！';

    this.uiLayer.innerHTML = `
      ${this.renderTopHud('🏭 ゴミ<ruby>処理場<rt>しょりじょう</rt></ruby>マップ', false)}
      <div class="hub-layout">
        ${this.renderHotspots('hub')}
        <div class="guide-bar" style="z-index:12; margin-top:6px;">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
          <div class="guide-text">${guideMsg}</div>
          ${
            allCleared
              ? `<button class="btn btn-orange btn-sm" data-action="go-goal">👑 ゴールへ！</button>`
              : ''
          }
        </div>
        <div class="hub-bottom-deck">
          <div class="mission-grid">
            ${MISSIONS.map((m) => {
              const cleared = this.stamps.has(m.id);
              const isNext = !allCleared && m.id === nextMission;
              return `
                <button class="mission-card ${cleared ? 'cleared' : ''} ${isNext ? 'next-mission' : ''}" data-mission="${m.id}">
                  ${cleared ? `<span class="stamp-badge" title="クリア">💮</span>` : ''}
                  <span class="mission-num">ミッション ${m.id}</span>
                  <span class="mission-icon">${m.icon}</span>
                  <span class="mission-name">${m.titleHtml}</span>
                  <span class="mission-sub">${m.subtitleHtml}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="extra-bar">
            <span class="extra-bar-label">🎮 おたのしみ：</span>
            <button class="extra-chip-btn ${this.petPrepCleared ? 'cleared-chip' : ''}" data-action="go-pet-prep">
              🧴 ペットボトルぴかぴか${this.petPrepCleared ? ' ⭐' : ''}
            </button>
            <button class="extra-chip-btn ${this.craneCleared ? 'cleared-chip' : ''}" data-action="go-crane">
              🪝 ごみクレーン キャッチ${this.craneCleared ? ' ⭐' : ''}
            </button>
            <button class="extra-chip-btn quiz-chip ${this.ecoQuizCleared ? 'cleared-chip' : 'featured-quiz-chip'}" data-action="go-eco-quiz">
              ❓ エコクイズ <span class="quiz-chip-tag">${this.ecoQuizCleared ? '💮 マスター' : `全${ECO_QUIZ_QUESTIONS.length}もん`}</span>
            </button>
            <button class="extra-chip-btn craft-chip" data-action="open-crafts">
              ✂️ おうち<ruby>工作<rt>こうさく</rt></ruby>ずかん（${CRAFT_IDEAS.length}こ）
            </button>
          </div>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
  }

  // ---------- MISSION 1: REFUSE & REDUCE ----------
  private renderMission1(): void {
    const isStep1 = this.m1Step === 0;
    const promptHtml = isStep1
      ? '🛒 お<ruby>店<rt>みせ</rt></ruby>でお<ruby>買<rt>か</rt></ruby>い<ruby>物<rt>もの</rt></ruby>！<ruby>店員<rt>てんいん</rt></ruby>さんに「レジ<ruby>袋<rt>ぶくろ</rt></ruby>はいりますか？」ときかれたよ。ゴミを<ruby>減<rt>へ</rt></ruby>らすにはどっちをえらぶ？'
      : '🧴 シャンプーがなくなったよ！<ruby>容器<rt>ようき</rt></ruby>のゴミを<ruby>減<rt>へ</rt></ruby>らすには、どっちをえらぶといいかな？';

    const leftCard = isStep1
      ? {
          id: 'correct',
          sprite: SPRITE_PATHS.mybag,
          label: 'マイバッグを<ruby>使<rt>つか</rt></ruby>う',
          desc: '「レジ<ruby>袋<rt>ぶくろ</rt></ruby>はいりません！」と<ruby>断<rt>ことわ</rt></ruby>る',
        }
      : {
          id: 'correct',
          sprite: SPRITE_PATHS.refill,
          label: 'つめかえ<ruby>用<rt>よう</rt></ruby>をえらぶ',
          desc: 'いまのボトルに<ruby>入<rt>い</rt></ruby>れかえてゴミを<ruby>減<rt>へ</rt></ruby>らす',
        };

    const rightCard = isStep1
      ? {
          id: 'wrong',
          sprite: SPRITE_PATHS.plastic_bag,
          label: 'レジ<ruby>袋<rt>ぶくろ</rt></ruby>をもらう',
          desc: 'あたらしいレジ<ruby>袋<rt>ぶくろ</rt></ruby>をうけとる',
        }
      : {
          id: 'wrong',
          sprite: SPRITE_PATHS.shampoo_bottle,
          label: '<ruby>新<rt>あたら</rt></ruby>しい<ruby>容器入<rt>ようきい</rt></ruby>り',
          desc: 'おおきなプラスチックボトルごと<ruby>買<rt>か</rt></ruby>う',
        };

    const cards = isStep1 ? [leftCard, rightCard] : [rightCard, leftCard];

    this.uiLayer.innerHTML = `
      ${this.renderTopHud('🛍️ ミッション1：ゴミを<ruby>減<rt>へ</rt></ruby>らそう（' + (this.m1Step + 1) + '/2）')}
      <div class="choice-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
          <div class="guide-text">${this.m1Feedback || promptHtml}</div>
        </div>
        <div class="choice-cards-row">
          ${cards
            .map(
              (c) => `
              <button class="choice-card ${this.m1Resolved && c.id === 'correct' ? 'correct-picked' : ''}" data-m1="${c.id}">
                <img class="choice-sprite" src="${c.sprite}" alt="">
                <div class="choice-label">${c.label}</div>
                <div class="choice-desc">${c.desc}</div>
              </button>
            `
            )
            .join('')}
        </div>
        ${
          this.m1Resolved
            ? `<button class="btn btn-green btn-lg" data-action="m1-next">
                ${isStep1 ? 'つぎのばめんへ ➔' : 'カードとスタンプをもらう！ ✨'}
               </button>`
            : ''
        }
      </div>
      <div></div>
    `;
  }

  private handleMission1Choice(choice: string, btn: HTMLElement): void {
    if (this.m1Resolved) return;
    if (choice === 'correct') {
      this.audio.playPop();
      this.score += 100;
      this.m1Resolved = true;
      this.renderer.spawnStars(0.5, 0.45, 22, true);
      if (this.m1Step === 0) {
        this.m1Feedback =
          '🌟 <strong>せいかい！リフューズ（<ruby>断<rt>ことわ</rt></ruby>る）！</strong> マイバッグを<ruby>使<rt>つか</rt></ruby>うと、いらないレジ<ruby>袋<rt>ぶくろ</rt></ruby>を<ruby>受<rt>う</rt></ruby>け<ruby>取<rt>と</rt></ruby>らずにすむね。ゴミになるものを、はじめから<ruby>減<rt>へ</rt></ruby>らす<ruby>工夫<rt>くふう</rt></ruby>だよ！';
      } else {
        this.m1Feedback =
          '🌟 <strong>せいかい！リデュース（<ruby>減<rt>へ</rt></ruby>らす）！</strong> つめかえ<ruby>用<rt>よう</rt></ruby>をえらぶと、<ruby>新<rt>あたら</rt></ruby>しい<ruby>容器<rt>ようき</rt></ruby>を<ruby>何度<rt>なんど</rt></ruby>も<ruby>買<rt>か</rt></ruby>わなくてすむね。ゴミそのものを<ruby>減<rt>へ</rt></ruby>らす<ruby>工夫<rt>くふう</rt></ruby>だよ！';
      }
      this.renderMission1();
      this.bindUiEvents();
    } else {
      this.audio.playGentleShake();
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
      this.m1Feedback =
        this.m1Step === 0
          ? '💡 おしい！レジ<ruby>袋<rt>ぶくろ</rt></ruby>をもらうとゴミがふえてしまうよ。おうちから<ruby>持<rt>も</rt></ruby>ってきた<strong>マイバッグ</strong>をえらんでみよう！'
          : '💡 おしい！<ruby>新<rt>あたら</rt></ruby>しいボトルごと<ruby>買<rt>か</rt></ruby>うと<ruby>容器<rt>ようき</rt></ruby>のゴミがふえるよ。<strong>つめかえ<ruby>用<rt>よう</rt></ruby></strong>をえらんでみよう！';
      const guideEl = this.uiLayer.querySelector('.guide-text');
      if (guideEl) guideEl.innerHTML = this.m1Feedback;
    }
  }

  // ---------- MISSION 2: REUSE ----------
  private renderMission2(): void {
    const scenes = [
      {
        title: 'ジャムの<ruby>空<rt>あ</rt></ruby>きびんがあるよ！',
        beforeSprite: SPRITE_PATHS.glass_jar,
        afterSprite: SPRITE_PATHS.reused_jar,
        afterText: '✨ ピカピカに<ruby>洗<rt>あら</rt></ruby>って、すてきな<ruby>花<rt>はな</rt></ruby>びんにうまれかわったよ！',
        correctLabel: '💧 きれいに<ruby>洗<rt>あら</rt></ruby>ってもう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>う',
        wrongLabel: '🗑️ そのままゴミばこに<ruby>捨<rt>す</rt></ruby>てる',
        wrongHint: '💡 まだじょうぶなびんだよ！きれいに<ruby>洗<rt>あら</rt></ruby>って、もう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>ってみよう！',
      },
      {
        title: 'おかしや<ruby>荷物<rt>にもつ</rt></ruby>の<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>があるよ！',
        beforeSprite: SPRITE_PATHS.cardboard_box,
        afterSprite: SPRITE_PATHS.craft_robot,
        afterText: '🤖 かっこいいロボットのえんぴつたてに<ruby>大変身<rt>だいへんしん</rt></ruby>！',
        correctLabel: '✂️ <ruby>工作<rt>こうさく</rt></ruby>に<ruby>使<rt>つか</rt></ruby>って<ruby>道具入<rt>どうぐい</rt></ruby>れにする',
        wrongLabel: '🗑️ すぐに<ruby>捨<rt>す</rt></ruby>ててしまう',
        wrongHint: '💡 じょうぶな<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>は<ruby>工作<rt>こうさく</rt></ruby>にぴったり！<ruby>捨<rt>す</rt></ruby>てずに<ruby>活用<rt>かつよう</rt></ruby>してみよう！',
      },
      {
        title: '小さくなったけど、まだきれいな<ruby>服<rt>ふく</rt></ruby>があるよ！',
        beforeSprite: SPRITE_PATHS.shirt,
        afterSprite: SPRITE_PATHS.mybag,
        afterText: '🌿 ゆずったりリメイクしたりして、まだまだ<ruby>活躍<rt>かつやく</rt></ruby>できるね！',
        correctLabel: '🤝 <ruby>必要<rt>ひつよう</rt></ruby>な<ruby>人<rt>ひと</rt></ruby>にゆずる・リメイクする',
        wrongLabel: '🗑️ まだきれいだけど<ruby>捨<rt>す</rt></ruby>てる',
        wrongHint: '💡 まだ<ruby>使<rt>つか</rt></ruby>えるものは、すぐに<ruby>捨<rt>す</rt></ruby>てずに<ruby>活用<rt>かつよう</rt></ruby>するのが<strong>リユース</strong>だよ！',
      },
    ];

    const sc = scenes[this.m2Step];
    const spriteSrc = this.m2Transformed ? sc.afterSprite : sc.beforeSprite;

    this.uiLayer.innerHTML = `
      ${this.renderTopHud('✨ ミッション2：もう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>おう（' + (this.m2Step + 1) + '/3）')}
      <div class="choice-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
          <div class="guide-text">${this.m2Feedback || sc.title + ' どうしようかな？'}</div>
        </div>
        <div class="reuse-hero-card">
          <img class="reuse-hero-sprite ${this.m2Transformed ? 'pop' : ''}" src="${spriteSrc}" alt="">
          ${
            this.m2Transformed
              ? `<div class="choice-label" style="color:var(--green-dark);">${sc.afterText}</div>`
              : `<div style="display:flex; flex-direction:column; gap:12px;">
                   <button class="btn btn-green" data-m2="correct">${sc.correctLabel}</button>
                   <button class="btn btn-yellow" data-m2="wrong">${sc.wrongLabel}</button>
                 </div>`
          }
        </div>
        ${
          this.m2Transformed
            ? `<button class="btn btn-orange btn-lg" data-action="m2-next">
                ${this.m2Step < 2 ? 'つぎのアイテムへ ➔' : 'リユースカードをもらう！ ✨'}
               </button>`
            : ''
        }
      </div>
      <div></div>
    `;
  }

  private handleMission2Choice(choice: string, btn: HTMLElement): void {
    if (this.m2Transformed) return;
    const wrongHints = [
      '💡 まだじょうぶなびんだよ！きれいに<ruby>洗<rt>あら</rt></ruby>って、もう<ruby>一度<rt>いちど</rt></ruby><ruby>使<rt>つか</rt></ruby>ってみよう！',
      '💡 じょうぶな<ruby>空<rt>あ</rt></ruby>き<ruby>箱<rt>ばこ</rt></ruby>は<ruby>工作<rt>こうさく</rt></ruby>にぴったり！<ruby>捨<rt>す</rt></ruby>てずに<ruby>活用<rt>かつよう</rt></ruby>してみよう！',
      '💡 まだ<ruby>使<rt>つか</rt></ruby>えるものは、すぐに<ruby>捨<rt>す</rt></ruby>てずに<ruby>活用<rt>かつよう</rt></ruby>するのが<strong>リユース</strong>だよ！',
    ];
    if (choice === 'correct') {
      this.audio.playMachine();
      this.audio.playPop();
      this.score += 100;
      this.m2Transformed = true;
      this.renderer.triggerReuseMagic();
      this.m2Feedback =
        '🌟 <strong>ナイス リユース！</strong> <ruby>捨<rt>す</rt></ruby>てずに<ruby>使<rt>つか</rt></ruby>い<ruby>続<rt>つづ</rt></ruby>けることが<strong>リユース</strong>だよ！まだ<ruby>使<rt>つか</rt></ruby>えるものを<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>使<rt>つか</rt></ruby>うと、ゴミがぐっと<ruby>減<rt>へ</rt></ruby>るね！';
      this.renderMission2();
      this.bindUiEvents();
      this.triggerGuideJump();
    } else {
      this.audio.playGentleShake();
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
      this.m2Feedback = wrongHints[this.m2Step];
      const guideEl = this.uiLayer.querySelector('.guide-text');
      if (guideEl) guideEl.innerHTML = this.m2Feedback;
    }
  }

  // ---------- MISSIONS 3 & 4: CONVEYOR SORTING ----------
  private renderSortingScreen(missionNum: 3 | 4): void {
    const item = this.sortQueue[this.sortIndex];
    const total = this.sortQueue.length;
    const done = this.sortIndex;
    const isChallenge = missionNum === 4;
    const isFever = this.combo >= 3;
    const gaugePct = Math.min(100, Math.round((this.combo / 3) * 100));

    const headerTitle = isChallenge
      ? `🌈 ミッション4：<ruby>仕分<rt>しわ</rt></ruby>けチャレンジ（${Math.min(done + 1, total)}/${total}）`
      : `♻️ ミッション3：<ruby>分別<rt>ぶんべつ</rt></ruby>ステーション（${Math.min(done + 1, total)}/${total}）`;

    const guideMsg = this.activeDiscoveryHtml
      ? `💡 <strong>はっけん！</strong> ${this.activeDiscoveryHtml}`
      : item
        ? isFever
          ? '🌈 <strong>フィーバー中！</strong> ベルトがにじいろにかがやいているよ！そのちょうしでどんどん<ruby>仕分<rt>しわ</rt></ruby>けよう！'
          : isChallenge
            ? 'ベルトコンベアのゴミを<ruby>正<rt>ただ</rt></ruby>しいボックスへ！⭐<strong>ナイスゾーン</strong>でわけるとボーナスだよ！'
            : 'うごくベルトのゴミをみて、<ruby>資源<rt>しげん</rt></ruby>ゴミか もやすゴミか、ボックスをタップしよう！'
        : '✨ コンベアがピカピカになったよ！';

    this.uiLayer.innerHTML = `
      ${this.renderTopHud(headerTitle)}
      ${this.renderHotspots('sorting')}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:5px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
            <div class="guide-text">${guideMsg}</div>
            ${
              isChallenge
                ? `<div class="hud-pill" style="background:#edf5ee;">♻️ <ruby>資源<rt>しげん</rt></ruby> ${this.renderer.conveyor.resourcesCollected}</div>`
                : ''
            }
          </div>
          <div class="sort-status-strip">
            ${item ? `<div class="sort-item-tag">${item.nameHtml}</div>` : ''}
            <div class="combo-gauge-wrap ${isFever ? 'fever' : ''}">
              <span class="combo-gauge-label">
                ${isFever ? `🌈 フィーバー！ ${this.combo}れんぞく！` : `⚡ コンボ ${this.combo}/3`}
              </span>
              <div class="combo-gauge-track">
                <div class="combo-gauge-fill" style="width:${gaugePct}%;"></div>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          ${this.hintHtml ? `<div class="hint-bubble">${this.hintHtml}</div>` : ''}
          <div class="bins-row">
            <button class="sort-bin-btn bin-resource" data-sort="resource">
              <div class="bin-icon-circle">♻️</div>
              <div class="bin-text-col">
                <div class="bin-title"><ruby>資源<rt>しげん</rt></ruby>ゴミ</div>
                <div class="bin-sub">ペットボトル・かん・びん・<ruby>紙<rt>かみ</rt></ruby>など</div>
              </div>
            </button>
            <button class="sort-bin-btn bin-burnable" data-sort="burnable">
              <div class="bin-icon-circle">🔥</div>
              <div class="bin-text-col">
                <div class="bin-title">もやすゴミ</div>
                <div class="bin-sub"><ruby>生<rt>なま</rt></ruby>ゴミ・おちば・よごれた<ruby>紙<rt>かみ</rt></ruby>など</div>
              </div>
            </button>
          </div>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          ${
            missionNum === 3
              ? `<div class="municipality-note">このゲームでは、ゴミの<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>の<ruby>一例<rt>いちれい</rt></ruby>を<ruby>学<rt>まな</rt></ruby>ぶよ。<ruby>実際<rt>じっさい</rt></ruby>の<ruby>分<rt>わ</rt></ruby>け<ruby>方<rt>かた</rt></ruby>は、<ruby>住<rt>す</rt></ruby>んでいる<ruby>市<rt>し</rt></ruby>や<ruby>町<rt>まち</rt></ruby>のルールを<ruby>確<rt>たし</rt></ruby>かめよう！</div>`
              : ''
          }
        </div>
      </div>
    `;
  }

  private handleSortChoice(chosen: SortCategory): void {
    if (this.sortLocked) return;
    const item = this.sortQueue[this.sortIndex];
    if (!item) return;

    if (item.category === chosen) {
      this.sortLocked = true;
      this.hintHtml = '';
      const currentX = this.renderer.conveyor.itemX;
      const inNiceZone = currentX >= 0.36 && currentX <= 0.64;

      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.sortedTotal += 1;
      const bonus = inNiceZone ? 50 : 0;
      this.score += 100 + bonus + Math.min(50, this.combo * 10);
      this.renderer.conveyor.combo = this.combo;
      if (chosen === 'resource') {
        this.renderer.conveyor.resourcesCollected += 1;
      }

      if (this.combo === 3) {
        this.audio.playFever();
        this.renderer.spawnFloatingText(0.5, 0.34, '🌈 フィーバー！', '#c86d68', 1.25);
      } else if (this.combo >= 2) {
        this.audio.playCombo(this.combo);
      } else {
        this.audio.playPop();
      }

      if (inNiceZone) {
        this.renderer.spawnFloatingText(currentX, 0.39, '✨ ナイス！+50', '#c47842', 1.1);
      } else {
        this.renderer.spawnFloatingText(currentX, 0.39, 'せいかい！✨', '#4a8a5b', 1.0);
      }

      const targetNx = chosen === 'resource' ? 0.32 : 0.68;
      this.renderer.conveyor.currentSpriteKey = null;
      this.renderer.spawnStars(currentX, 0.46, inNiceZone || this.combo >= 2 ? 24 : 15, this.combo >= 2 || inNiceZone);

      const wasPet = Boolean(item.isPetBottle && !this.petTipShown && this.screen === 'mission3');
      if (wasPet) this.petTipShown = true;

      this.renderer.launchFlyingItem(
        item.spriteKey,
        targetNx,
        0.84,
        () => {
          this.renderer.spawnStars(targetNx, 0.82, 14, this.combo >= 2);
          this.triggerBinCelebrate(chosen === 'resource' ? '.bin-resource' : '.bin-burnable');
          this.triggerGuideJump();
          this.sortIndex += 1;
          this.sortLocked = false;

          if (wasPet) {
            this.showPetBottleTip(() => this.advanceSortingOrComplete());
          } else if (
            this.screen === 'mission4' &&
            (this.sortIndex === 3 || this.sortIndex === 6 || this.sortIndex === 9) &&
            this.sortIndex < this.sortQueue.length
          ) {
            // ミッション4の差別化：「どうして？」ミニ問題を3回出す
            this.showM4WhyModal(() => this.advanceSortingOrComplete());
          } else {
            // ミッション3：正解後に「なぜその分類になるのか」を短く表示する
            if (this.screen === 'mission3' && item.whyHtml) {
              this.hintHtml = `💡 ${item.whyHtml}`;
            }
            this.advanceSortingOrComplete();
          }
        },
        currentX,
        0.47
      );
    } else {
      // Gentle non-punitive feedback with icon hint
      this.audio.playGentleShake();
      this.combo = 0;
      this.renderer.conveyor.combo = 0;
      this.renderer.conveyor.shakeTimer = 0.45;
      this.hintHtml = item.hintHtml;
      this.renderCurrentScreen();
    }
    this.syncWindowState();
  }

  private advanceSortingOrComplete(): void {
    if (this.sortIndex >= this.sortQueue.length) {
      this.renderer.conveyor.currentSpriteKey = null;
      this.renderer.conveyor.nextSpriteKey = null;
      this.renderer.conveyor.cleanedSparkle = true;
      this.renderer.spawnStars(0.3, 0.54, 16, true);
      this.renderer.spawnStars(0.7, 0.54, 16, true);
      const mId: MissionId = this.screen === 'mission3' ? 3 : 4;
      this.completeMission(
        mId,
        [],
        mId === 3
          ? '<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>正<rt>ただ</rt></ruby>しく<ruby>分<rt>わ</rt></ruby>けることで、<ruby>資源<rt>しげん</rt></ruby>として<ruby>再利用<rt>さいりよう</rt></ruby>しやすくなるよ！'
          : `コンベアがピカピカになったよ！<ruby>最高<rt>さいこう</rt></ruby>コンボは ${this.maxCombo} <ruby>連続<rt>れんぞく</rt></ruby>！<ruby>大切<rt>たいせつ</rt></ruby>な<ruby>資源<rt>しげん</rt></ruby>をたくさん<ruby>集<rt>あつ</rt></ruby>められたね！`
      );
    } else {
      this.renderer.conveyor.currentSpriteKey = this.sortQueue[this.sortIndex].spriteKey;
      this.renderer.conveyor.nextSpriteKey = this.sortQueue[this.sortIndex + 1]?.spriteKey ?? null;
      this.renderer.conveyor.itemX = 0.16;
      this.renderer.conveyor.itemState = 'riding';
      this.renderer.conveyor.stopPauseTimer = 0;
      this.renderer.conveyor.stopperBounce = 0;
      this.renderer.conveyor.itemEnterProgress = 0;
      this.renderCurrentScreen();
    }
  }

  private showPetBottleTip(onClose: () => void): void {
    this.audio.playDiscover();
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel" style="max-width:560px;">
          <h2 class="modal-title">💡 ペットボトルの<ruby>出<rt>だ</rt></ruby>し<ruby>方<rt>かた</rt></ruby>ポイント！</h2>
          <img class="choice-sprite" src="${SPRITE_PATHS.pet}" alt="ペットボトル">
          <p class="guide-text" style="margin:0;">
            ペットボトルは、<strong>キャップやラベルを<ruby>外<rt>はず</rt></ruby>し、<ruby>中<rt>なか</rt></ruby>をすすいで</strong><ruby>出<rt>だ</rt></ruby>すことが<ruby>多<rt>おお</rt></ruby>いよ！<br>
            きれいにすると、リサイクルしやすくなるんだ！
          </p>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          <button class="btn btn-green btn-lg" id="pet-tip-ok">わかった！つぎへ ➔</button>
        </div>
      </div>
    `;
    const btn = document.getElementById('pet-tip-ok');
    btn?.addEventListener('click', () => {
      this.audio.playClick();
      this.closeModal();
      onClose();
    });
  }

  private shuffleCopy<T>(items: T[]): T[] {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** ミッション4の「どうして？」ミニ問題モーダル（正解・不正解どちらでも解説を表示） */
  private showM4WhyModal(onDone: () => void): void {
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
          <div class="title-tag" style="background:var(--sky-main);">💡 どうして？</div>
          <div class="navi-clear-row">
            <img class="navi-clear-face" src="${NAVI_PATHS[navi]}" alt="${NAVI_NAMES[navi]}">
            <div class="guide-text" style="text-align:left;">${q.questionHtml}</div>
          </div>
          <div class="quiz-choices-col">
            ${q.choices
              .map(
                (c, idx) => `
                <button class="quiz-choice-btn" data-m4why="${c.id}">
                  <span class="quiz-choice-letter">${['A', 'B', 'C'][idx] ?? idx + 1}</span>
                  <span class="quiz-choice-label">${c.labelHtml}</span>
                </button>
              `
              )
              .join('')}
          </div>
          <div class="m4why-explain guide-text" style="display:none; text-align:left;"></div>
          <button class="btn btn-green btn-lg" id="m4why-next" style="display:none;">わかった！つぎへ ➔</button>
        </div>
      </div>
    `;
    this.modalLayer.querySelectorAll<HTMLElement>('[data-m4why]').forEach((el) => {
      el.addEventListener('click', () => {
        if (el.classList.contains('answered')) return;
        const picked = q.choices.find((c) => c.id === el.dataset.m4why);
        if (!picked) return;
        const correct = q.choices.find((c) => c.isCorrect)!;
        this.modalLayer.querySelectorAll<HTMLElement>('[data-m4why]').forEach((b) => {
          b.classList.add('answered');
          const bc = q.choices.find((c) => c.id === b.dataset.m4why);
          if (bc?.isCorrect) {
            b.classList.add('correct-picked');
          } else if (b === el) {
            b.classList.add('wrong-tried');
            b.classList.remove('shake');
            void b.offsetWidth;
            b.classList.add('shake');
          } else {
            b.setAttribute('disabled', '');
          }
        });
        if (picked.isCorrect) {
          this.audio.playPop();
          this.score += 50;
        } else {
          this.audio.playGentleShake();
        }
        const ex = this.modalLayer.querySelector<HTMLElement>('.m4why-explain');
        if (ex) {
          ex.style.display = 'block';
          ex.innerHTML = `${
            picked.isCorrect
              ? '🌟 <strong>せいかい！</strong> '
              : `💡 おしい！せいかいは「${correct.labelHtml}」だよ。`
          } ${q.explainHtml}`;
        }
        const next = document.getElementById('m4why-next');
        if (next) next.style.display = '';
        this.syncWindowState();
      });
    });
    document.getElementById('m4why-next')?.addEventListener('click', () => {
      this.audio.playClick();
      this.blockingModalOpen = false;
      this.closeModal();
      onDone();
    });
  }

  // ---------- MISSION 5: INCINERATION & RECYCLING ----------
  private renderMission5(): void {
    if (this.m5Phase === 'after') {
      this.renderMission5After();
      return;
    }
    const item = this.sortQueue[this.sortIndex];
    const total = this.sortQueue.length;
    const guideMsg = this.activeDiscoveryHtml
      ? `💡 <strong>はっけん！</strong> ${this.activeDiscoveryHtml}`
      : this.processMessage ||
        'わかれたゴミを、<ruby>正<rt>ただ</rt></ruby>しい<ruby>処理施設<rt>しょりしせつ</rt></ruby>へ<ruby>送<rt>おく</rt></ruby>ろう！どちらの<ruby>施設<rt>しせつ</rt></ruby>へいくかな？';

    this.uiLayer.innerHTML = `
      ${this.renderTopHud(`🏭 ミッション5：ゴミのゆくえ（${Math.min(this.sortIndex + 1, total)}/${total}）`)}
      ${this.renderHotspots('processing')}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
            <div class="guide-text">${guideMsg}</div>
          </div>
          ${item ? `<div class="sort-item-tag">${item.nameHtml}</div>` : ''}
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">
          ${this.hintHtml ? `<div class="hint-bubble">${this.hintHtml}</div>` : ''}
          <div class="bins-row">
            <button class="sort-bin-btn bin-burnable" data-process="burnable">
              <div class="bin-icon-circle">🔥</div>
              <div class="bin-text-col">
                <div class="bin-title"><ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby>へ<ruby>送<rt>おく</rt></ruby>る</div>
                <div class="bin-sub">もやすゴミを<ruby>処理<rt>しょり</rt></ruby>するよ</div>
              </div>
            </button>
            <button class="sort-bin-btn bin-resource" data-process="resource">
              <div class="bin-icon-circle">♻️</div>
              <div class="bin-text-col">
                <div class="bin-title">リサイクル<ruby>施設<rt>しせつ</rt></ruby>へ<ruby>送<rt>おく</rt></ruby>る</div>
                <div class="bin-sub"><ruby>資源<rt>しげん</rt></ruby>ゴミを<ruby>再生利用<rt>さいせいりよう</rt></ruby>するよ</div>
              </div>
            </button>
          </div>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
  }

  private handleProcessChoice(dest: SortCategory): void {
    if (this.sortLocked) return;
    const item = this.sortQueue[this.sortIndex];
    if (!item) return;

    if (item.category === dest) {
      this.sortLocked = true;
      this.hintHtml = '';
      this.score += 120;
      this.audio.playMachine();
      this.audio.playPop();

      const targetNx = dest === 'burnable' ? 0.22 : 0.78;
      this.renderer.conveyor.currentSpriteKey = null;

      this.renderer.launchFlyingItem(item.spriteKey, targetNx, 0.45, () => {
        if (dest === 'burnable') {
          this.renderer.triggerProcessEffect('incinerate');
          this.processMessage =
            '🔥 <strong><ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby>で<ruby>処理中<rt>しょりちゅう</rt></ruby>！</strong> <ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby>では、ゴミを<ruby>高<rt>たか</rt></ruby>い<ruby>温度<rt>おんど</rt></ruby>で<ruby>燃<rt>も</rt></ruby>やして、<ruby>量<rt>りょう</rt></ruby>を<ruby>大<rt>おお</rt></ruby>きく<ruby>減<rt>へ</rt></ruby>らすよ！';
        } else {
          this.renderer.triggerProcessEffect('recycle');
          this.processMessage =
            '♻️ <strong>リサイクル<ruby>施設<rt>しせつ</rt></ruby>で<ruby>加工中<rt>かこうちゅう</rt></ruby>！</strong> <ruby>資源<rt>しげん</rt></ruby>ゴミは<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>選別<rt>せんべつ</rt></ruby>・<ruby>加工<rt>かこう</rt></ruby>され、<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>になるよ！';
        }
        this.renderMission5();
        this.bindUiEvents();

        setTimeout(() => {
          this.sortIndex += 1;
          this.sortLocked = false;
          if (this.sortIndex >= this.sortQueue.length) {
            // すぐにクリアにしない。「処理のその先」の学習画面へ
            this.m5Phase = 'after';
            this.processMessage = '';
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
      this.hintHtml =
        item.category === 'burnable'
          ? '🔥 もやすゴミは、ひだりの<strong><ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby></strong>へ<ruby>送<rt>おく</rt></ruby>ってみよう！'
          : '♻️ <ruby>資源<rt>しげん</rt></ruby>ゴミは、みぎの<strong>リサイクル<ruby>施設<rt>しせつ</rt></ruby></strong>へ<ruby>送<rt>おく</rt></ruby>ってみよう！';
      this.renderMission5();
      this.bindUiEvents();
    }
    this.syncWindowState();
  }

  /** ミッション5の後半：処理のその先（焼却灰→最終処分場／資源化→新しい製品） */
  private renderMission5After(): void {
    this.uiLayer.innerHTML = `
      ${this.renderTopHud('🏭 ミッション5：ゴミのゆくえ')}
      <div class="after-screen">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
          <div class="guide-text">ゴミは、そのあとどうなるの？ 2つの<ruby>流<rt>なが</rt></ruby>れを<ruby>見<rt>み</rt></ruby>てみよう！</div>
        </div>
        <div class="after-flows">
          <div class="flow-col flow-burn">
            <div class="flow-title">🔥 もやすゴミの<ruby>流<rt>なが</rt></ruby>れ</div>
            <img class="flow-head-img" src="${SPRITE_PATHS.food}" alt="生ゴミ">
            <div class="flow-step">もやすゴミ</div>
            <div class="flow-arrow">↓</div>
            <div class="flow-step"><ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby></div>
            <div class="flow-arrow">↓</div>
            <div class="flow-step"><ruby>焼却灰<rt>しょうきゃくはい</rt></ruby>などの<ruby>残<rt>のこ</rt></ruby>さ</div>
            <div class="flow-arrow">↓</div>
            <div class="flow-step"><ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby></div>
            <p class="flow-text"><ruby>燃<rt>も</rt></ruby>やした<ruby>後<rt>あと</rt></ruby>にも、<ruby>灰<rt>はい</rt></ruby>などが<ruby>残<rt>のこ</rt></ruby>るんだ。その<ruby>一部<rt>いちぶ</rt></ruby>は<ruby>最終処分場<rt>さいしゅうしょぶんじょう</rt></ruby>に<ruby>運<rt>はこ</rt></ruby>ばれ、<ruby>埋<rt>う</rt></ruby>め<ruby>立<rt>た</rt></ruby>てられるよ。</p>
            <p class="flow-note"><ruby>施設<rt>しせつ</rt></ruby>によっては、<ruby>焼却灰<rt>しょうきゃくはい</rt></ruby>の<ruby>一部<rt>いちぶ</rt></ruby>をセメントの<ruby>材料<rt>ざいりょう</rt></ruby>などに<ruby>再利用<rt>さいりよう</rt></ruby>することもあるよ。</p>
          </div>
          <div class="flow-col flow-resource">
            <div class="flow-title">♻️ <ruby>資源<rt>しげん</rt></ruby>ゴミの<ruby>流<rt>なが</rt></ruby>れ</div>
            <img class="flow-head-img" src="${SPRITE_PATHS.pet}" alt="ペットボトル">
            <div class="flow-step"><ruby>資源<rt>しげん</rt></ruby>ゴミ</div>
            <div class="flow-arrow">↓</div>
            <div class="flow-step"><ruby>選別<rt>せんべつ</rt></ruby></div>
            <div class="flow-arrow">↓</div>
            <div class="flow-step"><ruby>圧縮<rt>あっしゅく</rt></ruby>・<ruby>加工<rt>かこう</rt></ruby></div>
            <div class="flow-arrow">↓</div>
            <div class="flow-step"><ruby>再生原料<rt>さいせいげんりょう</rt></ruby></div>
            <div class="flow-arrow">↓</div>
            <div class="flow-step"><ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby></div>
            <p class="flow-text"><ruby>集<rt>あつ</rt></ruby>めた<ruby>資源<rt>しげん</rt></ruby>ゴミは、<ruby>種類<rt>しゅるい</rt></ruby>ごとに<ruby>分<rt>わ</rt></ruby>けられ、<ruby>加工<rt>かこう</rt></ruby>されて、<ruby>新<rt>あたら</rt></ruby>しい<ruby>製品<rt>せいひん</rt></ruby>の<ruby>材料<rt>ざいりょう</rt></ruby>になるよ！</p>
            <img class="flow-head-img" src="${SPRITE_PATHS.recycled_goods}" alt="新しい製品">
          </div>
        </div>
        <button class="btn btn-green btn-lg" data-action="m5-finish">👀 見学完了！</button>
      </div>
    `;
  }

  // ---------- MISSION COMPLETE & REWARDS ----------
  private completeMission(
    missionId: MissionId,
    newCards: CardId[],
    summaryHtml: string
  ): void {
    this.stamps.add(missionId);
    const unlockedCards: CardId[] = [];
    newCards.forEach((c) => {
      if (!this.cards.has(c)) {
        this.cards.add(c);
        unlockedCards.push(c);
      }
    });
    this.persist();
    this.audio.playStamp();
    this.renderer.spawnConfettiBurst(35);

    const cardHtml = newCards.length
      ? `
        <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
          ${newCards
            .map((cid) => {
              const card = CARDS_4R.find((c) => c.id === cid)!;
              return `
                <div class="card-4r" style="width:190px;">
                  <img class="card-4r-img" src="${SPRITE_PATHS[card.spriteKey]}" alt="">
                  <span class="card-4r-en" style="background:${card.color};">${card.en}</span>
                  <div class="card-4r-ja">${card.kana}：${card.actionHtml}</div>
                  <div class="card-4r-desc">${card.descHtml}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : '';

    const all4RJustCompleted = this.cards.size === 4 && !this.all4RCelebrated;
    if (all4RJustCompleted) {
      this.all4RCelebrated = true;
    }

    const all5Done = this.stamps.size >= 5;
    const nextMissionId = MISSIONS.find((m) => !this.stamps.has(m.id))?.id;

    this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel">
          <div class="title-tag" style="background:var(--orange-main);">💮 ミッション${missionId} クリア！</div>
          <h2 class="modal-title">スタンプをゲットしたよ！</h2>
          <p class="guide-text" style="margin:0;">${summaryHtml}</p>
          ${
            NAVI_CLEAR_LINES[missionId]
              ? `
            <div class="navi-clear-row">
              <img class="navi-clear-face" src="${NAVI_PATHS[NAVI_GUIDES[`mission${missionId}`]]}" alt="${NAVI_NAMES[NAVI_GUIDES[`mission${missionId}`]]}">
              <div class="guide-text" style="text-align:left;"><strong>${NAVI_NAMES[NAVI_GUIDES[`mission${missionId}`]]}：</strong>${NAVI_CLEAR_LINES[missionId]}</div>
            </div>`
              : ''
          }
          ${cardHtml}
          ${
            all4RJustCompleted
              ? `<div class="hint-bubble" style="border-color:var(--green-main); background:var(--green-light);">
                   🎊 <strong>4Rカードが4まいぜんぶそろったよ！</strong> ${FOUR_R_PRINCIPLE_HTML}
                 </div>`
              : ''
          }
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            ${
              all5Done
                ? `<button class="btn btn-orange btn-lg" id="mc-goal">👑 ゴミ<ruby>処理<rt>しょり</rt></ruby>マスターのゴールへ！</button>`
                : nextMissionId
                  ? `<button class="btn btn-green btn-lg" id="mc-next">ミッション${nextMissionId}へすすむ ➔</button>`
                  : ''
            }
            <button class="btn btn-yellow" id="mc-hub">🗺️ マップへもどる</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('mc-goal')?.addEventListener('click', () => {
      this.audio.playClick();
      this.goToScreen('goal');
    });
    document.getElementById('mc-next')?.addEventListener('click', () => {
      this.audio.playClick();
      if (nextMissionId) {
        this.goToScreen(`mission${nextMissionId}` as ScreenId);
      }
    });
    document.getElementById('mc-hub')?.addEventListener('click', () => {
      this.audio.playClick();
      this.goToScreen('hub');
    });
  }

  // ---------- GOAL SCREEN ----------
  private renderGoal(): void {
    this.uiLayer.innerHTML = `
      ${this.renderTopHud('👑 ゴミ<ruby>処理<rt>しょり</rt></ruby>マスター', true)}
      <div class="goal-panel">
        <div class="master-crown">👑 <ruby>称号<rt>しょうごう</rt></ruby>：ゴミ<ruby>処理<rt>しょり</rt></ruby>マスター 👑</div>
        <img class="goal-group-img" src="${NAVI_PATHS.groupCelebration}" alt="6人のナビのお祝い">
        <p class="goal-message">
          やったね！ ゴミを<ruby>減<rt>へ</rt></ruby>らし、<ruby>正<rt>ただ</rt></ruby>しく<ruby>分<rt>わ</rt></ruby>けて、まちをきれいにすることができたよ！
        </p>

        <div style="display:flex; align-items:center; justify-content:center; gap:16px; flex-wrap:wrap;">
          <img class="choice-sprite" style="height:104px;" src="${SPRITE_PATHS.guide}" alt="マスター">
          <img class="choice-sprite" style="height:104px;" src="${SPRITE_PATHS.recycled_goods}" alt="再生された製品">
          <div style="text-align:left; max-width:340px;">
            <div class="choice-label" style="font-size:17px; color:var(--green-dark);">✨ <ruby>資源<rt>しげん</rt></ruby>がうまれかわったよ！</div>
            <div class="choice-desc">
              <ruby>施設<rt>しせつ</rt></ruby>で<ruby>正<rt>ただ</rt></ruby>しく<ruby>処理<rt>しょり</rt></ruby>された<ruby>資源<rt>しげん</rt></ruby>ゴミが、ノートやフリース、あたらしいボトルになって<ruby>活躍<rt>かつやく</rt></ruby>しているよ！
            </div>
          </div>
        </div>

        <div class="stamps-row">
          ${MISSIONS.map(
            (m) => `
            <div class="stamp-slot earned">
              <div class="stamp-circle">💮</div>
              <div style="font-size:12px; font-weight:900;">M${m.id}: ${m.stampLabelHtml}</div>
            </div>
          `
          ).join('')}
          ${
            this.ecoQuizCleared
              ? `<div class="stamp-slot special-stamp earned">
                   <div class="stamp-circle">🏅</div>
                   <div style="font-size:12px; font-weight:900;">エコクイズ</div>
                 </div>`
              : ''
          }
        </div>

        <div class="cards-4r-grid">
          ${CARDS_4R.map(
            (card) => `
            <div class="card-4r">
              <img class="card-4r-img" style="height:64px;" src="${SPRITE_PATHS[card.spriteKey]}" alt="">
              <span class="card-4r-en" style="background:${card.color};">${card.en}</span>
              <div class="card-4r-ja">${card.kana}：${card.actionHtml}</div>
            </div>
          `
          ).join('')}
        </div>

        <div class="municipality-note">${FOUR_R_PRINCIPLE_HTML}</div>
        <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>

        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn btn-orange" data-action="open-crafts">✂️ おうち<ruby>工作<rt>こうさく</rt></ruby>ずかんをみる</button>
          <button class="btn btn-green" data-action="go-hub">🗺️ もういちど<ruby>施設<rt>しせつ</rt></ruby>をたんけんする</button>
          <button class="btn btn-yellow" data-action="reset-all">🔄 はじめからあそぶ</button>
        </div>
      </div>
    `;
  }

  // ---------- MINI-GAME A: PET BOTTLE PREP ----------
  private setupPetPrepMiniGame(): void {
    this.petPrepLocked = false;
    this.petPrepMsg = '';
    this.petPrepStars = 0;
    this.petPrepSparkleScore = 0;
    this.resetPetBottleState(0);
  }

  private resetPetBottleState(bottleIndex: number): void {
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
      exitProgress: 0,
    };
  }

  private renderPetPrepMiniGame(): void {
    const pp = this.renderer.petPrep;
    const bottleNames = ['🍵 おちゃボトル', '🍊 オレンジジュース', '🫧 サイダーボトル'];
    const bottleLabel = bottleNames[pp.bottleIndex % bottleNames.length];

    const stepLabels = [
      { idx: 0, icon: '🔴', text: '1. キャップ' },
      { idx: 1, icon: '🏷️', text: '2. ラベル' },
      { idx: 2, icon: '💧', text: '3. すすぐ' },
      { idx: 3, icon: '↔️', text: '4. よこからつぶす' },
    ];

    let btnLabel = '';
    let btnCls = 'btn-orange';
    if (pp.step === 0) {
      const rem = pp.capMaxTaps - pp.capTaps;
      btnLabel = `🔴 くるくる回してはずす！（あと${rem}かい）`;
      btnCls = 'btn-orange';
    } else if (pp.step === 1) {
      const rem = pp.labelMaxTaps - pp.labelTaps;
      btnLabel = `🏷️ ペリペリはがす！（あと${rem}かい）`;
      btnCls = 'btn-sky';
    } else if (pp.step === 2) {
      if (!pp.waterPoured) {
        btnLabel = '🚰 お水をいれる！';
        btnCls = 'btn-sky';
      } else {
        btnLabel = `🫧 シャカシャカふる！（ピカピカ ${pp.cleanMeter}%）`;
        btnCls = 'btn-green';
      }
    } else if (pp.step === 3) {
      const rem = pp.squashMaxTaps - pp.squashTaps;
      btnLabel = `↔️ よこから軽くつぶす！（あと${rem}かい）`;
      btnCls = 'btn-yellow';
    }

    const defaultGuide =
      pp.step === 0
        ? `${bottleLabel}をピカピカにしよう！まずは<strong>キャップ</strong>をなんかいもタップしてくるくるはずそう！`
        : pp.step === 1
          ? 'ポンッ！キャップがはずれたよ！つぎは<strong>ラベル</strong>をタップしてペリペリはがそう！'
          : pp.step === 2 && !pp.waterPoured
            ? 'スッキリ！つぎは<strong>じゃぐち</strong>からお<ruby>水<rt>みず</rt></ruby>をいれてすすごう！'
            : pp.step === 2
              ? 'ボトルをタップして<strong>シャカシャカ</strong>ふろう！ピカピカ100%をめざしてね！'
              : pp.step === 3
                ? '✨ ピカピカ100%！さいごに<strong>よこから軽くつぶして</strong>、かさを小さくしよう！'
                : '🌟 すっきり<ruby>完成<rt>かんせい</rt></ruby>！リサイクルへしゅっぱつ！';

    const starsHtml = Array.from({ length: this.petPrepTotal }, (_, i) =>
      i < this.petPrepStars ? '⭐' : '☆'
    ).join('');

    this.uiLayer.innerHTML = `
      ${this.renderTopHud(`🧴 ペットボトル ぴかぴか<ruby>大作戦<rt>だいさくせん</rt></ruby>（${Math.min(pp.bottleIndex + 1, this.petPrepTotal)}/${this.petPrepTotal}）`)}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:5px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
            <div class="guide-text">${this.petPrepMsg || defaultGuide}</div>
            <div class="hud-pill" style="background:#f8f4e3; white-space:nowrap;">${starsHtml} ${this.petPrepSparkleScore}pt</div>
          </div>
          <div class="pet-steps-row">
            ${stepLabels
              .map((s) => {
                const stateCls = pp.step > s.idx ? 'done' : pp.step === s.idx ? 'active' : '';
                return `<span class="pet-step-pill ${stateCls}">${pp.step > s.idx ? '✅' : s.icon} ${s.text}</span>`;
              })
              .join('')}
          </div>
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          ${
            pp.step < 4
              ? `<button class="btn ${btnCls} pet-action-btn" data-action="pet-action">${btnLabel}</button>`
              : `<div class="combo-banner">✨ ピカピカ＆すっきり！リサイクルOK！ ✨</div>`
          }
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          <div class="municipality-note">ペットボトルの<ruby>出<rt>だ</rt></ruby>し<ruby>方<rt>かた</rt></ruby>や、つぶすかどうかは<ruby>市<rt>し</rt></ruby>や<ruby>町<rt>まち</rt></ruby>によって<ruby>違<rt>ちが</rt></ruby>うよ。<ruby>実際<rt>じっさい</rt></ruby>のルールを<ruby>確<rt>たし</rt></ruby>かめよう！</div>
        </div>
      </div>
    `;
  }

  private handlePetPrepAction(): void {
    const pp = this.renderer.petPrep;
    if (!pp.active || this.petPrepLocked || pp.step >= 4) return;

    if (pp.step === 0) {
      // Step 1: Unscrew cap (3 taps -> pop!)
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
          pp.capTaps === 1 ? 'くるっ！' : 'もうちょっと！',
          '#c47842',
          0.95
        );
        this.petPrepMsg = `🔴 くるくる…あと<strong>${pp.capMaxTaps - pp.capTaps}かい</strong>タップではずれるよ！`;
      } else {
        pp.step = 1;
        this.petPrepSparkleScore += 40;
        this.score += 40;
        this.audio.playCapPop();
        this.renderer.spawnStars(0.5, 0.32, 20, true);
        this.renderer.spawnFloatingText(0.5, 0.28, 'ポンッ！✨', '#c86d68', 1.2);
        this.petPrepMsg = '🔴 ポンッ！キャップがはずれたよ！つぎは<strong>ラベル</strong>をペリペリはがそう！';
        this.triggerGuideJump();
      }
      this.renderCurrentScreen();
    } else if (pp.step === 1) {
      // Step 2: Peel label strip-by-strip (3 taps)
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
          pp.labelTaps === 1 ? 'ペリッ！' : 'ペリペリ！',
          '#548da3',
          1.0
        );
        this.petPrepMsg = `🏷️ いいぞ！あと<strong>${pp.labelMaxTaps - pp.labelTaps}かい</strong>タップではがしきろう！`;
      } else {
        pp.step = 2;
        this.petPrepSparkleScore += 40;
        this.score += 40;
        this.audio.playPop();
        this.renderer.spawnStars(0.5, 0.5, 22, true);
        this.renderer.spawnFloatingText(0.5, 0.44, 'スッキリ！✨', '#4a8a5b', 1.15);
        this.petPrepMsg = '🏷️ ラベルがきれいにはがれたよ！つぎはお<ruby>水<rt>みず</rt></ruby>をいれてすすごう！';
        this.triggerGuideJump();
      }
      this.renderCurrentScreen();
    } else if (pp.step === 2) {
      // Step 3: Pour water (1 tap) -> Shake bottle (4 taps to 100%)
      if (!pp.waterPoured) {
        pp.waterPoured = true;
        pp.waterPourTimer = 0.65;
        this.petPrepSparkleScore += 25;
        this.score += 25;
        this.audio.playWaterPour();
        this.renderer.spawnBubbles(0.5, 0.48, 16);
        this.renderer.spawnFloatingText(0.5, 0.34, 'じゃーっ！💧', '#548da3', 1.1);
        this.petPrepMsg = '💧 お<ruby>水<rt>みず</rt></ruby>がはいったよ！ボトルをタップして<strong>シャカシャカ</strong>ふろう！';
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
            shakeIdx % 2 === 1 ? 'シャカシャカ！' : 'あわあわ！🫧',
            '#548da3',
            1.0
          );
          this.petPrepMsg = `🫧 シャカシャカ！ピカピカ度 <strong>${pp.cleanMeter}%</strong>！もっとふろう！`;
        } else {
          pp.step = 3;
          this.petPrepSparkleScore += 50;
          this.score += 50;
          this.audio.playDiscover();
          this.renderer.spawnStars(0.5, 0.48, 26, true);
          this.renderer.spawnFloatingText(0.5, 0.36, 'ピカピカ100%✨', '#4a8a5b', 1.2);
          this.petPrepMsg = '✨ なかがピカピカ100%になったよ！さいごに<strong>よこから軽くつぶして</strong>、かさを小さくしよう！';
          this.triggerGuideJump();
        }
        this.renderCurrentScreen();
      }
    } else if (pp.step === 3) {
      // Step 4: よこから軽くつぶす (2 taps!)
      pp.squashTaps += 1;
      pp.wiggleTimer = 0.25;
      this.audio.playBottleCrush(pp.squashTaps);
      if (pp.squashTaps < pp.squashMaxTaps) {
        this.petPrepSparkleScore += 30;
        this.score += 30;
        this.renderer.spawnStars(0.5, 0.54, 12, false);
        this.renderer.spawnFloatingText(0.5, 0.42, 'ベコッ！', '#c47842', 1.1);
        this.petPrepMsg = '💥 ベコッ！もう1かい、よこから軽くつぶそう！';
        this.renderCurrentScreen();
      } else {
        pp.step = 4;
        this.petPrepLocked = true;
        this.petPrepStars += 1;
        this.petPrepSparkleScore += 80;
        this.score += 80;
        this.renderer.spawnStars(0.5, 0.52, 28, true);
        this.renderer.spawnFloatingText(0.5, 0.4, 'かさが小さくなった！⭐', '#c86d68', 1.25);
        this.petPrepMsg = '🌟 かさが小さくなったよ！リサイクルに出しやすくなったね！';
        this.renderCurrentScreen();
        this.triggerGuideJump();

        setTimeout(() => {
          if (this.screen !== 'minigame_pet') return;
          pp.exitProgress = 0.01;
        }, 550);

        setTimeout(() => {
          if (this.screen !== 'minigame_pet') return;
          const nextIdx = pp.bottleIndex + 1;
          if (nextIdx >= this.petPrepTotal) {
            this.petPrepCleared = true;
            this.persist();
            const starsBig = '⭐'.repeat(this.petPrepStars);
            this.showMiniGameClearModal(
              '🧴 ペットボトル ぴかぴかマスター！',
              `<div class="pet-tally-box">
                 <div class="pet-tally-stars">${starsBig}</div>
                 <div class="pet-tally-score">キラキラ スコア：<strong>${this.petPrepSparkleScore} てん</strong></div>
               </div>
               3ほんぜんぶ、キャップとラベルをはずしてピカピカにし、よこから軽くつぶせたね！きれいにすると、あたらしいペットボトルや<ruby>服<rt>ふく</rt></ruby>にうまれかわりやすくなるよ！`,
              'minigame_pet'
            );
          } else {
            this.resetPetBottleState(nextIdx);
            this.petPrepLocked = false;
            this.petPrepMsg = '';
            this.renderCurrentScreen();
          }
        }, 1150);
      }
    }
    this.syncWindowState();
  }

  // ---------- MINI-GAME B: CRANE CATCH ----------
  private setupCraneMiniGame(): void {
    this.craneCaughtCount = 0;
    this.craneMsg = '';
    this.craneHint = '';
    const craneItems = buildVariedSortQueue(this.craneTotal);
    const pitItems: CranePitItem[] = craneItems.map((def, idx) => ({
      id: idx,
      spriteKey: def.spriteKey,
      category: def.category,
      nameHtml: def.nameHtml,
      hintHtml: def.hintHtml,
      nx: 0.22 + idx * 0.14,
      phase: idx * 1.3,
      collected: false,
    }));
    this.renderer.crane = {
      active: true,
      phase: 'aim',
      trolleyX: 0.5,
      trolleyDir: 1,
      dropDepth: 0,
      clawOpen: 0.78,
      heldItem: null,
      targetChute: null,
      wobbleTimer: 0,
      pitItems,
    };
  }

  private renderCraneMiniGame(): void {
    const cr = this.renderer.crane;
    const defaultGuide =
      cr.phase === 'choose' && cr.heldItem
        ? `🪝 <strong>${cr.heldItem.nameHtml}</strong>をつかんだよ！どちらの<ruby>施設<rt>しせつ</rt></ruby>へはこぶ？`
        : cr.phase === 'deliver'
          ? '🚚 クレーンで<ruby>処理施設<rt>しょりしせつ</rt></ruby>へはこんでいるよ！'
          : 'クレーンがうごいているよ！ゴミのうえでタップして<strong>つかまえよう</strong>！';

    this.uiLayer.innerHTML = `
      ${this.renderTopHud(`🪝 ごみクレーン キャッチ（${this.craneCaughtCount}/${this.craneTotal}）`)}
      <div class="conveyor-hud-middle">
        <div style="display:flex; flex-direction:column; align-items:center; gap:6px; width:100%;">
          <div class="guide-bar">
            <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
            <div class="guide-text">${this.craneMsg || defaultGuide}</div>
          </div>
          ${cr.heldItem ? `<div class="sort-item-tag">${cr.heldItem.nameHtml}</div>` : ''}
        </div>

        <div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">
          ${this.craneHint ? `<div class="hint-bubble">${this.craneHint}</div>` : ''}
          ${
            cr.phase === 'choose'
              ? `<div class="bins-row">
                   <button class="sort-bin-btn bin-burnable" data-crane-chute="burnable">
                     <div class="bin-icon-circle">🔥</div>
                     <div class="bin-text-col">
                       <div class="bin-title"><ruby>焼却炉<rt>しょうきゃくろ</rt></ruby>へはこぶ</div>
                       <div class="bin-sub">もやすゴミ</div>
                     </div>
                   </button>
                   <button class="sort-bin-btn bin-resource" data-crane-chute="resource">
                     <div class="bin-icon-circle">♻️</div>
                     <div class="bin-text-col">
                       <div class="bin-title">リサイクルへはこぶ</div>
                       <div class="bin-sub"><ruby>資源<rt>しげん</rt></ruby>ゴミ</div>
                     </div>
                   </button>
                 </div>`
              : `<button class="btn btn-orange btn-lg" data-action="crane-drop" ${cr.phase !== 'aim' ? 'disabled style="opacity:0.65;"' : ''}>
                   🪝 クレーンをおろす！
                 </button>`
          }
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
        </div>
      </div>
    `;
  }

  private triggerCraneDrop(): void {
    const cr = this.renderer.crane;
    if (!cr.active || cr.phase !== 'aim') return;
    this.audio.playClick();
    cr.phase = 'drop';
    this.craneMsg = '⬇️ クレーンがおちていくよ…！';
    this.craneHint = '';
    this.renderCurrentScreen();
  }

  private updateCrane(dt: number): void {
    const cr = this.renderer.crane;
    if (!cr.active) return;

    if (cr.phase === 'drop') {
      cr.dropDepth = Math.min(1, cr.dropDepth + dt * 2.4);
      if (cr.dropDepth >= 1) {
        // Forgiving kid-friendly grab: grab nearest uncollected item
        let best: CranePitItem | null = null;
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
          this.craneMsg = '';
        } else {
          cr.clawOpen = 0.12;
          this.audio.playGentleShake();
          this.craneMsg = '💡 おしい！もういちどゴミのうえでクレーンをおろしてみよう！';
        }
        cr.phase = 'lift';
      }
    } else if (cr.phase === 'lift') {
      cr.dropDepth = Math.max(0, cr.dropDepth - dt * 2.2);
      if (cr.dropDepth <= 0) {
        if (cr.heldItem) {
          cr.phase = 'choose';
          this.renderCurrentScreen();
          this.triggerGuideJump();
        } else {
          cr.phase = 'aim';
          this.renderCurrentScreen();
        }
      }
    } else if (cr.phase === 'deliver' && cr.targetChute) {
      const destX = cr.targetChute === 'burnable' ? 0.22 : 0.78;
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
        this.renderer.triggerProcessEffect(dest === 'burnable' ? 'incinerate' : 'recycle');
        this.renderer.spawnStars(destX, 0.45, 20, dest === 'resource');

        if (this.craneCaughtCount >= this.craneTotal) {
          cr.phase = 'done';
          this.craneCleared = true;
          this.persist();
          this.renderCurrentScreen();
          setTimeout(() => {
            if (this.screen === 'minigame_crane') {
              this.showMiniGameClearModal(
                '🪝 クレーンめいじん！',
                '5つのゴミをクレーンでじょうずにつかんで、<ruby>正<rt>ただ</rt></ruby>しい<ruby>施設<rt>しせつ</rt></ruby>へはこべたね！<ruby>処理場<rt>しょりじょう</rt></ruby>でも大きなクレーンがゴミをまぜたりはこんだりして大かつやくしているよ！',
                'minigame_crane'
              );
            }
          }, 700);
        } else {
          cr.phase = 'aim';
          this.craneMsg = '🌟 ナイスキャッチ！つぎのゴミもつかまえよう！';
          this.renderCurrentScreen();
          this.triggerGuideJump();
        }
      }
    }
  }

  private handleCraneChuteChoice(dest: SortCategory): void {
    const cr = this.renderer.crane;
    if (!cr.active || cr.phase !== 'choose' || !cr.heldItem) return;
    if (cr.heldItem.category === dest) {
      this.audio.playPop();
      this.craneHint = '';
      this.craneMsg = '';
      cr.targetChute = dest;
      cr.phase = 'deliver';
      this.renderCurrentScreen();
    } else {
      this.audio.playGentleShake();
      cr.wobbleTimer = 0.45;
      this.craneHint =
        cr.heldItem.category === 'burnable'
          ? '🔥 もやすゴミは、ひだりの<strong><ruby>焼却炉<rt>しょうきゃくろ</rt></ruby></strong>へはこんでみよう！'
          : '♻️ <ruby>資源<rt>しげん</rt></ruby>ゴミは、みぎの<strong>リサイクル</strong>へはこんでみよう！';
      this.renderCurrentScreen();
    }
  }

  // ---------- MINI-GAME C: ECO QUIZ CORNER ----------
  private setupEcoQuiz(): void {
    this.quizIndex = 0;
    this.quizResolved = false;
    this.quizFeedback = '';
    this.quizFirstTryCorrect = 0;
    this.quizHadWrongOnCurrent = false;
    this.quizStreak = 0;
    this.quizTriedWrong.clear();
  }

  private renderEcoQuiz(): void {
    const q = ECO_QUIZ_QUESTIONS[this.quizIndex];
    const total = ECO_QUIZ_QUESTIONS.length;
    if (!q) return;

    const guideMsg =
      this.quizFeedback ||
      'もんだいをよんで、せいかいだと思うボタンをタップしてね！（まちがえてもなんかいでもちょうせんできるよ！）';

    const progressDotsHtml = ECO_QUIZ_QUESTIONS.map((_, i) => {
      const done = i < this.quizIndex || (i === this.quizIndex && this.quizResolved);
      const isCurrent = i === this.quizIndex && !this.quizResolved;
      const cls = done ? 'done' : isCurrent ? 'current' : '';
      const symbol = done ? '★' : String(i + 1);
      return `<span class="quiz-dot ${cls}" title="${i + 1}もんめ">${symbol}</span>`;
    }).join('');

    this.uiLayer.innerHTML = `
      ${this.renderTopHud(`❓ エコクイズ コーナー（${this.quizIndex + 1}/${total}）`)}
      <div class="quiz-stage">
        <div class="guide-bar">
          <img class="guide-mini navi-face" src="${this.guideImg()}" alt="ナビ">
          <div class="guide-text">${guideMsg}</div>
        </div>
        <div class="quiz-card">
          <div class="quiz-progress-row">
            <div class="quiz-progress-dots" aria-label="しんちょく">${progressDotsHtml}</div>
            ${
              this.quizStreak >= 2
                ? `<span class="quiz-streak-pill">🔥 ${this.quizStreak}れんぞく せいかい！</span>`
                : ''
            }
          </div>
          <div class="quiz-header-row">
            <div class="quiz-sprite-frame" style="background:${q.badgeColor}22; border-color:${q.badgeColor};">
              <img class="quiz-sprite ${this.quizResolved ? 'celebrate' : ''}" src="${SPRITE_PATHS[q.spriteKey]}" alt="">
            </div>
            <div class="quiz-q-col">
              <span class="quiz-badge" style="background:${q.badgeColor};">${q.badge}</span>
              <div class="quiz-question">${q.questionHtml}</div>
            </div>
          </div>
          <div class="quiz-choices-col">
            ${q.choices
              .map((c, idx) => {
                const letters = ['A', 'B', 'C'];
                const pickedCorrect = this.quizResolved && c.isCorrect;
                const triedWrong = this.quizTriedWrong.has(c.id);
                const stateCls = pickedCorrect ? 'correct-picked' : triedWrong ? 'wrong-tried' : '';
                const disabledAttr = this.quizResolved && !c.isCorrect ? 'disabled style="opacity:0.52;"' : '';
                return `
                  <button class="quiz-choice-btn ${stateCls}" data-quiz-choice="${c.id}" ${disabledAttr}>
                    <span class="quiz-choice-letter">${pickedCorrect ? '✓' : letters[idx] ?? idx + 1}</span>
                    <span class="quiz-choice-label">${c.labelHtml}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          ${
            this.quizResolved
              ? `<button class="btn btn-green" data-action="quiz-next">
                  ${this.quizIndex < total - 1 ? 'つぎのもんだいへ ➔' : '💮 マスタースタンプをもらう！'}
                 </button>`
              : ''
          }
        </div>
        <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
      </div>
    `;
  }

  private handleEcoQuizChoice(choiceId: string, btn: HTMLElement): void {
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
        this.quizStreak >= 2 ? `🌟 ${this.quizStreak}れんぞくせいかい！` : 'せいかい！✨',
        '#4a8a5b',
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
      btn.classList.add('wrong-tried');
      btn.classList.remove('shake');
      void btn.offsetWidth;
      btn.classList.add('shake');
      this.quizFeedback = q.wrongHintHtml;
      const guideEl = this.uiLayer.querySelector('.guide-text');
      if (guideEl) guideEl.innerHTML = this.quizFeedback;
    }
    this.syncWindowState();
  }

  private advanceEcoQuiz(): void {
    this.audio.playClick();
    if (this.quizIndex < ECO_QUIZ_QUESTIONS.length - 1) {
      this.quizIndex += 1;
      this.quizResolved = false;
      this.quizFeedback = '';
      this.quizHadWrongOnCurrent = false;
      this.quizTriedWrong.clear();
      this.renderEcoQuiz();
      this.bindUiEvents();
      this.syncWindowState();
    } else {
      this.showEcoQuizClearModal();
    }
  }

  private showEcoQuizClearModal(): void {
    const total = ECO_QUIZ_QUESTIONS.length;
    this.ecoQuizCleared = true;
    this.ecoQuizBestScore = Math.max(this.ecoQuizBestScore, this.quizFirstTryCorrect);
    this.persist();

    this.audio.playStamp();
    this.audio.playFanfare();
    this.renderer.spawnConfettiBurst(65);
    this.renderer.spawnStars(0.5, 0.36, 28, true);

    const rankText =
      this.quizFirstTryCorrect === total
        ? '⭐⭐⭐ パーフェクトはかせ！'
        : this.quizFirstTryCorrect >= Math.ceil(total * 0.75)
          ? '⭐⭐ すごい！エコクイズはかせ！'
          : '⭐ ぜんもんクリア！おめでとう！';

    this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel quiz-clear-modal">
          <div class="title-tag" style="background:#a86684;">💮 とくべつスタンプ ゲット！</div>
          <h2 class="modal-title">🏅 エコクイズ マスター！</h2>
          <div class="quiz-master-stamp-wrap">
            <div class="quiz-master-stamp" aria-label="エコクイズ マスタースタンプ">
              <div class="quiz-master-stamp-icon">🏅</div>
              <div class="quiz-master-stamp-text">エコクイズ<br>マスター</div>
            </div>
            <div class="pet-tally-box" style="margin-bottom:0; flex:1; min-width:220px;">
              <div class="pet-tally-stars" style="font-size:clamp(17px,2.1vw,23px);">${rankText}</div>
              <div class="pet-tally-score">1かいめせいかい：<strong>${this.quizFirstTryCorrect}/${total} もん</strong></div>
              <div class="choice-desc">スタンプちょうに とくべつスタンプがふえたよ！</div>
            </div>
          </div>
          <p class="guide-text" style="margin:0;">
            ゴミの<ruby>分別<rt>ぶんべつ</rt></ruby>や4R、<ruby>処理場<rt>しょりじょう</rt></ruby>のしくみをたくさんまなべたね！おうちでもぜひ<ruby>実践<rt>じっせん</rt></ruby>してみよう！
          </p>
          <div class="municipality-note">${MUNICIPALITY_NOTICE_HTML}</div>
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            <button class="btn btn-green" id="eq-replay">🔄 もういちどちょうせん</button>
            <button class="btn btn-yellow" id="eq-hub">🗺️ マップへもどる</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('eq-replay')?.addEventListener('click', () => {
      this.audio.playClick();
      this.goToScreen('eco_quiz');
    });
    document.getElementById('eq-hub')?.addEventListener('click', () => {
      this.audio.playClick();
      this.goToScreen('hub');
    });
  }

  private showMiniGameClearModal(titleHtml: string, bodyHtml: string, replayScreen: ScreenId): void {
    this.audio.playFanfare();
    this.renderer.spawnConfettiBurst(50);
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-panel" style="max-width:600px;">
          <div class="title-tag" style="background:var(--green-main);">🎉 ミニゲーム クリア！</div>
          <h2 class="modal-title">${titleHtml}</h2>
          <p class="guide-text" style="margin:0;">${bodyHtml}</p>
          <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
            <button class="btn btn-green btn-lg" id="mg-replay">🔄 もういちどあそぶ</button>
            <button class="btn btn-yellow" id="mg-hub">🗺️ マップへもどる</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('mg-replay')?.addEventListener('click', () => {
      this.audio.playClick();
      this.goToScreen(replayScreen);
    });
    document.getElementById('mg-hub')?.addEventListener('click', () => {
      this.audio.playClick();
      this.goToScreen('hub');
    });
  }

  // ---------- MODALS: STAMPS, 4R CARDS & 工作ずかん ----------
  private openCraftBookModal(selectedId?: string): void {
    this.audio.playClick();
    const selected = selectedId ? CRAFT_IDEAS.find((c) => c.id === selectedId) : undefined;

    if (selected) {
      const card = CARDS_4R.find((c) => c.id === selected.cardId)!;
      const owned = this.cards.has(card.id);
      const isFav = this.favoriteCrafts.has(selected.id);
      this.modalLayer.innerHTML = `
        <div class="modal-backdrop" data-close-modal="true">
          <div class="modal-panel">
            <div style="display:flex; width:100%; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-sm btn-yellow" data-craft-back="true">⬅️ いちらんへ</button>
              <span class="craft-tag" style="background:${card.color}; font-size:13px; padding:4px 12px;">
                ${owned ? '🌟' : '🃏'} ${card.en}（${card.kana}）
              </span>
            </div>
            <div class="craft-detail-box">
              <div class="craft-detail-header">
                <img class="craft-card-img" style="height:88px;" src="${SPRITE_PATHS[selected.spriteKey]}" alt="">
                <div style="flex:1; min-width:200px;">
                  <h2 class="modal-title" style="text-align:left; font-size:clamp(18px,2.4vw,26px);">
                    ${selected.icon} ${selected.titleHtml}
                  </h2>
                  <div class="choice-desc">${selected.subtitleHtml}（${selected.difficulty}）</div>
                </div>
              </div>
              <div>
                <h3 class="craft-section-title">🧺 よういするもの（ざいりょう）</h3>
                <ul class="craft-list">
                  ${selected.materialsHtml.map((m) => `<li>${m}</li>`).join('')}
                </ul>
              </div>
              <div>
                <h3 class="craft-section-title">✂️ つくりかた</h3>
                <ol class="craft-list">
                  ${selected.stepsHtml.map((s) => `<li>${s}</li>`).join('')}
                </ol>
              </div>
              <div class="craft-safety-box">⚠️ <strong>あんぜんポイント：</strong> ${selected.safetyTipHtml}</div>
              <div class="municipality-note" style="width:100%;">🌱 ${selected.ecoPointHtml}</div>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
              <button class="btn ${isFav ? 'btn-orange' : 'btn-green'}" data-craft-fav="${selected.id}">
                ${isFav ? '❤️ つくってみたいリストずみ！' : '🤍 つくってみたい！'}
              </button>
              <button class="btn btn-yellow" data-close-modal="true">とじる</button>
            </div>
          </div>
        </div>
      `;
    } else {
      this.modalLayer.innerHTML = `
        <div class="modal-backdrop" data-close-modal="true">
          <div class="modal-panel">
            <h2 class="modal-title">✂️ おうちリサイクル<ruby>工作<rt>こうさく</rt></ruby>ずかん</h2>
            <p class="choice-desc" style="margin:0;">
              あつめた4Rカードや<ruby>空<rt>あ</rt></ruby>き<ruby>容器<rt>ようき</rt></ruby>をつかって、おうちでできる<ruby>工作<rt>こうさく</rt></ruby>をえらんでみてね！
            </p>
            <div class="craft-grid">
              ${CRAFT_IDEAS.map((craft) => {
                const card = CARDS_4R.find((c) => c.id === craft.cardId)!;
                const owned = this.cards.has(card.id);
                const isFav = this.favoriteCrafts.has(craft.id);
                return `
                  <button class="craft-card" data-craft-open="${craft.id}">
                    ${isFav ? `<span class="craft-fav-badge">❤️ きになる</span>` : ''}
                    <img class="craft-card-img" src="${SPRITE_PATHS[craft.spriteKey]}" alt="">
                    <div class="craft-card-title">${craft.icon} ${craft.titleHtml}</div>
                    <div class="craft-card-sub">${craft.subtitleHtml}</div>
                    <div class="craft-badges-row">
                      <span class="craft-tag" style="background:${card.color};">
                        ${owned ? '🌟 ' : ''}${card.kana}
                      </span>
                      <span class="craft-tag" style="background:#7e7063;">${craft.difficulty}</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
            <button class="btn btn-yellow" data-close-modal="true">とじる</button>
          </div>
        </div>
      `;
    }

    this.bindModalEvents();
    this.modalLayer.querySelectorAll<HTMLElement>('[data-craft-open]').forEach((el) => {
      el.addEventListener('click', () => {
        this.openCraftBookModal(el.dataset.craftOpen);
      });
    });
    this.modalLayer.querySelectorAll<HTMLElement>('[data-craft-back]').forEach((el) => {
      el.addEventListener('click', () => {
        this.openCraftBookModal();
      });
    });
    this.modalLayer.querySelectorAll<HTMLElement>('[data-craft-fav]').forEach((el) => {
      el.addEventListener('click', () => {
        const cid = el.dataset.craftFav!;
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

  private openStampsModal(): void {
    this.audio.playClick();
    const quizTotal = ECO_QUIZ_QUESTIONS.length;
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop" data-close-modal="true">
        <div class="modal-panel">
          <h2 class="modal-title">💮 ミッションスタンプちょう（${this.stamps.size}/5）</h2>
          <div class="stamps-row">
            ${MISSIONS.map((m) => {
              const earned = this.stamps.has(m.id);
              return `
                <div class="stamp-slot ${earned ? 'earned' : ''}">
                  <div class="stamp-circle">${earned ? '💮' : '？'}</div>
                  <div style="font-size:13px; font-weight:900;">ミッション${m.id}</div>
                  <div style="font-size:12px; color:var(--ink-soft);">${m.titleHtml}</div>
                </div>
              `;
            }).join('')}
            <div class="stamp-slot special-stamp ${this.ecoQuizCleared ? 'earned' : ''}">
              <div class="stamp-circle">${this.ecoQuizCleared ? '🏅' : '❓'}</div>
              <div style="font-size:13px; font-weight:900;">とくべつ</div>
              <div style="font-size:12px; color:var(--ink-soft); line-height:1.35;">
                ${
                  this.ecoQuizCleared
                    ? `エコクイズ<br>マスター${this.ecoQuizBestScore > 0 ? `<br>(${this.ecoQuizBestScore}/${quizTotal})` : ''}`
                    : 'エコクイズ<br>クリアでゲット！'
                }
              </div>
            </div>
          </div>
          <p class="choice-desc" style="margin:0;">
            5つのスタンプをぜんぶあつめると、「ゴミ<ruby>処理<rt>しょり</rt></ruby>マスター」になれるよ！エコクイズクリアで<strong>とくべつスタンプ</strong>もゲット！
          </p>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            ${
              !this.ecoQuizCleared
                ? `<button class="btn btn-green" id="stamps-to-quiz">❓ エコクイズにちょうせん！</button>`
                : ''
            }
            <button class="btn btn-yellow" data-close-modal="true">とじる</button>
          </div>
        </div>
      </div>
    `;
    this.bindModalEvents();
    document.getElementById('stamps-to-quiz')?.addEventListener('click', () => {
      this.audio.playClick();
      this.goToScreen('eco_quiz');
    });
  }

  private openCardsModal(): void {
    this.audio.playClick();
    this.modalLayer.innerHTML = `
      <div class="modal-backdrop" data-close-modal="true">
        <div class="modal-panel">
          <h2 class="modal-title">🃏 4Rカードコレクション（${this.cards.size}/4）</h2>
          <div class="cards-4r-grid">
            ${CARDS_4R.map((card) => {
              const owned = this.cards.has(card.id);
              return `
                <div class="card-4r ${owned ? '' : 'locked'}">
                  ${
                    owned
                      ? `<img class="card-4r-img" src="${SPRITE_PATHS[card.spriteKey]}" alt="">`
                      : `<div style="height:76px; display:flex; align-items:center; justify-content:center; font-size:36px;">❓</div>`
                  }
                  <span class="card-4r-en" style="background:${owned ? card.color : '#9b9388'};">${card.en}</span>
                  <div class="card-4r-ja">${card.kana}：${card.actionHtml}</div>
                  <div class="card-4r-desc">${owned ? card.descHtml : 'ミッションをクリアしてゲットしよう！'}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="municipality-note">${FOUR_R_PRINCIPLE_HTML}</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button class="btn btn-orange" id="cards-to-crafts">✂️ 4R<ruby>工作<rt>こうさく</rt></ruby>ずかんをみる</button>
            <button class="btn btn-yellow" data-close-modal="true">とじる</button>
          </div>
        </div>
      </div>
    `;
    this.bindModalEvents();
    document.getElementById('cards-to-crafts')?.addEventListener('click', () => {
      this.openCraftBookModal();
    });
  }

  private closeModal(): void {
    this.modalLayer.innerHTML = '';
  }

  private bindModalEvents(): void {
    this.modalLayer.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target === el || el.tagName === 'BUTTON') {
          this.audio.playClick();
          this.closeModal();
        }
      });
    });
  }

  private bindUiEvents(): void {
    this.uiLayer.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        const act = el.dataset.action;
        if (act === 'start-game') {
          this.audio.playFanfare();
          this.goToScreen('hub');
        } else if (act === 'go-hub') {
          this.audio.playClick();
          this.goToScreen('hub');
        } else if (act === 'go-goal') {
          this.audio.playClick();
          this.goToScreen('goal');
        } else if (act === 'go-pet-prep') {
          this.audio.playClick();
          this.goToScreen('minigame_pet');
        } else if (act === 'go-crane') {
          this.audio.playClick();
          this.goToScreen('minigame_crane');
        } else if (act === 'go-eco-quiz') {
          this.audio.playClick();
          this.goToScreen('eco_quiz');
        } else if (act === 'quiz-next') {
          this.advanceEcoQuiz();
        } else if (act === 'pet-action') {
          this.handlePetPrepAction();
        } else if (act === 'crane-drop') {
          this.triggerCraneDrop();
        } else if (act === 'open-stamps') {
          this.openStampsModal();
        } else if (act === 'open-cards') {
          this.openCardsModal();
        } else if (act === 'open-crafts') {
          this.openCraftBookModal();
        } else if (act === 'toggle-mute') {
          this.audio.toggleMute();
          this.persist();
          this.renderCurrentScreen();
        } else if (act === 'm1-next') {
          this.audio.playClick();
          if (this.m1Step === 0) {
            this.m1Step = 1;
            this.m1Resolved = false;
            this.m1Feedback = '';
            this.renderMission1();
            this.bindUiEvents();
          } else {
            this.completeMission(
              1,
              ['refuse', 'reduce'],
              'いらないものを<ruby>断<rt>ことわ</rt></ruby>る「リフューズ」と、ゴミを<ruby>減<rt>へ</rt></ruby>らす「リデュース」をまなんだよ！'
            );
          }
        } else if (act === 'm2-next') {
          this.audio.playClick();
          if (this.m2Step < 2) {
            this.m2Step += 1;
            this.m2Transformed = false;
            this.m2Feedback = '';
            this.renderMission2();
            this.bindUiEvents();
          } else {
            this.completeMission(
              2,
              ['reuse'],
              'まだ<ruby>使<rt>つか</rt></ruby>えるものを<ruby>繰<rt>く</rt></ruby>り<ruby>返<rt>かえ</rt></ruby>し<ruby>活用<rt>かつよう</rt></ruby>する「リユース」をまなんだよ！'
            );
          }
        } else if (act === 'm5-finish') {
          this.audio.playClick();
          this.completeMission(
            5,
            ['recycle'],
            'もやすゴミは<ruby>焼却施設<rt>しょうきゃくしせつ</rt></ruby>で、<ruby>資源<rt>しげん</rt></ruby>ゴミはリサイクル<ruby>施設<rt>しせつ</rt></ruby>で、それぞれに<ruby>合<rt>あ</rt></ruby>った<ruby>処理<rt>しょり</rt></ruby>が<ruby>行<rt>おこな</rt></ruby>われるんだね！<ruby>焼却<rt>しょうきゃく</rt></ruby>のあとの<ruby>灰<rt>はい</rt></ruby>のゆくえまで<ruby>見<rt>み</rt></ruby>られたよ！'
          );
        } else if (act === 'reset-all') {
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
          this.goToScreen('hub');
        }
      });
    });

    this.uiLayer.querySelectorAll<HTMLElement>('[data-mission]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playClick();
        const id = Number(el.dataset.mission) as MissionId;
        this.goToScreen(`mission${id}` as ScreenId);
      });
    });

    this.uiLayer.querySelectorAll<HTMLElement>('[data-hotspot]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        const hid = el.dataset.hotspot!;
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

    this.uiLayer.querySelectorAll<HTMLElement>('[data-m1]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        this.handleMission1Choice(el.dataset.m1!, el);
      });
    });

    this.uiLayer.querySelectorAll<HTMLElement>('[data-m2]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        this.handleMission2Choice(el.dataset.m2!, el);
      });
    });

    this.uiLayer.querySelectorAll<HTMLElement>('[data-sort]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        this.handleSortChoice(el.dataset.sort as SortCategory);
      });
    });

    this.uiLayer.querySelectorAll<HTMLElement>('[data-process]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        this.handleProcessChoice(el.dataset.process as SortCategory);
      });
    });

    this.uiLayer.querySelectorAll<HTMLElement>('[data-crane-chute]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        this.handleCraneChuteChoice(el.dataset.craneChute as SortCategory);
      });
    });

    this.uiLayer.querySelectorAll<HTMLElement>('[data-quiz-choice]').forEach((el) => {
      el.addEventListener('click', () => {
        this.audio.unlock();
        this.handleEcoQuizChoice(el.dataset.quizChoice!, el);
      });
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new EcoAdventureGame();
});
