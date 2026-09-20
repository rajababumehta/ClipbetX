import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      id="pwa-offline-indicator"
      className="fixed bottom-16 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-amber-500/95 backdrop-blur-md border border-amber-400 px-3.5 py-2 text-xs font-bold text-black shadow-2xl animate-bounce"
    >
      <WifiOff className="w-4 h-4 text-black shrink-0" />
      <span>Offline Mode — Service Worker cache active. Reconnecting...</span>
    </div>
  );
};
