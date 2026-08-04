'use client';

import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);

    setIsIos(/iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase()));
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone || dismissed) return null;
  if (!deferredPrompt && !isIos) return null;

  return (
    <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-4 sm:w-80 z-50 card p-4 border border-booker-softblue">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-sm text-booker-navy">Install Booker on your phone</p>
          {isIos && !deferredPrompt ? (
            <p className="text-xs text-booker-grey mt-1">
              Tap the share icon, then &quot;Add to Home Screen&quot;.
            </p>
          ) : (
            <p className="text-xs text-booker-grey mt-1">Book faster with one tap from your home screen.</p>
          )}
        </div>
        <button
          aria-label="Dismiss install prompt"
          className="text-booker-grey hover:text-booker-charcoal focus-ring rounded"
          onClick={() => setDismissed(true)}
        >
          ✕
        </button>
      </div>
      {deferredPrompt && (
        <button
          className="btn-primary w-full mt-3 text-sm py-2"
          onClick={async () => {
            await deferredPrompt.prompt();
            setDeferredPrompt(null);
          }}
        >
          Install Booker
        </button>
      )}
    </div>
  );
}
