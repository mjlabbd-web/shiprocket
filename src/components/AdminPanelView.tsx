import { useEffect, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Image,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Minus,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AdminSettings,
  BannerSlide,
  ChatMessage,
  DepositMethodConfig,
  DepositRequest,
  InvestmentPlan,
  UserState,
  WithdrawRequest,
} from '../types';

type AdminTab =
  | 'overview'
  | 'deposits'
  | 'withdrawals'
  | 'users'
  | 'support'
  | 'methods'
  | 'banners'
  | 'plans'
  | 'settings';

interface AdminPanelViewProps {
  users: UserState[];
  depositRequests: DepositRequest[];
  withdrawRequests: WithdrawRequest[];
  depositMethods: DepositMethodConfig[];
  plans: InvestmentPlan[];
  banners: BannerSlide[];
  chatMessages: ChatMessage[];
  settings: AdminSettings;
  supabaseConnected?: boolean;
  supabaseError?: string | null;
  onApproveDeposit: (id: string) => void;
  onRejectDeposit: (id: string) => void;
  onApproveWithdraw: (id: string) => void;
  onRejectWithdraw: (id: string) => void;
  onAdjustBalance: (userId: string, delta: number, note: string) => void;
  onVisitUser: (userId: string) => void;
  onAdminReply: (userId: string, text: string) => void;
  onSaveDepositMethods: (methods: DepositMethodConfig[]) => void;
  onSavePlans: (plans: InvestmentPlan[]) => void;
  onSaveBanners: (banners: BannerSlide[]) => void;
  onSaveSettings: (settings: AdminSettings) => void;
  onOpenUserSite: () => void;
  onLogout: () => void;
}

export function AdminPanelView({
  users,
  depositRequests,
  withdrawRequests,
  depositMethods,
  plans,
  banners,
  chatMessages,
  settings,
  supabaseConnected = false,
  supabaseError = null,
  onApproveDeposit,
  onRejectDeposit,
  onApproveWithdraw,
  onRejectWithdraw,
  onAdjustBalance,
  onVisitUser,
  onAdminReply,
  onSaveDepositMethods,
  onSavePlans,
  onSaveBanners,
  onSaveSettings,
  onOpenUserSite,
  onLogout,
}: AdminPanelViewProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [search, setSearch] = useState('');
  const [chatSearch, setChatSearch] = useState('');
  const [balanceModal, setBalanceModal] = useState<{
    user: UserState;
    mode: 'add' | 'cut';
  } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [draftMethods, setDraftMethods] = useState<DepositMethodConfig[]>(depositMethods);
  const [draftPlans, setDraftPlans] = useState<InvestmentPlan[]>(plans);
  const [draftBanners, setDraftBanners] = useState<BannerSlide[]>(banners);
  const [draftSettings, setDraftSettings] = useState<AdminSettings>(settings);
  const [selectedChatUserId, setSelectedChatUserId] = useState<string>(users[0]?.userId || '');
  const [replyText, setReplyText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const prevMethodsRef = JSON.stringify(depositMethods);
  const prevPlansRef = JSON.stringify(plans);
  const prevBannersRef = JSON.stringify(banners);
  const prevSettingsRef = JSON.stringify(settings);

  useEffect(() => { setDraftMethods(depositMethods); }, [prevMethodsRef]);
  useEffect(() => { setDraftPlans(plans); }, [prevPlansRef]);
  useEffect(() => { setDraftBanners(banners); }, [prevBannersRef]);
  useEffect(() => { setDraftSettings(settings); }, [prevSettingsRef]);

  const handleBannerUpload = (idx: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftBanners((prev) =>
          prev.map((item, i) => (i === idx ? { ...item, src: reader.result as string } : item))
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const pendingDeposits = depositRequests.filter((r) => r.status === 'Pending');
  const pendingWithdrawals = withdrawRequests.filter((r) => r.status === 'Pending');
  const totalUserBalance = users.reduce((sum, u) => sum + u.balance, 0);

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.phone.toLowerCase().includes(q) ||
      u.userId.toLowerCase().includes(q) ||
      u.inviteCode.toLowerCase().includes(q)
    );
  });

  const handleConfirmBalance = () => {
    if (!balanceModal) return;
    const val = Number(adjustAmount);
    if (!val || Number.isNaN(val) || val <= 0) return;
    const delta = balanceModal.mode === 'add' ? val : -val;
    onAdjustBalance(
      balanceModal.user.userId,
      delta,
      adjustNote.trim() || (delta > 0 ? 'Admin Balance Added' : 'Admin Balance Deducted')
    );
    notify(
      `${delta > 0 ? 'Added' : 'Deducted'} ৳${val.toFixed(2)} ${
        delta > 0 ? 'to' : 'from'
      } ${balanceModal.user.phone}`
    );
    setBalanceModal(null);
    setAdjustAmount('');
    setAdjustNote('');
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle, count: pendingDeposits.length },
    { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpCircle, count: pendingWithdrawals.length },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    {
      id: 'support',
      label: 'Customer Service',
      icon: MessageCircle,
      count: chatMessages.filter((m) => m.sender === 'user').length,
    },
    { id: 'methods', label: 'Deposit Number', icon: Wallet },
    { id: 'banners', label: 'Banners', icon: Image, count: banners.length },
    { id: 'plans', label: 'Plans', icon: Layers },
    { id: 'settings', label: 'A-Z Settings', icon: Settings },
  ];

  const userSiteUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/` : '/';
  const adminSiteUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin';

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#0F172A] flex flex-col lg:flex-row">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] flex items-center gap-2 rounded-[12px] bg-[#0F172A] text-white px-4 py-3 text-[13.5px] font-medium shadow-xl">
          <CheckCircle2 className="w-4 h-4 text-[#14B473]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200/80 min-h-screen p-5 sticky top-0 h-screen">
        <div className="flex items-center gap-2.5 pb-5 border-b border-slate-100">
          <span className="w-10 h-10 rounded-[12px] bg-gradient-to-br from-[#0A2D7C] to-[#246BFD] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="text-[16px] font-extrabold text-[#0A2D7C] truncate">Admin Panel</div>
            <div className="text-[11px] text-slate-400">
              {supabaseConnected ? 'Supabase Live' : 'Realtime Server Sync'}
            </div>
          </div>
        </div>

        <nav className="mt-5 flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-[12px] text-[14px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EFF6FF] text-[#246BFD]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                      item.id === 'deposits' || item.id === 'withdrawals'
                        ? 'bg-[#E9234B] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={onOpenUserSite}
            className="w-full h-11 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open User Panel</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full h-10 rounded-[12px] bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock Admin</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header + Horizontal Tabs */}
      <div className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-[10px] bg-[#246BFD] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="text-[16px] font-extrabold text-[#0A2D7C] truncate">
              Admin Panel
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenUserSite}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] bg-[#EFF6FF] text-[#246BFD] text-[12px] font-semibold whitespace-nowrap cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Site</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Lock Admin"
              className="inline-flex items-center justify-center w-8 h-8 rounded-[10px] bg-slate-100 text-slate-600 hover:text-rose-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-4 pb-2.5 overflow-x-auto no-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-[10px] text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-[#246BFD] text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {item.label}
              {typeof item.count === 'number' &&
                (item.id === 'deposits' || item.id === 'withdrawals') &&
                item.count > 0 &&
                ` (${item.count})`}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
        {/* Overview */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-[22px] sm:text-[26px] font-extrabold text-slate-900">
                Dashboard Overview
              </h1>
              <p className="text-[13.5px] text-slate-500 mt-0.5">
                Easy A-to-Z control for deposits, withdrawals, users, numbers, and plans.
              </p>
              {supabaseError && (
                <div className="mt-3 rounded-[12px] bg-amber-50 border border-amber-200 px-4 py-2.5 text-[12.5px] text-amber-800">
                  {supabaseError}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              <div className="bg-white rounded-[18px] p-4 sm:p-5 shadow-card-soft">
                <div className="text-[12.5px] font-medium text-slate-400">Total Users</div>
                <div className="mt-1.5 text-[28px] font-extrabold text-slate-900 tabular-nums">
                  {users.length}
                </div>
              </div>
              <div className="bg-white rounded-[18px] p-4 sm:p-5 shadow-card-soft">
                <div className="text-[12.5px] font-medium text-slate-400">Total Balance</div>
                <div className="mt-1.5 text-[24px] sm:text-[28px] font-extrabold text-[#246BFD] tabular-nums">
                  ৳{totalUserBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('deposits')}
                className="text-left bg-white rounded-[18px] p-4 sm:p-5 shadow-card-soft hover:ring-2 hover:ring-[#246BFD]/30 cursor-pointer"
              >
                <div className="text-[12.5px] font-medium text-slate-400">Pending Deposits</div>
                <div className="mt-1.5 text-[28px] font-extrabold text-[#14B473] tabular-nums">
                  {pendingDeposits.length}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTab('withdrawals')}
                className="text-left bg-white rounded-[18px] p-4 sm:p-5 shadow-card-soft hover:ring-2 hover:ring-[#E9234B]/30 cursor-pointer"
              >
                <div className="text-[12.5px] font-medium text-slate-400">Pending Withdrawals</div>
                <div className="mt-1.5 text-[28px] font-extrabold text-[#E9234B] tabular-nums">
                  {pendingWithdrawals.length}
                </div>
              </button>
            </div>

            {/* Separate Panel Links Card */}
            <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-3">
              <h2 className="text-[16px] font-bold text-slate-900">Separate Panel Links</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px]">
                <div className="rounded-[12px] bg-[#F4F7FC] p-3.5">
                  <div className="text-slate-400 text-[12px] font-medium">User Website Link</div>
                  <div className="mt-1 font-semibold text-[#246BFD] break-all">{userSiteUrl}</div>
                </div>
                <div className="rounded-[12px] bg-[#F4F7FC] p-3.5">
                  <div className="text-slate-400 text-[12px] font-medium">Admin Panel Link</div>
                  <div className="mt-1 font-semibold text-[#0A2D7C] break-all">{adminSiteUrl}</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                type="button"
                onClick={() => setTab('deposits')}
                className="bg-white rounded-[16px] p-4 shadow-card-soft text-left hover:bg-slate-50 cursor-pointer"
              >
                <ArrowDownCircle className="w-5 h-5 text-[#246BFD] mb-2" />
                <div className="text-[14px] font-bold text-slate-900">Approve Deposit</div>
                <div className="text-[12px] text-slate-400">Add or reject</div>
              </button>
              <button
                type="button"
                onClick={() => setTab('withdrawals')}
                className="bg-white rounded-[16px] p-4 shadow-card-soft text-left hover:bg-slate-50 cursor-pointer"
              >
                <ArrowUpCircle className="w-5 h-5 text-[#14B473] mb-2" />
                <div className="text-[14px] font-bold text-slate-900">Manage Withdraw</div>
                <div className="text-[12px] text-slate-400">Approve or reject</div>
              </button>
              <button
                type="button"
                onClick={() => setTab('users')}
                className="bg-white rounded-[16px] p-4 shadow-card-soft text-left hover:bg-slate-50 cursor-pointer"
              >
                <Users className="w-5 h-5 text-[#8B3DFF] mb-2" />
                <div className="text-[14px] font-bold text-slate-900">Users &amp; Balance</div>
                <div className="text-[12px] text-slate-400">Add, cut &amp; visit</div>
              </button>
              <button
                type="button"
                onClick={() => setTab('methods')}
                className="bg-white rounded-[16px] p-4 shadow-card-soft text-left hover:bg-slate-50 cursor-pointer"
              >
                <Wallet className="w-5 h-5 text-[#E9234B] mb-2" />
                <div className="text-[14px] font-bold text-slate-900">Deposit Number</div>
                <div className="text-[12px] text-slate-400">Edit accounts</div>
              </button>
            </div>
          </div>
        )}

        {/* Deposits Tab */}
        {tab === 'deposits' && (
          <div className="space-y-4">
            <h1 className="text-[22px] font-extrabold text-slate-900">Deposit Requests</h1>
            {depositRequests.length === 0 ? (
              <div className="bg-white rounded-[20px] p-10 text-center shadow-card-soft text-slate-500 text-[14px]">
                No deposit requests yet. Requests submitted on the Recharge page will appear here.
              </div>
            ) : (
              <div className="space-y-3">
                {depositRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-[18px] p-4 sm:p-5 shadow-card-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[15.5px] font-bold text-slate-900">
                          {req.userPhone}
                        </span>
                        <span
                          className={`text-[12px] font-semibold ${
                            req.status === 'Approved'
                              ? 'text-[#14B473]'
                              : req.status === 'Rejected'
                                ? 'text-rose-600'
                                : 'text-amber-600'
                          }`}
                        >
                          · {req.status}
                        </span>
                      </div>
                      <div className="text-[13px] text-slate-500 mt-1">
                        {req.method}
                        {req.trxId ? ` · Trx: ${req.trxId}` : ''} · {req.createdAt}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 justify-between sm:justify-end">
                      <span className="text-[19px] font-extrabold text-[#246BFD] tabular-nums">
                        ৳{req.amount.toFixed(2)}
                      </span>
                      {req.status === 'Pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onApproveDeposit(req.id);
                              notify(`Deposit ৳${req.amount.toFixed(2)} approved & added!`);
                            }}
                            className="inline-flex items-center gap-1 px-3.5 h-9 rounded-[10px] bg-[#14B473] hover:bg-[#109D63] text-white text-[13px] font-semibold cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>Add</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRejectDeposit(req.id);
                              notify(`Deposit request rejected.`);
                            }}
                            className="inline-flex items-center gap-1 px-3.5 h-9 rounded-[10px] bg-rose-50 hover:bg-rose-100 text-rose-600 text-[13px] font-semibold cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Withdrawals Tab */}
        {tab === 'withdrawals' && (
          <div className="space-y-4">
            <h1 className="text-[22px] font-extrabold text-slate-900">Withdrawal Requests</h1>
            {withdrawRequests.length === 0 ? (
              <div className="bg-white rounded-[20px] p-10 text-center shadow-card-soft text-slate-500 text-[14px]">
                No withdrawal requests yet.
              </div>
            ) : (
              <div className="space-y-3">
                {withdrawRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-[18px] p-4 sm:p-5 shadow-card-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[15.5px] font-bold text-slate-900">
                          {req.userPhone}
                        </span>
                        <span
                          className={`text-[12px] font-semibold ${
                            req.status === 'Approved'
                              ? 'text-[#14B473]'
                              : req.status === 'Rejected'
                                ? 'text-rose-600'
                                : 'text-amber-600'
                          }`}
                        >
                          · {req.status}
                        </span>
                      </div>
                      <div className="text-[13px] text-slate-500 mt-1 break-all">
                        {req.method} · {req.account} · {req.createdAt}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 justify-between sm:justify-end">
                      <span className="text-[19px] font-extrabold text-slate-900 tabular-nums">
                        ৳{req.amount.toFixed(2)}
                      </span>
                      {req.status === 'Pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onApproveWithdraw(req.id);
                              notify(`Withdrawal ৳${req.amount.toFixed(2)} approved!`);
                            }}
                            className="inline-flex items-center gap-1 px-3.5 h-9 rounded-[10px] bg-[#14B473] hover:bg-[#109D63] text-white text-[13px] font-semibold cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRejectWithdraw(req.id);
                              notify(`Withdrawal rejected & refunded.`);
                            }}
                            className="inline-flex items-center gap-1 px-3.5 h-9 rounded-[10px] bg-rose-50 hover:bg-rose-100 text-rose-600 text-[13px] font-semibold cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="text-[22px] font-extrabold text-slate-900">User List</h1>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search phone, ID or code..."
                  className="w-full h-10 rounded-[12px] bg-white pl-10 pr-4 text-[13.5px] shadow-card-soft outline-none focus:ring-2 focus:ring-[#246BFD]/30"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <div
                  key={user.userId}
                  className="bg-white rounded-[18px] p-4 sm:p-5 shadow-card-soft flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-[16px] font-bold text-slate-900">{user.phone}</div>
                    <div className="text-[12.5px] text-slate-500 mt-0.5 tabular-nums">
                      ID: {user.userId} · Code: {user.inviteCode} · Active Plans:{' '}
                      {user.activeInvestments.length}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 justify-between md:justify-end">
                    <div className="text-[19px] font-extrabold text-[#246BFD] tabular-nums mr-1">
                      ৳{user.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAdjustAmount('');
                        setAdjustNote('');
                        setBalanceModal({ user, mode: 'add' });
                      }}
                      className="inline-flex items-center gap-1 px-3 h-9 rounded-[10px] bg-[#14B473] hover:bg-[#109D63] text-white text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAdjustAmount('');
                        setAdjustNote('');
                        setBalanceModal({ user, mode: 'cut' });
                      }}
                      className="inline-flex items-center gap-1 px-3 h-9 rounded-[10px] bg-rose-50 hover:bg-rose-100 text-rose-600 text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Minus className="w-3.5 h-3.5" />
                      <span>Cut</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onVisitUser(user.userId)}
                      title="Visit user account"
                      className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Visit Account</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer Service Live Chat Tab */}
        {tab === 'support' && (() => {
          const allUserIds = Array.from(
            new Set([
              ...chatMessages.map((m) => m.userId),
              ...users.map((u) => u.userId),
            ])
          );

          const sortedThreads = allUserIds
            .map((uid) => {
              const u = users.find((item) => item.userId === uid);
              const userMsgs = chatMessages.filter((m) => m.userId === uid);
              const lastMsg = userMsgs[userMsgs.length - 1];
              const lastUserMsgCount = userMsgs.filter((m) => m.sender === 'user').length;
              return {
                uid,
                user: u,
                phone: u?.phone || lastMsg?.userPhone || `ID ${uid}`,
                msgCount: userMsgs.length,
                lastUserMsgCount,
                lastMsg,
                lastIndex: chatMessages.reduce((acc, m, i) => (m.userId === uid ? i : acc), -1),
              };
            })
            .filter((t) => {
              const q = chatSearch.trim().toLowerCase();
              if (!q) return true;
              return (
                t.phone.toLowerCase().includes(q) ||
                t.uid.toLowerCase().includes(q) ||
                (t.user?.bankCard?.accountNumber || '').toLowerCase().includes(q)
              );
            })
            .sort((a, b) => b.lastIndex - a.lastIndex);

          const activeChatId =
            selectedChatUserId && allUserIds.includes(selectedChatUserId)
              ? selectedChatUserId
              : sortedThreads[0]?.uid || allUserIds[0] || '';
          const threadMessages = chatMessages.filter((m) => m.userId === activeChatId);
          const activeChatUser = users.find((u) => u.userId === activeChatId);

          return (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-[22px] font-extrabold text-slate-900">
                    Customer Service Messages
                  </h1>
                  <p className="text-[13px] text-slate-500">
                    Select any user account number to reply or click the visit icon to open their ID.
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    placeholder="Search account or ID..."
                    className="w-full h-10 rounded-[12px] bg-white pl-10 pr-3.5 text-[13.5px] shadow-card-soft outline-none focus:ring-2 focus:ring-[#246BFD]/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 bg-white rounded-[20px] p-3 shadow-card-soft space-y-1.5 max-h-[560px] overflow-y-auto">
                  {sortedThreads.length === 0 ? (
                    <div className="p-6 text-center text-[13px] text-slate-400">
                      No users found.
                    </div>
                  ) : (
                    sortedThreads.map((thread) => {
                      const selected = activeChatId === thread.uid;
                      return (
                        <div
                          key={thread.uid}
                          className={`flex items-center gap-2 rounded-[14px] p-2.5 transition-colors ${
                            selected ? 'bg-[#EFF6FF] ring-1 ring-[#246BFD]/25' : 'hover:bg-slate-50'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedChatUserId(thread.uid)}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-[13.5px] font-bold truncate ${selected ? 'text-[#246BFD]' : 'text-slate-900'}`}>
                                {thread.phone}
                              </span>
                              {thread.lastUserMsgCount > 0 && (
                                <span className="text-[10.5px] font-bold px-1.5 py-0.5 rounded-full bg-[#246BFD] text-white tabular-nums shrink-0">
                                  {thread.lastUserMsgCount}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500 mt-0.5 tabular-nums">
                              ID: {thread.uid}
                            </div>
                            <div className="text-[11.5px] text-slate-400 truncate mt-0.5">
                              {thread.lastMsg ? thread.lastMsg.text : 'No messages yet'}
                            </div>
                          </button>

                          {thread.user && (
                            <button
                              type="button"
                              onClick={() => onVisitUser(thread.uid)}
                              title={`Visit ${thread.phone} (ID: ${thread.uid})`}
                              aria-label={`Visit user ${thread.uid}`}
                              className="w-9 h-9 rounded-[10px] bg-white hover:bg-[#246BFD] text-[#246BFD] hover:text-white border border-slate-200/80 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="md:col-span-8 bg-white rounded-[20px] shadow-card-soft flex flex-col h-[560px] overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold text-slate-900 truncate">
                        {activeChatUser?.phone || (activeChatId ? `ID ${activeChatId}` : 'Select a user')}
                      </div>
                      <div className="text-[11.5px] text-slate-500 flex items-center gap-2 flex-wrap tabular-nums mt-0.5">
                        {activeChatId && <span>ID: {activeChatId}</span>}
                        {activeChatUser && <span>· Balance: ৳{activeChatUser.balance.toFixed(2)}</span>}
                        {activeChatUser?.bankCard && (
                          <span>
                            · {activeChatUser.bankCard.method}: {activeChatUser.bankCard.accountNumber}
                          </span>
                        )}
                      </div>
                    </div>

                    {activeChatUser && (
                      <button
                        type="button"
                        onClick={() => onVisitUser(activeChatUser.userId)}
                        title="Visit user account"
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-[10px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[12.5px] font-semibold whitespace-nowrap cursor-pointer shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Visit User ID</span>
                      </button>
                    )}
                  </div>

                  <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#F8FAFC]">
                    {!activeChatId ? (
                      <div className="h-full flex items-center justify-center text-[13.5px] text-slate-400">
                        Select a user account to view messages.
                      </div>
                    ) : threadMessages.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-[13.5px] text-slate-400">
                        No messages from this user yet.
                      </div>
                    ) : (
                      threadMessages.map((msg) => {
                        const isAdmin = msg.sender === 'admin';
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[82%] rounded-[16px] px-4 py-2.5 text-[13.5px] ${
                                isAdmin
                                  ? 'bg-[#246BFD] text-white rounded-br-[4px]'
                                  : 'bg-white text-slate-800 border border-slate-100 rounded-bl-[4px]'
                              }`}
                            >
                              {msg.text}
                            </div>
                            <span className="mt-1 text-[10.5px] text-slate-400 px-1">
                              {isAdmin ? 'Admin' : activeChatUser?.phone || msg.userPhone} · {msg.createdAt}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const cleaned = replyText.trim();
                      if (!cleaned || !activeChatId) return;
                      onAdminReply(activeChatId, cleaned);
                      setReplyText('');
                      notify('Reply sent to user!');
                    }}
                    className="p-3 border-t border-slate-100 bg-white flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply to the user..."
                      className="flex-1 h-11 rounded-[12px] bg-[#F3F6FA] px-4 text-[14px] outline-none focus:ring-2 focus:ring-[#246BFD]/30"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim() || !activeChatId}
                      className="px-4 h-11 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] disabled:bg-slate-200 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Reply</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Deposit Numbers Tab */}
        {tab === 'methods' && (
          <div className="space-y-4">
            <h1 className="text-[22px] font-extrabold text-slate-900">Change Deposit Numbers</h1>
            <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-4">
              {draftMethods.map((method, idx) => (
                <div
                  key={method.id}
                  className="rounded-[14px] bg-[#F6F8FC] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={method.name}
                      onChange={(e) => {
                        const next = [...draftMethods];
                        next[idx] = { ...method, name: e.target.value };
                        setDraftMethods(next);
                      }}
                      className="font-bold text-[15px] text-slate-900 bg-transparent border-b border-transparent focus:border-[#246BFD] outline-none"
                    />
                    <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={method.enabled}
                        onChange={(e) => {
                          const next = [...draftMethods];
                          next[idx] = { ...method, enabled: e.target.checked };
                          setDraftMethods(next);
                        }}
                        className="accent-[#246BFD] w-4 h-4"
                      />
                      <span>Active</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-[12px] text-slate-500 mb-1">
                      {method.label}
                    </label>
                    <input
                      type="text"
                      value={method.number}
                      onChange={(e) => {
                        const next = [...draftMethods];
                        next[idx] = { ...method, number: e.target.value };
                        setDraftMethods(next);
                      }}
                      placeholder="Enter wallet address or mobile number"
                      className="w-full h-11 rounded-[10px] bg-white border border-slate-200 px-3.5 text-[14px] text-slate-900 outline-none focus:border-[#246BFD]"
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  onSaveDepositMethods(draftMethods);
                  notify('Deposit numbers updated successfully!');
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 h-11 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[14px] font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Deposit Numbers</span>
              </button>
            </div>
          </div>
        )}

        {/* Home Page Banners Tab */}
        {tab === 'banners' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h1 className="text-[22px] font-extrabold text-slate-900">Home Page Banners</h1>
                <p className="text-[13px] text-slate-500">
                  Change the auto-sliding banners displayed behind the top balance area.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraftBanners((prev) => [
                    ...prev,
                    {
                      id: `banner-${Date.now()}`,
                      src: '',
                      alt: `Banner ${prev.length + 1}`,
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-[12px] bg-[#EFF6FF] hover:bg-blue-100 text-[#246BFD] text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Banner</span>
              </button>
            </div>

            <div className="space-y-4">
              {draftBanners.map((banner, idx) => (
                <div
                  key={banner.id}
                  className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold text-slate-900">
                      Banner Slide #{idx + 1}
                    </span>
                    <button
                      type="button"
                      disabled={draftBanners.length <= 1}
                      onClick={() =>
                        setDraftBanners((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Delete banner"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-rose-600 hover:bg-rose-50 disabled:opacity-40 text-[12px] font-semibold cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="w-full h-36 sm:h-44 rounded-[14px] overflow-hidden bg-[#0A2D7C] relative">
                    {banner.src ? (
                      <img
                        src={banner.src}
                        alt={banner.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/60 text-[13px]">
                        Preview unavailable — add image URL or upload file
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] text-slate-500 mb-1">Image URL</label>
                      <input
                        type="text"
                        value={banner.src}
                        onChange={(e) => {
                          const next = [...draftBanners];
                          next[idx] = { ...banner, src: e.target.value };
                          setDraftBanners(next);
                        }}
                        placeholder="https://... or /src/assets/..."
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] text-slate-500 mb-1">Description</label>
                      <input
                        type="text"
                        value={banner.alt}
                        onChange={(e) => {
                          const next = [...draftBanners];
                          next[idx] = { ...banner, alt: e.target.value };
                          setDraftBanners(next);
                        }}
                        placeholder="Banner title"
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] outline-none"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12.5px] font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image from Device</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleBannerUpload(idx, e.target.files?.[0])}
                    />
                  </label>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const cleaned = draftBanners.filter((b) => b.src.trim().length > 0);
                  if (cleaned.length === 0) return;
                  onSaveBanners(cleaned);
                  setDraftBanners(cleaned);
                  notify('Home page banners updated!');
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 h-11 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[14px] font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Banners</span>
              </button>
            </div>
          </div>
        )}

        {/* Plans Tab */}
        {tab === 'plans' && (
          <div className="space-y-4">
            <h1 className="text-[22px] font-extrabold text-slate-900">Investment Plans Control</h1>
            <div className="space-y-3">
              {draftPlans.map((plan, idx) => (
                <div
                  key={plan.id}
                  className="bg-white rounded-[18px] p-5 shadow-card-soft space-y-3"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-[11.5px] text-slate-400 mb-1">VIP</label>
                      <input
                        type="text"
                        value={plan.vip}
                        onChange={(e) => {
                          const next = [...draftPlans];
                          next[idx] = { ...plan, vip: e.target.value };
                          setDraftPlans(next);
                        }}
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] font-semibold outline-none"
                      />
                    </div>
                    <div className="col-span-1 sm:col-span-2">
                      <label className="block text-[11.5px] text-slate-400 mb-1">Plan Name</label>
                      <input
                        type="text"
                        value={plan.name}
                        onChange={(e) => {
                          const next = [...draftPlans];
                          next[idx] = { ...plan, name: e.target.value };
                          setDraftPlans(next);
                        }}
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] font-semibold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] text-slate-400 mb-1">Price (৳)</label>
                      <input
                        type="number"
                        value={plan.price}
                        onChange={(e) => {
                          const next = [...draftPlans];
                          next[idx] = { ...plan, price: Number(e.target.value) };
                          setDraftPlans(next);
                        }}
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] font-semibold tabular-nums outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] text-slate-400 mb-1">Daily (৳)</label>
                      <input
                        type="number"
                        value={plan.dailyIncome}
                        onChange={(e) => {
                          const next = [...draftPlans];
                          next[idx] = { ...plan, dailyIncome: Number(e.target.value) };
                          setDraftPlans(next);
                        }}
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] font-semibold tabular-nums outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 max-w-sm">
                    <div>
                      <label className="block text-[11.5px] text-slate-400 mb-1">Total Revenue (৳)</label>
                      <input
                        type="number"
                        value={plan.totalRevenue}
                        onChange={(e) => {
                          const next = [...draftPlans];
                          next[idx] = { ...plan, totalRevenue: Number(e.target.value) };
                          setDraftPlans(next);
                        }}
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] font-semibold tabular-nums outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] text-slate-400 mb-1">Cycle (Days)</label>
                      <input
                        type="number"
                        value={plan.cycleDays}
                        onChange={(e) => {
                          const next = [...draftPlans];
                          next[idx] = { ...plan, cycleDays: Number(e.target.value) };
                          setDraftPlans(next);
                        }}
                        className="w-full h-10 rounded-[10px] bg-[#F4F7FC] px-3 text-[13.5px] font-semibold tabular-nums outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  onSavePlans(draftPlans);
                  notify('Investment plans updated!');
                }}
                className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[14px] font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save All Plans</span>
              </button>
            </div>
          </div>
        )}

        {/* A-Z Settings Tab */}
        {tab === 'settings' && (
          <div className="space-y-4">
            <h1 className="text-[22px] font-extrabold text-slate-900">A-to-Z Site Settings</h1>
            <div className="bg-white rounded-[20px] p-5 shadow-card-soft space-y-4 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                    Minimum Deposit (৳)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.minDeposit}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, minDeposit: Number(e.target.value) })
                    }
                    className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                    Minimum Withdraw (৳)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.minWithdraw}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, minWithdraw: Number(e.target.value) })
                    }
                    className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] tabular-nums outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                    Level 1 (%)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.level1Rate}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, level1Rate: Number(e.target.value) })
                    }
                    className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                    Level 2 (%)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.level2Rate}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, level2Rate: Number(e.target.value) })
                    }
                    className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                    Level 3 (%)
                  </label>
                  <input
                    type="number"
                    value={draftSettings.level3Rate}
                    onChange={(e) =>
                      setDraftSettings({ ...draftSettings, level3Rate: Number(e.target.value) })
                    }
                    className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] tabular-nums outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                  Telegram Channel Link
                </label>
                <input
                  type="text"
                  value={draftSettings.telegramLink}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, telegramLink: e.target.value })
                  }
                  className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] outline-none"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                  Site Notice
                </label>
                <input
                  type="text"
                  value={draftSettings.siteNotice}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, siteNotice: e.target.value })
                  }
                  className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] outline-none"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                  Support Desk Note
                </label>
                <input
                  type="text"
                  value={draftSettings.supportNote}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, supportNote: e.target.value })
                  }
                  className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onSaveSettings(draftSettings);
                  notify('All settings saved!');
                }}
                className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] text-white text-[14px] font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Settings</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Balance Add / Cut Modal */}
      {balanceModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-[24px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-slate-900">
                {balanceModal.mode === 'add' ? 'Add Balance' : 'Cut Balance'}
              </h3>
              <button
                type="button"
                onClick={() => setBalanceModal(null)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-[12px] bg-[#F4F7FC] p-3 text-[13px]">
              <div className="font-bold text-slate-900">{balanceModal.user.phone}</div>
              <div className="text-slate-500 tabular-nums">
                Current Balance: ৳{balanceModal.user.balance.toFixed(2)}
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                Amount (৳)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[15px] tabular-nums outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-slate-500 mb-1">
                Note (Optional)
              </label>
              <input
                type="text"
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                placeholder="e.g. Manual adjustment"
                className="w-full h-11 rounded-[10px] bg-[#F4F7FC] px-3.5 text-[14px] outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmBalance}
              className={`w-full h-11 rounded-[12px] text-white font-semibold cursor-pointer ${
                balanceModal.mode === 'add'
                  ? 'bg-[#14B473] hover:bg-[#109D63]'
                  : 'bg-[#E9234B] hover:bg-[#D11D41]'
              }`}
            >
              {balanceModal.mode === 'add' ? 'Confirm Add Balance' : 'Confirm Cut Balance'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
