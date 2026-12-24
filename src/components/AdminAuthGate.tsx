import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';

interface AdminAuthGateProps {
  configured: boolean;
  envOverride: boolean;
  supabaseConnected: boolean;
  supabaseError: string | null;
  onLogin: (password: string) => Promise<void>;
  onSetup: (password: string) => Promise<void>;
  onOpenUserSite: () => void;
}

export function AdminAuthGate({
  configured,
  envOverride,
  supabaseConnected,
  supabaseError,
  onLogin,
  onSetup,
  onOpenUserSite,
}: AdminAuthGateProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSetupMode = !configured && !envOverride;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < (isSetupMode ? 6 : 1)) {
      setError(isSetupMode ? 'Admin password must be at least 6 characters.' : 'Please enter the admin password.');
      return;
    }
    if (isSetupMode && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (isSetupMode) {
        await onSetup(password);
      } else {
        await onLogin(password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[26px] shadow-[0_18px_50px_rgba(10,45,124,0.12)] overflow-hidden">
        <div className="bg-gradient-to-br from-[#0A2D7C] to-[#246BFD] text-white px-7 py-8 text-center">
          <div className="w-14 h-14 rounded-[16px] bg-white/15 mx-auto flex items-center justify-center mb-3.5">
            {isSetupMode ? <ShieldCheck className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
          </div>
          <h1 className="text-[22px] font-extrabold tracking-tight">
            {isSetupMode ? 'Create Admin Password' : 'Admin Panel Login'}
          </h1>
          <p className="text-[13px] text-white/85 mt-1">
            {isSetupMode
              ? 'First-time setup: set a strong password to lock /admin.'
              : 'Enter your admin password to access the control panel.'}
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6 sm:p-7 space-y-5">
          {supabaseError && (
            <div className="rounded-[12px] bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-[12.5px] text-amber-800">
              {supabaseError}
            </div>
          )}

          <div>
            <label htmlFor="admin-password" className="block text-[13px] font-semibold text-slate-600 mb-1.5">
              {isSetupMode ? 'New Admin Password' : 'Admin Password'}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetupMode ? 'Minimum 6 characters' : 'Enter admin password'}
                autoFocus
                className="w-full h-12 rounded-[12px] bg-[#F4F7FC] border border-slate-200 px-4 pr-11 text-[14.5px] text-slate-900 outline-none focus:border-[#246BFD] focus:bg-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {isSetupMode && (
            <div>
              <label htmlFor="admin-confirm-password" className="block text-[13px] font-semibold text-slate-600 mb-1.5">
                Confirm Admin Password
              </label>
              <input
                id="admin-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter admin password"
                className="w-full h-12 rounded-[12px] bg-[#F4F7FC] border border-slate-200 px-4 text-[14.5px] text-slate-900 outline-none focus:border-[#246BFD] focus:bg-white transition-colors"
              />
            </div>
          )}

          {error && (
            <div className="rounded-[10px] bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] disabled:opacity-60 text-white text-[15px] font-bold shadow-[0_8px_20px_rgba(36,107,253,0.28)] cursor-pointer transition-all"
          >
            {submitting
              ? 'Verifying...'
              : isSetupMode
                ? 'Set Password & Enter Admin'
                : 'Unlock Admin Panel'}
          </button>

          <div className="pt-2 flex items-center justify-between text-[12.5px] text-slate-400">
            <span>{supabaseConnected ? 'Supabase Connected' : 'Local Server Sync'}</span>
            <button
              type="button"
              onClick={onOpenUserSite}
              className="inline-flex items-center gap-1 text-[#246BFD] font-semibold hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>User Site</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
