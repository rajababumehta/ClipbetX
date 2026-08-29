import React from 'react';
import { UserProfile } from '../types';
import { X, User, Wallet, RotateCcw, ShieldCheck, LogOut, Phone } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  user: UserProfile;
  onClose: () => void;
  onLogout: () => void;
  onResetBalance: () => void;
  onOpenAuth: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  user,
  onClose,
  onLogout,
  onResetBalance,
  onOpenAuth,
}) => {
  if (!isOpen) return null;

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
              <User className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-black text-white">खेलाडी प्रोफाइल</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {user.isLoggedIn ? (
          <div className="space-y-4">
            {/* User Info Card */}
            <div className="p-4 rounded-xl bg-[#161618] border border-gray-800 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#1A1A1C] border border-gray-700 text-[#00e5ff] font-bold text-xl flex items-center justify-center shadow-md">
                👤
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold text-gray-200">
                  {user.name || 'नेपाली खेलाडी (Guest)'}
                </div>
                <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3" />
                  <span>{user.phone || '98XXXXXXXX'}</span>
                </div>
                <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3" />
                  <span>प्रमाणित डेमो खाता</span>
                </div>
              </div>
            </div>

            {/* Wallet & Balance Box */}
            <div className="p-4 rounded-xl bg-[#161618] border border-gray-800 flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400">उपलब्ध डेमो ब्यालेन्स</div>
                <div className="text-2xl font-black text-[#ffd700] mt-0.5">
                  रु {user.demoBalance.toLocaleString()}
                </div>
              </div>
              <button
                onClick={onResetBalance}
                className="px-3.5 py-2 rounded-xl bg-[#1A1A1C] border border-gray-700 text-[#00e5ff] hover:bg-[#222226] text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>रिसेट (रु ५,०००)</span>
              </button>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>लगआउट गर्नुहोस्</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-[#161618] border border-gray-800 text-[#00e5ff] flex items-center justify-center mx-auto mb-3">
              <User className="w-7 h-7" />
            </div>
            <h4 className="font-bold text-base text-white">तपाईं लगइन हुनुभएको छैन</h4>
            <p className="text-xs text-gray-400 max-w-xs mx-auto mt-1 mb-5">
              खेल रेकर्ड, मनपर्ने सूची र डेमो बोनस सुरक्षित गर्न कृपया लगइन वा दर्ता गर्नुहोस्।
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="w-full py-3.5 rounded-xl font-bold text-xs bg-[#00e5ff] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              लगइन वा दर्ता गर्नुहोस्
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
