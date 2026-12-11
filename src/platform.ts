import { SaveProgress } from './types';

const SAVE_KEY = 'gomi_tanken_save_v1';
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
};

export async function loadProgress(): Promise<SaveProgress> {
  try {
    let raw: string | null = null;
    if (window.pillowfort?.storage?.getItem) {
      const res = window.pillowfort.storage.getItem(SAVE_KEY);
      raw = await Promise.race([
        Promise.resolve(res),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 350)),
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
        favoriteCrafts: [],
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
    };
  } catch {
    return {
      ...DEFAULT_SAVE,
      stamps: [],
      cards: [],
      discoveries: [],
      favoriteCrafts: [],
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
