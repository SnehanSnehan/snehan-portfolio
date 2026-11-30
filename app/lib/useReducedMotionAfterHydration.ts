import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
// Nothing to subscribe to: like framer-motion's useReducedMotion, a later change
// of the setting does not re-render on its own.
const subscribe = () => () => {};
const onClient = () => window.matchMedia(QUERY).matches;
const onServer = () => false;

// Use this instead of framer-motion's useReducedMotion wherever the answer changes
// what is rendered. That hook already returns true on the first client render, which
// then differs from the server HTML. This one returns false on the server and during
// hydration, and the real preference immediately afterwards.
export function useReducedMotionAfterHydration() {
  return useSyncExternalStore(subscribe, onClient, onServer);
}
