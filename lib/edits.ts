'use client';

// Viewer edits to the Overview (goals, positioning, audience messages, the market map), kept in this browser's
// localStorage. Every read and write is wrapped: with storage blocked the page still works, edits just last for the
// visit. Defaults come from brand/<id>-demo.json; Export writes the merged result in the same shape.
import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { demo, storageKey } from '@/lib/brand';

export interface GoalEdit { id: string; name: string; target: string; current: string; progress: number; due: string; note: string }
export interface AudienceEdit { message?: string; goal?: string }
export interface Player { id: string; name: string; x: number; y: number; us?: boolean }
export interface MapEdit { x: { low: string; high: string }; y: { low: string; high: string }; players: Player[]; white_space: string }
export interface Edits { positioning?: string; goals?: GoalEdit[]; audiences?: Record<string, AudienceEdit>; map?: MapEdit }

const KEY = storageKey('edits-v1');
const EVENT = `${KEY}-change`;
let memory: string | null | undefined; // used when localStorage is unavailable

const readRaw = (): string | null => {
  if (memory !== undefined) return memory;
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const subscribe = (cb: () => void) => {
  const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === KEY) cb(); };
  window.addEventListener('storage', onStorage);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(EVENT, cb);
  };
};

const writeRaw = (value: string | null) => {
  try {
    if (value === null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, value);
    memory = undefined;
  } catch {
    memory = value;
  }
  window.dispatchEvent(new Event(EVENT));
};

const parse = (raw: string | null): Edits => {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === 'object' ? (v as Edits) : {};
  } catch {
    return {};
  }
};

export const defaultGoals = demo.goals as GoalEdit[];
export const defaultMap = demo.map as unknown as MapEdit;

/** Merged view of defaults plus this browser's edits, and setters. `ready` is false during the server render. */
export const useEdits = () => {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const edits = useMemo(() => parse(raw), [raw]);

  const goals = edits.goals ?? defaultGoals;
  const map = edits.map ?? defaultMap;
  const positioning = edits.positioning ?? demo.overview.positioning;
  const audiences = demo.audiences.map((a) => ({ ...a, ...(edits.audiences?.[a.id] ?? {}) }));
  const hasEdits = raw !== null && raw !== '{}';

  const save = useCallback((patch: Partial<Edits>) => {
    const next = { ...parse(readRaw()), ...patch };
    writeRaw(JSON.stringify(next));
  }, []);
  const saveGoal = useCallback((g: GoalEdit) => {
    const cur = parse(readRaw()).goals ?? defaultGoals;
    save({ goals: cur.map((x) => (x.id === g.id ? g : x)) });
  }, [save]);
  const saveAudience = useCallback((id: string, a: AudienceEdit) => {
    const cur = parse(readRaw()).audiences ?? {};
    save({ audiences: { ...cur, [id]: { ...(cur[id] ?? {}), ...a } } });
  }, [save]);
  const reset = useCallback(() => writeRaw(null), []);

  const exportJson = useCallback(() => {
    const out = {
      exported: new Date().toISOString(),
      overview: { ...demo.overview, positioning },
      audiences,
      goals,
      map,
    };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${storageKey('overview')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [positioning, audiences, goals, map]);

  return { ready, goals, map, positioning, audiences, hasEdits, save, saveGoal, saveAudience, reset, exportJson };
};

export const goalIsSet = (g: GoalEdit) => g.name.trim().length > 0;
