import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Plane, AlertCircle, RefreshCw, Lock, Zap } from 'lucide-react';
import { signInWithGoogle } from '../utils/firebase';

interface GoogleLoginPageProps {
  onSignInSuccess: () => void;
  onOpenCompliance?: () => void;
}

export const GoogleLoginPage: React.FC<GoogleLoginPageProps> = ({
  onSignInSuccess,
  onOpenCompliance,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setLoading(true);

    try {
      await signInWithGoogle();
      onSignInSuccess();
    } catch (err: any) {
      console.error('[GoogleLoginPage] Sign-in error:', err);
      setErrorMessage(
        err?.message ||
          'Failed to sign in with Google. Please check your browser popup settings and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0A0A0B] text-gray-200 flex flex-col justify-between selection:bg-[#00e5ff] selection:text-[#001018] relative overflow-hidden">
      {/* Background Decorative Ambient Gradients */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-b from-[#00e5ff]/15 via-[#10b981]/10 to-transparent blur-3xl pointer-events-none rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[300px] bg-[#e11d48]/10 blur-3xl pointer-events-none rounded-full" />

      {/* Top Header Bar */}
      <header className="w-full max-w-6xl mx-auto px-4 py-4 sm:py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 select-none">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#e11d48] to-[#f97316] flex items-center justify-center shadow-[0_0_20px_rgba(225,29,72,0.4)]">
            <Plane className="w-5 h-5 text-white -rotate-45" />
          </div>
          <div>
            <span className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-1">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700]">
                ClipBetX
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                PRO
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#161619] border border-gray-800 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Flight Engine v2.4
          </span>
        </div>
      </header>

      {/* Center Container: Centered Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 z-10">
        <div className="w-full max-w-md bg-[#121215]/90 border border-gray-800/90 rounded-2xl sm:rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] relative overflow-hidden">
          {/* Card subtle top accent line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent opacity-80" />

          {/* Aviator Jet Visual Badge */}
          <div className="flex justify-center mb-5">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1c1c22] to-[#0e0e11] border border-gray-700 flex items-center justify-center shadow-lg group">
                <Plane className="w-8 h-8 text-[#00e5ff] -rotate-45 transition-transform group-hover:scale-110" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Heading & Subtitle */}
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] to-[#10b981]">ClipBetX</span>
            </h1>
            <p className="text-sm text-gray-400 mt-2 leading-relaxed">
              Sign in or create your account instantly with Google to start playing Aviator Crypto Crash.
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-red-300">Sign-In Notice</p>
                <p className="mt-0.5 text-red-200/90 leading-relaxed">{errorMessage}</p>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-red-300 hover:text-white underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Retry with Google
                </button>
              </div>
            </div>
          )}

          {/* Main Action: Continue with Google */}
          <div className="space-y-3">
            <button
              id="google-continue-btn"
              type="button"
              disabled={loading}
              onClick={handleGoogleSignIn}
              className="w-full relative flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-white hover:bg-gray-100 active:bg-gray-200 disabled:bg-gray-200/70 border border-[#dadce0] text-[#3c4043] font-bold text-sm sm:text-base shadow-[0_2px_8px_rgba(0,0,0,0.25)] hover:shadow-[0_4px_16px_rgba(255,255,255,0.2)] transition-all cursor-pointer select-none active:scale-[0.98] disabled:cursor-not-allowed group"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 text-gray-600 animate-spin" />
                  <span className="text-gray-700">Connecting to Google...</span>
                </>
              ) : (
                <>
                  {/* Official Google G Logo */}
                  <svg className="w-5 h-5 shrink-0 group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500 text-center pt-1">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>Official Firebase Google Authentication • No password needed</span>
            </div>
          </div>

          {/* Quick Platform Security & Benefit Bullets */}
          <div className="mt-7 pt-5 border-t border-gray-800/80 grid grid-cols-2 gap-3 text-left">
            <div className="flex items-center gap-2 p-2 rounded-lg bg-[#18181d]/50 border border-gray-800/60">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-white">Instant Payouts</p>
                <p className="text-[10px] text-gray-400">TRC-20 USDT</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-lg bg-[#18181d]/50 border border-gray-800/60">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-white">Provably Fair</p>
                <p className="text-[10px] text-gray-400">SHA-256 Verified</p>
              </div>
            </div>
          </div>

          {/* Terms & Legal Disclaimer */}
          <p className="mt-6 text-[10px] text-gray-500 text-center leading-relaxed">
            By clicking &ldquo;Continue with Google&rdquo;, you verify that you are at least 18 years of age and agree to our{' '}
            <button
              type="button"
              onClick={onOpenCompliance}
              className="text-gray-400 hover:text-[#00e5ff] underline cursor-pointer"
            >
              Terms of Service & Licensing
            </button>
            .
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 py-4 text-center text-xs text-gray-600 z-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-gray-900/60">
        <div>
          <span>© 2026 ClipBetX Gaming Ltd. All rights reserved. Curacao License #8048/JAZ.</span>
        </div>
        <div className="flex items-center gap-4 text-gray-500 text-[11px]">
          <span className="flex items-center gap-1 text-emerald-500 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            100% Encrypted
          </span>
          <span>18+ Responsible Gaming</span>
        </div>
      </footer>
    </div>
  );
};
