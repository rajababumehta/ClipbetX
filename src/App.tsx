/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthMode, GameItem, NavTab, UserProfile, CryptoNetwork } from './types';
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
import { JurisdictionModal } from './components/JurisdictionModal';

export default function App() {
  // Global User State with USDT Balance & VIP Tier
  const [user, setUser] = useState<UserProfile>({
    isLoggedIn: false,
    emailOrPhone: '',
    name: 'Crypto Player #7821',
    usdtBalance: 100.0,
    vipLevel: 'Bronze',
    vipProgress: 35,
    trc20Address: 'TX9aR8kLmPq7W2vYzN4eFbC1xTsUeGjhKd',
    bonusClaimed: false,
    kycStatus: 'Verified (Global Tier 1)',
    countryCode: 'INT',
    countryName: 'International (Curacao #8048)',
    isAllowedJurisdiction: true,
  });

  // Modal States
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [complianceModalOpen, setComplianceModalOpen] = useState(false);
  const [activePlayGame, setActivePlayGame] = useState<GameItem | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active navigation tab
  const [activeNavTab, setActiveNavTab] = useState<NavTab>('home');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const handleOpenAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (identifier: string) => {
    const isEmail = identifier.includes('@');
    const displayName = isEmail ? identifier.split('@')[0] : `CryptoVIP #${identifier.slice(-4)}`;
    
    setUser((prev) => ({
      ...prev,
      isLoggedIn: true,
      emailOrPhone: identifier,
      name: displayName,
      vipLevel: 'Silver',
    }));
    showToast(`🎉 Signed in successfully! Welcome, ${displayName}`);
  };

  const handleLogout = () => {
    setUser((prev) => ({
      ...prev,
      isLoggedIn: false,
      emailOrPhone: '',
      name: 'Crypto Player #7821',
      vipLevel: 'Bronze',
    }));
    showToast('Logged out of session');
  };

  // Game winnings / losses update
  const handleUpdateBalance = (amount: number, type: 'bet_win' | 'bet_loss', gameTitle?: string) => {
    setUser((prev) => ({
      ...prev,
      usdtBalance: Math.max(0, +(prev.usdtBalance + amount).toFixed(2)),
    }));

    if (type === 'bet_win' && amount > 0) {
      showToast(`🎉 Won +$${amount.toFixed(2)} USDT on ${gameTitle || 'game'}!`);
    }
  };

  // Crypto Deposit handler
  const handleDeposit = (amount: number, network: CryptoNetwork, txHash: string) => {
    setUser((prev) => ({
      ...prev,
      usdtBalance: +(prev.usdtBalance + amount).toFixed(2),
      vipProgress: Math.min(100, prev.vipProgress + 15),
    }));
    showToast(`✅ +$${amount.toFixed(2)} USDT (TRC-20) confirmed on-chain!`);
  };

  // Crypto Withdrawal handler
  const handleWithdraw = (amount: number, toAddress: string, network: CryptoNetwork) => {
    if (user.usdtBalance < amount) {
      showToast('❌ Insufficient USDT balance for withdrawal.');
      return;
    }
    setUser((prev) => ({
      ...prev,
      usdtBalance: +(prev.usdtBalance - amount).toFixed(2),
    }));
    showToast(`🚀 Withdrawal of $${amount.toFixed(2)} USDT broadcast to Tron network!`);
  };

  // Bonus Claim handler
  const handleClaimBonus = (amount: number) => {
    setUser((prev) => ({
      ...prev,
      usdtBalance: +(prev.usdtBalance + amount).toFixed(2),
      bonusClaimed: true,
      vipLevel: 'Gold',
    }));
    showToast(`🎁 +$${amount.toFixed(2)} USDT Welcome Bonus Credited!`);
  };

  // Reset practice wallet
  const handleResetBalance = () => {
    setUser((prev) => ({
      ...prev,
      usdtBalance: 100.0,
    }));
    showToast('Wallet reset to $100.00 USDT');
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
    } else if (tab === 'compliance') {
      setComplianceModalOpen(true);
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
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#161618] border border-emerald-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-fade-down flex items-center gap-2">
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
        onOpenCompliance={() => setComplianceModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-2 sm:px-4">
        {/* Hero Section */}
        <Hero
          onOpenAuth={handleOpenAuth}
          onOpenDownload={() => setDownloadModalOpen(true)}
          onOpenDeposit={() => setDepositModalOpen(true)}
          onOpenCompliance={() => setComplianceModalOpen(true)}
          onExploreGames={() => {
            const el = document.getElementById('games-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Popular Games Section (USDT Crypto Betting & Provably Fair) */}
        <GamesSection onSelectGame={(game) => setActivePlayGame(game)} />

        {/* Features Showcase */}
        <FeaturesSection />

        {/* Payment & Crypto Gateways */}
        <PaymentPartners />

        {/* High-Impact CTA Banner */}
        <CtaBanner 
          onOpenRegister={() => handleOpenAuth('register')} 
          onOpenDeposit={() => setDepositModalOpen(true)}
        />

        {/* Statutory Disclaimer, Licensing & Footer */}
        <DisclaimerFooter onOpenCompliance={() => setComplianceModalOpen(true)} />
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
        onOpenCompliance={() => {
          setAuthModalOpen(false);
          setComplianceModalOpen(true);
        }}
      />

      {/* App Download Modal */}
      <AppDownloadModal
        isOpen={downloadModalOpen}
        onClose={() => setDownloadModalOpen(false)}
      />

      {/* Interactive Crypto Play Game Modal with USDT Stake */}
      <DemoPlayModal
        game={activePlayGame}
        usdtBalance={user.usdtBalance}
        onClose={() => setActivePlayGame(null)}
        onUpdateBalance={handleUpdateBalance}
        onOpenDeposit={() => {
          setActivePlayGame(null);
          setDepositModalOpen(true);
        }}
      />

      {/* Real Crypto Cashier Modal (Deposit / Withdraw USDT TRC-20) */}
      <DepositModal
        isOpen={depositModalOpen}
        usdtBalance={user.usdtBalance}
        onClose={() => setDepositModalOpen(false)}
        onDeposit={handleDeposit}
        onWithdraw={handleWithdraw}
      />

      {/* Bonus & VIP Rewards Modal */}
      <BonusModal
        isOpen={bonusModalOpen}
        onClose={() => setBonusModalOpen(false)}
        onClaimBonus={handleClaimBonus}
        bonusClaimed={user.bonusClaimed}
      />

      {/* Profile & Wallet Details Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        user={user}
        onClose={() => setProfileModalOpen(false)}
        onLogout={handleLogout}
        onResetBalance={handleResetBalance}
        onOpenAuth={() => handleOpenAuth('login')}
        onOpenDeposit={() => {
          setProfileModalOpen(false);
          setDepositModalOpen(true);
        }}
        onOpenCompliance={() => {
          setProfileModalOpen(false);
          setComplianceModalOpen(true);
        }}
      />

      {/* International Jurisdiction & Legal Compliance Modal */}
      <JurisdictionModal
        isOpen={complianceModalOpen}
        onClose={() => setComplianceModalOpen(false)}
        onOpenDeposit={() => {
          setComplianceModalOpen(false);
          setDepositModalOpen(true);
        }}
      />
    </div>
  );
}
