import React, { useState, useEffect } from 'react';
import { 
  X, 
  Wallet, 
  Copy, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  QrCode, 
  Zap, 
  RefreshCw, 
  ArrowDownLeft, 
  ArrowUpRight,
  ExternalLink,
  Lock,
  Clock,
  AlertCircle,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { CRYPTO_NETWORKS_INFO } from '../data/games';
import { CryptoNetwork, Transaction } from '../types';
import {
  getPlatformSettings,
  verifyTronTxOnChain,
  recordDepositRequest,
  markTxHashAsRedeemed,
  getActiveSession,
} from '../utils/storage';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance?: number;
  usdtBalance?: number;
  onDeposit: (amount: number, network: CryptoNetwork, txHash: string) => void;
  onWithdraw: (amount: number, address: string, network: CryptoNetwork) => boolean;
  transactions?: Transaction[];
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  currentBalance,
  usdtBalance,
  onDeposit,
  onWithdraw,
  transactions = [],
}) => {
  const effectiveBalance = typeof currentBalance === 'number' ? currentBalance : (typeof usdtBalance === 'number' ? usdtBalance : 0);
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'history'>('deposit');
  const [selectedNetwork, setSelectedNetwork] = useState<CryptoNetwork>('TRC20');
  const [depositAmount, setDepositAmount] = useState<number>(50);
  const [customTxHash, setCustomTxHash] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [pendingReviewNotice, setPendingReviewNotice] = useState<string | null>(null);
  const [platformSettings, setPlatformSettings] = useState(getPlatformSettings());

  // Withdraw state
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState<number>(50);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Sync settings when updated in Admin Panel
  useEffect(() => {
    const handleSettingsUpdate = () => {
      setPlatformSettings(getPlatformSettings());
    };
    window.addEventListener('clipbetx_settings_updated', handleSettingsUpdate);
    window.addEventListener('storage', handleSettingsUpdate);
    return () => {
      window.removeEventListener('clipbetx_settings_updated', handleSettingsUpdate);
      window.removeEventListener('storage', handleSettingsUpdate);
    };
  }, []);

  if (!isOpen) return null;

  const currentNetworkInfo = CRYPTO_NETWORKS_INFO.find((n) => n.network === selectedNetwork) || CRYPTO_NETWORKS_INFO[0];
  const activeDepositAddress = selectedNetwork === 'TRC20' ? platformSettings.adminTrc20Address : currentNetworkInfo.defaultAddress;
  const quickAmounts = [1, 5, 10, 25, 50, 100];

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeDepositAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Real on-chain verification handler
  const handleVerifyOnChainDeposit = async () => {
    setVerificationError(null);
    setPendingReviewNotice(null);

    const cleanTx = customTxHash.trim();
    if (!cleanTx) {
      setVerificationError('Please enter your TRON Transaction Hash (TxID) to verify on the blockchain.');
      return;
    }

    setIsVerifying(true);
    try {
      const result = await verifyTronTxOnChain(cleanTx, activeDepositAddress);
      setIsVerifying(false);

      if (result.success && result.verified && typeof result.amount === 'number' && result.amount > 0) {
        // Record and mark as redeemed to prevent replay
        markTxHashAsRedeemed(result.txHash || cleanTx);
        const userSession = getActiveSession();
        recordDepositRequest({
          userId: userSession?.id || 'player_' + Date.now(),
          userName: userSession?.name || userSession?.username || 'Casino Player',
          userEmail: userSession?.emailOrPhone || 'player@clipbetx.io',
          txHash: result.txHash || cleanTx,
          amount: result.amount,
          network: selectedNetwork,
          status: 'completed',
          verifiedOnChain: true,
          fromAddress: result.fromAddress,
          toAddress: result.toAddress,
          adminNotes: 'Auto-verified on TRON blockchain via TronScan',
        });

        onDeposit(result.amount, selectedNetwork, result.txHash || cleanTx);
        setSuccessNotice(`🎉 Blockchain Verified! +$${result.amount.toFixed(2)} USDT (${selectedNetwork}) confirmed on TRON mainnet and credited!`);
        setTimeout(() => {
          setSuccessNotice(null);
          onClose();
        }, 2000);
      } else {
        // Verification failed - NO BALANCE IS ADDED!
        setVerificationError(result.error || 'Payment not found on TRON blockchain. Balance was not added.');
      }
    } catch (err: any) {
      setIsVerifying(false);
      setVerificationError('Network error connecting to TRON blockchain API. Please try again or submit for manual review.');
    }
  };

  // Submit for Admin manual verification (if user exchange withdrawal is taking time)
  const handleSubmitForAdminReview = () => {
    const cleanTx = customTxHash.trim();
    if (!cleanTx) {
      setVerificationError('Please enter your TxID before submitting for review.');
      return;
    }

    const userSession = getActiveSession();
    const minAllowed = platformSettings.minDepositUsdt || 1.0;
    const estAmount = Math.max(minAllowed, depositAmount || minAllowed);

    recordDepositRequest({
      userId: userSession?.id || 'player_' + Date.now(),
      userName: userSession?.name || userSession?.username || 'Casino Player',
      userEmail: userSession?.emailOrPhone || 'player@clipbetx.io',
      txHash: cleanTx,
      amount: estAmount,
      network: selectedNetwork,
      status: 'pending',
      verifiedOnChain: false,
      adminNotes: 'Submitted for manual Admin verification (awaiting TronScan settlement)',
    });

    setPendingReviewNotice(`⏳ Your TxID has been queued for Super Admin review in the Master Admin Panel. Once verified on TronScan, your balance will be credited.`);
    setVerificationError(null);
  };

  const handleExecuteWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError(null);

    if (!withdrawAddress.trim()) {
      setWithdrawError('Please enter a valid TRC-20 destination address.');
      return;
    }
    if (selectedNetwork === 'TRC20' && !withdrawAddress.startsWith('T') && withdrawAddress.length < 20) {
      setWithdrawError('TRC-20 addresses must start with "T" (e.g. TX9mK7pQ...).');
      return;
    }
    if (withdrawAmount < 10) {
      setWithdrawError('Minimum withdrawal is $10.00 USDT.');
      return;
    }
    if (withdrawAmount + 1 > effectiveBalance) {
      setWithdrawError(`Insufficient balance. (Available: $${effectiveBalance.toFixed(2)} USDT)`);
      return;
    }

    setIsWithdrawing(true);
    setTimeout(() => {
      const ok = onWithdraw(withdrawAmount, withdrawAddress, selectedNetwork);
      setIsWithdrawing(false);
      if (ok !== false) {
        setSuccessNotice(`✅ Withdrawal of $${withdrawAmount.toFixed(2)} USDT broadcast to TronScan network!`);
        setTimeout(() => {
          setSuccessNotice(null);
          onClose();
        }, 1500);
      }
    }, 1200);
  };

  return (
    <div
      id="depositModal"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#111113] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-800 p-5 sm:p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-1.5">
                <span>USDT TRC-20 Cashier</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded font-mono">
                  Instant
                </span>
              </h3>
              <p className="text-[10px] text-gray-400">
                International Crypto Banking • Zero Platform Fee
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#161618] p-1 rounded-xl border border-gray-800 mb-4">
          <button
            onClick={() => setActiveTab('deposit')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'deposit'
                ? 'bg-gradient-to-r from-[#00e5ff] to-[#10b981] text-[#001018] shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Deposit USDT</span>
          </button>
          <button
            onClick={() => setActiveTab('withdraw')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'withdraw'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Withdraw</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-[#1A1A1C] text-[#00e5ff] border border-gray-700'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>History</span>
          </button>
        </div>

        {successNotice && (
          <div className="p-3 mb-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center animate-fade-down">
            {successNotice}
          </div>
        )}

        {/* DEPOSIT TAB */}
        {activeTab === 'deposit' && (
          <div className="space-y-4">
            {/* Network Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                Choose Crypto Network:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CRYPTO_NETWORKS_INFO.map((net) => {
                  const isSelected = selectedNetwork === net.network;
                  return (
                    <button
                      key={net.network}
                      onClick={() => setSelectedNetwork(net.network as CryptoNetwork)}
                      className={`p-2 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        isSelected
                          ? 'bg-emerald-950/40 border-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                          : 'bg-[#161618] border-gray-800 text-gray-400 hover:border-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-black">{net.network}</span>
                        <span>{net.icon}</span>
                      </div>
                      <span className="text-[9px] text-gray-400 mt-1">{net.speed}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Address & QR Code Box */}
            <div className="p-4 rounded-2xl bg-[#161618] border border-emerald-500/30 flex flex-col items-center text-center">
              {/* Scannable Dynamic QR Code */}
              <div className="relative p-2.5 bg-white rounded-2xl shadow-lg mb-3 flex flex-col items-center justify-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=4&data=${encodeURIComponent(activeDepositAddress)}`}
                  alt={`QR Code for ${activeDepositAddress}`}
                  className="w-32 h-32 rounded-lg object-contain"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[9px] font-mono font-bold text-gray-800 tracking-wider mt-1">
                  ₮ USDT ({selectedNetwork})
                </span>
              </div>

              <div className="w-full flex items-center justify-between mb-1">
                <span className="text-[11px] text-gray-400 font-semibold">
                  Platform Deposit Vault Address ({selectedNetwork}):
                </span>
                <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 rounded font-mono">
                  Official Receiver
                </span>
              </div>

              <div className="w-full flex items-center justify-between bg-[#111113] border border-gray-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 mb-2 select-all">
                <span className="truncate pr-2 font-bold">{activeDepositAddress}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg bg-[#1A1A1C] hover:bg-gray-800 text-gray-300 hover:text-white transition-colors flex items-center gap-1 flex-shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span className="text-[10px]">{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>

              <div className="w-full flex items-center justify-between text-[10px] text-gray-400">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Direct TRON Smart Contract</span>
                </span>
                <span>Min: ${(platformSettings.minDepositUsdt || 1.0).toFixed(2)} USDT • 1 Confirmation</span>
              </div>
            </div>

            {/* How It Works Guide */}
            <div className="p-3 rounded-xl bg-[#141418] border border-gray-800 text-left space-y-1.5">
              <span className="text-[11px] font-bold text-gray-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00e5ff]" />
                <span>How Real TRC-20 Blockchain Verification Works:</span>
              </span>
              <ol className="text-[10px] text-gray-400 space-y-1 list-decimal list-inside font-mono">
                <li>Send USDT (TRC-20) from Binance, OKX, Trust Wallet or TronLink to the address above.</li>
                <li>Copy the 64-character <span className="text-gray-200 font-bold">Transaction Hash (TxID)</span> from your wallet.</li>
                <li>Paste the TxID below and click <span className="text-emerald-400 font-bold">Verify & Credit Payment</span>. Our API checks the TRON blockchain and credits your balance automatically!</li>
              </ol>
            </div>

            {/* TxID Input Section */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>TRON Transaction Hash (TxID):</span>
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      if (text) setCustomTxHash(text.trim());
                    } catch {
                      // ignore clipboard read permission error
                    }
                  }}
                  className="text-[10px] text-[#00e5ff] hover:underline cursor-pointer font-mono"
                >
                  Paste from Clipboard
                </button>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={customTxHash}
                  onChange={(e) => {
                    setCustomTxHash(e.target.value);
                    setVerificationError(null);
                  }}
                  placeholder="Paste 64-character TRON TxID (e.g. 6e7277044f71a9...)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#161618] border border-gray-700 focus:border-[#00e5ff] text-xs font-mono text-white placeholder:text-gray-600 focus:outline-none"
                />
              </div>

              {/* Verification Error Notice */}
              {verificationError && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/50 text-red-300 text-xs space-y-2 animate-fade-down">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-red-200">Blockchain Check Failed:</span>
                      <p className="text-[11px] mt-0.5 text-red-300/90">{verificationError}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-red-500/30 flex items-center justify-between text-[10px]">
                    <span className="text-gray-400">Exchange withdrawal delayed?</span>
                    <button
                      type="button"
                      onClick={handleSubmitForAdminReview}
                      className="px-2.5 py-1 rounded bg-red-900/60 hover:bg-red-800 text-red-200 font-bold cursor-pointer transition-colors"
                    >
                      Submit for Admin Review
                    </button>
                  </div>
                </div>
              )}

              {/* Pending Review Notice */}
              {pendingReviewNotice && (
                <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-500/50 text-amber-300 text-xs flex items-start gap-2 animate-fade-down">
                  <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-200">Queued in Admin Panel:</span>
                    <p className="text-[11px] mt-0.5 text-amber-300/90">{pendingReviewNotice}</p>
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                onClick={handleVerifyOnChainDeposit}
                disabled={isVerifying || !customTxHash.trim()}
                className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-[#00e5ff] via-[#10b981] to-[#10b981] text-[#001018] shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-[#001018]" />
                    <span>Querying TRON Mainnet & Verifying On-Chain...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 fill-current" />
                    <span>Verify & Credit Real Payment (TronScan)</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-[10px] text-gray-500 font-mono">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>Real Blockchain Verification • Anti-Fraud Security Engine</span>
            </div>
          </div>
        )}

        {/* WITHDRAW TAB */}
        {activeTab === 'withdraw' && (
          <form onSubmit={handleExecuteWithdrawal} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#161618] border border-gray-800 flex justify-between items-center">
              <span className="text-xs text-gray-400">Available Balance:</span>
              <span className="text-sm font-black text-emerald-400 font-mono">
                ${effectiveBalance.toFixed(2)} USDT
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                Destination USDT ({selectedNetwork}) Address:
              </label>
              <input
                type="text"
                value={withdrawAddress}
                onChange={(e) => setWithdrawAddress(e.target.value)}
                placeholder="TX9mK7pQv6hJ2B4cL1nE8wR5tY3uS0aD9z..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-gray-400">
                  Withdrawal Amount:
                </label>
                <button
                  type="button"
                  onClick={() => setWithdrawAmount(Math.max(0, currentBalance - 1))}
                  className="text-[10px] text-emerald-400 font-bold hover:underline"
                >
                  Max Available
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="10"
                  max="50000"
                  value={withdrawAmount || ''}
                  onChange={(e) => setWithdrawAmount(parseFloat(e.target.value) || 0)}
                  placeholder="50"
                  className="w-full pl-10 pr-14 py-2.5 rounded-xl bg-[#161618] border border-gray-800 text-base font-black text-white focus:outline-none focus:border-emerald-400"
                />
                <span className="absolute left-3.5 top-3 text-xs font-bold text-gray-500">$</span>
                <span className="absolute right-3.5 top-3 text-xs font-bold text-emerald-400">USDT</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-[#161618] border border-gray-800 text-[11px] space-y-1 text-gray-400">
              <div className="flex justify-between">
                <span>Network Fee ({selectedNetwork}):</span>
                <span className="text-white font-mono">$1.00 USDT</span>
              </div>
              <div className="flex justify-between font-bold text-white pt-1 border-t border-gray-800">
                <span>You Will Receive:</span>
                <span className="text-emerald-400 font-mono">
                  ${Math.max(0, withdrawAmount - 1).toFixed(2)} USDT
                </span>
              </div>
            </div>

            {withdrawError && (
              <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 text-xs font-bold">
                {withdrawError}
              </div>
            )}

            <button
              type="submit"
              disabled={isWithdrawing}
              className="w-full py-3.5 rounded-xl font-bold text-sm bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:bg-emerald-400 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isWithdrawing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Broadcasting to Tron Blockchain...</span>
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-4 h-4 stroke-[3]" />
                  <span>Withdraw ${withdrawAmount.toFixed(2)} USDT</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            <div className="p-2.5 rounded-xl bg-[#141418] border border-gray-800 flex items-center justify-between text-xs">
              <span className="text-gray-400 font-semibold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#00e5ff]" />
                <span>Live Blockchain & Settlement Status</span>
              </span>
              <span className="text-[10px] text-gray-500 font-mono">
                {transactions.length} {transactions.length === 1 ? 'Record' : 'Records'}
              </span>
            </div>

            {transactions.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-500">
                No recent crypto transactions yet.
              </div>
            ) : (
              transactions.map((tx) => {
                const isPending = tx.status === 'pending';
                const isCompleted = tx.status === 'completed';
                const isRejected = tx.status === 'rejected' || tx.status === 'failed';

                return (
                  <div
                    key={tx.id}
                    className={`p-3 rounded-xl border transition-all ${
                      isPending
                        ? 'bg-[#181610] border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                        : isCompleted
                        ? 'bg-[#161618] border-gray-800'
                        : 'bg-[#181212] border-red-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                            tx.type === 'deposit' || tx.type === 'bet_win' || tx.type === 'bonus'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : isPending
                              ? 'bg-amber-500/20 text-amber-400 animate-pulse'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {tx.type === 'deposit' ? '⬇' : tx.type === 'withdraw' ? '⬆' : tx.type === 'bet_win' ? '🏆' : '🎯'}
                        </div>
                        <div>
                          <div className="font-bold text-gray-200 capitalize flex items-center gap-1.5">
                            <span>{tx.type === 'bet_win' ? `Win (${tx.gameTitle || 'Game'})` : tx.type}</span>
                            {isPending && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[9px] font-mono font-bold animate-pulse">
                                PENDING REVIEW
                              </span>
                            )}
                            {isCompleted && tx.type === 'withdraw' && (
                              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-mono font-bold">
                                CONFIRMED
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-gray-400 font-mono">
                            {tx.timestamp} • {tx.network || 'TRC20'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-mono font-black ${
                            tx.type === 'deposit' || tx.type === 'bet_win' || tx.type === 'bonus'
                              ? 'text-emerald-400'
                              : isPending
                              ? 'text-amber-400'
                              : 'text-red-400'
                          }`}
                        >
                          {tx.type === 'deposit' || tx.type === 'bet_win' || tx.type === 'bonus' ? '+' : '-'}$
                          {tx.amount.toFixed(2)} USDT
                        </div>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold inline-block mt-0.5 ${
                            isPending
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : isCompleted
                              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                              : 'bg-red-950/60 text-red-300 border border-red-500/30'
                          }`}
                        >
                          {isPending ? '⏳ Admin Pending' : isCompleted ? '✅ Completed' : '❌ Rejected'}
                        </span>
                      </div>
                    </div>

                    {/* Extended Details */}
                    {isPending && (
                      <div className="mt-2 pt-2 border-t border-amber-500/20 flex items-center justify-between text-[10px] text-amber-300/80 font-mono">
                        <span>Status: Awaiting Admin Approval from Portal</span>
                        <span className="flex items-center gap-1 text-amber-400">
                          <Clock className="w-3 h-3 animate-spin" />
                          <span>Processing</span>
                        </span>
                      </div>
                    )}

                    {isCompleted && tx.txHash && (
                      <div className="mt-2 pt-2 border-t border-gray-800 flex items-center justify-between text-[10px] text-gray-400 font-mono">
                        <span className="truncate max-w-[200px] text-emerald-400/90">
                          TxID: {tx.txHash.slice(0, 10)}...{tx.txHash.slice(-6)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(tx.txHash || '');
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1500);
                          }}
                          className="text-[#00e5ff] hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy Hash</span>
                        </button>
                      </div>
                    )}

                    {isRejected && tx.adminNotes && (
                      <div className="mt-2 pt-2 border-t border-red-500/20 text-[10px] text-red-400 font-mono">
                        Note: {tx.adminNotes}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
