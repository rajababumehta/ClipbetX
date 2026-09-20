import React from 'react';

// Official Multi-Color Google "G" Icon
export const GoogleGIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill="#EA4335"
    />
  </svg>
);

interface GoogleAuthButtonProps {
  mode?: 'register' | 'login';
  onClick: () => void;
  isLoading?: boolean;
  className?: string;
  variant?: 'full' | 'header' | 'compact';
}

export const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({
  mode = 'register',
  onClick,
  isLoading = false,
  className = '',
  variant = 'full',
}) => {
  if (variant === 'header') {
    return (
      <button
        id="header-google-auth-btn"
        type="button"
        onClick={onClick}
        disabled={isLoading}
        title="Sign Up / Sign In with Google"
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1A1A1E] hover:bg-[#222228] border border-gray-700/80 hover:border-gray-600 text-white text-xs font-bold shadow-sm active:scale-95 transition-all cursor-pointer ${className}`}
      >
        <GoogleGIcon className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline font-bold">Google Sign Up</span>
        <span className="sm:hidden font-bold">Google</span>
      </button>
    );
  }

  const label = mode === 'register' ? 'Sign up with Google' : 'Sign in with Google';

  return (
    <button
      id={mode === 'register' ? 'btn-google-signup' : 'btn-google-signin'}
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className={`w-full py-2.5 sm:py-3 px-4 rounded-xl bg-white hover:bg-gray-50 active:bg-gray-100 text-[#1f1f1f] border border-[#dadce0] font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.15)] hover:shadow-[0_4px_12px_rgba(255,255,255,0.1)] active:scale-98 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      <GoogleGIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0" />
      <span className="text-[#3c4043] font-medium tracking-wide">
        {isLoading ? 'Connecting to Google...' : label}
      </span>
    </button>
  );
};
