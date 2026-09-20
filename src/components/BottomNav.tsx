import React from 'react';
import { NavTab } from '../types';
import { Home, Plane, Wallet, User } from 'lucide-react';
import { GoogleGIcon } from './GoogleAuthButton';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  isLoggedIn?: boolean;
  onOpenAuth?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  isLoggedIn = false,
  onOpenAuth,
}) => {
  const tabs = [
    { id: 'home' as NavTab, label: 'Home', icon: Home },
    { id: 'games' as NavTab, label: 'Aviator', icon: Plane },
    { id: 'wallet' as NavTab, label: 'USDT Vault', icon: Wallet },
    {
      id: 'profile' as NavTab,
      label: isLoggedIn ? 'Profile' : 'Sign Up',
      icon: User,
      isAuth: !isLoggedIn,
    },
  ];

  return (
    <nav 
      id="bottom-navigation-bar"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#111113]/95 backdrop-blur-md border-t border-gray-800 py-1.5 px-3 max-w-md mx-auto"
    >
      <div className="flex justify-around items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-item-${tab.id}`}
              onClick={() => {
                if (tab.isAuth && onOpenAuth) {
                  onOpenAuth();
                } else {
                  onTabChange(tab.id);
                }
              }}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'text-[#00e5ff] scale-105'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="relative">
                {tab.isAuth ? (
                  <div className="w-5 h-5 flex items-center justify-center">
                    <GoogleGIcon className="w-4 h-4" />
                  </div>
                ) : (
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5] text-emerald-400' : 'stroke-2'}`} />
                )}
              </div>
              <span className={`text-[10px] font-bold mt-0.5 tracking-tight ${tab.isAuth ? 'text-blue-400' : ''}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
