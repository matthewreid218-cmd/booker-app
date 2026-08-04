'use client';

// DEMO MODE PERSISTENCE
// ----------------------------------------------------------------------
// This file is the "demo database adapter". It persists data in the
// customer's own browser via localStorage so the booking flow, provider
// dashboard and admin dashboard all genuinely read and write shared
// state during a demo or soft launch, with zero external credentials.
//
// This is NOT a substitute for a real database. Data here:
//   - only exists in the browser that created it
//   - is not visible across different devices or different people
//   - can be cleared by the user at any time
//
// When NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set
// (see .env.example), swap calls in src/lib/db/adapter.ts to the
// supabaseAdapter implementation, which talks to the real Postgres
// tables defined in supabase/migrations/0001_init.sql. The function
// signatures are identical so no page code needs to change.
// ----------------------------------------------------------------------

const NAMESPACE = 'booker_demo_v1';

function isBrowser() {
  return typeof window !== 'undefined';
}

export function readCollection<T>(key: string): T[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(`${NAMESPACE}:${key}`);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

export function writeCollection<T>(key: string, items: T[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(`${NAMESPACE}:${key}`, JSON.stringify(items));
}

export function upsert<T extends { id: string }>(key: string, item: T): T[] {
  const items = readCollection<T>(key);
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx >= 0) items[idx] = item;
  else items.push(item);
  writeCollection(key, items);
  return items;
}

export function readValue<T>(key: string): T | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(`${NAMESPACE}:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeValue<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(`${NAMESPACE}:${key}`, JSON.stringify(value));
}

export function clearAllDemoData(): void {
  if (!isBrowser()) return;
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(`${NAMESPACE}:`))
    .forEach((k) => window.localStorage.removeItem(k));
}
