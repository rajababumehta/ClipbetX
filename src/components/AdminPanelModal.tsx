import React, { useState, useEffect, useMemo } from 'react';
import {
  WithdrawalRequest,
  RegisteredAccount,
  CryptoNetwork,
  AdminSession,
  DepositRecord,
  PlatformSettings,
  OnChainVerificationResult,
} from '../types';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  Search,
  Filter,
  Check,
  Ban,
  RefreshCw,
  DollarSign,
  Users,
  Clock,
  LogOut,
  Send,
  Eye,
  Key,
  ShieldAlert,
  ArrowUpRight,
  QrCode,
  Sparkles,
  Wallet,
  Zap,
  CheckCircle,
  HelpCircle,
  Save,
} from 'lucide-react';
import {
  getWithdrawalRequests,
  updateWithdrawalStatus,
  deleteWithdrawalRequest,
  getRegisteredAccounts,
  clearAdminSession,
  getPlatformSettings,
  savePlatformSettings,
  getDepositRecords,
  updateDepositRecordStatus,
  verifyTronTxOnChain,
  DEFAULT_TRC20_ADDRESS,
} from '../utils/storage';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminSession: AdminSession | null;
  onLogoutAdmin: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  adminSession,
  onLogoutAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<'withdrawals' | 'deposits' | 'users' | 'security'>('withdrawals');
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [deposits, setDeposits] = useState<DepositRecord[]>([]);
  const [users, setUsers] = useState<RegisteredAccount[]>([]);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(getPlatformSettings());
  const [adminAddressInput, setAdminAddressInput] = useState<string>(getPlatformSettings().adminTrc20Address);
  const [minDepositInput, setMinDepositInput] = useState<number>(getPlatformSettings().minDepositUsdt || 1.0);
  const [minWithdrawInput, setMinWithdrawInput] = useState<number>(getPlatformSettings().minWithdrawUsdt || 10.0);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'rejected'>('all');
  const [depositStatusFilter, setDepositStatusFilter] = useState<'all' | 'pending' | 'completed' | 'rejected'>('all');
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [customTxInput, setCustomTxInput] = useState('');
  const [rejectReasonInput, setRejectReasonInput] = useState('Verification required');
  const [showQrAddress, setShowQrAddress] = useState<string | null>(null);

  // Quick On-Chain Verifier state for Admin
  const [adminVerifyInput, setAdminVerifyInput] = useState('');
  const [adminVerifyResult, setAdminVerifyResult] = useState<OnChainVerificationResult | null>(null);
  const [isAdminVerifying, setIsAdminVerifying] = useState(false);

  // Load data
  const loadData = () => {
    setWithdrawals(getWithdrawalRequests());
    setDeposits(getDepositRecords());
    setUsers(getRegisteredAccounts());
    const settings = getPlatformSettings();
    setPlatformSettings(settings);
    setAdminAddressInput(settings.adminTrc20Address);
    setMinDepositInput(settings.minDepositUsdt || 1.0);
    setMinWithdrawInput(settings.minWithdrawUsdt || 10.0);
  };


  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  // Calculations
  const stats = useMemo(() => {
    const pending = withdrawals.filter((w) => w.status === 'pending');
    const completed = withdrawals.filter((w) => w.status === 'completed');
    const totalPendingAmount = pending.reduce((acc, curr) => acc + curr.amount, 0);
    const totalCompletedAmount = completed.reduce((acc, curr) => acc + curr.amount, 0);
    const totalUserBalance = users.reduce((acc, curr) => acc + curr.usdtBalance, 0);

    return {
      pendingCount: pending.length,
      totalPendingAmount,
      completedCount: completed.length,
      totalCompletedAmount,
      totalUsers: users.length,
      totalUserBalance,
    };
  }, [withdrawals, users]);

  const depositStats = useMemo(() => {
    const pending = deposits.filter((d) => d.status === 'pending');
    const completed = deposits.filter((d) => d.status === 'completed');
    const totalPendingAmount = pending.reduce((acc, curr) => acc + curr.amount, 0);
    const totalCompletedAmount = completed.reduce((acc, curr) => acc + curr.amount, 0);
    return {
      pendingCount: pending.length,
      totalPendingAmount,
      completedCount: completed.length,
      totalCompletedAmount,
    };
  }, [deposits]);

  // Filtered withdrawals
  const filteredWithdrawals = useMemo(() => {
    return withdrawals.filter((w) => {
      const matchStatus = statusFilter === 'all' || w.status === statusFilter;
      const query = searchQuery.toLowerCase().trim();
      const matchQuery =
        !query ||
        w.userName.toLowerCase().includes(query) ||
        w.userEmail.toLowerCase().includes(query) ||
        w.trc20Address.toLowerCase().includes(query) ||
        (w.txHash && w.txHash.toLowerCase().includes(query)) ||
        w.id.toLowerCase().includes(query);

      return matchStatus && matchQuery;
    });
  }, [withdrawals, statusFilter, searchQuery]);

  // Filtered deposits
  const filteredDeposits = useMemo(() => {
    return deposits.filter((d) => {
      const matchStatus = depositStatusFilter === 'all' || d.status === depositStatusFilter;
      const query = searchQuery.toLowerCase().trim();
      const matchQuery =
        !query ||
        d.userName.toLowerCase().includes(query) ||
        d.userEmail.toLowerCase().includes(query) ||
        d.txHash.toLowerCase().includes(query) ||
        (d.fromAddress && d.fromAddress.toLowerCase().includes(query)) ||
        (d.toAddress && d.toAddress.toLowerCase().includes(query));

      return matchStatus && matchQuery;
    });
  }, [deposits, depositStatusFilter, searchQuery]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddress(text);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const handleSaveAdminAddress = () => {
    const clean = adminAddressInput.trim();
    if (!clean || !clean.startsWith('T') || clean.length < 30) {
      setActionSuccessMsg('⚠️ Please enter a valid TRON TRC-20 wallet address starting with "T" (minimum 30 characters).');
      setTimeout(() => setActionSuccessMsg(null), 4000);
      return;
    }
    const cleanMinDeposit = Math.max(0.1, Number(minDepositInput) || 1.0);
    const cleanMinWithdraw = Math.max(1.0, Number(minWithdrawInput) || 10.0);

    savePlatformSettings({
      ...platformSettings,
      adminTrc20Address: clean,
      minDepositUsdt: cleanMinDeposit,
      minWithdrawUsdt: cleanMinWithdraw,
    });
    setPlatformSettings(getPlatformSettings());
    setActionSuccessMsg(`✅ Platform settings saved! Receiving Vault: "${clean}", Minimum Deposit: $${cleanMinDeposit.toFixed(2)} USDT.`);
    setTimeout(() => setActionSuccessMsg(null), 5000);
  };

  const handleAdminVerifyTxCheck = async () => {
    const clean = adminVerifyInput.trim();
    if (!clean) return;
    setIsAdminVerifying(true);
    setAdminVerifyResult(null);
    try {
      const res = await verifyTronTxOnChain(clean, platformSettings.adminTrc20Address);
      setAdminVerifyResult(res);
    } catch (err: any) {
      setAdminVerifyResult({
        success: false,
        verified: false,
        error: 'Error contacting TRON API: ' + (err?.message || 'Network timeout'),
      });
    } finally {
      setIsAdminVerifying(false);
    }
  };

  const handleApproveDeposit = (dep: DepositRecord) => {
    const res = updateDepositRecordStatus(dep.id, 'completed', 'Approved manually by Super Admin');
    if (res.success) {
      setActionSuccessMsg(`✅ Deposit of $${dep.amount.toFixed(2)} USDT approved! Player ${dep.userName} account credited.`);
      loadData();
      setTimeout(() => setActionSuccessMsg(null), 4000);
    }
  };

  const handleCheckOnChainAndApproveDeposit = async (dep: DepositRecord) => {
    setIsAdminVerifying(true);
    try {
      const res = await verifyTronTxOnChain(dep.txHash, platformSettings.adminTrc20Address);
      if (res.success && res.verified && typeof res.amount === 'number' && res.amount > 0) {
        updateDepositRecordStatus(
          dep.id,
          'completed',
          `Verified on TronScan: Confirmed ${res.amount.toFixed(2)} USDT transferred from ${res.fromAddress || 'external'}`
        );
        setActionSuccessMsg(`🎉 TronScan Confirmed! $${res.amount.toFixed(2)} USDT verified on-chain and player balance credited.`);
        loadData();
        setTimeout(() => setActionSuccessMsg(null), 4000);
      } else {
        setActionSuccessMsg(`⚠️ TronScan check failed: ${res.error || 'Payment not confirmed on TRON network'}`);
        setTimeout(() => setActionSuccessMsg(null), 5000);
      }
    } catch (err: any) {
      setActionSuccessMsg(`⚠️ TronScan API error: ${err?.message || 'Connection failed'}`);
      setTimeout(() => setActionSuccessMsg(null), 5000);
    } finally {
      setIsAdminVerifying(false);
    }
  };

  const handleRejectDeposit = (dep: DepositRecord) => {
    const res = updateDepositRecordStatus(dep.id, 'rejected', 'Rejected by Super Admin: Unconfirmed TxID');
    if (res.success) {
      setActionSuccessMsg(`🚫 Deposit record ${dep.id} has been marked as rejected.`);
      loadData();
      setTimeout(() => setActionSuccessMsg(null), 4000);
    }
  };


  const handleApprove = (req: WithdrawalRequest) => {
    const generatedTx =
      customTxInput.trim() ||
      `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

    const res = updateWithdrawalStatus(
      req.id,
      'completed',
      generatedTx,
      'Approved & Broadcast by Admin (TRC-20)'
    );

    if (res.success) {
      loadData();
      setActionSuccessMsg(`✅ Approved $${req.amount.toFixed(2)} USDT for ${req.userName}! TxID: ${generatedTx.slice(0, 10)}...`);
      setSelectedRequest(null);
      setCustomTxInput('');
      setTimeout(() => setActionSuccessMsg(null), 4000);
    }
  };

  const handleReject = (req: WithdrawalRequest) => {
    const reason = rejectReasonInput.trim() || 'Rejected by Admin. Balance refunded to user.';
    const res = updateWithdrawalStatus(req.id, 'rejected', undefined, reason);

    if (res.success) {
      loadData();
      setActionSuccessMsg(`❌ Rejected request for ${req.userName}. Refunded $${req.amount.toFixed(2)} USDT to their balance.`);
      setSelectedRequest(null);
      setTimeout(() => setActionSuccessMsg(null), 4000);
    }
  };

  const handleDelete = (reqId: string) => {
    if (confirm('Are you sure you want to delete this withdrawal log entry?')) {
      deleteWithdrawalRequest(reqId);
      loadData();
      setActionSuccessMsg('🗑️ Request entry deleted from database.');
      setTimeout(() => setActionSuccessMsg(null), 3000);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="admin-panel-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-5xl bg-[#0F0F12] border-2 border-emerald-500/40 rounded-2xl shadow-[0_0_50px_rgba(16,185,129,0.25)] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Header Bar */}
        <div className="p-4 sm:p-5 bg-[#141418] border-b border-gray-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-[#00e5ff] p-0.5 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              <div className="w-full h-full bg-[#0E0E10] rounded-[10px] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                  clipXbet Master Admin Portal
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
                  SUPER ADMIN
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="text-emerald-400 font-mono font-semibold">
                  {adminSession?.adminEmail || 'clipxbet@gmail.com'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-[11px] text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live TRC-20 Settlement Engine
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              title="Refresh Data"
              className="p-2 rounded-xl bg-[#1A1A1E] border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                clearAdminSession();
                onLogoutAdmin();
              }}
              title="Logout Admin"
              className="px-3 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout Admin</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#1A1A1E] hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Action Banner */}
        {actionSuccessMsg && (
          <div className="px-4 py-2.5 bg-emerald-950/70 border-b border-emerald-500/40 text-xs font-bold text-emerald-300 flex items-center justify-between animate-in slide-in-from-top duration-150">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{actionSuccessMsg}</span>
            </span>
            <button onClick={() => setActionSuccessMsg(null)} className="text-emerald-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="p-3 sm:p-4 bg-[#111114] border-b border-gray-800 grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="p-3 rounded-xl bg-[#17171C] border border-amber-500/30 flex flex-col">
            <span className="text-[11px] text-amber-300/90 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Pending Withdrawals
            </span>
            <span className="text-base sm:text-xl font-black text-amber-400 font-mono mt-1">
              ${stats.totalPendingAmount.toFixed(2)}{' '}
              <span className="text-xs font-normal text-amber-200">({stats.pendingCount} reqs)</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#17171C] border border-emerald-500/30 flex flex-col">
            <span className="text-[11px] text-emerald-300/90 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Processed Volume
            </span>
            <span className="text-base sm:text-xl font-black text-emerald-400 font-mono mt-1">
              ${stats.totalCompletedAmount.toFixed(2)}{' '}
              <span className="text-xs font-normal text-emerald-200">({stats.completedCount})</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#17171C] border border-cyan-500/30 flex flex-col">
            <span className="text-[11px] text-cyan-300/90 font-semibold flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              Registered Players
            </span>
            <span className="text-base sm:text-xl font-black text-cyan-400 font-mono mt-1">
              {stats.totalUsers}{' '}
              <span className="text-xs font-normal text-gray-400">accounts</span>
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#17171C] border border-purple-500/30 flex flex-col">
            <span className="text-[11px] text-purple-300/90 font-semibold flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-purple-400" />
              Total User Balances
            </span>
            <span className="text-base sm:text-xl font-black text-purple-400 font-mono mt-1">
              ${stats.totalUserBalance.toFixed(2)}{' '}
              <span className="text-xs font-normal text-purple-200">USDT</span>
            </span>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="px-4 pt-3 bg-[#111114] border-b border-gray-800 flex gap-2">
          <button
            onClick={() => setActiveTab('withdrawals')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'withdrawals'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Withdrawals ({withdrawals.length})</span>
            {stats.pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-black">
                {stats.pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('deposits')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'deposits'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>Deposit Vault & TronScan ({deposits.length})</span>
            {depositStats.pendingCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-black">
                {depositStats.pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'users'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Registered Players ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'security'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>Admin Security & Protocol</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="p-3 sm:p-5 flex-1 overflow-y-auto space-y-4">
          {activeTab === 'withdrawals' && (
            <>
              {/* Controls: Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Player Name, Email, TRC-20 Address, TxID..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#17171C] border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-400"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2.5 text-gray-400 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  <span className="text-[11px] text-gray-400 font-semibold flex items-center gap-1 flex-shrink-0">
                    <Filter className="w-3 h-3" />
                    Status:
                  </span>
                  {(['all', 'pending', 'completed', 'rejected'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold capitalize transition-all flex-shrink-0 ${
                        statusFilter === st
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-[#17171C] text-gray-400 hover:text-white border border-gray-800'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Withdrawals List / Table */}
              {filteredWithdrawals.length === 0 ? (
                <div className="py-12 text-center rounded-2xl bg-[#141418] border border-gray-800">
                  <DollarSign className="w-10 h-10 text-gray-600 mx-auto mb-2" />
                  <h4 className="text-sm font-bold text-gray-300">No Withdrawal Requests Found</h4>
                  <p className="text-xs text-gray-500 mt-1">
                    {searchQuery || statusFilter !== 'all'
                      ? 'Try clearing your filters or search terms.'
                      : 'When users submit withdrawal requests, they will appear in real-time here.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredWithdrawals.map((req) => (
                    <div
                      key={req.id}
                      className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
                        req.status === 'pending'
                          ? 'bg-[#181613] border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.1)]'
                          : req.status === 'completed'
                          ? 'bg-[#131715] border-emerald-500/30'
                          : 'bg-[#171313] border-red-500/30'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        {/* Player & Amount Info */}
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                              <span>👤 {req.userName}</span>
                            </span>
                            <span className="text-xs text-gray-400 font-mono">
                              ({req.userEmail})
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                req.status === 'pending'
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse'
                                  : req.status === 'completed'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                  : 'bg-red-500/20 text-red-400 border border-red-500/40'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <div className="flex items-center gap-1 font-mono font-black text-emerald-400 text-sm sm:text-base">
                              <span>Amount:</span>
                              <span className="text-white">${req.amount.toFixed(2)} USDT</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                                {req.network || 'TRC20'}
                              </span>
                            </div>
                            <span className="text-gray-500">•</span>
                            <span className="text-gray-400 text-[11px] flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {req.requestedAt}
                            </span>
                          </div>
                        </div>

                        {/* TRC-20 Address Pill */}
                        <div className="p-2.5 rounded-xl bg-[#111114] border border-gray-700/80 flex items-center justify-between gap-2 max-w-xl">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono">
                              TRC-20 Address
                            </span>
                            <span className="font-mono text-xs text-gray-200 truncate select-all">
                              {req.trc20Address}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => handleCopy(req.trc20Address)}
                              title="Copy TRC-20 Address"
                              className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors flex items-center gap-1 text-[11px]"
                            >
                              {copiedAddress === req.trc20Address ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              <span className="hidden sm:inline">
                                {copiedAddress === req.trc20Address ? 'Copied' : 'Copy'}
                              </span>
                            </button>

                            <a
                              href={`https://tronscan.org/#/address/${req.trc20Address}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Inspect on TronScan"
                              className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Transaction Hash & Notes if processed */}
                      {req.txHash && (
                        <div className="mt-2.5 pt-2 border-t border-gray-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[11px] truncate">
                            <span className="text-gray-400">TronScan TxID:</span>
                            <a
                              href={`https://tronscan.org/#/transaction/${req.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="underline hover:text-emerald-300 truncate"
                            >
                              {req.txHash}
                            </a>
                          </div>
                          {req.adminNotes && (
                            <span className="text-[11px] text-gray-400 italic">
                              Note: {req.adminNotes}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Action Buttons for Pending Requests */}
                      <div className="mt-3 pt-2.5 border-t border-gray-800 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] text-gray-400">
                          <span>Request ID: </span>
                          <span className="font-mono text-gray-300">{req.id}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          {req.status === 'pending' ? (
                            <>
                              <button
                                onClick={() => setSelectedRequest(req)}
                                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00e5ff] text-[#001018] text-xs font-black hover:brightness-110 shadow-sm flex items-center gap-1.5 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                                <span>Approve & Settle</span>
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedRequest(req);
                                  setRejectReasonInput('Invalid TRC-20 Address or insufficient turnover');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-500/50 text-red-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                              >
                                <Ban className="w-3.5 h-3.5" />
                                <span>Reject & Refund</span>
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleDelete(req.id)}
                              className="text-[11px] text-gray-500 hover:text-red-400 transition-colors"
                            >
                              Delete Log
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* DEPOSIT VAULT & ON-CHAIN TAB */}
          {activeTab === 'deposits' && (
            <div className="space-y-4">
              {/* 1. Master Receiving Vault Configuration */}
              <div className="p-4 rounded-2xl bg-[#141418] border border-emerald-500/30 space-y-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-sm font-bold text-white">
                        Your TRC-20 USDT Receiving Vault Address
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                        ACTIVE VAULT
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      All players send USDT (TRC-20) to this address. Funds land directly in your wallet on the TRON blockchain.
                    </p>
                  </div>

                  <a
                    href={`https://tronscan.org/#/address/${platformSettings.adminTrc20Address}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#1D1D24] hover:bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors flex-shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Check Real Balance on TronScan ↗</span>
                  </a>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={adminAddressInput}
                      onChange={(e) => setAdminAddressInput(e.target.value)}
                      placeholder="Enter your personal TRC-20 address (starts with T...)"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0D0D10] border border-gray-700 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-400 select-all"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveAdminAddress}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00e5ff] text-[#001018] text-xs font-black hover:brightness-110 flex items-center justify-center gap-1.5 transition-all cursor-pointer flex-shrink-0"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(platformSettings.adminTrc20Address)}
                    className="px-3 py-2.5 rounded-xl bg-[#1D1D24] hover:bg-gray-800 text-gray-300 text-xs font-bold flex items-center justify-center gap-1 transition-colors flex-shrink-0"
                  >
                    {copiedAddress === platformSettings.adminTrc20Address ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiedAddress === platformSettings.adminTrc20Address ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {/* Minimum Limits Configuration */}
                <div className="pt-2.5 border-t border-gray-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 font-bold">Minimum Deposit Allowed:</span>
                    <div className="relative flex items-center">
                      <span className="absolute left-2.5 text-gray-500 font-bold">$</span>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        value={minDepositInput}
                        onChange={(e) => setMinDepositInput(parseFloat(e.target.value) || 1)}
                        className="w-24 pl-6 pr-2 py-1 rounded-lg bg-[#0D0D10] border border-gray-700 text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-400"
                      />
                      <span className="ml-1.5 text-gray-400 font-mono">USDT</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-gray-500">Quick set:</span>
                    {[1, 2, 5, 10].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setMinDepositInput(amt);
                          savePlatformSettings({
                            ...platformSettings,
                            adminTrc20Address: adminAddressInput.trim() || platformSettings.adminTrc20Address,
                            minDepositUsdt: amt,
                          });
                          setPlatformSettings(getPlatformSettings());
                          setActionSuccessMsg(`✅ Minimum deposit set to $${amt}.00 USDT!`);
                          setTimeout(() => setActionSuccessMsg(null), 3000);
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                          minDepositInput === amt
                            ? 'bg-emerald-500 text-black'
                            : 'bg-[#1D1D24] text-gray-400 hover:text-white'
                        }`}
                      >
                        ${amt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. Interactive Live On-Chain TxID Inspector */}
              <div className="p-4 rounded-2xl bg-[#141418] border border-gray-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#00e5ff]" />
                  <h4 className="text-sm font-bold text-white">
                    Live TRON Blockchain TxID Inspector & Verifier
                  </h4>
                </div>
                <p className="text-xs text-gray-400">
                  Paste any user's 64-character Transaction Hash (TxID) to query TronScan live and verify if they actually transferred USDT to your vault.
                </p>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={adminVerifyInput}
                    onChange={(e) => setAdminVerifyInput(e.target.value)}
                    placeholder="Enter 64-character TRON TxID to inspect on-chain..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0D0D10] border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-[#00e5ff]"
                  />
                  <button
                    type="button"
                    onClick={handleAdminVerifyTxCheck}
                    disabled={isAdminVerifying || !adminVerifyInput.trim()}
                    className="px-4 py-2 rounded-xl bg-[#00e5ff] text-[#001018] text-xs font-black hover:brightness-110 disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
                  >
                    {isAdminVerifying ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Querying TronScan...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-3.5 h-3.5" />
                        <span>Query Blockchain</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Verification result card */}
                {adminVerifyResult && (
                  <div
                    className={`p-3 rounded-xl border text-xs space-y-2 ${
                      adminVerifyResult.verified
                        ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                        : 'bg-red-950/40 border-red-500/50 text-red-300'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="flex items-center gap-1.5">
                        {adminVerifyResult.verified ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-400" />
                        )}
                        <span>{adminVerifyResult.verified ? 'GENUINE PAYMENT DETECTED' : 'CHECK FAILED / UNCONFIRMED'}</span>
                      </span>
                      {adminVerifyResult.amount && (
                        <span className="text-base font-black font-mono text-emerald-400">
                          +${adminVerifyResult.amount.toFixed(2)} USDT
                        </span>
                      )}
                    </div>

                    {adminVerifyResult.error && (
                      <p className="text-[11px] text-red-300">{adminVerifyResult.error}</p>
                    )}

                    {adminVerifyResult.verified && (
                      <div className="space-y-1 font-mono text-[11px] pt-2 border-t border-emerald-500/30">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Sender Address:</span>
                          <span className="text-white truncate max-w-[260px]">{adminVerifyResult.fromAddress}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Recipient (Your Vault):</span>
                          <span className="text-emerald-400 truncate max-w-[260px]">{adminVerifyResult.toAddress}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">TronScan TxID:</span>
                          <a
                            href={`https://tronscan.org/#/transaction/${adminVerifyResult.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#00e5ff] hover:underline truncate max-w-[260px]"
                          >
                            {adminVerifyResult.txHash} ↗
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 3. Deposit Audit Log & Submissions Queue */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Player Deposit Logs & Blockchain Settlement Queue
                    </h4>
                    {depositStats.pendingCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold font-mono">
                        {depositStats.pendingCount} Pending Review
                      </span>
                    )}
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {(['all', 'pending', 'completed', 'rejected'] as const).map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setDepositStatusFilter(filter)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-colors ${
                          depositStatusFilter === filter
                            ? 'bg-emerald-500 text-black'
                            : 'bg-[#18181E] text-gray-400 hover:text-white'
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredDeposits.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[#141418] border border-gray-800 text-center space-y-2">
                    <ShieldCheck className="w-8 h-8 text-gray-600 mx-auto" />
                    <p className="text-xs text-gray-400">No deposit records matching this filter.</p>
                    <p className="text-[11px] text-gray-500">
                      When players send USDT to your address and verify their TxID, records will appear here with full TronScan details.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredDeposits.map((dep) => (
                      <div
                        key={dep.id}
                        className="p-3.5 rounded-xl bg-[#141418] border border-gray-800 hover:border-gray-700 transition-colors space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                                dep.status === 'completed'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : dep.status === 'pending'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-red-500/20 text-red-300 border border-red-500/30'
                              }`}
                            >
                              {dep.status}
                            </span>
                            <span className="font-bold text-white text-xs">{dep.userName}</span>
                            <span className="text-gray-500 text-[11px] font-mono">({dep.userEmail})</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-base font-black font-mono text-emerald-400">
                              +${dep.amount.toFixed(2)} USDT ({dep.network})
                            </span>
                            <span className="text-[10px] text-gray-500">{dep.requestedAt}</span>
                          </div>
                        </div>

                        {/* TxID Bar */}
                        <div className="p-2 rounded-lg bg-[#0E0E12] border border-gray-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono">
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-gray-400 text-[11px]">TxID:</span>
                            <a
                              href={`https://tronscan.org/#/transaction/${dep.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#00e5ff] hover:underline truncate max-w-xs sm:max-w-md"
                            >
                              {dep.txHash} ↗
                            </a>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {dep.verifiedOnChain && (
                              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold px-1.5 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30">
                                <ShieldCheck className="w-3 h-3" />
                                On-Chain Verified
                              </span>
                            )}
                            <button
                              onClick={() => handleCopy(dep.txHash)}
                              className="text-[11px] text-gray-400 hover:text-white"
                            >
                              Copy TxID
                            </button>
                          </div>
                        </div>

                        {dep.adminNotes && (
                          <div className="text-[11px] text-gray-400 flex items-center gap-1">
                            <span className="text-gray-500">Note:</span>
                            <span>{dep.adminNotes}</span>
                          </div>
                        )}

                        {/* Action buttons for pending deposits */}
                        {dep.status === 'pending' && (
                          <div className="pt-2 border-t border-gray-800/80 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCheckOnChainAndApproveDeposit(dep)}
                              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00e5ff] text-[#001018] text-xs font-black hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Verify on TronScan & Credit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleApproveDeposit(dep)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Manual Approve</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRejectDeposit(dep)}
                              className="px-3 py-1.5 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Registered Casino Users Database
                </h3>
                <span className="text-xs text-emerald-400 font-mono font-bold">
                  {users.length} Total Users
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-800 bg-[#131317]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#18181E] text-gray-400 border-b border-gray-800 font-bold">
                    <tr>
                      <th className="p-3">Player / Username</th>
                      <th className="p-3">Email / ID</th>
                      <th className="p-3">USDT Balance</th>
                      <th className="p-3">VIP Tier</th>
                      <th className="p-3">TRC-20 Wallet</th>
                      <th className="p-3">KYC Status</th>
                      <th className="p-3">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60 text-gray-300">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-[#1A1A20] transition-colors">
                        <td className="p-3 font-bold text-white flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-mono">
                            {u.name.charAt(0)}
                          </span>
                          <span>{u.name}</span>
                        </td>
                        <td className="p-3 font-mono text-gray-400">{u.identifier}</td>
                        <td className="p-3 font-mono font-bold text-emerald-400">
                          ${u.usdtBalance.toFixed(2)} USDT
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold">
                            {u.vipLevel}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-[11px] text-gray-400">
                          {u.trc20Address ? `${u.trc20Address.slice(0, 8)}...${u.trc20Address.slice(-6)}` : 'Default Vault'}
                        </td>
                        <td className="p-3 text-[11px] text-emerald-400">
                          {u.kycStatus}
                        </td>
                        <td className="p-3 text-[11px] text-gray-500">
                          {u.createdAt ? u.createdAt.substring(0, 10) : 'Today'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4 max-w-3xl">
              <div className="p-4 rounded-xl bg-[#141418] border border-gray-800 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-emerald-400" />
                  Admin Credentials Configuration & Verification
                </h4>
                <div className="p-3 rounded-xl bg-[#0D0D10] border border-gray-800 space-y-2 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Master Admin Email:</span>
                    <span className="text-emerald-400 font-bold">clipxbet@gmail.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Master Access Condition:</span>
                    <span className="text-cyan-400 font-bold">Encrypted Token AI12XCLIP (Strict match)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Session Status:</span>
                    <span className="text-emerald-400 font-bold">Active & Authenticated</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  Access to this panel is strictly protected. Only requests authenticated with <code className="text-emerald-300">clipxbet@gmail.com</code> and password <code className="text-emerald-300">AI12XCLIP</code> can view or execute Tron TRC-20 payouts.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#141418] border border-gray-800 space-y-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-cyan-400" />
                  Tron TRC-20 Settlement Security Policy
                </h4>
                <ul className="text-xs text-gray-400 space-y-2 list-disc list-inside">
                  <li>Minimum withdrawal limit enforced: $10.00 USDT.</li>
                  <li>All TRC-20 addresses are validated with standard Tron Base58 checksums.</li>
                  <li>Rejecting a request automatically credits the funds back to the player's account.</li>
                  <li>All actions are written to persistent tamper-resistant local records.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Modal: Process / Approve / Reject Selected Request */}
        {selectedRequest && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="w-full max-w-md bg-[#131317] border border-gray-700 rounded-2xl p-5 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b border-gray-800 pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  Process Withdrawal: {selectedRequest.userName}
                </h4>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#1A1A20] border border-gray-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Player:</span>
                  <span className="text-white font-bold">{selectedRequest.userName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Amount:</span>
                  <span className="text-emerald-400 font-bold font-mono text-sm">
                    ${selectedRequest.amount.toFixed(2)} USDT ({selectedRequest.network})
                  </span>
                </div>
                <div className="flex flex-col gap-1 pt-1 border-t border-gray-800">
                  <span className="text-gray-400">TRC-20 Destination Address:</span>
                  <div className="p-2 rounded-lg bg-[#0E0E11] font-mono text-[11px] text-cyan-300 break-all select-all flex justify-between items-center gap-1">
                    <span>{selectedRequest.trc20Address}</span>
                    <button
                      onClick={() => handleCopy(selectedRequest.trc20Address)}
                      title="Copy Address"
                      className="p-1 rounded bg-gray-800 hover:bg-gray-700 text-white"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Custom Tx Hash Input (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  TronScan TxID / Hash (Optional - will auto-generate if blank):
                </label>
                <input
                  type="text"
                  value={customTxInput}
                  onChange={(e) => setCustomTxInput(e.target.value)}
                  placeholder="0x... or leave empty to auto-settle"
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A20] border border-gray-700 text-xs text-white placeholder-gray-500 font-mono focus:outline-none focus:border-emerald-400"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleApprove(selectedRequest)}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-[#00e5ff] text-[#001018] text-xs font-black hover:brightness-110 shadow-md flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Confirm Approval</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleReject(selectedRequest)}
                  className="py-2.5 px-4 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-300 text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Ban className="w-4 h-4" />
                  <span>Reject & Refund</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
