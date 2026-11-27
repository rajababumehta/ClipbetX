/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameItem, NavTab, UserProfile, CryptoNetwork, Transaction, AdminSession } from './types';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AviatorPage } from './components/AviatorPage';
import { TopWinners } from './components/TopWinners';
import { FeaturesSection } from './components/FeaturesSection';
import { PaymentPartners } from './components/PaymentPartners';
import { CtaBanner } from './components/CtaBanner';
import { DisclaimerFooter } from './components/DisclaimerFooter';
import { BottomNav } from './components/BottomNav';
import { GoogleLoginPage } from './components/GoogleLoginPage';
import { AppDownloadModal } from './components/AppDownloadModal';
import { DemoPlayModal } from './components/DemoPlayModal';
import { BonusModal } from './components/BonusModal';
import { ProfileModal } from './components/ProfileModal';
import { DepositModal } from './components/DepositModal';
import { JurisdictionModal } from './components/JurisdictionModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Plane } from 'lucide-react';
import {
  getActiveSession,
  syncUserProfile,
  clearActiveSession,
  getAdminSession,
  clearAdminSession,
  createAdminSessionForGoogleUser,
  isSuperAdminEmail,
  submitWithdrawalRequest,
  getUserTransactions,
  recordUserTransaction,
  syncFirebaseUserSession,
} from './utils/storage';
import {
  initTelegramWebApp,
  triggerTelegramHaptic,
} from './utils/telegram';
import {
  auth,
  onFirebaseAuthStateChange,
  syncUserProfileWithFirestore,
  subscribeToUserProfile,
  subscribeToIncomingTransfers,
  updateUserBalanceInFirestore,
  logOutFromFirebase,
  testFirestoreConnection,
} from './utils/firebase';

export default function App() {
  // Authentication loading state while verifying Firebase Auth session (skip blocking splash if returning user already cached)
  const [authLoading, setAuthLoading] = useState<boolean>(() => {
    const saved = getActiveSession();
    return !(saved && saved.isLoggedIn);
  });

  // Global User State initialized from Persistent Storage Session
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = getActiveSession();
    if (saved && saved.isLoggedIn) return saved;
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

  // Modal States
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [bonusModalOpen, setBonusModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [complianceModalOpen, setComplianceModalOpen] = useState(false);
  const [activePlayGame, setActivePlayGame] = useState<GameItem | null>(null);

  // Transactions list state initialized from persistent storage
  const [transactions, setTransactions] = useState<Transaction[]>(() => getUserTransactions());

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

  // Initialize WebApp and Firebase Authentication State Listener
  useEffect(() => {
    initTelegramWebApp();
    testFirestoreConnection().catch(() => {});

    let unsubProfile: (() => void) | null = null;
    let unsubTransfers: (() => void) | null = null;
    let isMounted = true;
    let authResolved = false;

    // Never leave users stuck on "Checking Google Authentication..." on slow mobile networks
    const authSafetyTimer = setTimeout(() => {
      if (isMounted && !authResolved) {
        setAuthLoading(false);
      }
    }, 1500);

    const cleanupFirestoreListeners = () => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }
      if (unsubTransfers) {
        unsubTransfers();
        unsubTransfers = null;
      }
    };

    // Subscribe to Firebase Auth state
    const unsubscribe = onFirebaseAuthStateChange(async (firebaseUser) => {
      authResolved = true;
      clearTimeout(authSafetyTimer);
      cleanupFirestoreListeners();

      if (firebaseUser) {
        const isStrictAdmin = isSuperAdminEmail(firebaseUser.email) && firebaseUser.emailVerified;

        // 1. Immediately hydrate local session & unblock UI without waiting on slow Firestore network calls
        const initialSynced = syncFirebaseUserSession({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
        });
        if (!isMounted) return;

        setUser({ ...initialSynced, isAdmin: isStrictAdmin });
        if (isStrictAdmin) {
          const sess = createAdminSessionForGoogleUser(firebaseUser.email);
          setAdminSession(sess);
        } else {
          clearAdminSession();
          setAdminSession(null);
          setAdminPanelOpen(false);
        }
        setAuthLoading(false);

        // 2. Sync with Firestore in background & attach real-time listeners
        try {
          const { profile: fsProfile, claimedAmount } = await syncUserProfileWithFirestore(firebaseUser);
          if (!isMounted) return;

          const synced = syncFirebaseUserSession({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            usdtBalance: fsProfile.usdtBalance,
            vipLevel: fsProfile.vipLevel,
            vipProgress: fsProfile.vipProgress,
            trc20Address: fsProfile.trc20Address,
            bonusClaimed: fsProfile.bonusClaimed,
          });
          setUser({ ...synced, isAdmin: isStrictAdmin });

          if (claimedAmount > 0) {
            showToast(`🎁 Received +$${claimedAmount.toFixed(2)} USDT from Admin!`);
            recordUserTransaction({
              id: 'tx_adm_' + Date.now(),
              type: 'bonus',
              amount: claimedAmount,
              currency: 'USDT',
              network: 'TRC20',
              status: 'completed',
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              adminNotes: 'Direct USDT Transfer from Super Admin',
            });
            setTransactions(getUserTransactions());
          }

          // Subscribe to live Firestore profile/balance updates (e.g. instant Admin transfers)
          unsubProfile = subscribeToUserProfile(firebaseUser.uid, (liveProfile) => {
            if (!isMounted) return;
            setUser((prev) => {
              if (!prev.isLoggedIn) return prev;
              const updated: UserProfile = {
                ...prev,
                usdtBalance:
                  typeof liveProfile.usdtBalance === 'number'
                    ? +liveProfile.usdtBalance.toFixed(2)
                    : prev.usdtBalance,
                vipLevel: liveProfile.vipLevel || prev.vipLevel,
                vipProgress:
                  typeof liveProfile.vipProgress === 'number'
                    ? liveProfile.vipProgress
                    : prev.vipProgress,
                trc20Address: liveProfile.trc20Address || prev.trc20Address,
                bonusClaimed:
                  typeof liveProfile.bonusClaimed === 'boolean'
                    ? liveProfile.bonusClaimed
                    : prev.bonusClaimed,
                isAdmin: isStrictAdmin,
              };
              syncUserProfile(updated);
              return updated;
            });
          });

          // Subscribe to live incoming admin transfers
          unsubTransfers = subscribeToIncomingTransfers(
            firebaseUser.uid,
            firebaseUser.email || '',
            (transfer) => {
              if (!isMounted) return;
              showToast(`💸 Received +$${transfer.amount.toFixed(2)} USDT from Admin!`);
              recordUserTransaction({
                id: transfer.id || 'tx_adm_' + Date.now(),
                type: 'bonus',
                amount: transfer.amount,
                currency: 'USDT',
                network: 'TRC20',
                status: 'completed',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                adminNotes: transfer.note || 'Direct USDT Transfer from Super Admin',
              });
              setTransactions(getUserTransactions());
            }
          );
        } catch (err) {
          console.warn('[ClipBetX Auth] Background Firestore sync notice:', err);
        }
      } else {
        clearActiveSession();
        clearAdminSession();
        setAdminSession(null);
        setAdminPanelOpen(false);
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
        if (isMounted) setAuthLoading(false);
      }
    });

    return () => {
      isMounted = false;
      clearTimeout(authSafetyTimer);
      cleanupFirestoreListeners();
      unsubscribe();
    };
  }, []);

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

  const handleOpenAuth = () => {
    if (user.isLoggedIn) {
      setProfileModalOpen(true);
    }
  };

  const handleRequireAuth = () => {
    showToast('⚠️ Please Sign In with Google first to play and wager USDT!');
    if (!user.isLoggedIn) {
      // Protected - handled by GoogleLoginPage
    }
  };

  const handleLogout = async () => {
    try {
      await logOutFromFirebase();
    } catch (err) {
      console.warn('[Firebase Auth] Logout error:', err);
    }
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
    showToast('👋 Logged out of Google account safely.');
  };

  const handleLogoutAdmin = () => {
    clearAdminSession();
    setAdminSession(null);
    setAdminPanelOpen(false);
    handleLogout();
    showToast('🔒 Master Admin logged out safely.');
  };

  // Game winnings / losses update with Persistent Storage & Firestore synchronization
  const handleUpdateBalance = (amount: number, type: 'bet_win' | 'bet_loss', gameTitle?: string) => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        usdtBalance: Math.max(0, +(prev.usdtBalance + amount).toFixed(2)),
      };
      syncUserProfile(updated);
      return updated;
    });

    const uid = auth.currentUser?.uid || user.googleId;
    if (uid) {
      void updateUserBalanceInFirestore(uid, amount);
    }

    if (type === 'bet_win' && amount > 0) {
      showToast(`🎉 Won +$${amount.toFixed(2)} USDT on ${gameTitle || 'game'}! (Saved to Account)`);
    }
  };

  // Crypto Deposit handler
  const handleDeposit = (amount: number, network: CryptoNetwork, txHash: string) => {
    const nextVipProgress = Math.min(100, user.vipProgress + 15);
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        usdtBalance: +(prev.usdtBalance + amount).toFixed(2),
        vipProgress: Math.min(100, prev.vipProgress + 15),
      };
      syncUserProfile(updated);
      return updated;
    });

    const uid = auth.currentUser?.uid || user.googleId;
    if (uid) {
      void updateUserBalanceInFirestore(uid, amount, { vipProgress: nextVipProgress });
    }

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

    const uid = auth.currentUser?.uid || user.googleId;
    if (uid) {
      void updateUserBalanceInFirestore(uid, -amount);
    }

    submitWithdrawalRequest({
      userId: user.googleId || user.emailOrPhone || 'user_' + Date.now(),
      userName: user.name || user.username || 'Casino Player',
      userEmail: user.googleEmail || user.emailOrPhone || 'player@clipbetx.io',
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

  // Bonus Claim handler - activates 200% deposit match and opens deposit modal
  const handleClaimBonus = () => {
    setUser((prev) => {
      const updated: UserProfile = {
        ...prev,
        bonusClaimed: true,
        vipLevel: 'Gold',
      };
      syncUserProfile(updated);
      return updated;
    });

    const uid = auth.currentUser?.uid || user.googleId;
    if (uid) {
      void updateUserBalanceInFirestore(uid, 0, { bonusClaimed: true, vipLevel: 'Gold' });
    }

    setBonusModalOpen(false);
    setDepositModalOpen(true);
    triggerTelegramHaptic('success');
    showToast(`🎁 200% Deposit Match activated! Deposit min $1.00 USDT to claim.`);
  };

  const handleResetBalance = () => {
    setProfileModalOpen(false);
    setDepositModalOpen(true);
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

  // 1. Loading State while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] flex flex-col items-center justify-center text-white px-4 selection:bg-[#00e5ff] selection:text-[#001018]">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#e11d48] to-[#f97316] flex items-center justify-center shadow-[0_0_35px_rgba(225,29,72,0.4)]">
            <Plane className="w-8 h-8 text-white -rotate-45 animate-pulse" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          </div>
        </div>

        <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#ffd700]">
            ClipBetX
          </span>
        </h2>
        <p className="text-xs text-gray-400 mt-2 flex items-center gap-2">
          <span className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          Checking Google Authentication...
        </p>
      </div>
    );
  }

  // 2. Unauthenticated State: Show Google Sign-In Page (Protects all app pages)
  if (!user.isLoggedIn) {
    return (
      <>
        {toastMessage && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#161618] border border-emerald-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-fade-down flex items-center gap-2 max-w-[90vw] text-center">
            <span>{toastMessage}</span>
          </div>
        )}

        <GoogleLoginPage
          onSignInSuccess={() => {
            // onFirebaseAuthStateChange handles auto-login and user creation
          }}
          onOpenCompliance={() => setComplianceModalOpen(true)}
        />

        {/* International Jurisdiction & Legal Compliance Modal */}
        <JurisdictionModal
          isOpen={complianceModalOpen}
          onClose={() => setComplianceModalOpen(false)}
        />
      </>
    );
  }

  // 3. Authenticated State: Full ClipBetX Platform
  const isStrictAdmin = Boolean(
    user.isLoggedIn &&
      adminSession &&
      isSuperAdminEmail(adminSession.adminEmail) &&
      isSuperAdminEmail(user.googleEmail || user.email || user.emailOrPhone)
  );

  return (
    <div
      className={`min-h-screen text-gray-200 flex flex-col font-sans selection:bg-[#00e5ff] selection:text-[#001018] ${
        activeNavTab === 'games' ? 'bg-[#13172B]' : 'bg-[#0A0A0B]'
      }`}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#161618] border border-emerald-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] animate-fade-down flex items-center gap-2 max-w-[90vw] text-center">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Fixed Header with Profile and Logout */}
      <Header
        user={user}
        isAdmin={isStrictAdmin}
        onOpenAdmin={() => {
          if (isStrictAdmin) setAdminPanelOpen(true);
        }}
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
      <main
        className={`flex-1 w-full ${
          activeNavTab === 'games' ? '' : 'max-w-7xl mx-auto px-2 sm:px-4'
        }`}
      >
        {activeNavTab === 'games' ? (
          /* Dedicated Aviator Crypto Crash Screen */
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
          /* Clean Home Screen */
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
              onOpenRegister={() => setDepositModalOpen(true)} 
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
        isLoggedIn={user.isLoggedIn}
        onOpenAuth={() => setProfileModalOpen(true)}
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
        onOpenDeposit={() => {
          setBonusModalOpen(false);
          setDepositModalOpen(true);
        }}
        bonusClaimed={user.bonusClaimed}
      />

      {/* Profile & Wallet Details Modal with Google UID and Logout */}
      <ProfileModal
        isOpen={profileModalOpen}
        user={user}
        isAdmin={isStrictAdmin}
        onOpenAdmin={() => {
          if (isStrictAdmin) setAdminPanelOpen(true);
        }}
        onClose={() => setProfileModalOpen(false)}
        onLogout={handleLogout}
        onResetBalance={handleResetBalance}
        onOpenAuth={() => setProfileModalOpen(true)}
        onOpenDeposit={() => {
          setProfileModalOpen(false);
          setDepositModalOpen(true);
        }}
        onOpenCompliance={() => {
          setProfileModalOpen(false);
          setComplianceModalOpen(true);
        }}
      />

      {/* Super Admin Control Panel Modal (Strictly restricted to rajababum426@gmail.com) */}
      {isStrictAdmin && (
        <AdminPanelModal
          isOpen={adminPanelOpen}
          onClose={() => setAdminPanelOpen(false)}
          adminSession={adminSession}
          onLogoutAdmin={handleLogoutAdmin}
        />
      )}

      {/* International Jurisdiction & Legal Compliance Modal */}
      <JurisdictionModal
        isOpen={complianceModalOpen}
        onClose={() => setComplianceModalOpen(false)}
        onOpenDeposit={() => {
          setComplianceModalOpen(false);
          setDepositModalOpen(true);
        }}
      />

      {/* PWA Network Offline Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
}
