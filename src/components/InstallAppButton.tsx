import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  const mediaStandalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  return iosStandalone || mediaStandalone;
}

function isIOSSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const iOS = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
  const webkit = /WebKit/i.test(ua);
  const notCriOS = !/CriOS|FxiOS|EdgiOS/i.test(ua);
  return iOS && webkit && notCriOS;
}

export function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState<boolean>(isRunningStandalone);
  const [showIOSPopover, setShowIOSPopover] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setStandalone(true);
      setShowIOSPopover(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (standalone) return null;

  const ios = isIOSSafari();
  if (!deferredPrompt && !ios) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    if (ios) {
      setShowIOSPopover((v) => !v);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--left)] text-white hover:opacity-90 transition-opacity"
        title="Install Winning Ways as an offline app"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{deferredPrompt ? 'Install App' : 'Install'}</span>
      </button>

      {showIOSPopover && (
        <div
          role="dialog"
          aria-label="Install instructions"
          className="absolute right-0 mt-2 w-64 p-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-lg text-xs z-50"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <span className="font-semibold">Install on iOS / iPadOS</span>
            <button
              type="button"
              onClick={() => setShowIOSPopover(false)}
              className="text-[var(--ink-muted)] hover:text-[var(--ink)]"
              aria-label="Close install instructions"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[var(--ink-muted)] leading-relaxed flex flex-wrap items-center gap-1">
            Tap <Share className="w-3.5 h-3.5 inline text-[var(--left)]" /> <strong>Share</strong> in Safari, then choose{' '}
            <strong>Add to Home Screen</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
