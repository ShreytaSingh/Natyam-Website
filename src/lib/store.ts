import { useSyncExternalStore } from 'react';

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type Kalam = 1 | 2 | 3;

export interface User {
  id: string;
  name: string;
  email: string;
  passHash: string;
  salt: string;
  level: Level;
  style: string;
  dailyGoal: number; // minutes
  createdAt: number;
}

export type PublicUser = Omit<User, 'passHash' | 'salt'>;

export interface PracticeSession {
  id: string;
  userId: string;
  kind: 'adavu' | 'combination';
  refId: string;
  title: string;
  level: Level;
  bpm: number;
  kalam: Kalam;
  reps: number; // completed repetitions (adavu) or loops (combination)
  targetReps: number;
  durationSec: number;
  completed: boolean;
  at: number;
}

export interface ComboStep {
  uid: string;
  adavuId: string;
  reps: number;
}

export interface Combination {
  id: string;
  userId: string;
  name: string;
  bpm: number;
  kalam: Kalam;
  loops: number;
  steps: ComboStep[];
  createdAt: number;
  updatedAt: number;
}

interface DB {
  version: 1;
  users: User[];
  sessions: PracticeSession[];
  combos: Combination[];
}

interface State {
  db: DB;
  currentUserId: string | null;
}

const DB_KEY = 'natyam.db.v1';
const SESSION_KEY = 'natyam.session.v1';

function emptyDB(): DB {
  return { version: 1, users: [], sessions: [], combos: [] };
}

function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return emptyDB();
    const parsed = JSON.parse(raw) as DB;
    if (!parsed || parsed.version !== 1) return emptyDB();
    return {
      version: 1,
      users: parsed.users ?? [],
      sessions: parsed.sessions ?? [],
      combos: parsed.combos ?? [],
    };
  } catch {
    return emptyDB();
  }
}

let state: State = {
  db: loadDB(),
  currentUserId: localStorage.getItem(SESSION_KEY),
};

if (state.currentUserId && !state.db.users.some((u) => u.id === state.currentUserId)) {
  state = { ...state, currentUserId: null };
  localStorage.removeItem(SESSION_KEY);
}

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: State) {
  state = next;
  localStorage.setItem(DB_KEY, JSON.stringify(next.db));
  if (next.currentUserId) localStorage.setItem(SESSION_KEY, next.currentUserId);
  else localStorage.removeItem(SESSION_KEY);
  emit();
}

// Keep tabs in sync.
window.addEventListener('storage', (e) => {
  if (e.key === DB_KEY || e.key === SESSION_KEY) {
    state = { db: loadDB(), currentUserId: localStorage.getItem(SESSION_KEY) };
    emit();
  }
});

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export function getState() {
  return state;
}

export const uid = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);

/* ---------------------------------- auth --------------------------------- */

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for non-secure contexts: FNV-1a (local demo only).
  let h = 0x811c9dc5;
  for (const b of data) {
    h ^= b;
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

export function toPublic(u: User): PublicUser {
  const { passHash: _p, salt: _s, ...rest } = u;
  void _p;
  void _s;
  return rest;
}

export class AuthError extends Error {
  field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
  }
}

const normEmail = (e: string) => e.trim().toLowerCase();

export async function signup(input: {
  name: string;
  email: string;
  password: string;
  level: Level;
  style: string;
  dailyGoal: number;
}): Promise<PublicUser> {
  const email = normEmail(input.email);
  if (state.db.users.some((u) => u.email === email)) {
    throw new AuthError('An account with this email already exists. Log in instead.', 'email');
  }
  const salt = uid();
  const user: User = {
    id: uid(),
    name: input.name.trim(),
    email,
    salt,
    passHash: await hashPassword(input.password, salt),
    level: input.level,
    style: input.style,
    dailyGoal: input.dailyGoal,
    createdAt: Date.now(),
  };
  commit({ db: { ...state.db, users: [...state.db.users, user] }, currentUserId: user.id });
  return toPublic(user);
}

export async function login(emailRaw: string, password: string): Promise<PublicUser> {
  const email = normEmail(emailRaw);
  const user = state.db.users.find((u) => u.email === email);
  if (!user) throw new AuthError('No account uses this email. Check the spelling or create an account.', 'email');
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passHash) throw new AuthError('That password is incorrect.', 'password');
  commit({ ...state, currentUserId: user.id });
  return toPublic(user);
}

export function logout() {
  commit({ ...state, currentUserId: null });
}

export function updateProfile(patch: Partial<Pick<User, 'name' | 'email' | 'level' | 'style' | 'dailyGoal'>>) {
  const id = state.currentUserId;
  if (!id) return;
  if (patch.email) {
    const email = normEmail(patch.email);
    if (state.db.users.some((u) => u.email === email && u.id !== id)) {
      throw new AuthError('Another account already uses this email.', 'email');
    }
    patch = { ...patch, email };
  }
  commit({
    ...state,
    db: { ...state.db, users: state.db.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) },
  });
}

export async function changePassword(current: string, next: string) {
  const user = state.db.users.find((u) => u.id === state.currentUserId);
  if (!user) return;
  if ((await hashPassword(current, user.salt)) !== user.passHash) {
    throw new AuthError('Your current password is incorrect.', 'current');
  }
  const salt = uid();
  const passHash = await hashPassword(next, salt);
  commit({
    ...state,
    db: { ...state.db, users: state.db.users.map((u) => (u.id === user.id ? { ...u, salt, passHash } : u)) },
  });
}

export function useCurrentUser(): PublicUser | null {
  const user = useStore((s) => s.db.users.find((u) => u.id === s.currentUserId) ?? null);
  return user;
}

/* ------------------------------- sessions -------------------------------- */

const EMPTY_SESSIONS: PracticeSession[] = [];
const EMPTY_COMBOS: Combination[] = [];

let sessCache: { src: PracticeSession[]; uid: string | null; out: PracticeSession[] } | null = null;
export function useSessions(): PracticeSession[] {
  return useStore((s) => {
    if (!s.currentUserId) return EMPTY_SESSIONS;
    if (sessCache && sessCache.src === s.db.sessions && sessCache.uid === s.currentUserId) return sessCache.out;
    const out = s.db.sessions.filter((x) => x.userId === s.currentUserId).sort((a, b) => b.at - a.at);
    sessCache = { src: s.db.sessions, uid: s.currentUserId, out };
    return out;
  });
}

export function logSession(input: Omit<PracticeSession, 'id' | 'userId' | 'at'> & { at?: number }) {
  const userId = state.currentUserId;
  if (!userId) return null;
  const session: PracticeSession = { ...input, id: uid(), userId, at: input.at ?? Date.now() };
  commit({ ...state, db: { ...state.db, sessions: [...state.db.sessions, session] } });
  return session;
}

export function deleteSession(id: string) {
  commit({ ...state, db: { ...state.db, sessions: state.db.sessions.filter((s) => s.id !== id) } });
}

/* ----------------------------- combinations ------------------------------ */

let comboCache: { src: Combination[]; uid: string | null; out: Combination[] } | null = null;
export function useCombos(): Combination[] {
  return useStore((s) => {
    if (!s.currentUserId) return EMPTY_COMBOS;
    if (comboCache && comboCache.src === s.db.combos && comboCache.uid === s.currentUserId) return comboCache.out;
    const out = s.db.combos.filter((x) => x.userId === s.currentUserId).sort((a, b) => b.updatedAt - a.updatedAt);
    comboCache = { src: s.db.combos, uid: s.currentUserId, out };
    return out;
  });
}

export function saveCombo(input: Omit<Combination, 'userId' | 'createdAt' | 'updatedAt' | 'id'> & { id?: string }): Combination | null {
  const userId = state.currentUserId;
  if (!userId) return null;
  const now = Date.now();
  const existing = input.id ? state.db.combos.find((c) => c.id === input.id && c.userId === userId) : undefined;
  const combo: Combination = existing
    ? { ...existing, ...input, id: existing.id, userId, updatedAt: now }
    : { ...input, id: uid(), userId, createdAt: now, updatedAt: now };
  const combos = existing
    ? state.db.combos.map((c) => (c.id === combo.id ? combo : c))
    : [...state.db.combos, combo];
  commit({ ...state, db: { ...state.db, combos } });
  return combo;
}

export function deleteCombo(id: string) {
  commit({ ...state, db: { ...state.db, combos: state.db.combos.filter((c) => c.id !== id) } });
}

/* ------------------------------- demo seed ------------------------------- */

export async function loginDemo(seed: (userId: string) => { sessions: Omit<PracticeSession, 'id' | 'userId'>[]; combos: Omit<Combination, 'id' | 'userId'>[] }) {
  const email = 'demo@natyam.dance';
  const existing = state.db.users.find((u) => u.email === email);
  if (existing) {
    commit({ ...state, currentUserId: existing.id });
    return toPublic(existing);
  }
  const salt = uid();
  const user: User = {
    id: uid(),
    name: 'Ananya Krishnan',
    email,
    salt,
    passHash: await hashPassword('natyam123', salt),
    level: 'Intermediate',
    style: 'Kalakshetra',
    dailyGoal: 20,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 46,
  };
  const data = seed(user.id);
  commit({
    db: {
      ...state.db,
      users: [...state.db.users, user],
      sessions: [...state.db.sessions, ...data.sessions.map((s) => ({ ...s, id: uid(), userId: user.id }))],
      combos: [...state.db.combos, ...data.combos.map((c) => ({ ...c, id: uid(), userId: user.id }))],
    },
    currentUserId: user.id,
  });
  return toPublic(user);
}
