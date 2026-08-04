'use client';

import { useEffect, useState } from 'react';

export function ServiceWorkerRegister() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Registration can fail in unsupported environments; the app
      // still works as a normal website, it just won't be installable.
    });

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'BOOKER_SW_UPDATED') {
        // Only surface this to returning visitors, not the very first
        // install, by checking a flag we set after the first load.
        if (sessionStorage.getItem('booker_sw_seen')) setUpdateAvailable(true);
        sessionStorage.setItem('booker_sw_seen', '1');
      }
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, []);

  if (!updateAvailable) return null;

  return (
    <div className="fixed top-16 inset-x-4 sm:inset-x-auto sm:right-4 sm:w-72 z-50 card p-3 border border-booker-softblue flex items-center justify-between gap-3">
      <span className="text-xs text-booker-navy">A new version of Booker is ready.</span>
      <button
        className="btn-ghost text-xs py-1.5 shrink-0"
        onClick={() => window.location.reload()}
      >
        Refresh
      </button>
    </div>
  );
}
