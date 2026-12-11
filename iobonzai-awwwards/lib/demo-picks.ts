"use client";

/**
 * Demo picks (SPEC §3.14, P2): the use cases a visitor marks with "Add to my demo" on the home
 * page. A tiny module store read with useSyncExternalStore and kept in
 * sessionStorage['io-demo-picks'] (this tab only). Values are DemoInterest values, always kept in
 * the order of demoForm.interests, so the query string is stable.
 *
 * - usePicks(): the current picks (server and hydration snapshot: none, so no mismatch).
 * - togglePick(v) / setPick(v, on): change one pick; every subscriber re-renders.
 * - picksQuery(): "chat,geo" or "" (DemoCtaLink turns a bare "/demo" into "/demo?interest=…").
 * - USE_CASE_PICK: use-case item id (lib/content useCases.items[].id) → DemoInterest.
 *
 * With nothing picked every consumer behaves exactly as on site 1.
 */
import { useSyncExternalStore } from "react";
import { demoForm, type DemoInterest } from "@/lib/content";

const KEY = "io-demo-picks";
const ORDER: readonly DemoInterest[] = demoForm.interests.map((i) => i.value);
const EMPTY: readonly DemoInterest[] = Object.freeze([]);

/** Use-case id → demo interest value. */
export const USE_CASE_PICK: Readonly<Record<string, DemoInterest>> = {
  "bonzai-chat": "chat",
  "geo-tracker": "geo",
  "io-search": "search",
  "cms-integration": "cms",
  "hubspot-integration": "hubspot",
};

let picks: readonly DemoInterest[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load(): readonly DemoInterest[] {
  if (loaded || typeof window === "undefined") return picks;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const wanted = new Set(raw ? raw.split(",") : []);
    const valid = ORDER.filter((v) => wanted.has(v));
    picks = valid.length ? Object.freeze(valid) : EMPTY;
  } catch {
    /* storage blocked: start empty */
  }
  return picks;
}

function write(next: readonly DemoInterest[]) {
  picks = next.length ? Object.freeze([...next]) : EMPTY;
  try {
    if (picks.length) window.sessionStorage.setItem(KEY, picks.join(","));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    /* storage blocked: keep the picks in memory for this page view */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const serverSnapshot = () => EMPTY;

/** The current picks, in demoForm.interests order. Empty on the server and during hydration. */
export function usePicks(): readonly DemoInterest[] {
  return useSyncExternalStore(subscribe, load, serverSnapshot);
}

/** Current picks outside React (event handlers). */
export function getPicks(): readonly DemoInterest[] {
  return load();
}

/** Turn one pick on or off. */
export function setPick(value: DemoInterest, on: boolean) {
  const current = new Set(load());
  if (on) current.add(value);
  else current.delete(value);
  write(ORDER.filter((v) => current.has(v)));
}

/** Toggle one pick; returns the new state of that pick. */
export function togglePick(value: DemoInterest): boolean {
  const on = !load().includes(value);
  setPick(value, on);
  return on;
}

/** "chat,geo" (the value for ?interest=) or "" when nothing is picked. */
export function picksQuery(): string {
  return load().join(",");
}
