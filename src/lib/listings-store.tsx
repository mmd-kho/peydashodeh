"use client";

import { useSyncExternalStore } from "react";
import type { Listing } from "./types";
import { DEMO_LISTINGS } from "./demo-data";

/**
 * PHASE 1 demo data layer (external store, consumed via useSyncExternalStore).
 *
 * Holds the demo listings plus anything the visitor creates through the
 * create-listing form, mirrored to sessionStorage so a refresh inside the
 * same browser session keeps the submitted demo listing visible.
 *
 * NOTE: this is explicitly a demo store. In Phase 2 every read/write is
 * replaced by Supabase queries (PostgreSQL + Storage + RLS) — components
 * only depend on the `useListings()` interface, so the swap is isolated.
 */

const STORAGE_KEY = "paydashode:demo:user-listings";

interface StoreState {
  /** User-created demo listings (newest first). */
  userListings: Listing[];
  /** True once the client store finished hydrating from sessionStorage. */
  ready: boolean;
}

let state: StoreState = { userListings: [], ready: false };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function setState(next: Partial<StoreState>) {
  state = { ...state, ...next };
  emit();
}

function readStored(): Listing[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Listing[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist() {
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state.userListings),
    );
  } catch {
    // storage unavailable (private mode) — keep in-memory only
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): StoreState {
  return state;
}

// Stable reference — React requires getServerSnapshot to be cached.
const SERVER_SNAPSHOT: StoreState = { userListings: [], ready: false };

function getServerSnapshot(): StoreState {
  return SERVER_SNAPSHOT;
}

/** Client-side hydration: read sessionStorage once on the client. */
function hydrate() {
  setState({ userListings: readStored(), ready: true });
}

function addListing(listing: Listing) {
  setState({ userListings: [listing, ...state.userListings] });
  persist();
}

function resetDemo() {
  setState({ userListings: [] });
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

// Hydrate as soon as this module loads in the browser. During SSR the
// window is undefined and the server snapshot (empty, not ready) is used.
if (typeof window !== "undefined") {
  hydrate();
}

export interface ListingsApi {
  /** Merged list: user-created demo items first, then sample data. */
  listings: Listing[];
  ready: boolean;
  addListing: (listing: Listing) => void;
  resetDemo: () => void;
}

export function useListings(): ListingsApi {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return {
    listings: [...snapshot.userListings, ...DEMO_LISTINGS],
    ready: snapshot.ready,
    addListing,
    resetDemo,
  };
}
