'use client';

import { type ComponentProps, useSyncExternalStore } from 'react';

const subscribe = (changed: () => void) => {
  window.addEventListener('online', changed);
  window.addEventListener('offline', changed);
  return () => {
    window.removeEventListener('online', changed);
    window.removeEventListener('offline', changed);
  };
};

/** What cannot be opened without internet is not offered without it (DEC-065). */
export function OnlineOnly(props: ComponentProps<'section'>) {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  return online ? <section {...props} /> : null;
}
