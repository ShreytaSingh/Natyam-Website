
import { useSyncExternalStore } from 'react';
import { supabase } from './supabase';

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
  dailyGoal: number;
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
  reps: number;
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

if (
  state.currentUserId &&
  !state.db.users.some((u) => u.id === state.currentUserId)
) {
  state = { ...state, currentUserId: null };
  localStorage.removeItem(SESSION_KEY);
}

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function commit(next: State) {
  state = next;
  localStorage.setItem(DB_KEY, JSON.stringify(next.db));

  if (next.currentUserId) {
    localStorage.setItem(SESSION_KEY, next.currentUserId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }

  emit();
}

// Keep tabs in sync.
window.addEventListener('storage', (event) => {
  if (event.key === DB_KEY || event.key === SESSION_KEY) {
    state = {
      db: loadDB(),
      currentUserId: localStorage.getItem(SESSION_KEY),
    };
    emit();
  }
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state));
}

export function getState() {
  return state;
}

export const uid = () =>
  crypto.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/* ---------------------------------- auth --------------------------------- */

export function toPublic(user: User): PublicUser {
  const { passHash: _p, salt: _s, ...rest } = user;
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

const normEmail = (email: string) => email.trim().toLowerCase();

function isValidLevel(value: unknown): value is Level {
  return ['Beginner', 'Intermediate', 'Advanced'].includes(String(value));
}

/* --------------------------- Supabase profiles -------------------------- */

// Fetch the profile belonging to the authenticated Supabase user.
async function fetchUserProfile(authUser: {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}): Promise<PublicUser> {
  const metadata = authUser.user_metadata ?? {};

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('name, email, level, style, daily_goal')
    .eq('id', authUser.id)
    .maybeSingle();

  if (error) {
    console.error('Unable to fetch user profile:', error.message);
  }

  const name =
    profile?.name ??
    metadata.name ??
    'Natyam Dancer';

  const levelValue = profile?.level ?? metadata.level;

  const level: Level = isValidLevel(levelValue)
    ? levelValue
    : 'Beginner';

  const user: User = {
    id: authUser.id,
    name: String(name),
    email: authUser.email ?? '',
    passHash: '',
    salt: '',
    level,
    style: String(profile?.style ?? metadata.style ?? 'Kalakshetra'),
    dailyGoal: Number(
      profile?.daily_goal ?? metadata.dailyGoal ?? 20
    ),
    createdAt: authUser.created_at
      ? new Date(authUser.created_at).getTime()
      : Date.now(),
  };

  const existingUser = state.db.users.find(
    (u) => u.id === user.id
  );

  const users = existingUser
    ? state.db.users.map((u) =>
        u.id === user.id ? { ...u, ...user } : u
      )
    : [...state.db.users, user];

  commit({
    db: { ...state.db, users },
    currentUserId: user.id,
  });

  return toPublic(user);
}

// Sign up using Supabase Authentication.
export async function signup(input: {
  name: string;
  email: string;
  password: string;
  level: Level;
  style: string;
  dailyGoal: number;
}): Promise<PublicUser> {
  const { data, error } = await supabase.auth.signUp({
    email: normEmail(input.email),
    password: input.password,
    options: {
      data: {
        name: input.name.trim(),
        level: input.level,
        style: input.style,
        dailyGoal: input.dailyGoal,
      },
    },
  });

  if (error) {
    throw new AuthError(error.message, 'form');
  }

  if (!data.user) {
    throw new AuthError(
      'Account creation failed. Please try again.'
    );
  }

  // Email confirmation is enabled: no session means verification is pending.
  if (!data.session) {
    throw new AuthError(
      'Your account has been created! Please check your email and verify your account before logging in.',
      'confirmation'
    );
  }

  return await fetchUserProfile(data.user);
}

// Login using Supabase Authentication.
export async function login(
  emailRaw: string,
  password: string
): Promise<PublicUser> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normEmail(emailRaw),
    password,
  });

  if (error) {
    throw new AuthError(error.message, 'form');
  }

  if (!data.user) {
    throw new AuthError(
      'Unable to retrieve your account. Please try again.'
    );
  }

  return await fetchUserProfile(data.user);
}

// Logout from Supabase and clear the local Natyam session.
export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new AuthError(error.message);
  }

  commit({ ...state, currentUserId: null });
}

// Restore the existing Natyam store from a Supabase session.
export async function restoreUserSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new AuthError(error.message);
  }

  if (data.session?.user) {
    await fetchUserProfile(data.session.user);
  } else {
    commit({ ...state, currentUserId: null });
  }
}

/* ------------------------------- profiles -------------------------------- */

// Update profile information in Supabase and local application state.
export async function updateProfile(
  patch: Partial<
    Pick<User, 'name' | 'email' | 'level' | 'style' | 'dailyGoal'>
  >
) {
  const id = state.currentUserId;

  if (!id) {
    throw new AuthError('Please log in again.');
  }

  const currentUser = state.db.users.find((u) => u.id === id);

  if (!currentUser) {
    throw new AuthError('User profile not found.');
  }

  let updatedEmail = currentUser.email;

  // Email changes must go through Supabase Authentication.
  if (patch.email && normEmail(patch.email) !== currentUser.email) {
    const { data, error } = await supabase.auth.updateUser({
      email: normEmail(patch.email),
    });

    if (error) {
      throw new AuthError(error.message, 'email');
    }

    // Supabase may require confirmation before the email changes.
    updatedEmail = data.user.email ?? currentUser.email;
  }

  const profileUpdate: {
    name?: string;
    level?: Level;
    style?: string;
    daily_goal?: number;
    email?: string;
  } = {};

  if (patch.name !== undefined) {
    profileUpdate.name = patch.name;
  }

  if (patch.level !== undefined) {
    profileUpdate.level = patch.level;
  }

  if (patch.style !== undefined) {
    profileUpdate.style = patch.style;
  }

  if (patch.dailyGoal !== undefined) {
    profileUpdate.daily_goal = patch.dailyGoal;
  }

  if (updatedEmail !== currentUser.email) {
    profileUpdate.email = updatedEmail;
  }

  if (Object.keys(profileUpdate).length > 0) {
    const { error } = await supabase
      .from('profiles')
      .update(profileUpdate)
      .eq('id', id);

    if (error) {
      throw new AuthError(error.message);
    }
  }

  const localPatch = {
    ...patch,
    email: updatedEmail,
  };

  commit({
    ...state,
    db: {
      ...state.db,
      users: state.db.users.map((u) =>
        u.id === id ? { ...u, ...localPatch } : u
      ),
    },
  });
}

export async function changePassword(
  current: string,
  next: string
) {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    throw new AuthError('Please log in again.');
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: next,
  });

  if (updateError) {
    throw new AuthError(updateError.message, 'current');
  }

  void current;
}

/* ------------------------------ current user ----------------------------- */

export function useCurrentUser(): PublicUser | null {
  return useStore(
    (s) => s.db.users.find((u) => u.id === s.currentUserId) ?? null
  );
}

/* ------------------------------- sessions -------------------------------- */

const EMPTY_SESSIONS: PracticeSession[] = [];
const EMPTY_COMBOS: Combination[] = [];

let sessCache: {
  src: PracticeSession[];
  uid: string | null;
  out: PracticeSession[];
} | null = null;

export function useSessions(): PracticeSession[] {
  return useStore((s) => {
    if (!s.currentUserId) return EMPTY_SESSIONS;

    if (
      sessCache &&
      sessCache.src === s.db.sessions &&
      sessCache.uid === s.currentUserId
    ) {
      return sessCache.out;
    }

    const out = s.db.sessions
      .filter((x) => x.userId === s.currentUserId)
      .sort((a, b) => b.at - a.at);

    sessCache = {
      src: s.db.sessions,
      uid: s.currentUserId,
      out,
    };

    return out;
  });
}

export function logSession(
  input: Omit<PracticeSession, 'id' | 'userId' | 'at'> & {
    at?: number;
  }
) {
  const userId = state.currentUserId;
  if (!userId) return null;

  const session: PracticeSession = {
    ...input,
    id: uid(),
    userId,
    at: input.at ?? Date.now(),
  };

  commit({
    ...state,
    db: {
      ...state.db,
      sessions: [...state.db.sessions, session],
    },
  });

  return session;
}

export function deleteSession(id: string) {
  commit({
    ...state,
    db: {
      ...state.db,
      sessions: state.db.sessions.filter((s) => s.id !== id),
    },
  });
}

/* ----------------------------- combinations ------------------------------ */

let comboCache: {
  src: Combination[];
  uid: string | null;
  out: Combination[];
} | null = null;

export function useCombos(): Combination[] {
  return useStore((s) => {
    if (!s.currentUserId) return EMPTY_COMBOS;

    if (
      comboCache &&
      comboCache.src === s.db.combos &&
      comboCache.uid === s.currentUserId
    ) {
      return comboCache.out;
    }

    const out = s.db.combos
      .filter((x) => x.userId === s.currentUserId)
      .sort((a, b) => b.updatedAt - a.updatedAt);

    comboCache = {
      src: s.db.combos,
      uid: s.currentUserId,
      out,
    };

    return out;
  });
}

export function saveCombo(
  input: Omit<
    Combination,
    'userId' | 'createdAt' | 'updatedAt' | 'id'
  > & { id?: string }
): Combination | null {
  const userId = state.currentUserId;
  if (!userId) return null;

  const now = Date.now();

  const existing = input.id
    ? state.db.combos.find(
        (c) => c.id === input.id && c.userId === userId
      )
    : undefined;

  const combo: Combination = existing
    ? {
        ...existing,
        ...input,
        id: existing.id,
        userId,
        updatedAt: now,
      }
    : {
        ...input,
        id: uid(),
        userId,
        createdAt: now,
        updatedAt: now,
      };

  const combos = existing
    ? state.db.combos.map((c) =>
        c.id === combo.id ? combo : c
      )
    : [...state.db.combos, combo];

  commit({
    ...state,
    db: { ...state.db, combos },
  });

  return combo;
}

export function deleteCombo(id: string) {
  commit({
    ...state,
    db: {
      ...state.db,
      combos: state.db.combos.filter((c) => c.id !== id),
    },
  });
}

/* ------------------------------- demo seed ------------------------------- */

export async function loginDemo(
  seed: (userId: string) => {
    sessions: Omit<PracticeSession, 'id' | 'userId'>[];
    combos: Omit<Combination, 'id' | 'userId'>[];
  }
) {
  const email = 'demo@natyam.dance';
  const existing = state.db.users.find((u) => u.email === email);

  if (existing) {
    commit({ ...state, currentUserId: existing.id });
    return toPublic(existing);
  }

  const demoId = uid();

  const user: User = {
    id: demoId,
    name: 'Ananya Krishnan',
    email,
    salt: '',
    passHash: '',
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
      sessions: [
        ...state.db.sessions,
        ...data.sessions.map((s) => ({
          ...s,
          id: uid(),
          userId: user.id,
        })),
      ],
      combos: [
        ...state.db.combos,
        ...data.combos.map((c) => ({
          ...c,
          id: uid(),
          userId: user.id,
        })),
      ],
    },
    currentUserId: user.id,
  });

  return toPublic(user);
}
