/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthMode, GameItem, NavTab, UserProfile, CryptoNetwork, Transaction, AdminSession } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AviatorPage } from './components/AviatorPage';
import { TopWinners } from './components/TopWinners';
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
import { AdminPanelModal } from './components/AdminPanelModal';
import {
  getActiveSession,
  syncUserProfile,
  clearActiveSession,
  getAdminSession,
  clearAdminSession,
  submitWithdrawalRequest,
  getUserTransactions,
  recordUserTransaction,
} from './utils/storage';
import {
  initTelegramWebApp,
  isTelegramMiniApp,
  getTelegramUser,
  autoLoginOrCreateTelegramAccount,
  triggerTelegramHaptic,
} from './utils/telegram';

export default function App() {
  // Global User State initialized from Persistent Storage Session
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = getActiveSession();
    if (saved) return saved;
    return {
      isLoggedIn: false,
      emailOrPhone: '',
      name: 'Guest Player',
      usdtBalance: 0.0,
      vipLevel: 'Bronze',
      vipProgress: 0,
      trc20Address: 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H',
      bonusClaimed: false,
      kycStatus: 'Unverified',
      countryCode: 'INT',
      countryName: 'International (Curacao #8048)',
      isAllowedJurisdiction: true,
    };
  });

  // Master Admin session state
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => getAdminSession());
  const [adminPanelOpen, setAdminPanelOpen] = useState<boolean>(false);

  // Track if running inside Telegram environment
  const [inTelegram, setInTelegram] = useState<boolean>(false);

  // Auto-setup Telegram Mini App on load
  useEffect(() => {
    initTelegramWebApp();
    const isTg = isTelegramMiniApp();
    setInTelegram(isTg);

    // If inside Telegram Mini App, automatically create or log into user's Telegram profile
    if (isTg) {
      const tgUser = getTelegramUser();
      const authResult = autoLoginOrCreateTelegramAccount(tgUser);
      if (authResult.success && authResult.profile) {
        setUser(authResult.profile);
        if (authResult.isNewAccount) {
          showToast(`🚀 Telegram account created! Welcome ${authResult.profile.name} (+$100 USDT bonus ready)`);
          triggerTelegramHaptic('success');
        } else {
          showToast(`⚡ Telegram Synced! Welcome back, ${authResult.profile.name}!`);
          triggerTelegramHaptic('light');
        }
      }
    }
  }, []);

  // Modal States
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [complianceModalOpen, setComplianceModalOpen] = useState(false);
  const [activePlayGame, setActivePlayGame] = useState<GameItem | null>(null);

  // Transactions list state initialized from persistent storage
  const [transactions, setTransactions] = useState<Transaction[]>(() => getUserTransactions());

  // Real-time synchronization of transactions across Admin actions and user actions
  useEffect(() => {
    const handleTxUpdate = () => {
      setTransactions(getUserTransactions());
    };

    window.addEventListener('clipbetx_transactions_updated', handleTxUpdate);
    window.addEventListener('storage', handleTxUpdate);

    return () => {
      window.removeEventListener('clipbetx_transactions_updated', handleTxUpdate);
      window.removeEventListener('storage', handleTxUpdate);
    };
  }, []);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active navigation tab
  const [activeNavTab, setActiveNavTab] = useState<NavTab>('home');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleOpenAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleRequireAuth = () => {
    showToast('⚠️ Please Sign Up or Log In first to play games and wager USDT!');
    handleOpenAuth('register');
  };

  const handleAuthSuccess = (identifier: string, updatedProfile?: UserProfile, isAdmin?: boolean) => {
    if (isAdmin || identifier.toLowerCase() === 'clipxbet@gmail.com') {
      const adminSess = getAdminSession();
      setAdminSession(adminSess);
      const adminProfile: UserProfile = {
        isLoggedIn: true,
        isAdmin: true,
        emailOrPhone: 'clipxbet@gmail.com',
        username: 'MasterAdmin',
        name: 'Master Admin',
        usdtBalance: 99999.0,
        vipLevel: 'Diamond',
        vipProgress: 100,
        trc20Address: 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H',
        bonusClaimed: true,
        kycStatus: 'Verified (Global Tier 1)',
        countryCode: 'INT',
        countryName: 'Admin Super Control (Curacao #8048)',
        isAllowedJurisdiction: true,
      };
      setUser(adminProfile);
      syncUserProfile(adminProfile);
      setAdminPanelOpen(true);
      showToast('👑 Master Admin Authenticated! Opened Super Admin Dashboard.');
      return;
    }

    if (updatedProfile) {
      setUser(updatedProfile);
      syncUserProfile(updatedProfile);
      showToast(`🎉 Welcome back, ${updatedProfile.name}!`);
    } else {
      const isEmail = identifier.includes('@');
      const displayName = isEmail ? identifier.split('@')[0] : `CryptoVIP #${identifier.slice(-4)}`;
      
      const newProfile: UserProfile = {
        isLoggedIn: true,
        emailOrPhone: identifier,
        name: displayName,
        usdtBalance: 100.0,
        vipLevel: 'Silver',
        vipProgress: 35,
        trc20Address: 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H',
        bonusClaimed: false,
        kycStatus: 'Verified (Global Tier 1)',
        countryCode: 'INT',
        countryName: 'International (Curacao #8048)',
        isAllowedJurisdiction: true,
      };
      setUser(newProfile);
      syncUserProfile(newProfile);
      showToast(`🎉 Signed in successfully! $100 USDT bonus ready.`);
    }
  };

  const handleLogout = () => {
    clearActiveSession();
    clearAdminSession();
    setAdminSession(null);
    setUser({
      isLoggedIn: false,
      emailOrPhone: '',
      name: 'Guest Player',
      usdtBalance: 0.0,
      vipLevel: 'Bronze',
      vipProgress: 0,
      trc20Address: 'TFPJ85HkAtZ9v4MX3iWrzkCYkfbLCC5L9H',
      bonusClaimed: false,
      kycStatus: 'Unverified',
      countryCode: 'INT',
      countryName: 'International (Curacao #8048)',
      isAllowedJurisdiction: true,
    });
    showToast('Logged out of session. Data saved safely.');
  };

  const handleLogoutAdmin = () => {
    clearAdminSession();
    setAdminSession(null);
    setAdminPanelOpen(false);
    handleLogout();
    showToast('🔒 Master Admin logged out safely.');
  };

  // Game winnings / losses update with Persistent Storage synchronization
  const handleUpdateBalance = (amount: number, type: 'bet_win' | 'bet_loss', gameTitle?: string) => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        usdtBalance: Math.max(0, +(prev.usdtBalance + amount).toFixed(2)),
      };
      syncUserProfile(updated);
      return updated;
    });

    if (type === 'bet_win' && amount > 0) {
      showToast(`🎉 Won +$${amount.toFixed(2)} USDT on ${gameTitle || 'game'}! (Saved to Account)`);
    }
  };

  // Crypto Deposit handler
  const handleDeposit = (amount: number, network: CryptoNetwork, txHash: string) => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        usdtBalance: +(prev.usdtBalance + amount).toFixed(2),
        vipProgress: Math.min(100, prev.vipProgress + 15),
      };
      syncUserProfile(updated);
      return updated;
    });

    const newTx: Transaction = {
      id: 'tx_dep_' + Date.now(),
      type: 'deposit',
      amount: amount,
      currency: 'USDT',
      network: network || 'TRC20',
      status: 'completed',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      txHash: txHash || `0x${Date.now().toString(16)}`,
    };
    recordUserTransaction(newTx);
    setTransactions(getUserTransactions());

    triggerTelegramHaptic('success');
    showToast(`✅ +$${amount.toFixed(2)} USDT (${network || 'TRC20'}) confirmed & added to your balance!`);
  };

  // Crypto Withdrawal handler
  const handleWithdraw = (amount: number, toAddress: string, network: CryptoNetwork): boolean => {
    if (user.usdtBalance < amount) {
      showToast('❌ Insufficient USDT balance for withdrawal.');
      return false;
    }
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        usdtBalance: +(prev.usdtBalance - amount).toFixed(2),
      };
      syncUserProfile(updated);
      return updated;
    });

    // Record into Admin Panel's queue (this also records the 'pending' transaction into history)
    submitWithdrawalRequest({
      userId: user.emailOrPhone || 'user_' + Date.now(),
      userName: user.name || user.username || 'Casino Player',
      userEmail: user.emailOrPhone || 'player@clipbetx.io',
      amount: amount,
      network: network || 'TRC20',
      trc20Address: toAddress,
      adminNotes: 'Submitted via TRC-20 Cashier (Pending Master Admin Approval)',
    });

    setTransactions(getUserTransactions());

    triggerTelegramHaptic('medium');
    showToast(`⏳ Withdrawal of $${amount.toFixed(2)} USDT is now PENDING Admin Approval!`);
    return true;
  };

  // Bonus Claim handler
  const handleClaimBonus = (amount: number) => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        usdtBalance: +(prev.usdtBalance + amount).toFixed(2),
        bonusClaimed: true,
        vipLevel: 'Gold',
      };
      syncUserProfile(updated);
      return updated;
    });

    const newTx: Transaction = {
      id: 'tx_bonus_' + Date.now(),
      type: 'bonus',
      amount: amount,
      currency: 'USDT',
      network: 'TRC20',
      status: 'completed',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      gameTitle: 'VIP Welcome Bonus',
    };
    setTransactions((prev) => [newTx, ...prev]);

    triggerTelegramHaptic('success');
    showToast(`🎁 +$${amount.toFixed(2)} USDT Welcome Bonus Credited & Saved!`);
  };

  // Reset practice wallet
  const handleResetBalance = () => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        usdtBalance: 100.0,
      };
      syncUserProfile(updated);
      return updated;
    });
    showToast('Wallet reset to $100.00 USDT');
  };

  const handleNavTabChange = (tab: NavTab) => {
    setActiveNavTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tab === 'wallet') {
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
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#161618] border border-emerald-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-fade-down flex items-center gap-2 max-w-[90vw] text-center">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Fixed Header */}
      <Header
        user={user}
        isAdmin={!!adminSession || user.isAdmin}
        onOpenAdmin={() => setAdminPanelOpen(true)}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onNavigateHome={() => {
          setActiveNavTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenBonus={() => setBonusModalOpen(true)}
        onOpenDeposit={() => setDepositModalOpen(true)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenCompliance={() => setComplianceModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-2 sm:px-4">
        {activeNavTab === 'games' ? (
          /* Dedicated Aviator Crypto Crash Screen (Triggered when user clicks Aviator tab) */
          <AviatorPage
            user={user}
            onBackToHome={() => {
              setActiveNavTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onUpdateBalance={handleUpdateBalance}
            onRequireAuth={handleRequireAuth}
            onOpenDeposit={() => setDepositModalOpen(true)}
          />
        ) : (
          /* Clean Home Screen (No Aviator clutter in home feed) */
          <>
            {/* Hero Section */}
            <Hero
              isLoggedIn={user.isLoggedIn}
              onOpenAuth={handleOpenAuth}
              onOpenDeposit={() => setDepositModalOpen(true)}
              onOpenCompliance={() => setComplianceModalOpen(true)}
              onExploreGames={() => {
                setActiveNavTab('games');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Platform Features Showcase */}
            <FeaturesSection />

            {/* Top Winners Social Proof Showcase */}
            <div className="py-6 px-2 sm:px-4 max-w-5xl mx-auto">
              <TopWinners />
            </div>

            {/* Payment & Crypto Gateways */}
            <PaymentPartners />

            {/* High-Impact CTA Banner */}
            <CtaBanner 
              onOpenRegister={() => handleOpenAuth('register')} 
              onOpenDeposit={() => setDepositModalOpen(true)}
              onLaunchAviator={() => {
                setActiveNavTab('games');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Statutory Disclaimer, Licensing & Footer */}
            <DisclaimerFooter onOpenCompliance={() => setComplianceModalOpen(true)} />
          </>
        )}
      </main>

      {/* Mobile Floating Bottom Navigation */}
      <BottomNav
        activeTab={activeNavTab}
        onTabChange={handleNavTabChange}
      />

      {/* Login & Register Modal with Data Persistence */}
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
        isLoggedIn={user.isLoggedIn}
        onClose={() => setActivePlayGame(null)}
        onUpdateBalance={handleUpdateBalance}
        onRequireAuth={handleRequireAuth}
        onOpenDeposit={() => {
          setActivePlayGame(null);
          setDepositModalOpen(true);
        }}
      />

      {/* Real Crypto Cashier Modal (Deposit / Withdraw USDT TRC-20) */}
      <DepositModal
        isOpen={depositModalOpen}
        currentBalance={user.usdtBalance}
        usdtBalance={user.usdtBalance}
        onClose={() => setDepositModalOpen(false)}
        onDeposit={handleDeposit}
        onWithdraw={handleWithdraw}
        transactions={transactions}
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
        isAdmin={!!adminSession || user.isAdmin}
        onOpenAdmin={() => setAdminPanelOpen(true)}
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

      {/* Super Admin Control Panel Modal (Restricted & Secure) */}
      <AdminPanelModal
        isOpen={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        adminSession={adminSession}
        onLogoutAdmin={handleLogoutAdmin}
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
