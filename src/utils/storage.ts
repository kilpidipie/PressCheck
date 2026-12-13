import {
  SEED_FORBIDDEN_WORDS,
  SEED_MEDIA,
  SEED_NONSTANDARD_DICT,
  SEED_OFFICIAL_REFS,
  SEED_PLATFORMS,
} from '../data/seedData';
import {
  DictEntry,
  ForbiddenWord,
  MediaItem,
  OfficialReference,
  PlatformConfig,
  SavedAudit,
} from '../types/presscheck';

const KEYS = {
  USER_NAME: 'presscheck_user_name',
  OFFICIAL_REFS: 'presscheck_official_refs',
  DICT_NONSTANDARD: 'presscheck_dict_nonstandard',
  DICT_FORBIDDEN: 'presscheck_dict_forbidden',
  PLATFORMS: 'presscheck_platforms',
  HISTORY: 'presscheck_history',
  MEDIA: 'presscheck_media',
};

function readJSON<T>(key: string, fallback: T, seedIfMissing = true): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      if (seedIfMissing) {
        localStorage.setItem(key, JSON.stringify(fallback));
      }
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getStoredUserName(): string {
  try {
    const raw = localStorage.getItem(KEYS.USER_NAME);
    if (!raw || !raw.trim()) {
      return '';
    }
    return raw.trim();
  } catch {
    return '';
  }
}

export function getUserName(): string {
  return getStoredUserName() || 'Pengguna';
}

export function saveUserName(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return '';
  try {
    localStorage.setItem(KEYS.USER_NAME, cleaned);
  } catch {
    // Ignore
  }
  return cleaned;
}

export function getOfficialRefs(): OfficialReference[] {
  return readJSON<OfficialReference[]>(KEYS.OFFICIAL_REFS, SEED_OFFICIAL_REFS);
}

export function saveOfficialRefs(refs: OfficialReference[]): void {
  writeJSON(KEYS.OFFICIAL_REFS, refs);
}

export function getNonStandardDict(): DictEntry[] {
  return readJSON<DictEntry[]>(KEYS.DICT_NONSTANDARD, SEED_NONSTANDARD_DICT);
}

export function saveNonStandardDict(entries: DictEntry[]): void {
  writeJSON(KEYS.DICT_NONSTANDARD, entries);
}

export function getForbiddenWords(): ForbiddenWord[] {
  return readJSON<ForbiddenWord[]>(KEYS.DICT_FORBIDDEN, SEED_FORBIDDEN_WORDS);
}

export function saveForbiddenWords(words: ForbiddenWord[]): void {
  writeJSON(KEYS.DICT_FORBIDDEN, words);
}

export function getPlatforms(): PlatformConfig[] {
  return readJSON<PlatformConfig[]>(KEYS.PLATFORMS, SEED_PLATFORMS);
}

export function savePlatforms(platforms: PlatformConfig[]): void {
  writeJSON(KEYS.PLATFORMS, platforms);
}

export function getAuditHistory(): SavedAudit[] {
  return readJSON<SavedAudit[]>(KEYS.HISTORY, [], true);
}

export function saveAuditHistory(items: SavedAudit[]): void {
  writeJSON(KEYS.HISTORY, items);
}

export function addAuditToHistory(item: SavedAudit): SavedAudit[] {
  const current = getAuditHistory();
  const next = [item, ...current];
  saveAuditHistory(next);
  return next;
}

export function deleteAuditFromHistory(id: string): SavedAudit[] {
  const current = getAuditHistory();
  const next = current.filter((item) => item.id !== id);
  saveAuditHistory(next);
  return next;
}

export function getMediaList(): MediaItem[] {
  return readJSON<MediaItem[]>(KEYS.MEDIA, SEED_MEDIA);
}

export function saveMediaList(media: MediaItem[]): void {
  writeJSON(KEYS.MEDIA, media);
}
