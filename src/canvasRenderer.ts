import { BG_PATHS, SPRITE_PATHS } from './data';
import { ScreenId, SortCategory } from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape: 'star' | 'circle' | 'confetti' | 'smoke' | 'bubble' | 'spark' | 'leaf';
  rot: number;
  vrot: number;
}

interface RingEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FlyingItem {
  spriteKey: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  duration: number;
  rainbowTrail: boolean;
  trailAccum: number;
  onArrive?: () => void;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}

interface CloudPuff {
  x: number; // normalized 0..1.3
  y: number; // normalized 0..0.35
  scale: number;
  speed: number;
  phase: number;
}

export interface ConveyorVisualState {
  active: boolean;
  mode: 'sort' | 'process';
  currentSpriteKey: string | null;
  nextSpriteKey: string | null;
  itemX: number; // normalized 0.14..0.78 riding along belt in sort mode
  itemState: 'riding' | 'stopped' | 'looping';
  stopPauseTimer: number;
  stopperBounce: number;
  itemEnterProgress: number; // 0 -> 1 sliding onto center (process mode)
  shakeTimer: number;
  combo: number;
  resourcesCollected: number;
  cleanedSparkle: boolean;
  processEffect: null | {
    kind: 'incinerate' | 'recycle';
    timer: number;
    duration: number;
  };
}

export interface PetPrepVisualState {
  active: boolean;
  bottleIndex: number; // 0..2
  step: 0 | 1 | 2 | 3 | 4; // 0=cap, 1=label, 2=rinse&shake, 3=squash, 4=done
  capTaps: number;
  capMaxTaps: number;
  capSpinVisual: number;
  capFlyProgress: number;
  labelTaps: number;
  labelMaxTaps: number;
  labelPeelVisual: number;
  labelFlyProgress: number;
  waterPoured: boolean;
  waterLevel: number;
  waterPourTimer: number;
  cleanMeter: number; // 0..100
  cleanVisual: number;
  shakeImpulse: number;
  shakeDir: number;
  squashTaps: number;
  squashMaxTaps: number;
  squashVisual: number;
  wiggleTimer: number;
  enterProgress: number;
  exitProgress: number;
}

export interface CranePitItem {
  id: number;
  spriteKey: string;
  category: SortCategory;
  nameHtml: string;
  hintHtml: string;
  nx: number; // 0.22..0.78
  phase: number;
  collected: boolean;
}

export interface CraneVisualState {
  active: boolean;
  phase: 'aim' | 'drop' | 'lift' | 'choose' | 'deliver' | 'done';
  trolleyX: number; // 0.20..0.80
  trolleyDir: number; // 1 or -1
  dropDepth: number; // 0..1
  clawOpen: number; // 0 closed .. 1 open
  heldItem: CranePitItem | null;
  targetChute: SortCategory | null;
  wobbleTimer: number;
  pitItems: CranePitItem[];
}

const RAINBOW_COLORS = ['#d4837d', '#dda06e', '#dfc474', '#7db389', '#79aec4', '#a38cb8'];

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private images = new Map<string, HTMLImageElement>();
  private width = 1280;
  private height = 720;
  private bgRect = { ox: 0, oy: 0, drawW: 1280, drawH: 720 };
  private time = 0;
  private beltOffset = 0;
  private screen: ScreenId = 'title';
  private particles: Particle[] = [];
  private rings: RingEffect[] = [];
  private flyingItems: FlyingItem[] = [];
  private floatingTexts: FloatingText[] = [];
  private clouds: CloudPuff[] = [
    { x: 0.14, y: 0.13, scale: 0.95, speed: 0.012, phase: 0.4 },
    { x: 0.52, y: 0.09, scale: 1.15, speed: 0.009, phase: 2.1 },
    { x: 0.86, y: 0.17, scale: 0.82, speed: 0.015, phase: 4.0 },
  ];
  private chimneyTimer = 0;
  private furnaceEmberTimer = 0;
  private feverStarTimer = 0;
  private confettiTimer = 0;
  private celebrateConfetti = false;
  private paused = false;

  // Lively reactive timers
  private armSwingLeft = 0;
  private armSwingRight = 0;
  private reuseMagicTimer = 0;
  private hotspotFlash: { x: number; y: number; color: string; timer: number } | null = null;
  public onStopperBounce?: () => void;

  public conveyor: ConveyorVisualState = {
    active: false,
    mode: 'sort',
    currentSpriteKey: null,
    nextSpriteKey: null,
    itemX: 0.18,
    itemState: 'riding',
    stopPauseTimer: 0,
    stopperBounce: 0,
    itemEnterProgress: 1,
    shakeTimer: 0,
    combo: 0,
    resourcesCollected: 0,
    cleanedSparkle: false,
    processEffect: null,
  };

  public petPrep: PetPrepVisualState = {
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
    exitProgress: 0,
  };

  public crane: CraneVisualState = {
    active: false,
    phase: 'aim',
    trolleyX: 0.5,
    trolleyDir: 1,
    dropDepth: 0,
    clawOpen: 0.75,
    heldItem: null,
    targetChute: null,
    wobbleTimer: 0,
    pitItems: [],
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = ctx;
    this.preloadImages();
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  private preloadImages(): void {
    const loadMap = (entries: Record<string, string>, prefix: string) => {
      for (const [key, src] of Object.entries(entries)) {
        if (this.images.has(`${prefix}:${key}`)) continue;
        const img = new Image();
        img.src = src;
        this.images.set(`${prefix}:${key}`, img);
      }
    };
    // 優先読み込み：タイトル／ハブの背景とガイドを先に読み、画面が真っ白にならないようにする。
    // 残りは少し遅らせて読み込む（背景が未読込でもグラデーションの代替表示がある）。
    const firstBg = new Image();
    firstBg.src = BG_PATHS.facility;
    this.images.set('bg:facility', firstBg);
    const firstGuide = new Image();
    firstGuide.src = SPRITE_PATHS.guide;
    this.images.set('sprite:guide', firstGuide);
    setTimeout(() => {
      loadMap(BG_PATHS, 'bg');
      loadMap(SPRITE_PATHS, 'sprite');
    }, 60);
  }

  public resize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  public setScreen(screen: ScreenId): void {
    this.screen = screen;
    this.floatingTexts = [];
    this.celebrateConfetti = screen === 'goal';
    if (screen !== 'mission3' && screen !== 'mission4' && screen !== 'mission5') {
      this.conveyor.active = false;
      this.conveyor.currentSpriteKey = null;
      this.conveyor.processEffect = null;
    }
    if (screen !== 'minigame_pet') {
      this.petPrep.active = false;
    }
    if (screen !== 'minigame_crane') {
      this.crane.active = false;
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public spawnRing(nx: number, ny: number, color = '#dfc474', maxRadius = 85): void {
    this.rings.push({
      x: nx * this.width,
      y: ny * this.height,
      radius: 12,
      maxRadius,
      color,
      life: 0,
      maxLife: 0.48,
    });
  }

  public spawnTapBurst(clientX: number, clientY: number): void {
    const nx = clientX / Math.max(1, this.width);
    const ny = clientY / Math.max(1, this.height);
    this.spawnRing(nx, ny, '#e5cf8e', 44);
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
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
        shape: 'star',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
      });
    }
  }

  public spawnStars(nx: number, ny: number, count = 18, rainbow = false): void {
    const cx = nx * this.width;
    const cy = ny * this.height;
    this.spawnRing(nx, ny, rainbow ? '#74b082' : '#dfc474', rainbow ? 96 : 68);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 95 + Math.random() * 200;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 48,
        size: 8 + Math.random() * 10,
        color: rainbow
          ? RAINBOW_COLORS[i % RAINBOW_COLORS.length]
          : i % 2 === 0
            ? '#e5cf8e'
            : '#7db389',
        life: 0,
        maxLife: 0.65 + Math.random() * 0.4,
        shape: 'star',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
      });
    }
  }

  public spawnBubbles(nx: number, ny: number, count = 16): void {
    const cx = nx * this.width;
    const cy = ny * this.height;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 90,
        y: cy + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 70,
        vy: -70 - Math.random() * 110,
        size: 7 + Math.random() * 11,
        color: i % 2 === 0 ? '#a8d1df' : '#faf7f0',
        life: 0,
        maxLife: 0.7 + Math.random() * 0.45,
        shape: 'bubble',
        rot: 0,
        vrot: 0,
      });
    }
  }

  public triggerHotspotEffect(hotspotId: string, nx: number, ny: number): void {
    const colorMap: Record<string, string> = {
      solar: '#dfc474',
      chimney: '#9ec4d4',
      entrance: '#7db389',
      air_pipe: '#79aec4',
      furnace_window: '#d88c56',
      recycle_press: '#5b9a6b',
    };
    const col = colorMap[hotspotId] ?? '#dfc474';
    this.hotspotFlash = {
      x: nx * this.width,
      y: ny * this.height,
      color: col,
      timer: 0.75,
    };
    this.spawnRing(nx, ny, col, 105);
    this.spawnStars(nx, ny, 16, true);
    if (hotspotId === 'chimney' || hotspotId === 'air_pipe') {
      this.spawnBubbles(nx, ny, 10);
    }
  }

  public triggerReuseMagic(): void {
    this.reuseMagicTimer = 1.4;
    this.spawnRing(0.5, 0.5, '#dfc474', 150);
    this.spawnRing(0.5, 0.5, '#7db389', 110);
    this.spawnStars(0.5, 0.5, 24, true);
  }

  public triggerSortingArm(side: 'left' | 'right'): void {
    if (side === 'left') {
      this.armSwingLeft = 1;
    } else {
      this.armSwingRight = 1;
    }
  }

  public spawnConfettiBurst(count = 45): void {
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
        shape: 'confetti',
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
      });
    }
  }

  public spawnFloatingText(
    nx: number,
    ny: number,
    text: string,
    color = '#c47842',
    scale = 1
  ): void {
    this.floatingTexts.push({
      x: nx * this.width,
      y: ny * this.height,
      vy: -56,
      text,
      color,
      scale,
      life: 0,
      maxLife: 0.95,
    });
  }

  public launchFlyingItem(
    spriteKey: string,
    targetNx: number,
    targetNy: number,
    onArrive?: () => void,
    startNx = 0.5,
    startNy = 0.46
  ): void {
    this.triggerSortingArm(targetNx < 0.5 ? 'left' : 'right');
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
      onArrive,
    });
  }

  public triggerProcessEffect(kind: 'incinerate' | 'recycle'): void {
    this.conveyor.processEffect = {
      kind,
      timer: 0,
      duration: 1.8,
    };
    if (kind === 'incinerate') {
      this.spawnRing(0.22, 0.48, '#d88c56', 110);
      this.spawnStars(0.22, 0.48, 16, false);
    } else {
      this.spawnRing(0.78, 0.48, '#7db389', 120);
      this.spawnStars(0.78, 0.48, 20, true);
    }
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clamped = Math.min(dt, 0.05);
    this.time += clamped;

    // Clouds drift
    for (const c of this.clouds) {
      c.x += c.speed * clamped;
      if (c.x > 1.2) c.x = -0.2;
    }

    // Arm swing decay
    if (this.armSwingLeft > 0) this.armSwingLeft = Math.max(0, this.armSwingLeft - clamped * 2.2);
    if (this.armSwingRight > 0) this.armSwingRight = Math.max(0, this.armSwingRight - clamped * 2.2);
    if (this.reuseMagicTimer > 0) this.reuseMagicTimer = Math.max(0, this.reuseMagicTimer - clamped);
    if (this.hotspotFlash) {
      this.hotspotFlash.timer -= clamped;
      if (this.hotspotFlash.timer <= 0) this.hotspotFlash = null;
    }

    // Scene-specific ambient particle spawners
    const bgKey = this.getBgKeyForScreen();
    if (bgKey === 'facility') {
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
          color: 'rgba(250, 247, 240, 0.78)',
          life: 0,
          maxLife: 2.6,
          shape: 'smoke',
          rot: 0,
          vrot: 0,
        });
      }
    } else if (bgKey === 'processing') {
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
          color: Math.random() > 0.4 ? '#e5cf8e' : '#d8925e',
          life: 0,
          maxLife: 0.9 + Math.random() * 0.4,
          shape: 'spark',
          rot: 0,
          vrot: 0,
        });
      }
    }

    // Conveyor updates
    if (this.conveyor.active) {
      const isFever = this.conveyor.combo >= 3;
      const beltPxSpeed = isFever ? 165 : this.conveyor.combo >= 2 ? 128 : 96;
      const isStopped = this.conveyor.mode === 'sort' && this.conveyor.itemState === 'stopped';
      if (!isStopped) {
        this.beltOffset = (this.beltOffset + beltPxSpeed * clamped) % 48;
      }

      if (this.conveyor.stopperBounce > 0) {
        this.conveyor.stopperBounce = Math.max(0, this.conveyor.stopperBounce - clamped * 2.4);
      }

      // Active riding movement in sort mode (Missions 3 & 4)
      if (this.conveyor.mode === 'sort' && this.conveyor.currentSpriteKey) {
        const beltSpan = Math.max(300, this.width * 0.88);
        const normSpeed = (beltPxSpeed * 0.82) / beltSpan;
        if (this.conveyor.itemState === 'riding') {
          this.conveyor.itemX += normSpeed * clamped;
          if (this.conveyor.itemX >= 0.77) {
            this.conveyor.itemX = 0.77;
            this.conveyor.itemState = 'stopped';
            this.conveyor.stopPauseTimer = 1.25;
            this.conveyor.stopperBounce = 1;
            this.onStopperBounce?.();
            this.spawnFloatingText(0.77, 0.37, 'ぽよん！', '#c47842', 0.95);
          }
        } else if (this.conveyor.itemState === 'stopped') {
          this.conveyor.stopPauseTimer -= clamped;
          if (this.conveyor.stopPauseTimer <= 0) {
            this.conveyor.itemState = 'looping';
          }
        } else if (this.conveyor.itemState === 'looping') {
          // Gently glide back to the start of the belt (zero penalty!)
          this.conveyor.itemX -= clamped * 0.72;
          if (this.conveyor.itemX <= 0.16) {
            this.conveyor.itemX = 0.16;
            this.conveyor.itemState = 'riding';
          }
        }
      } else if (this.conveyor.itemEnterProgress < 1) {
        this.conveyor.itemEnterProgress = Math.min(1, this.conveyor.itemEnterProgress + clamped * 2.9);
      }

      // Cheering fever stars rising around belt when combo >= 3
      if (isFever && this.conveyor.mode === 'sort') {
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
            shape: 'star',
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 8,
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

    // Pet prep mini-game animations
    if (this.petPrep.active) {
      const pp = this.petPrep;
      if (pp.enterProgress < 1) {
        pp.enterProgress = Math.min(1, pp.enterProgress + clamped * 3.0);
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

    // Crane mini-game animations
    if (this.crane.active) {
      if (this.crane.wobbleTimer > 0) {
        this.crane.wobbleTimer = Math.max(0, this.crane.wobbleTimer - clamped);
      }
      if (this.crane.phase === 'aim') {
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

    // Update flying items & spawn playful trails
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
          color: f.rainbowTrail
            ? RAINBOW_COLORS[Math.floor(t * 14) % RAINBOW_COLORS.length]
            : '#e5cf8e',
          life: 0,
          maxLife: 0.42,
          shape: 'star',
          rot: Math.random() * Math.PI,
          vrot: 5,
        });
      }
      if (f.progress >= 1) {
        this.flyingItems.splice(i, 1);
        f.onArrive?.();
      }
    }

    // Update rings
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

    // Update particles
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
      if (p.shape === 'star') {
        p.vy += 220 * clamped;
      } else if (p.shape === 'confetti') {
        p.x += Math.sin(this.time * 4 + i) * 28 * clamped;
      } else if (p.shape === 'smoke') {
        p.size += 11 * clamped;
        p.x += Math.sin(this.time * 2 + i) * 8 * clamped;
      } else if (p.shape === 'bubble') {
        p.x += Math.sin(this.time * 5 + i) * 22 * clamped;
      }
    }

    // Update floating text callouts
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

  public render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Draw scene background
    const bgKey = this.getBgKeyForScreen();
    const bgImg = this.images.get(`bg:${bgKey}`);
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      this.drawCoverImage(bgImg);
    } else {
      this.bgRect = { ox: 0, oy: 0, drawW: this.width, drawH: this.height };
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, '#c8dde6');
      grad.addColorStop(1, '#dce8d3');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Scene-specific lively facility animations!
    this.drawSceneAmbient(bgKey);

    // 3. Ambient sun motes / cheerful atmosphere
    this.drawAmbientSparkles();

    // 4. Reuse magic aura (Mission 2)
    if (this.reuseMagicTimer > 0 && this.screen === 'mission2') {
      this.drawReuseMagicAura();
    }

    // 5. Conveyor belt & active item (Missions 3, 4, 5)
    if (this.conveyor.active) {
      this.drawConveyorBelt();
      if (this.screen === 'mission3' || this.screen === 'mission4') {
        this.drawSortingArms();
      }
      this.drawConveyorItem();
      this.drawProcessEffect();
    }

    // 6. Mini-game A: PET Bottle Prep
    if (this.petPrep.active) {
      this.drawPetPrepStage();
    }

    // 7. Mini-game B: Crane Catch
    if (this.crane.active) {
      this.drawCraneStage();
    }

    // 8. Flying items
    this.drawFlyingItems();

    // 9. Rings, Particles & Floating Callouts
    this.drawRings();
    this.drawParticles();
    this.drawFloatingTexts();
  }

  private getBgKeyForScreen(): string {
    switch (this.screen) {
      case 'title':
      case 'hub':
      case 'eco_quiz':
      case 'goal':
        return 'facility';
      case 'mission1':
        return 'shop';
      case 'mission2':
        return 'home';
      case 'mission3':
      case 'mission4':
      case 'minigame_pet':
        return 'sorting';
      case 'mission5':
      case 'minigame_crane':
        return 'processing';
      case 'town_challenge':
      case 'final_review':
        return 'facility';
    }
  }

  private drawCoverImage(img: HTMLImageElement): void {
    const ctx = this.ctx;
    const scale = Math.max(this.width / img.naturalWidth, this.height / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const ox = (this.width - drawW) * 0.5;
    const oy = (this.height - drawH) * 0.5;
    this.bgRect = { ox, oy, drawW, drawH };
    ctx.save();
    ctx.filter = 'saturate(0.64) contrast(0.94) brightness(0.98)';
    ctx.drawImage(img, ox, oy, drawW, drawH);
    ctx.restore();
    // Soft warm cream veil to calm busy background details and reduce eye strain
    ctx.save();
    ctx.fillStyle = 'rgba(248, 244, 234, 0.24)';
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  private bgToScreen(u: number, v: number): { x: number; y: number } {
    return {
      x: this.bgRect.ox + this.bgRect.drawW * u,
      y: this.bgRect.oy + this.bgRect.drawH * v,
    };
  }

  // ---------- SCENE-SPECIFIC LIVELY FACILITY ANIMATIONS ----------
  private drawSceneAmbient(bgKey: string): void {
    const ctx = this.ctx;
    ctx.save();

    if (bgKey === 'facility') {
      // 1) Gently bobbing & drifting cartoon clouds in the sky
      for (const c of this.clouds) {
        const cx = c.x * this.width;
        const cy = c.y * this.height + Math.sin(this.time * 1.1 + c.phase) * 5;
        this.drawCartoonCloud(ctx, cx, cy, 42 * c.scale);
      }

      // 2) Shimmering light sweep & energy pulses across the roof solar panels
      const spLeft = this.bgToScreen(0.455, 0.43);
      const spRight = this.bgToScreen(0.62, 0.43);
      const spW = spRight.x - spLeft.x;
      const sweepPhase = (this.time * 0.45) % 1;
      const glintX = spLeft.x + spW * sweepPhase;
      ctx.save();
      ctx.globalAlpha = Math.sin(sweepPhase * Math.PI) * 0.42;
      ctx.strokeStyle = '#f8f2d8';
      ctx.lineWidth = Math.max(6, this.bgRect.drawW * 0.008);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(glintX - 10, spLeft.y + 16);
      ctx.lineTo(glintX + 12, spLeft.y - 16);
      ctx.stroke();
      ctx.restore();

      // Tiny golden solar sparkles floating upward from panels
      for (let i = 0; i < 3; i++) {
        const p = (this.time * 0.55 + i * 0.33) % 1;
        const sx = spLeft.x + spW * (0.2 + i * 0.3);
        const sy = spLeft.y - p * 36;
        ctx.save();
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.65;
        ctx.fillStyle = '#e5cf8e';
        this.drawStar(ctx, sx, sy, 4, 6.5, 2.6);
        ctx.fill();
        ctx.restore();
      }

      // 3) Cheerful fluttering butterflies over left & right flowerbeds
      const bf1Base = this.bgToScreen(0.14, 0.67);
      const bf2Base = this.bgToScreen(0.86, 0.68);
      this.drawButterfly(
        ctx,
        bf1Base.x + Math.sin(this.time * 1.4) * 32,
        bf1Base.y + Math.cos(this.time * 2.2) * 14,
        '#dfc474',
        this.time * 12
      );
      this.drawButterfly(
        ctx,
        bf2Base.x + Math.cos(this.time * 1.2 + 1) * 30,
        bf2Base.y + Math.sin(this.time * 2.0 + 1) * 14,
        '#7db389',
        this.time * 11 + 2
      );
    } else if (bgKey === 'shop') {
      // Warm swaying sunbeams from the shop window
      const win = this.bgToScreen(0.24, 0.36);
      ctx.save();
      const sway = Math.sin(this.time * 0.9) * 14;
      const grad = ctx.createLinearGradient(win.x, win.y - 80, win.x + 120, win.y + 220);
      grad.addColorStop(0, 'rgba(248, 242, 214, 0.22)');
      grad.addColorStop(1, 'rgba(248, 242, 214, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(win.x - 70, win.y - 70);
      ctx.lineTo(win.x + 60, win.y - 70);
      ctx.lineTo(win.x + 160 + sway, win.y + 240);
      ctx.lineTo(win.x - 10 + sway, win.y + 240);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Twinkling shelf glints on colorful produce & bottles
      const shelfPoints = [
        [0.18, 0.56],
        [0.74, 0.48],
        [0.83, 0.62],
        [0.48, 0.45],
      ];
      shelfPoints.forEach(([u, v], idx) => {
        const pt = this.bgToScreen(u, v);
        const pulse = Math.max(0, Math.sin(this.time * 3.1 + idx * 1.7));
        if (pulse > 0.15) {
          ctx.save();
          ctx.globalAlpha = pulse * 0.58;
          ctx.fillStyle = '#f6efd4';
          this.drawStar(ctx, pt.x, pt.y, 4, 7 * pulse, 2.5 * pulse);
          ctx.fill();
          ctx.restore();
        }
      });
    } else if (bgKey === 'home') {
      // Warm sunlit rays through the living room window
      const win = this.bgToScreen(0.67, 0.34);
      const sway = Math.sin(this.time * 0.8) * 12;
      const grad = ctx.createLinearGradient(win.x, win.y - 90, win.x - 80, win.y + 250);
      grad.addColorStop(0, 'rgba(248, 243, 218, 0.24)');
      grad.addColorStop(1, 'rgba(248, 243, 218, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(win.x - 95, win.y - 80);
      ctx.lineTo(win.x + 95, win.y - 80);
      ctx.lineTo(win.x + 40 + sway, win.y + 260);
      ctx.lineTo(win.x - 160 + sway, win.y + 260);
      ctx.closePath();
      ctx.fill();

      // Gentle twinkling sparkles near potted plants
      const plantPts = [
        [0.24, 0.22],
        [0.34, 0.31],
        [0.23, 0.40],
      ];
      plantPts.forEach(([u, v], idx) => {
        const pt = this.bgToScreen(u, v);
        const pulse = Math.max(0, Math.sin(this.time * 2.6 + idx * 2.1));
        if (pulse > 0.2) {
          ctx.globalAlpha = pulse * 0.55;
          ctx.fillStyle = '#efe5b8';
          this.drawStar(ctx, pt.x, pt.y, 4, 6 * pulse, 2.2 * pulse);
          ctx.fill();
        }
      });
    } else if (bgKey === 'sorting') {
      // 1) Animated airflow pulses gliding along the overhead pipes!
      for (let i = 0; i < 4; i++) {
        const p = (this.time * 0.42 + i * 0.25) % 1;
        // Left pipe path
        const lx = this.bgRect.ox + this.bgRect.drawW * (0.04 + p * 0.26);
        const ly = this.bgRect.oy + this.bgRect.drawH * (0.14 + p * 0.22);
        // Right pipe path
        const rx = this.bgRect.ox + this.bgRect.drawW * (0.96 - p * 0.26);
        const ry = this.bgRect.oy + this.bgRect.drawH * (0.14 + p * 0.22);
        ctx.fillStyle = 'rgba(248, 244, 224, 0.65)';
        ctx.beginPath();
        ctx.arc(lx, ly, 5, 0, Math.PI * 2);
        ctx.arc(rx, ry, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2) Spinning cartoon ventilation gears on upper walls
      const g1 = this.bgToScreen(0.26, 0.26);
      const g2 = this.bgToScreen(0.74, 0.26);
      this.drawCartoonGear(ctx, g1.x, g1.y, 18, 7, this.time * 1.8, '#7db389');
      this.drawCartoonGear(ctx, g2.x, g2.y, 18, 7, -this.time * 1.8, '#dda06e');
    } else if (bgKey === 'processing') {
      // 1) Pulsing warm halos under the 4 overhead ceiling lamps
      const lamps = [
        [0.295, 0.09],
        [0.36, 0.19],
        [0.64, 0.19],
        [0.705, 0.09],
      ];
      lamps.forEach(([u, v], idx) => {
        const lp = this.bgToScreen(u, v);
        const glowR = 46 + Math.sin(this.time * 2.4 + idx) * 6;
        const g = ctx.createRadialGradient(lp.x, lp.y + 12, 4, lp.x, lp.y + 12, glowR);
        g.addColorStop(0, 'rgba(248, 242, 210, 0.34)');
        g.addColorStop(1, 'rgba(248, 242, 210, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y + 12, glowR, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2) Left Incineration Furnace: lively dancing cartoon flames & warm flicker
      const fw = this.bgToScreen(0.21, 0.51);
      const flameBoost = this.conveyor.processEffect?.kind === 'incinerate' ? 1.45 : 1;
      const flickerR = (52 + Math.sin(this.time * 9) * 8) * flameBoost;
      const fg = ctx.createRadialGradient(fw.x, fw.y, 6, fw.x, fw.y, flickerR);
      fg.addColorStop(0, 'rgba(244, 224, 158, 0.65)');
      fg.addColorStop(0.55, 'rgba(218, 146, 90, 0.36)');
      fg.addColorStop(1, 'rgba(218, 146, 90, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fw.x, fw.y, flickerR, 0, Math.PI * 2);
      ctx.fill();

      // Dancing cartoon flame tongues inside furnace window
      for (let i = -1; i <= 1; i++) {
        const fx = fw.x + i * 20;
        const fy = fw.y + 22;
        const fh = (26 + Math.sin(this.time * 10 + i * 2.1) * 8) * flameBoost;
        ctx.fillStyle = i === 0 ? '#e8d089' : '#d8935c';
        ctx.beginPath();
        ctx.moveTo(fx - 10, fy);
        ctx.quadraticCurveTo(fx - 8 + Math.sin(this.time * 8 + i) * 5, fy - fh * 0.7, fx, fy - fh);
        ctx.quadraticCurveTo(fx + 8 + Math.sin(this.time * 8 + i) * 5, fy - fh * 0.7, fx + 10, fy);
        ctx.closePath();
        ctx.fill();
      }

      // 3) Right Recycling Facility: spinning gears & bobbing sorting press!
      const speedMult = this.conveyor.processEffect?.kind === 'recycle' ? 3.2 : 1;
      const rg1 = this.bgToScreen(0.80, 0.56);
      const rg2 = this.bgToScreen(0.85, 0.50);
      this.drawCartoonGear(ctx, rg1.x, rg1.y, 20, 8, this.time * 2.2 * speedMult, '#7db389');
      this.drawCartoonGear(ctx, rg2.x, rg2.y, 13, 6, -this.time * 3.1 * speedMult, '#dfc474');

      // Moving mini-conveyor pellets on right background machine
      for (let i = 0; i < 3; i++) {
        const p = (this.time * 0.5 * speedMult + i * 0.33) % 1;
        const pt = this.bgToScreen(0.58 + p * 0.11, 0.57 - p * 0.08);
        ctx.fillStyle = RAINBOW_COLORS[(i * 2) % RAINBOW_COLORS.length];
        ctx.strokeStyle = '#6b5b4e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Hotspot celebratory flash overlay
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
      gr.addColorStop(0, '#faf7ef');
      gr.addColorStop(0.5, this.hotspotFlash.color);
      gr.addColorStop(1, 'rgba(250,247,239,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(this.hotspotFlash.x, this.hotspotFlash.y, 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawCartoonCloud(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
    ctx.save();
    ctx.fillStyle = 'rgba(250, 248, 242, 0.78)';
    const puffs = [
      { x: cx, y: cy, rad: r * 0.55 },
      { x: cx - r * 0.45, y: cy + r * 0.12, rad: r * 0.4 },
      { x: cx + r * 0.48, y: cy + r * 0.12, rad: r * 0.42 },
    ];
    for (const p of puffs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawButterfly(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    flapPhase: number
  ): void {
    const flap = Math.abs(Math.sin(flapPhase));
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 1.6;
    // Left wing
    ctx.beginPath();
    ctx.ellipse(-5 * flap - 2, -2, 6 * flap + 2, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Right wing
    ctx.beginPath();
    ctx.ellipse(5 * flap + 2, -2, 6 * flap + 2, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.fillStyle = '#6b5b4e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawCartoonGear(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    teeth: number,
    angle: number,
    fillColor: string
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.76;
      const a = (i * Math.PI) / teeth;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Center hole
    ctx.fillStyle = '#f8f4e3';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawReuseMagicAura(): void {
    const ctx = this.ctx;
    const p = this.reuseMagicTimer / 1.4;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 1.4);
    ctx.globalAlpha = Math.min(0.36, p * 0.45);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      ctx.fillStyle = RAINBOW_COLORS[i % RAINBOW_COLORS.length];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, Math.min(this.width, this.height) * 0.42, a, a + 0.16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawAmbientSparkles(): void {
    const ctx = this.ctx;
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const x = ((i * 197 + this.time * 18) % (this.width + 60)) - 30;
      const y = 60 + Math.sin(this.time * 1.4 + i * 1.3) * 35 + (i % 3) * 70;
      const alpha = 0.16 + 0.12 * Math.sin(this.time * 2.5 + i);
      ctx.fillStyle = `rgba(248, 242, 212, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- CONVEYOR BELT, SORTING ARMS & BOUNCY ITEMS ----------
  private drawConveyorBelt(): void {
    const ctx = this.ctx;
    const beltY = this.height * 0.51;
    const beltH = Math.max(46, Math.min(68, this.height * 0.092));
    const beltX = this.width * 0.06;
    const beltW = this.width * 0.88;
    const radius = beltH * 0.48;
    const isFever = this.conveyor.combo >= 3;

    ctx.save();

    // Growing undulating rainbow streak / Fever glow behind conveyor when combo >= 2!
    if (this.conveyor.combo >= 2) {
      const streakRatio = Math.min(1, (this.conveyor.combo - 1) / 4);
      const trailW = isFever ? beltW : beltW * (0.4 + 0.6 * streakRatio);
      const trailX = beltX + (beltW - trailW) * 0.5;
      const pulse = Math.sin(this.time * (isFever ? 8 : 6)) * (isFever ? 6 : 4);
      const rainbowGrad = ctx.createLinearGradient(trailX, beltY, trailX + trailW, beltY);
      RAINBOW_COLORS.forEach((c, idx) => {
        const shifted = (idx / (RAINBOW_COLORS.length - 1) + (isFever ? (this.time * 0.3) % 1 : 0)) % 1;
        rainbowGrad.addColorStop(shifted, c);
      });
      ctx.globalAlpha = isFever ? 0.42 + 0.1 * Math.sin(this.time * 6) : 0.32 + 0.1 * Math.sin(this.time * 5);
      ctx.fillStyle = rainbowGrad;
      this.roundRect(ctx, trailX - 14, beltY - 22 - pulse * 0.4, trailW + 28, beltH + 44 + pulse * 0.8, radius + 16);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Support legs + spinning under-belt drive gears!
    ctx.fillStyle = '#6b5b4e';
    const legW = 18;
    const legH = 54;
    const leg1X = beltX + beltW * 0.16;
    const leg2X = beltX + beltW * 0.82;
    ctx.fillRect(leg1X, beltY + beltH - 4, legW, legH);
    ctx.fillRect(leg2X, beltY + beltH - 4, legW, legH);

    const gearSpeed = isFever ? 5.8 : 3.4;
    this.drawCartoonGear(ctx, leg1X + legW * 0.5, beltY + beltH + 20, 16, 7, this.time * gearSpeed, '#dda06e');
    this.drawCartoonGear(ctx, leg2X + legW * 0.5, beltY + beltH + 20, 16, 7, -this.time * gearSpeed, '#7db389');

    // Outer frame
    ctx.fillStyle = isFever ? '#e8d494' : '#dec476';
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 4;
    this.roundRect(ctx, beltX, beltY, beltW, beltH, radius);
    ctx.fill();
    ctx.stroke();

    // Inner belt track
    const pad = 8;
    ctx.save();
    this.roundRect(ctx, beltX + pad, beltY + pad, beltW - pad * 2, beltH - pad * 2, radius - 6);
    ctx.clip();

    ctx.fillStyle = this.conveyor.cleanedSparkle ? '#6ea87f' : '#5f6b75';
    ctx.fillRect(beltX + pad, beltY + pad, beltW - pad * 2, beltH - pad * 2);

    // Moving belt slats with subtle 3D highlight
    for (let x = beltX - 48 + this.beltOffset; x < beltX + beltW + 48; x += 48) {
      ctx.fillStyle = this.conveyor.cleanedSparkle ? '#8bc29a' : '#707d88';
      ctx.fillRect(x, beltY + pad, 18, beltH - pad * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, beltY + pad, 5, beltH - pad * 2);
    }

    // Golden "ナイスゾーン ✨" highlight in center of belt during sort mode!
    if (this.conveyor.mode === 'sort' && !this.conveyor.cleanedSparkle) {
      const nzLeft = this.width * 0.36;
      const nzRight = this.width * 0.64;
      const inNice =
        this.conveyor.currentSpriteKey !== null &&
        this.conveyor.itemX >= 0.36 &&
        this.conveyor.itemX <= 0.64;
      ctx.fillStyle = inNice
        ? 'rgba(232, 212, 148, 0.36)'
        : 'rgba(232, 212, 148, 0.14)';
      ctx.fillRect(nzLeft, beltY + pad, nzRight - nzLeft, beltH - pad * 2);
      ctx.strokeStyle = inNice ? '#e8d494' : 'rgba(232, 212, 148, 0.5)';
      ctx.lineWidth = inNice ? 3 : 2;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(nzLeft, beltY + pad + 2, nzRight - nzLeft, beltH - pad * 2 - 4);
      ctx.setLineDash([]);
    }

    // Moving direction chevrons
    ctx.strokeStyle = isFever ? 'rgba(250, 247, 239, 0.85)' : 'rgba(244, 234, 186, 0.72)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let x = beltX - 48 + this.beltOffset; x < beltX + beltW + 48; x += 96) {
      const cy = beltY + beltH * 0.5;
      ctx.beginPath();
      ctx.moveTo(x - 6, cy - 8);
      ctx.lineTo(x + 6, cy);
      ctx.lineTo(x - 6, cy + 8);
      ctx.stroke();
    }
    ctx.restore();

    // Nice Zone cute badge below belt center in sort mode
    if (this.conveyor.mode === 'sort' && !this.conveyor.cleanedSparkle) {
      const inNice =
        this.conveyor.currentSpriteKey !== null &&
        this.conveyor.itemX >= 0.36 &&
        this.conveyor.itemX <= 0.64;
      const badgeW = 132;
      const badgeH = 24;
      const bx = this.width * 0.5 - badgeW * 0.5;
      const by = beltY + beltH + 6;
      ctx.fillStyle = inNice ? '#edd896' : 'rgba(249, 246, 238, 0.92)';
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 2.5;
      this.roundRect(ctx, bx, by, badgeW, badgeH, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3e332a';
      ctx.font = '900 12px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(inNice ? '✨ ナイスゾーン！' : '⭐ ナイスゾーン', this.width * 0.5, by + badgeH * 0.5 + 1);
    }

    // Springy gentle stopper bumper at right end of belt in sort mode!
    if (this.conveyor.mode === 'sort') {
      const bump = Math.sin(this.conveyor.stopperBounce * Math.PI * 2) * 8 * this.conveyor.stopperBounce;
      const stopX = this.width * 0.84 + bump;
      const stopY = beltY - 46;
      // Spring coil
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(stopX + 16, stopY + 22);
      ctx.lineTo(stopX + 26 - bump * 0.4, stopY + 14);
      ctx.lineTo(stopX + 34 - bump * 0.6, stopY + 30);
      ctx.lineTo(stopX + 42, stopY + 22);
      ctx.stroke();
      // Bouncy bumper pad
      ctx.fillStyle = this.conveyor.itemState === 'stopped' ? '#dec476' : '#dda06e';
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3;
      this.roundRect(ctx, stopX, stopY, 18, 46, 8);
      ctx.fill();
      ctx.stroke();
    }

    // Rollers at both ends
    const rollerR = beltH * 0.29;
    const rollerSpin = this.time * (isFever ? 7.2 : 4.5);
    const drawRoller = (cx: number, cy: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rollerSpin);
      ctx.fillStyle = '#f5eed8';
      ctx.strokeStyle = '#6b5b4e';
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
      ctx.fillStyle = '#d88c56';
      ctx.beginPath();
      ctx.arc(0, 0, rollerR * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawRoller(beltX + radius, beltY + beltH * 0.5);
    drawRoller(beltX + beltW - radius, beltY + beltH * 0.5);

    // Bouncing resource accumulation gems along the right side in Mission 4
    if (this.conveyor.resourcesCollected > 0 && this.screen === 'mission4') {
      const count = Math.min(10, this.conveyor.resourcesCollected);
      for (let i = 0; i < count; i++) {
        const gx = beltX + beltW - 28 - i * 24;
        const gy = beltY - 16 + Math.sin(this.time * 4.5 + i * 0.6) * 4;
        ctx.fillStyle = RAINBOW_COLORS[i % RAINBOW_COLORS.length];
        ctx.strokeStyle = '#6b5b4e';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(gx, gy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawSortingArms(): void {
    const ctx = this.ctx;
    const beltY = this.height * 0.51;
    const drawArm = (side: 'left' | 'right', swing: number) => {
      const isLeft = side === 'left';
      const baseX = isLeft ? this.width * 0.13 : this.width * 0.87;
      const baseY = beltY - 62;
      const idleWave = Math.sin(this.time * 2.8 + (isLeft ? 0 : Math.PI)) * 0.12;
      const reach = Math.sin(swing * Math.PI) * 0.68;
      const angle = (isLeft ? 0.35 : -0.35) + idleWave + (isLeft ? reach : -reach);

      ctx.save();
      ctx.translate(baseX, baseY);
      // Mounting pivot
      ctx.fillStyle = '#f5eed8';
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Arm beam
      ctx.rotate(angle);
      ctx.fillStyle = isLeft ? '#7db389' : '#dda06e';
      this.roundRect(ctx, -6, 0, 12, 42, 6);
      ctx.fill();
      ctx.stroke();

      // Friendly paddle tip
      ctx.fillStyle = isLeft ? '#edf5ee' : '#f7ede2';
      ctx.beginPath();
      ctx.arc(0, 44, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawArm('left', this.armSwingLeft);
    drawArm('right', this.armSwingRight);
  }

  private drawConveyorItem(): void {
    const ctx = this.ctx;
    const beltY = this.height * 0.51;

    // 1. Upcoming item preview peeking on the far-left of the belt in sort mode!
    if (this.conveyor.mode === 'sort' && this.conveyor.nextSpriteKey && this.conveyor.itemX > 0.28) {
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

    // 2. Active item
    const key = this.conveyor.currentSpriteKey;
    if (!key) return;
    const img = this.images.get(`sprite:${key}`);
    if (!img || !img.complete || img.naturalWidth === 0) return;

    let x: number;
    let rot = Math.sin(this.time * 5.5) * 0.075;
    let sx = 1 + Math.sin(this.time * 6.0) * 0.04;
    let sy = 1 - Math.sin(this.time * 6.0) * 0.04;
    let extraHop = 0;

    if (this.conveyor.mode === 'sort') {
      x = this.width * this.conveyor.itemX;
      if (this.conveyor.itemState === 'riding') {
        // Lively rolling/bobbing hop synced to belt movement!
        extraHop = Math.abs(Math.sin(this.time * 7.5)) * 10;
        rot = Math.sin(this.time * 7.5) * 0.09;
      } else if (this.conveyor.itemState === 'stopped') {
        const b = this.conveyor.stopperBounce;
        sx = 1 - b * 0.14;
        sy = 1 + b * 0.14;
        rot = Math.sin(this.time * 4) * 0.04;
      } else if (this.conveyor.itemState === 'looping') {
        // Playful gentle return arc back to left side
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
    // Dynamic soft shadow on belt
    const shadowScale = Math.max(0.55, 1 - Math.max(0, -bob) * 0.011);
    ctx.fillStyle = 'rgba(40, 30, 20, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x, beltY + 10, dw * 0.36 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle golden glow ring when inside Nice Zone!
    if (this.conveyor.mode === 'sort' && this.conveyor.itemX >= 0.36 && this.conveyor.itemX <= 0.64) {
      const glowR = itemSize * 0.56;
      const g = ctx.createRadialGradient(x, y, 8, x, y, glowR);
      g.addColorStop(0, 'rgba(238, 224, 158, 0.4)');
      g.addColorStop(1, 'rgba(238, 224, 158, 0)');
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

  private drawProcessEffect(): void {
    const eff = this.conveyor.processEffect;
    if (!eff) return;
    const p = eff.timer / eff.duration;
    const ctx = this.ctx;
    ctx.save();

    if (eff.kind === 'incinerate') {
      const cx = this.width * 0.22;
      const cy = this.height * 0.46;
      const r = 68 + Math.sin(p * Math.PI) * 38;
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
      grad.addColorStop(0, 'rgba(244, 228, 166, 0.85)');
      grad.addColorStop(0.55, 'rgba(216, 140, 86, 0.52)');
      grad.addColorStop(1, 'rgba(216, 140, 86, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Shrinking cube bar visual showing volume reduction
      const shrink = Math.max(0.18, 1 - p * 0.78);
      const barW = 94 * shrink;
      ctx.fillStyle = '#f8f4e3';
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3;
      this.roundRect(ctx, cx - barW * 0.5, cy - 16, barW, 32, 10);
      ctx.fill();
      ctx.stroke();
    } else {
      const cx = this.width * 0.78;
      const cy = this.height * 0.44;
      const r = 78 + Math.sin(p * Math.PI) * 40;
      const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, r);
      grad.addColorStop(0, 'rgba(218, 240, 222, 0.88)');
      grad.addColorStop(0.6, 'rgba(91, 154, 107, 0.45)');
      grad.addColorStop(1, 'rgba(91, 154, 107, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      const goodsImg = this.images.get('sprite:recycled_goods');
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
  private drawPetPrepStage(): void {
    const ctx = this.ctx;
    const pp = this.petPrep;
    const cx = this.width * 0.5;
    const cy = this.height * 0.52;
    const s = Math.max(145, Math.min(230, this.height * 0.32));

    const themes = [
      {
        name: 'おちゃ',
        capColor: '#5b9a6b',
        capStripe: '#3d704b',
        labelMain: '#7db389',
        labelAccent: '#f5ecc8',
        stainColor: 'rgba(136, 166, 82, 0.45)',
      },
      {
        name: 'ジュース',
        capColor: '#d88c56',
        capStripe: '#a86030',
        labelMain: '#e0a274',
        labelAccent: '#f7eed2',
        stainColor: 'rgba(216, 148, 80, 0.45)',
      },
      {
        name: 'サイダー',
        capColor: '#639eb5',
        capStripe: '#44758a',
        labelMain: '#80b4c9',
        labelAccent: '#e6f0f5',
        stainColor: 'rgba(99, 158, 181, 0.38)',
      },
    ];
    const theme = themes[pp.bottleIndex % themes.length];

    ctx.save();

    // Cute bright washing tray pedestal
    ctx.fillStyle = 'rgba(249, 246, 238, 0.94)';
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 4;
    this.roundRect(ctx, cx - s * 1.12, cy + s * 0.42, s * 2.24, 34, 17);
    ctx.fill();
    ctx.stroke();

    // Soft sparkle aura behind bottle when 100% clean or done!
    if (pp.cleanVisual >= 95 || pp.step >= 3) {
      const r = s * (0.82 + Math.sin(this.time * 6) * 0.06);
      const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, r);
      grad.addColorStop(0, 'rgba(216, 238, 244, 0.8)');
      grad.addColorStop(0.55, 'rgba(125, 179, 137, 0.32)');
      grad.addColorStop(1, 'rgba(125, 179, 137, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cartoon faucet nozzle during Step 2 (before/during water pour)
    if (pp.step === 2 && (!pp.waterPoured || pp.waterPourTimer > 0)) {
      const fY = cy - s * 0.68;
      ctx.save();
      // Pipe & spout
      ctx.fillStyle = '#dce8ee';
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3.5;
      this.roundRect(ctx, cx - 14, fY - 38, 28, 34, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#80b4c9';
      this.roundRect(ctx, cx - 22, fY - 10, 44, 14, 7);
      ctx.fill();
      ctx.stroke();

      // Sparkling pouring water stream when pouring!
      if (pp.waterPourTimer > 0) {
        const streamW = 10 + Math.sin(this.time * 28) * 2.5;
        const grad = ctx.createLinearGradient(cx, fY + 4, cx, cy + s * 0.25);
        grad.addColorStop(0, 'rgba(148, 200, 218, 0.9)');
        grad.addColorStop(1, 'rgba(99, 158, 181, 0.6)');
        ctx.fillStyle = grad;
        ctx.fillRect(cx - streamW * 0.5, fY + 4, streamW, s * 0.85);
        // White water highlights
        ctx.fillStyle = 'rgba(250, 248, 242, 0.72)';
        ctx.fillRect(cx - streamW * 0.2, fY + 10 + ((this.time * 180) % 40), 3, 18);
      } else {
        // Gentle inviting water droplet hanging from faucet
        const dropY = fY + 12 + Math.sin(this.time * 6) * 4;
        ctx.fillStyle = '#79aec4';
        ctx.strokeStyle = '#6b5b4e';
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

    // Enter, exit, shake & squash transforms
    const enterT = this.easeOutBack(pp.enterProgress);
    const exitX = pp.exitProgress * this.width * 0.45;
    const shakeShiftX = Math.sin(pp.shakeImpulse * Math.PI * 3) * 18 * pp.shakeImpulse * pp.shakeDir;
    const shakeRot = Math.sin(pp.shakeImpulse * Math.PI * 3) * 0.22 * pp.shakeImpulse * pp.shakeDir;
    const wiggle = pp.wiggleTimer > 0 ? Math.sin(pp.wiggleTimer * 36) * 0.1 : 0;
    const bob = pp.step === 3 || pp.step === 4 ? 0 : Math.sin(this.time * 3.8) * 4;

    // Squash transform: 横から軽くつぶす演出（横に少し広がり、縦は少しだけ低くなる。
    // 完全に押しつぶすのではなく、適度なつぶれ方にする）
    const sq = pp.squashVisual;
    const scaleX = enterT * (1 + sq * 0.3);
    const scaleY = enterT * (1 - sq * 0.22);
    const squashOffsetY = sq * s * 0.09;

    const bw = s * 0.46; // bottle body width
    const bh = s * 0.66; // bottle body height
    const neckW = bw * 0.34;
    const neckH = s * 0.14;
    const bodyTop = -bh * 0.35;
    const bodyBot = bh * 0.65;

    ctx.save();
    ctx.translate(cx + exitX + shakeShiftX, cy + bob + squashOffsetY);
    ctx.globalAlpha = Math.max(0, 1 - pp.exitProgress * 0.9);
    ctx.rotate(wiggle + shakeRot);
    ctx.scale(scaleX, scaleY);

    // Helper to define crisp cartoon PET bottle silhouette path
    const traceBottlePath = () => {
      ctx.beginPath();
      // Neck top-left
      ctx.moveTo(-neckW * 0.5, bodyTop - neckH);
      ctx.lineTo(neckW * 0.5, bodyTop - neckH);
      ctx.lineTo(neckW * 0.5, bodyTop - neckH * 0.35);
      // Right shoulder curve
      ctx.quadraticCurveTo(bw * 0.48, bodyTop - neckH * 0.1, bw * 0.5, bodyTop + bh * 0.14);
      // Right side down to rounded base
      ctx.lineTo(bw * 0.5, bodyBot - 16);
      ctx.quadraticCurveTo(bw * 0.5, bodyBot, bw * 0.34, bodyBot);
      ctx.lineTo(-bw * 0.34, bodyBot);
      ctx.quadraticCurveTo(-bw * 0.5, bodyBot, -bw * 0.5, bodyBot - 16);
      // Left side up to shoulder
      ctx.lineTo(-bw * 0.5, bodyTop + bh * 0.14);
      ctx.quadraticCurveTo(-bw * 0.48, bodyTop - neckH * 0.1, -neckW * 0.5, bodyTop - neckH * 0.35);
      ctx.closePath();
    };

    // 1. Translucent glossy PET bottle body fill
    traceBottlePath();
    const bottleGrad = ctx.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
    bottleGrad.addColorStop(0, 'rgba(224, 238, 244, 0.92)');
    bottleGrad.addColorStop(0.32, 'rgba(250, 249, 245, 0.96)');
    bottleGrad.addColorStop(0.75, 'rgba(216, 234, 242, 0.88)');
    bottleGrad.addColorStop(1, 'rgba(194, 220, 232, 0.92)');
    ctx.fillStyle = bottleGrad;
    ctx.fill();

    // 2. Clipped interior contents: stains, sloshing bubbly water, grip ribs
    ctx.save();
    traceBottlePath();
    ctx.clip();

    // Remaining sticky drink spots inside bottle (fade out as cleanVisual -> 100)
    const dirtAlpha = Math.max(0, 1 - pp.cleanVisual / 100);
    if (dirtAlpha > 0.02) {
      ctx.fillStyle = theme.stainColor;
      ctx.globalAlpha = dirtAlpha;
      const spots = [
        [-bw * 0.22, bodyBot - 22, 13],
        [bw * 0.18, bodyBot - 36, 11],
        [-bw * 0.08, bodyBot - 52, 9],
        [bw * 0.24, bodyBot - 14, 10],
        [-bw * 0.26, bodyBot - 44, 8],
      ];
      for (const [sx, sy, sr] of spots) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Sloshing animated bubbly water inside!
    if (pp.waterLevel > 0.02) {
      const waterH = bh * pp.waterLevel;
      const waterTopY = bodyBot - waterH;
      const sloshTilt = Math.sin(this.time * 12 + pp.shakeImpulse * 8) * (7 + pp.shakeImpulse * 22) * pp.shakeDir;
      const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, bodyBot);
      waterGrad.addColorStop(0, 'rgba(148, 200, 218, 0.76)');
      waterGrad.addColorStop(1, 'rgba(99, 158, 181, 0.84)');
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.6, bodyBot + 10);
      ctx.lineTo(-bw * 0.6, waterTopY - sloshTilt);
      ctx.quadraticCurveTo(0, waterTopY + Math.sin(this.time * 16) * (6 + pp.shakeImpulse * 10), bw * 0.6, waterTopY + sloshTilt);
      ctx.lineTo(bw * 0.6, bodyBot + 10);
      ctx.closePath();
      ctx.fill();

      // White foam wave crest + interior bubbles
      ctx.strokeStyle = 'rgba(250, 248, 242, 0.82)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.55, waterTopY - sloshTilt);
      ctx.quadraticCurveTo(0, waterTopY + Math.sin(this.time * 16) * (6 + pp.shakeImpulse * 10), bw * 0.55, waterTopY + sloshTilt);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const bx = Math.sin(this.time * 3.2 + i * 1.9) * bw * 0.32;
        const by = bodyBot - 12 - ((this.time * 42 + i * 23) % Math.max(20, waterH - 8));
        ctx.fillStyle = 'rgba(250, 248, 242, 0.78)';
        ctx.beginPath();
        ctx.arc(bx, by, 3.5 + (i % 3) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle horizontal plastic bottle ribs
    ctx.strokeStyle = 'rgba(130, 170, 190, 0.42)';
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 3; r++) {
      const ry = bodyTop + bh * (0.28 + r * 0.22);
      ctx.beginPath();
      ctx.moveTo(-bw * 0.42, ry);
      ctx.lineTo(bw * 0.42, ry);
      ctx.stroke();
    }

    // Glossy white highlight strip on left side
    ctx.fillStyle = 'rgba(255, 253, 248, 0.6)';
    this.roundRect(ctx, -bw * 0.36, bodyTop + bh * 0.16, bw * 0.14, bh * 0.72, 6);
    ctx.fill();

    // Crinkle zig-zag lines when squashed!
    if (sq > 0.15) {
      ctx.strokeStyle = 'rgba(107, 91, 78, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.38, bodyTop + bh * 0.38);
      ctx.lineTo(-bw * 0.12, bodyTop + bh * 0.52);
      ctx.lineTo(bw * 0.14, bodyTop + bh * 0.36);
      ctx.lineTo(bw * 0.36, bodyTop + bh * 0.54);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Bottle outer crisp cartoon outline
    traceBottlePath();
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 3.8;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Visible screw threads on open neck!
    ctx.strokeStyle = '#8aa4b2';
    ctx.lineWidth = 2.5;
    for (let t = 0; t < 2; t++) {
      const ty = bodyTop - neckH + 6 + t * 7;
      ctx.beginPath();
      ctx.moveTo(-neckW * 0.48, ty);
      ctx.lineTo(neckW * 0.48, ty + 2);
      ctx.stroke();
    }

    // 4. Interactive Strip-by-Strip Peeling LABEL band!
    if (pp.labelFlyProgress < 0.99) {
      const peel = pp.labelPeelVisual; // 0 -> 1
      const fly = pp.labelFlyProgress;
      const labelY = bodyTop + bh * 0.28;
      const labelH = bh * 0.36;
      const fullW = bw + 4;

      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - fly);
      // Remaining attached portion shrinks from right to left
      const remainRatio = Math.max(0, 1 - peel);
      if (remainRatio > 0.04) {
        const remainW = fullW * remainRatio;
        ctx.fillStyle = theme.labelMain;
        ctx.strokeStyle = '#6b5b4e';
        ctx.lineWidth = 3;
        this.roundRect(ctx, -fullW * 0.5, labelY, remainW, labelH, 6);
        ctx.fill();
        ctx.stroke();

        // Decorative stripe & text clipped to remaining label
        ctx.save();
        this.roundRect(ctx, -fullW * 0.5, labelY, remainW, labelH, 6);
        ctx.clip();
        ctx.fillStyle = theme.labelAccent;
        ctx.fillRect(-fullW * 0.5, labelY + labelH * 0.25, fullW, labelH * 0.5);
        ctx.fillStyle = '#3e332a';
        ctx.font = `900 ${Math.round(s * 0.095)}px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(theme.name, 0, labelY + labelH * 0.52);
        ctx.restore();

        // Glowing perforated tear line on right edge of remaining label during Step 1!
        if (pp.step === 1) {
          const tearX = -fullW * 0.5 + remainW;
          ctx.strokeStyle = '#f2e6b8';
          ctx.lineWidth = 3;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(tearX, labelY + 2);
          ctx.lineTo(tearX, labelY + labelH - 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Curled-back peeled strip fluttering to the right!
      if (peel > 0.05) {
        const curlStartX = -fullW * 0.5 + fullW * remainRatio + fly * s * 0.65;
        const curlW = Math.min(fullW * 0.55, fullW * peel * 0.65);
        ctx.save();
        ctx.translate(curlStartX, labelY + labelH * 0.5 - fly * 28);
        ctx.rotate(0.18 + peel * 0.35 + fly * 1.1);
        ctx.fillStyle = '#f9f6ee';
        ctx.strokeStyle = '#6b5b4e';
        ctx.lineWidth = 2.8;
        this.roundRect(ctx, 0, -labelH * 0.48, curlW, labelH * 0.96, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // 5. Interactive Unscrewing & Popping CAP!
    if (pp.capFlyProgress < 0.99) {
      const spin = pp.capSpinVisual; // 0..1 as taps 0..3
      const fly = pp.capFlyProgress; // 0..1 popping off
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
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3;
      this.roundRect(ctx, -capW * 0.5, -capH * 0.5, capW, capH, 6);
      ctx.fill();
      ctx.stroke();
      // Vertical grip ridges on cap (shift horizontally to look like spinning!)
      ctx.strokeStyle = theme.capStripe;
      ctx.lineWidth = 2.2;
      const ridgeShift = (spin * 18) % 8;
      for (let rx = -capW * 0.35 + ridgeShift; rx <= capW * 0.35; rx += 8) {
        ctx.beginPath();
        ctx.moveTo(rx, -capH * 0.32);
        ctx.lineTo(rx, capH * 0.32);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Sparkly orbiting glints when clean!
    if (pp.cleanVisual >= 95 || pp.step >= 3) {
      for (let i = 0; i < 4; i++) {
        const a = this.time * 2.8 + (Math.PI * 2 * i) / 4;
        const sx = Math.cos(a) * bw * 0.85;
        const sy = Math.sin(a) * bh * 0.55;
        ctx.fillStyle = i % 2 === 0 ? '#e8d494' : '#faf7ef';
        this.drawStar(ctx, sx, sy, 4, 10, 3.8);
        ctx.fill();
      }
    }

    ctx.restore();

    // 7. Vertical Cleanliness Sparkle Meter beside the bottle during Step 2 (after water poured)!
    if (pp.step === 2 && pp.waterPoured) {
      const meterX = cx + s * 0.64;
      const meterTop = cy - s * 0.34;
      const meterH = s * 0.68;
      const meterW = 28;
      const fillRatio = Math.max(0, Math.min(1, pp.cleanVisual / 100));

      ctx.save();
      // Meter frame
      ctx.fillStyle = 'rgba(249, 246, 238, 0.95)';
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3;
      this.roundRect(ctx, meterX, meterTop, meterW, meterH, 14);
      ctx.fill();
      ctx.stroke();

      // Filled sparkle bar
      if (fillRatio > 0.02) {
        const fh = (meterH - 8) * fillRatio;
        const mg = ctx.createLinearGradient(0, meterTop + meterH, 0, meterTop);
        mg.addColorStop(0, '#79aec4');
        mg.addColorStop(0.6, '#7db389');
        mg.addColorStop(1, '#e5cf8e');
        ctx.fillStyle = mg;
        this.roundRect(ctx, meterX + 4, meterTop + meterH - 4 - fh, meterW - 8, fh, 10);
        ctx.fill();
      }

      // Label & % text with crisp cream outline
      ctx.font = '900 13px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#faf7ef';
      ctx.strokeText('ピカピカ', meterX + meterW * 0.5, meterTop - 10);
      ctx.strokeText(`${Math.round(pp.cleanVisual)}%`, meterX + meterW * 0.5, meterTop + meterH + 16);
      ctx.fillStyle = '#3e332a';
      ctx.fillText('ピカピカ', meterX + meterW * 0.5, meterTop - 10);
      ctx.fillText(`${Math.round(pp.cleanVisual)}%`, meterX + meterW * 0.5, meterTop + meterH + 16);
      ctx.restore();
    }

    // 8. Helpful pulsing tap target ring + bouncing arrow on the active part!
    if (pp.step < 4) {
      const pulse = 1 + Math.sin(this.time * 7) * 0.14;
      const arrowBob = Math.sin(this.time * 7.5) * 6;
      const targetX =
        pp.step === 0
          ? cx
          : pp.step === 1
            ? cx + bw * 0.45
            : pp.step === 2 && !pp.waterPoured
              ? cx
              : cx;
      const targetY =
        pp.step === 0
          ? cy - bh * 0.52
          : pp.step === 1
            ? cy + bh * 0.06
            : pp.step === 2 && !pp.waterPoured
              ? cy - s * 0.68
              : cy + bh * 0.05;

      // Glowing target halo
      ctx.save();
      ctx.strokeStyle = '#d88c56';
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 22 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Bouncing pointer triangle
      ctx.fillStyle = '#d88c56';
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (pp.step === 0 || pp.step === 3 || (pp.step === 2 && !pp.waterPoured)) {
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
  private drawCraneStage(): void {
    const ctx = this.ctx;
    const railY = this.height * 0.28;
    const pitY = this.height * 0.63;
    const trolleyPx = this.crane.trolleyX * this.width;
    const cableLen = 36 + this.crane.dropDepth * (pitY - railY - 76);
    const clawY = railY + cableLen;

    ctx.save();

    // 1. Overhead crane rail
    ctx.fillStyle = '#dec476';
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 3.8;
    this.roundRect(ctx, this.width * 0.08, railY - 10, this.width * 0.84, 18, 9);
    ctx.fill();
    ctx.stroke();

    // 2. Pit items along the floor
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

      ctx.fillStyle = 'rgba(40, 30, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(ix, pitY + dh * 0.44, dw * 0.34, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(img, ix - dw * 0.5, iy - dh * 0.5, dw, dh);
    }

    // 3. Crane cable
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(trolleyPx, railY + 8);
    ctx.lineTo(trolleyPx, clawY);
    ctx.stroke();

    // 4. Trolley cart with spinning wheels
    ctx.fillStyle = '#d88c56';
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 3.2;
    this.roundRect(ctx, trolleyPx - 28, railY - 18, 56, 30, 10);
    ctx.fill();
    ctx.stroke();
    // Little wheels
    ctx.fillStyle = '#f5eed8';
    ctx.beginPath();
    ctx.arc(trolleyPx - 14, railY - 2, 6, 0, Math.PI * 2);
    ctx.arc(trolleyPx + 14, railY - 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5. Bouncy Claw + Held Item
    const wobble =
      this.crane.wobbleTimer > 0
        ? Math.sin(this.crane.wobbleTimer * 36) * 0.22
        : Math.sin(this.time * 3.5) * 0.04;
    ctx.save();
    ctx.translate(trolleyPx, clawY);
    ctx.rotate(wobble);

    // Held item suspended inside claw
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

    // Claw hub
    ctx.fillStyle = '#dec476';
    ctx.strokeStyle = '#6b5b4e';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Left & right claw prongs
    const spread = 0.22 + this.crane.clawOpen * 0.58;
    const drawProng = (dir: -1 | 1) => {
      ctx.save();
      ctx.rotate(dir * spread);
      ctx.strokeStyle = '#6b5b4e';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(dir * 20, 26);
      ctx.lineTo(dir * 10, 46);
      ctx.stroke();
      ctx.strokeStyle = '#e8d494';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    };
    drawProng(-1);
    drawProng(1);

    ctx.restore();
    ctx.restore();
  }

  private drawFlyingItems(): void {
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
      // Slight stretch at peak of arc
      const stretch = 1 + Math.sin(t * Math.PI) * 0.14;
      ctx.scale(stretch, 1 / stretch);
      ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    }
  }

  private drawRings(): void {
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

  private drawParticles(): void {
    const ctx = this.ctx;
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = p.shape === 'smoke' ? alpha * 0.55 : alpha * 0.86;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        this.drawStar(ctx, 0, 0, 5, p.size, p.size * 0.46);
        ctx.fill();
        ctx.strokeStyle = '#6b5b4e';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (p.shape === 'confetti') {
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else if (p.shape === 'bubble') {
        ctx.fillStyle = 'rgba(216, 236, 244, 0.55)';
        ctx.strokeStyle = '#79aec4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Cute bubble highlight
        ctx.fillStyle = '#faf8f2';
        ctx.beginPath();
        ctx.arc(-p.size * 0.16, -p.size * 0.16, p.size * 0.14, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'smoke') {
        ctx.fillStyle = '#faf8f2';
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

  private drawFloatingTexts(): void {
    const ctx = this.ctx;
    for (const ft of this.floatingTexts) {
      const p = ft.life / ft.maxLife;
      const alpha = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3);
      const pop = p < 0.18 ? 0.65 + (p / 0.18) * 0.5 : 1.15 - Math.min(0.15, (p - 0.18) * 0.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ft.x, ft.y);
      ctx.scale(ft.scale * pop, ft.scale * pop);
      ctx.font = '900 26px "VarelaRound", "Hiragino Maru Gothic ProN", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#faf7ef';
      ctx.strokeText(ft.text, 0, 0);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#6b5b4e';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  private drawStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerR: number,
    innerR: number
  ): void {
    let rot = (Math.PI / 2) * 3;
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

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  private easeOutBack(x: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
}
