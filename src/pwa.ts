import { registerSW } from 'virtual:pwa-register';

export function initPWA() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        console.log('[PWA] New content available, automatically refreshing...');
        updateSW(true);
      },
      onOfflineReady() {
        console.log('[PWA] App ready for offline Aviator flight simulation and cached storage.');
      },
      onRegisterError(error: unknown) {
        console.warn('[PWA] Service worker registration error:', error);
      },
    });
  }
}
