import { SAVE_KEY, SaveProgress } from './types';

const memoryFallback = new Map<string, string>();

const DEFAULT_SAVE: SaveProgress = {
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
  m5PetOrderCleared: false,
};

export interface LoadResult {
  progress: SaveProgress;
  /** Pillowfortからの読み込みがタイムアウトして初期状態を返した場合 true */
  timedOut: boolean;
}

function parseProgress(raw: string | null): SaveProgress {
  if (!raw) {
    return {
      ...DEFAULT_SAVE,
      stamps: [],
      cards: [],
      discoveries: [],
      favoriteCrafts: [],
      ecoQuizFieldScores: {},
    };
  }
  const parsed = JSON.parse(raw) as Partial<SaveProgress>;
  return {
    stamps: Array.isArray(parsed.stamps) ? parsed.stamps : [],
    cards: Array.isArray(parsed.cards) ? parsed.cards : [],
    discoveries: Array.isArray(parsed.discoveries) ? parsed.discoveries : [],
    favoriteCrafts: Array.isArray(parsed.favoriteCrafts) ? parsed.favoriteCrafts : [],
    petPrepCleared: Boolean(parsed.petPrepCleared),
    craneCleared: Boolean(parsed.craneCleared),
    ecoQuizCleared: Boolean(parsed.ecoQuizCleared),
    ecoQuizBestScore: typeof parsed.ecoQuizBestScore === 'number' ? parsed.ecoQuizBestScore : 0,
    muted: Boolean(parsed.muted),
    townCleared: Boolean(parsed.townCleared),
    finalCleared: Boolean(parsed.finalCleared),
    ecoQuizFieldScores:
      parsed.ecoQuizFieldScores && typeof parsed.ecoQuizFieldScores === 'object'
        ? parsed.ecoQuizFieldScores
        : {},
    m5PetOrderCleared: Boolean(parsed.m5PetOrderCleared),
  };
}

export async function loadProgress(): Promise<LoadResult> {
  try {
    let raw: string | null = null;
    let timedOut = false;
    if (window.pillowfort?.storage?.getItem) {
      // Pillowfortの応答が遅い場合は最大3回まで再試行する。
      // すべてタイムアウトした場合は初期状態を返すが timedOut=true とし、
      // 呼び出し側が初期状態で上書き保存しないようにする。
      for (let attempt = 0; attempt < 3; attempt++) {
        const res = window.pillowfort.storage.getItem(SAVE_KEY);
        raw = await Promise.race([
          Promise.resolve(res),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 350)),
        ]);
        if (raw !== null) break;
        if (attempt === 2) timedOut = true;
      }
      if (timedOut) {
        // Pillowfortが読めないときは端末内のコピーを確認する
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
        ecoQuizFieldScores: {},
      },
      timedOut: false,
    };
  }
}

export function saveProgress(progress: SaveProgress): void {
  const serialized = JSON.stringify(progress);
  memoryFallback.set(SAVE_KEY, serialized);
  try {
    if (window.pillowfort?.storage?.setItem) {
      void window.pillowfort.storage.setItem(SAVE_KEY, serialized);
    } else {
      window.localStorage.setItem(SAVE_KEY, serialized);
    }
  } catch {
    // Sandboxed iframe without storage access; in-memory fallback already saved.
  }
}
