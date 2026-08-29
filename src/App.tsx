/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthMode, GameItem, NavTab, UserProfile } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { GamesSection } from './components/GamesSection';
import { FeaturesSection } from './components/FeaturesSection';
import { PaymentPartners } from './components/PaymentPartners';
import { CtaBanner } from './components/CtaBanner';
import { DisclaimerFooter } from './components/DisclaimerFooter';
import { BottomNav } from './components/BottomNav';
import { AuthModal } from './components/AuthModal';
import { AppDownloadModal } from './components/AppDownloadModal';
import { DemoPlayModal } from './components/DemoPlayModal';
import { BonusModal } from './components/BonusModal';
import { ProfileModal } from './components/ProfileModal';
import { DepositModal } from './components/DepositModal';

export default function App() {
  // User state
  const [user, setUser] = useState<UserProfile>({
    isLoggedIn: false,
    phone: '',
    name: 'खेलाडी (Guest)',
    demoBalance: 1000,
    bonusClaimed: false,
  });

  // Modal states
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [activePlayGame, setActivePlayGame] = useState<GameItem | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active navigation tab
  const [activeNavTab, setActiveNavTab] = useState<NavTab>('home');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const handleOpenAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (identifier: string) => {
    setUser((prev) => ({
      ...prev,
      isLoggedIn: true,
      phone: identifier,
      name: identifier.includes('@') ? identifier.split('@')[0] : `खेलाडी #${identifier.slice(-4)}`,
    }));
    showToast('🎉 सफलतापूर्वक लगइन भयो!');
  };

  const handleLogout = () => {
    setUser((prev) => ({
      ...prev,
      isLoggedIn: false,
      phone: '',
      name: 'खेलाडी (Guest)',
    }));
    showToast('लगआउट गरियो');
  };

  const handleUpdateBalance = (amount: number) => {
    setUser((prev) => ({
      ...prev,
      demoBalance: Math.max(0, prev.demoBalance + amount),
    }));
  };

  const handleDeposit = (amount: number) => {
    setUser((prev) => ({
      ...prev,
      demoBalance: prev.demoBalance + amount,
    }));
    showToast(`Demo: +Rs. ${amount.toLocaleString()} थपियो!`);
  };

  const handleClaimBonus = (amount: number) => {
    setUser((prev) => ({
      ...prev,
      demoBalance: prev.demoBalance + amount,
      bonusClaimed: true,
    }));
    showToast(`🎁 +Rs. ${amount.toLocaleString()} बोनस प्राप्त भयो!`);
  };

  const handleResetBalance = () => {
    setUser((prev) => ({
      ...prev,
      demoBalance: 1000,
    }));
    showToast('ब्यालेन्स रु १,००० मा रिसेट भयो');
  };

  const handleNavTabChange = (tab: NavTab) => {
    setActiveNavTab(tab);
    if (tab === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'games') {
      const el = document.getElementById('games-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (tab === 'wallet') {
      setDepositModalOpen(true);
    } else if (tab === 'bonus') {
      setBonusModalOpen(true);
    } else if (tab === 'profile') {
      setProfileModalOpen(true);
    } else if (tab === 'download') {
      setDownloadModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-gray-200 flex flex-col font-sans selection:bg-[#00e5ff] selection:text-[#001018]">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#161618] border border-[#00e5ff] text-white px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(0,229,255,0.4)] animate-fade-down flex items-center gap-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Fixed Header */}
      <Header
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onOpenBonus={() => setBonusModalOpen(true)}
        onOpenDeposit={() => setDepositModalOpen(true)}
        onOpenProfile={() => setProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-2 sm:px-4">
        {/* Hero Section */}
        <Hero
          onOpenAuth={handleOpenAuth}
          onOpenDownload={() => setDownloadModalOpen(true)}
          onExploreGames={() => {
            const el = document.getElementById('games-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Popular Games Section (Hard Mode) */}
        <GamesSection onSelectGame={(game) => setActivePlayGame(game)} />

        {/* Features Showcase */}
        <FeaturesSection />

        {/* Payment Methods */}
        <PaymentPartners />

        {/* High-Impact CTA Banner */}
        <CtaBanner onOpenRegister={() => handleOpenAuth('register')} />

        {/* Statutory Disclaimer & Footer */}
        <DisclaimerFooter />
      </main>

      {/* Mobile Floating Bottom Navigation */}
      <BottomNav
        activeTab={activeNavTab}
        onTabChange={handleNavTabChange}
      />

      {/* Login & Register Modal */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* App Download Modal */}
      <AppDownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
      />

      {/* Interactive Simulation Game Modal (Hard Mode) */}
      <DemoPlayModal
        game={activePlayGame}
        demoBalance={user.demoBalance}
        onClose={() => setActivePlayGame(null)}
        onUpdateBalance={handleUpdateBalance}
        onOpenDeposit={() => {
          setActivePlayGame(null);
          setDepositModalOpen(true);
        }}
      />

      {/* Demo Deposit Modal */}
      <DepositModal
        isOpen={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
        onDeposit={handleDeposit}
      />

      {/* Bonus & Rewards Modal */}
      <BonusModal
        isOpen={bonusModalOpen}
        onClose={() => setBonusModalOpen(false)}
        onClaimBonus={handleClaimBonus}
        bonusClaimed={user.bonusClaimed}
      />

      {/* Profile & Wallet Reset Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        user={user}
        onClose={() => setProfileModalOpen(false)}
        onLogout={handleLogout}
        onResetBalance={handleResetBalance}
        onOpenAuth={() => handleOpenAuth('login')}
      />
    </div>
  );
}
