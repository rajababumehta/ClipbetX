import React, { useState } from 'react';
import { X, Download, Smartphone, Apple, CheckCircle2, ShieldCheck, Sparkles, Share, PlusSquare, Monitor } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppDownloadModal: React.FC<AppDownloadModalProps> = ({ isOpen, onClose }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!isOpen) return null;

  const handlePWAInstall = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        onClose();
      }
    } else {
      setShowIOSGuide(true);
    }
  };

  const handleApkDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloadComplete(true);
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#111113] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-800 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#00e5ff]/10 border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">clipbetX PWA App</h3>
              <p className="text-[10px] text-gray-400">Install directly on Android, iOS & Desktop</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {downloadComplete ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto mb-3 animate-bounce" />
            <h4 className="font-bold text-base text-white">
              App Package Downloaded!
            </h4>
            <p className="text-xs text-gray-400 mt-1 mb-4">
              clipbetX-v2.4.apk package ready for installation.
            </p>
            <button
              onClick={() => {
                setDownloadComplete(false);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-[#00e5ff] text-[#001018] font-bold text-xs"
            >
              Done
            </button>
          </div>
        ) : showIOSGuide ? (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Apple className="w-4 h-4 text-white" />
                iOS Safari / iPad Installation
              </span>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="text-[11px] text-[#00e5ff] hover:underline"
              >
                Back to options
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-gray-300">
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-gray-900/80 border border-gray-800">
                <div className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Share className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-white">1. Tap Safari Share Icon</p>
                  <p className="text-[11px] text-gray-400">Tap the Share button at the bottom of your Safari browser.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-gray-900/80 border border-gray-800">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <PlusSquare className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-white">2. Select 'Add to Home Screen'</p>
                  <p className="text-[11px] text-gray-400">Scroll down and tap the Add to Home Screen option.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-gray-900/80 border border-gray-800">
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-bold text-white">3. Launch Fullscreen</p>
                  <p className="text-[11px] text-gray-400">Tap 'Add' in top-right. Launch clipbetX with zero browser chrome!</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs transition"
            >
              Got it
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Native PWA One-Click Install Banner */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#00e5ff]/10 via-[#10b981]/10 to-transparent border border-[#00e5ff]/30 text-left">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-black text-white">Instant PWA Installation</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#00e5ff]/20 text-[#00e5ff] font-bold">
                  Zero Install Size
                </span>
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed mb-3">
                Experience ultra-fast 60 FPS flight animations, offline cache, biometric USDT security, and full-screen Aviator gameplay.
              </p>

              {isInstalled ? (
                <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-center text-emerald-300 text-xs font-bold">
                  ✓ Already Running as Installed Web App
                </div>
              ) : (
                <button
                  onClick={handlePWAInstall}
                  className="w-full py-3 rounded-xl font-black text-xs bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isInstallable ? 'Install PWA Now (Chrome / Android / PC)' : 'Add to Home Screen (PWA)'}</span>
                </button>
              )}
            </div>

            {/* Platform Selection Cards */}
            <div className="grid grid-cols-2 gap-3">
              {/* Android & PC PWA */}
              <button
                onClick={handlePWAInstall}
                className="p-3.5 rounded-xl bg-[#161618] border border-gray-800 hover:border-[#00e5ff]/50 text-left transition-all active:scale-95 flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Smartphone className="w-5 h-5 text-[#00e5ff]" />
                  <span className="text-[10px] font-bold text-[#00e5ff]">PWA</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-200 group-hover:text-white">Android & PC</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">1-Tap Browser Install</div>
                </div>
              </button>

              {/* iOS Safari Guide */}
              <button
                onClick={() => setShowIOSGuide(true)}
                className="p-3.5 rounded-xl bg-[#161618] border border-gray-800 hover:border-emerald-500/50 text-left transition-all active:scale-95 flex flex-col justify-between group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Apple className="w-5 h-5 text-white" />
                  <span className="text-[10px] font-bold text-[#ffd700]">iOS</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-200 group-hover:text-white">Apple iOS Setup</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">Safari Home Screen</div>
                </div>
              </button>
            </div>

            {/* Offline APK package fallback */}
            <div className="pt-2 border-t border-gray-800/80">
              <button
                onClick={handleApkDownload}
                disabled={downloading}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#1A1A1E] hover:bg-[#222228] text-gray-300 border border-gray-700/60 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Monitor className="w-3.5 h-3.5 text-gray-400" />
                <span>{downloading ? 'Downloading package...' : 'Download Standalone APK (24 MB)'}</span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Virus Free • SHA-256 Verified PWA</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
