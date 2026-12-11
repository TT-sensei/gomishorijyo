export type ScreenId =
  | 'title'
  | 'hub'
  | 'mission1'
  | 'mission2'
  | 'mission3'
  | 'mission4'
  | 'mission5'
  | 'minigame_pet'
  | 'minigame_crane'
  | 'eco_quiz'
  | 'goal';

export type MissionId = 1 | 2 | 3 | 4 | 5;
export type CardId = 'refuse' | 'reduce' | 'reuse' | 'recycle';
export type SortCategory = 'resource' | 'burnable';

export interface EcoQuizQuestion {
  id: string;
  badge: string;
  badgeColor: string;
  spriteKey: string;
  questionHtml: string;
  choices: {
    id: string;
    labelHtml: string;
    isCorrect: boolean;
  }[];
  correctFeedbackHtml: string;
  wrongHintHtml: string;
}

export interface SortItemDef {
  id: string;
  nameHtml: string;
  plainName: string;
  spriteKey: string;
  category: SortCategory;
  hintHtml: string;
  /** 正解後に表示する「なぜその分類になるのか」の短い説明 */
  whyHtml?: string;
  isPetBottle?: boolean;
}

export type NaviId = 'riku' | 'sora' | 'kai' | 'saku' | 'tsuki' | 'nami';

/** ミッション4の「どうして？」ミニ問題（正解・不正解どちらでも解説を表示する） */
export interface WhyQuestion {
  id: string;
  questionHtml: string;
  choices: {
    id: string;
    labelHtml: string;
    isCorrect: boolean;
  }[];
  explainHtml: string;
}

export interface Card4RDef {
  id: CardId;
  en: string;
  kana: string;
  actionHtml: string;
  descHtml: string;
  color: string;
  spriteKey: string;
}

export interface CraftIdea {
  id: string;
  titleHtml: string;
  subtitleHtml: string;
  icon: string;
  spriteKey: string;
  cardId: CardId;
  difficulty: string;
  materialsHtml: string[];
  stepsHtml: string[];
  safetyTipHtml: string;
  ecoPointHtml: string;
}

export interface MissionMeta {
  id: MissionId;
  titleHtml: string;
  subtitleHtml: string;
  icon: string;
  stampLabelHtml: string;
}

export interface FacilityHotspot {
  id: string;
  screen: 'hub' | 'sorting' | 'processing';
  xPct: number;
  yPct: number;
  labelHtml: string;
  factHtml: string;
}

export interface SaveProgress {
  stamps: MissionId[];
  cards: CardId[];
  discoveries: string[];
  favoriteCrafts: string[];
  petPrepCleared: boolean;
  craneCleared: boolean;
  ecoQuizCleared: boolean;
  ecoQuizBestScore?: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: string;
  score: number;
  lives: number;
  mission: number;
  stampsCount: number;
  cardsCount: number;
  discoveriesCount: number;
  combo: number;
  maxCombo: number;
  sortedCount: number;
  ecoQuizCleared: boolean;
  quizIndex: number;
  quizTotal: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  goToScreen?(screen: ScreenId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null> | string | null;
        setItem?(key: string, value: string): Promise<void> | void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
