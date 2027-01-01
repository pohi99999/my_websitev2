'use client';

import { useSyncExternalStore } from 'react';

type Connection = EventTarget & { saveData?: boolean };

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const getConnection = () => (navigator as Navigator & { connection?: Connection }).connection;

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  const connection = getConnection();
  media.addEventListener?.('change', onChange);
  connection?.addEventListener?.('change', onChange);
  return () => {
    media.removeEventListener?.('change', onChange);
    connection?.removeEventListener?.('change', onChange);
  };
}

const getSnapshot = () => !window.matchMedia(REDUCED_MOTION).matches && !getConnection()?.saveData;

const getServerSnapshot = () => false;

// Enables rich media (video backgrounds) on all screen sizes.
// Respects user accessibility preferences: prefers-reduced-motion and Save-Data.
// Known on the first render already: a <video> that is rendered once starts a download that removing it does not stop.
export function useRichMediaEnabled() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
