import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Area } from './exercises';

export type Session = {
  id: string;
  at: string; // ISO timestamp
  title: string;
  exerciseIds: string[];
  seconds: number;
  before?: number; // tension 0–10
  after?: number;
  areas?: Area[];
};

export type Settings = {
  onboarded: boolean;
  reminderOn: boolean;
  reminderHour: number;
  reminderMinute: number;
  haptics: boolean;
  rateBefore: boolean;
  favourites: string[];
};

const DEFAULTS: Settings = {
  onboarded: false,
  reminderOn: false,
  reminderHour: 20,
  reminderMinute: 30,
  haptics: true,
  rateBefore: false,
  favourites: [],
};

const KEY = 'settle.v1';

type State = {
  ready: boolean;
  sessions: Session[];
  settings: Settings;
  isPro: boolean;
  setPro: (v: boolean) => void;
  addSession: (s: Omit<Session, 'id' | 'at'>) => Session;
  updateSession: (id: string, patch: Partial<Session>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  toggleFavourite: (id: string) => void;
  clearAll: () => void;
};

const Ctx = createContext<State | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [isPro, setPro] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const data = JSON.parse(raw);
        setSessions(Array.isArray(data.sessions) ? data.sessions : []);
        setSettings({ ...DEFAULTS, ...(data.settings ?? {}) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ sessions, settings })).catch(() => {});
  }, [ready, sessions, settings]);

  const value = useMemo<State>(
    () => ({
      ready,
      sessions,
      settings,
      isPro,
      setPro,
      addSession: (s) => {
        const full: Session = { ...s, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: new Date().toISOString() };
        setSessions((prev) => [full, ...prev]);
        return full;
      },
      updateSession: (id, patch) => setSessions((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x))),
      updateSettings: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
      toggleFavourite: (id) =>
        setSettings((prev) => ({
          ...prev,
          favourites: prev.favourites.includes(id) ? prev.favourites.filter((f) => f !== id) : [...prev.favourites, id],
        })),
      clearAll: () => setSessions([]),
    }),
    [ready, sessions, settings, isPro],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}

// ---------- stats ----------

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** Consecutive days (ending today, or yesterday if nothing yet today) with at least one session. */
export function streak(sessions: Session[]): number {
  const days = new Set(sessions.map((s) => dayKey(new Date(s.at))));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Minutes practised on each of the last 7 days, oldest first. */
export function lastSevenDays(sessions: Session[]): { label: string; minutes: number; today: boolean }[] {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dayKey(d);
    const secs = sessions.filter((s) => dayKey(new Date(s.at)) === k).reduce((t, s) => t + s.seconds, 0);
    out.push({ label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), minutes: Math.round(secs / 60), today: i === 0 });
  }
  return out;
}

/** Average drop in tension across sessions with a before and after rating. */
export function averageShift(sessions: Session[]): { count: number; before: number; after: number } | null {
  const rated = sessions.filter((s) => s.before != null && s.after != null);
  if (rated.length === 0) return null;
  const before = rated.reduce((t, s) => t + (s.before ?? 0), 0) / rated.length;
  const after = rated.reduce((t, s) => t + (s.after ?? 0), 0) / rated.length;
  return { count: rated.length, before, after };
}

export function totalMinutes(sessions: Session[]) {
  return Math.round(sessions.reduce((t, s) => t + s.seconds, 0) / 60);
}
