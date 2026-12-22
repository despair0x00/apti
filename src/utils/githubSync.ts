import { GymMode, GymResult, SkillAxis, UserProgress } from '../types';
import { normalizeProgress } from './storage';

const SYNC_CONFIG_KEY = 'aptitude_github_sync_v1';

export interface GitHubSyncConfig {
  owner: string;
  repo: string;
  branch: string;
  path: string;
  token: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
}

export interface SyncOutcome {
  ok: boolean;
  message: string;
  data?: UserProgress;
  sha?: string;
}

export function defaultSyncConfig(): GitHubSyncConfig {
  return {
    owner: 'despair0x00',
    repo: 'apti',
    branch: 'main',
    path: 'data/progress.json',
    token: '',
    autoSync: true,
    lastSyncedAt: null,
  };
}

export function loadSyncConfig(): GitHubSyncConfig {
  try {
    const raw = localStorage.getItem(SYNC_CONFIG_KEY);
    if (!raw) return defaultSyncConfig();
    const parsed = JSON.parse(raw) as Partial<GitHubSyncConfig>;
    return { ...defaultSyncConfig(), ...parsed };
  } catch {
    return defaultSyncConfig();
  }
}

export function saveSyncConfig(cfg: GitHubSyncConfig): void {
  try {
    localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}

export function clearSyncToken(): GitHubSyncConfig {
  const next = { ...loadSyncConfig(), token: '', lastSyncedAt: null };
  saveSyncConfig(next);
  return next;
}

function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function decodeBase64Utf8(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function buildApiUrl(cfg: GitHubSyncConfig, bustCache = false): string {
  const base = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
  if (!bustCache) return base;
  return `${base}?ref=${encodeURIComponent(cfg.branch)}&_=${Date.now()}`;
}

function authHeaders(token: string): HeadersInit {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

export function mergeProgress(local: UserProgress, remote: UserProgress): UserProgress {
  const completedLessons: UserProgress['completedLessons'] = { ...remote.completedLessons };
  for (const [id, info] of Object.entries(local.completedLessons)) {
    const prev = completedLessons[id];
    if (!prev) {
      completedLessons[id] = info;
    } else {
      completedLessons[id] = {
        completedAtISO: info.completedAtISO > prev.completedAtISO ? info.completedAtISO : prev.completedAtISO,
        bestAccuracy: Math.max(info.bestAccuracy, prev.bestAccuracy),
        attempts: Math.max(info.attempts, prev.attempts),
      };
    }
  }

  // Deduplicate gym history by id
  const gymMap = new Map<string, GymResult>();
  for (const r of [...remote.gymHistory, ...local.gymHistory]) {
    gymMap.set(r.id, r);
  }
  const gymHistory = Array.from(gymMap.values())
    .sort((a, b) => (b.dateISO > a.dateISO ? 1 : b.dateISO < a.dateISO ? -1 : 0))
    .slice(0, 50);

  const modes: GymMode[] = ['flash-arithmetic', 'sequence-iq', 'n-back', 'compare-fast', 'percent-snap'];
  const gymLevels = { ...local.gymLevels };
  for (const m of modes) {
    gymLevels[m] = Math.max(local.gymLevels[m] || 1, remote.gymLevels[m] || 1);
  }

  const axes: SkillAxis[] = ['speed', 'intuition', 'patterns', 'memory'];
  const axisPoints = { ...local.axisPoints };
  const axisAttempts = { ...local.axisAttempts };
  for (const a of axes) {
    axisPoints[a] = Math.max(local.axisPoints[a], remote.axisPoints[a]);
    axisAttempts[a] =
      local.axisAttempts[a].total >= remote.axisAttempts[a].total
        ? local.axisAttempts[a]
        : remote.axisAttempts[a];
  }

  // Deduplicate missed queue by exerciseId
  const missedMap = new Map<string, UserProgress['missedQueue'][number]>();
  for (const item of [...remote.missedQueue, ...local.missedQueue]) {
    const prev = missedMap.get(item.exerciseId);
    if (!prev || item.missedAtISO > prev.missedAtISO) {
      missedMap.set(item.exerciseId, item);
    }
  }

  const lastActiveDate =
    !local.lastActiveDate
      ? remote.lastActiveDate
      : !remote.lastActiveDate
      ? local.lastActiveDate
      : local.lastActiveDate >= remote.lastActiveDate
      ? local.lastActiveDate
      : remote.lastActiveDate;

  const dailyDate = local.dailyDate >= remote.dailyDate ? local.dailyDate : remote.dailyDate;
  const dailyExercisesDone =
    local.dailyDate === remote.dailyDate
      ? Math.max(local.dailyExercisesDone, remote.dailyExercisesDone)
      : local.dailyDate > remote.dailyDate
      ? local.dailyExercisesDone
      : remote.dailyExercisesDone;

  return {
    xp: Math.max(local.xp, remote.xp),
    streakDays: Math.max(local.streakDays, remote.streakDays),
    lastActiveDate,
    dailyExercisesDone,
    dailyDate,
    completedLessons,
    gymHistory,
    gymLevels,
    axisPoints,
    axisAttempts,
    missedQueue: Array.from(missedMap.values()),
    // Keep device preferences local
    darkMode: local.darkMode,
    soundEnabled: local.soundEnabled,
  };
}

export async function pullProgressFromGitHub(cfg: GitHubSyncConfig): Promise<SyncOutcome> {
  if (!cfg.token.trim()) {
    return { ok: false, message: 'No GitHub token saved on this device.' };
  }
  try {
    const res = await fetch(buildApiUrl(cfg, true), {
      method: 'GET',
      headers: authHeaders(cfg.token),
      cache: 'no-store',
    });

    if (res.status === 404) {
      return { ok: true, message: 'No remote progress file yet — ready to create.', sha: undefined };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Token rejected. Check Contents: Read & write permission.' };
    }
    if (!res.ok) {
      return { ok: false, message: `GitHub API error (${res.status}).` };
    }

    const payload = (await res.json()) as { content?: string; sha?: string };
    if (!payload.content) {
      return { ok: true, message: 'Remote file empty.', sha: payload.sha };
    }
    const decoded = decodeBase64Utf8(payload.content);
    const parsed = JSON.parse(decoded) as Partial<UserProgress>;
    return {
      ok: true,
      message: 'Pulled latest progress from GitHub.',
      data: normalizeProgress(parsed),
      sha: payload.sha,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error pulling from GitHub.',
    };
  }
}

export async function pushProgressToGitHub(
  cfg: GitHubSyncConfig,
  localData: UserProgress,
  knownSha?: string,
  allowRetry = true
): Promise<SyncOutcome> {
  if (!cfg.token.trim()) {
    return { ok: false, message: 'No GitHub token saved on this device.' };
  }
  try {
    let sha = knownSha;
    let dataToWrite = localData;

    if (!sha) {
      const check = await pullProgressFromGitHub(cfg);
      if (!check.ok) return check;
      sha = check.sha;
      if (check.data) {
        dataToWrite = mergeProgress(localData, check.data);
      }
    }

    const content = encodeBase64Utf8(JSON.stringify(dataToWrite, null, 2) + '\n');
    const body: Record<string, string> = {
      message: `Sync progress (${dataToWrite.xp} XP, ${Object.keys(dataToWrite.completedLessons).length} lessons)`,
      content,
      branch: cfg.branch,
    };
    if (sha) body.sha = sha;

    const res = await fetch(buildApiUrl(cfg, false), {
      method: 'PUT',
      headers: authHeaders(cfg.token),
      body: JSON.stringify(body),
    });

    // If another device wrote simultaneously, re-fetch, merge, and retry once
    if (res.status === 409 && allowRetry) {
      return pushProgressToGitHub(cfg, dataToWrite, undefined, false);
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Write denied. Token needs Contents: Read & write for this repo.' };
    }
    if (!res.ok) {
      return { ok: false, message: `GitHub API save error (${res.status}).` };
    }

    const saved = (await res.json()) as { content?: { sha?: string } };
    return {
      ok: true,
      message: 'Synced to data/progress.json on GitHub.',
      data: dataToWrite,
      sha: saved.content?.sha,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error pushing to GitHub.',
    };
  }
}
