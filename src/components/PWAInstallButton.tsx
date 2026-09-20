import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, Share, PlusSquare, Check, X, Sparkles } from 'lucide-react';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner' | 'modal';
  onInstalled?: () => void;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  onInstalled,
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  // If already running as an installed PWA, hide install prompt
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        setInstallSuccess(true);
        if (onInstalled) onInstalled();
      }
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      // Fallback for browsers that don't support beforeinstallprompt or desktop manual install
      setShowIOSGuide(true);
    }
  };

  if (installSuccess) {
    return (
      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold">
        <Check className="w-3.5 h-3.5" />
        Installed!
      </span>
    );
  }

  // Header compact button
  if (variant === 'header') {
    return (
      <>
        <button
          id="header-pwa-install-btn"
          type="button"
          onClick={handleInstallClick}
          title="Install clipbetX Progressive Web App"
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00e5ff]/20 to-[#10b981]/20 hover:from-[#00e5ff]/30 hover:to-[#10b981]/30 border border-[#00e5ff]/40 text-[#00e5ff] text-xs font-bold shadow-[0_0_12px_rgba(0,229,255,0.25)] hover:shadow-[0_0_18px_rgba(0,229,255,0.4)] active:scale-95 transition-all cursor-pointer ${className}`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline font-black">Install App</span>
          <span className="sm:hidden font-black">App</span>
        </button>

        {showIOSGuide && (
          <IOSInstallModal onClose={() => setShowIOSGuide(false)} />
        )}
      </>
    );
  }

  // Banner or Modal full variant
  return (
    <>
      <button
        id="pwa-install-cta-btn"
        type="button"
        onClick={handleInstallClick}
        className={`w-full py-3 px-4 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700] text-[#001018] shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer ${className}`}
      >
        <Download className="w-4 h-4" />
        <span>Install Progressive Web App (PWA)</span>
      </button>

      {showIOSGuide && (
        <IOSInstallModal onClose={() => setShowIOSGuide(false)} />
      )}
    </>
  );
};

export const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[#141416] border border-gray-800 p-6 shadow-2xl relative text-left space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#00e5ff]/10 border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Install clipbetX PWA</h3>
              <p className="text-[10px] text-emerald-400 font-mono">No App Store Required • 0 MB</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-gray-300">
          <div className="flex items-start gap-3 p-2.5 rounded-xl bg-gray-900/80 border border-gray-800">
            <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
              <Share className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white">Step 1: Open Safari / Browser Menu</p>
              <p className="text-[11px] text-gray-400">Tap the <span className="text-[#00e5ff] font-semibold">Share</span> button in your browser toolbar (at bottom on iPhone or top on iPad).</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-2.5 rounded-xl bg-gray-900/80 border border-gray-800">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
              <PlusSquare className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white">Step 2: Add to Home Screen</p>
              <p className="text-[11px] text-gray-400">Scroll down the menu list and tap <span className="text-emerald-400 font-semibold">'Add to Home Screen'</span>.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-2.5 rounded-xl bg-gray-900/80 border border-gray-800">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white">Step 3: Launch Fullscreen App</p>
              <p className="text-[11px] text-gray-400">Tap <span className="text-white font-semibold">'Add'</span> in top-right. Open clipbetX directly from your home screen icon!</p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs transition"
        >
          Got it
        </button>
      </div>
    </div>
  );
};
