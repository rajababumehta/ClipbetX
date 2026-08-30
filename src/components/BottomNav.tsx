import React from 'react';
import { NavTab } from '../types';
import { Home, Gamepad2, Wallet, Gift, User, Globe } from 'lucide-react';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home' as NavTab, label: 'Home', icon: Home },
    { id: 'games' as NavTab, label: 'Games', icon: Gamepad2 },
    { id: 'wallet' as NavTab, label: 'USDT Vault', icon: Wallet },
    { id: 'bonus' as NavTab, label: 'Bonus', icon: Gift },
    { id: 'compliance' as NavTab, label: 'Regions', icon: Globe },
    { id: 'profile' as NavTab, label: 'Profile', icon: User },
  ];

  return (
    <nav 
      id="bottom-navigation-bar"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#111113]/95 backdrop-blur-md border-t border-gray-800 py-1.5 px-2 max-w-lg mx-auto"
    >
      <div className="flex justify-around items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-item-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-[#00e5ff] scale-105'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5] text-emerald-400' : 'stroke-2'}`} />
                {tab.id === 'bonus' && (
                  <span className="absolute -top-1 -right-1.5 w-2 h-2 bg-[#ffd700] rounded-full animate-ping" />
                )}
              </div>
              <span className="text-[10px] font-bold mt-0.5 tracking-tight">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
