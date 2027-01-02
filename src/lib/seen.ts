"use client";

import { useSyncExternalStore } from "react";
import { places } from "@/content/places";

const KEY = "places-seen";
let now: string[] | null = null;
const none: string[] = [];
const heard = new Set<() => void>();

const read = () => {
  if (now) return now;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    now = Array.isArray(saved) ? saved.filter((h): h is string => places.some((p) => p.href === h)) : [];
  } catch {
    now = [];
  }
  return now;
};

/** Notes a place as seen, in this browser only, oldest first. */
export function see(href: string) {
  if (read().includes(href)) return;
  now = [...read(), href];
  try {
    localStorage.setItem(KEY, JSON.stringify(now));
  } catch {}
  heard.forEach((f) => f());
}

export const useSeen = () => useSyncExternalStore((f) => (heard.add(f), () => void heard.delete(f)), read, () => none);
/** Everywhere seen: the jet turns gold, for good. */
export const PAINT = { usual: "#8b919a", gold: "#e0a33a" };
export const allSeen = () => read().length >= places.length;
