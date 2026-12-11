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
  | 'town_challenge'
  | 'final_review'
  | 'goal';

export type MissionId = 1 | 2 | 3 | 4 | 5;
export type CardId = 'refuse' | 'reduce' | 'reuse' | 'recycle';

/** 学習用の分別区分（モデル市の分け方。全国共通ルールではない） */
export type SortCategory =
  | 'burnable'
  | 'nonburnable'
  | 'plastic'
  | 'pet'
  | 'metal'
  | 'glass'
  | 'paper'
  | 'hazardous'
  | 'bulky'
  | 'local_rule';

/** エコクイズの分野（8分野。ランキング化しない） */
export type EcoQuizField =
  | '4R'
  | '分別'
  | 'PET準備'
  | 'リサイクル'
  | '焼却'
  | '煙・灰'
  | '最終処分場'
  | '協力';

export interface EcoQuizQuestion {
  id: string;
  badge: string;
  badgeColor: string;
  spriteKey: string;
  field: EcoQuizField;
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
  /** スプライト画像がある品目だけ。無い品目は icon（絵文字）で表示する */
  spriteKey?: string;
  icon?: string;
  category: SortCategory;
  hintHtml: string;
  /** 正解後に表示する「なぜその分類になるのか」の短い説明 */
  whyHtml?: string;
  /** 出す前の準備（すすぐ・外す・包む など） */
  prepHtml?: string;
  /** 分別する理由（資源になる・安全のため など） */
  reasonHtml?: string;
  /** 間違えやすい点 */
  pitfallHtml?: string;
  /**
   * true の品目は全国共通の正解を決めない。
   * 正解・不正解の判定をせず「調べよう」として学習を成立させる。
   * category はモデル市の分け方の目安にすぎない。
   */
  localRule?: boolean;
  /** localRule=true の場合に表示する文 */
  localRuleHtml?: string;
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

/** ミッション1の問題（3択・isCorrect はちょうど1つ） */
export interface M1Question {
  id: string;
  questionHtml: string;
  choices: {
    id: string;
    labelHtml: string;
    isCorrect: boolean;
  }[];
  category: 'refuse' | 'reduce';
  reasonHtml: string;
  /** 「この工夫をすると、何が減るのかな？」 */
  reducesHtml: string;
}

/** ミッション2の判断型問題 */
export interface M2JudgeQuestion {
  id: string;
  questionHtml: string;
  choices: {
    id: string;
    labelHtml: string;
    isCorrect: boolean;
  }[];
  explainHtml: string;
}

/** 流れ・手順の1段階（M5焼却・熱・PET・クレーンで共通利用） */
export interface FlowStep {
  id: string;
  titleHtml: string;
  descHtml: string;
  icon: string;
  /** どこでの工程か（PETのリサイクルで表示する。例：家庭／回収施設／リサイクル工場） */
  placeHtml?: string;
  /** だれがする工程か（PETのリサイクルで表示する。例：わたしたち／収集車の人／工場の人） */
  whoHtml?: string;
}

/** まちチャレンジの役割 */
export interface TownRole {
  id: string;
  nameHtml: string;
  roleHtml: string;
}

/** まちチャレンジの場面（3択・isCorrect はちょうど1つ） */
export interface TownScene {
  id: string;
  titleHtml: string;
  naviQuestionHtml: string;
  choices: {
    id: string;
    labelHtml: string;
    isCorrect: boolean;
  }[];
  explainHtml: string;
}

/** 最終まとめの問題（3択・isCorrect はちょうど1つ） */
export interface FinalReviewQuestion {
  id: string;
  questionHtml: string;
  choices: {
    id: string;
    labelHtml: string;
    isCorrect: boolean;
  }[];
  explainHtml: string;
}

/** M3の段階学習の1段階 */
export interface M3Stage {
  id: string;
  titleHtml: string;
  descHtml: string;
  /** その段階で使うビン（表示名と、入る分類） */
  bins: {
    labelHtml: string;
    categories: SortCategory[];
  }[];
  /** 出題プールにする分類 */
  itemCategories: SortCategory[];
}

/** M4選別施設のビン（category が null のものは「異物・対象外」） */
export interface M4SortBin {
  id: string;
  labelHtml: string;
  color: string;
  category: SortCategory | null;
  exampleHtml: string;
}

/** セーブデータ形式 v2（旧 v1 との互換・移行はしない） */
export const SAVE_KEY = 'gomishorijyo_save_v2';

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
  /** まちチャレンジをクリアした */
  townCleared: boolean;
  /** 最終まとめをクリアした */
  finalCleared: boolean;
  /** エコクイズの分野ごとの正解数（ランキング化しない） */
  ecoQuizFieldScores?: Record<string, number>;
  /** PETボトルのリサイクル並べ替えをクリアした */
  m5PetOrderCleared?: boolean;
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
