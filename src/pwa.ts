import { registerSW } from 'virtual:pwa-register';

export function initPWA() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    registerSW({
      immediate: true,
      onNeedRefresh() {
        // Allow new service worker to activate cleanly on next navigation without forcing an unexpected reload loop
      },
      onOfflineReady() {
        // Cached assets ready for offline play
      },
      onRegisterError(error: unknown) {
        console.warn('[PWA] Service worker registration error:', error);
      },
    });
  }
}
