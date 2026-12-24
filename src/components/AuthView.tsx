import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';

interface AuthViewProps {
  onAuth: (mode: 'signin' | 'signup', phone: string, password: string, inviteCode?: string) => Promise<void>;
  onBack?: () => void;
}

export function AuthView({ onAuth, onBack }: AuthViewProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      setInviteCode(ref.toUpperCase());
      setMode('signup');
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 7) {
      setError('Please enter a valid mobile number.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onAuth(mode, cleaned, password, inviteCode.trim().toUpperCase() || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to continue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#3A7BF8] flex flex-col">
      <div className="relative bg-gradient-to-b from-[#3E7FFA] to-[#3474F4] text-white px-7 pt-10 pb-16 sm:pt-14 sm:pb-20">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to dashboard"
            className="absolute left-5 top-6 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
        )}

        <div className="max-w-md mx-auto w-full">
          <div className="flex flex-col items-center justify-center gap-2.5 mb-8 sm:mb-10">
            <div className="w-[62px] h-[62px] rounded-full bg-white p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.18)] flex items-center justify-center overflow-hidden">
              <img
                src="/src/assets/images/shiprocket_logo_1798141920434.jpg"
                alt="shiprocket logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain rounded-full"
              />
            </div>
            <div className="text-center text-[32px] sm:text-[36px] font-bold tracking-[-0.03em] leading-none">
              shiprocket
            </div>
          </div>
          <h1 className="text-[32px] sm:text-[36px] font-bold tracking-tight leading-tight">
            Hello !
          </h1>
          <p className="mt-1.5 text-[18px] font-medium text-white/95">
            {mode === 'signup' ? 'Create your account' : 'Welcome back'}
          </p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-t-[28px] -mt-6 px-6 pt-6 pb-10 flex flex-col shadow-[0_-8px_30px_rgba(15,23,42,0.08)]">
        <div className="max-w-md mx-auto w-full">
          <div className="grid grid-cols-2 border-b border-slate-200 mb-8">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`relative pb-3.5 text-[19px] font-semibold transition-colors cursor-pointer ${
                mode === 'signin' ? 'text-[#3A7BF8]' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign In
              {mode === 'signin' && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[72px] h-[3px] rounded-full bg-[#3A7BF8]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`relative pb-3.5 text-[19px] font-semibold transition-colors cursor-pointer ${
                mode === 'signup' ? 'text-[#3A7BF8]' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign Up
              {mode === 'signup' && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[72px] h-[3px] rounded-full bg-[#3A7BF8]" />
              )}
            </button>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
            <div>
              <label
                htmlFor="auth-phone"
                className="block text-[14px] font-medium text-slate-400 mb-2.5"
              >
                Mobile Number
              </label>
              <div className="flex items-center gap-3 border-b border-slate-200 focus-within:border-[#3A7BF8] pb-2.5 transition-colors">
                <span className="text-[15px] font-semibold text-[#3A7BF8] shrink-0 select-none">
                  +880
                </span>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your mobile number"
                  className="w-full text-[15px] text-slate-900 placeholder:text-slate-400 bg-transparent outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[14px] font-medium text-slate-400 mb-2.5"
              >
                Password
              </label>
              <div className="flex items-center gap-2 border-b border-slate-200 focus-within:border-[#3A7BF8] pb-2.5 transition-colors">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full text-[15px] text-slate-900 placeholder:text-slate-400 bg-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <>
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-[14px] font-medium text-slate-400 mb-2.5"
                  >
                    Confirm Password
                  </label>
                  <div className="flex items-center border-b border-slate-200 focus-within:border-[#3A7BF8] pb-2.5 transition-colors">
                    <input
                      id="auth-confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full text-[15px] text-slate-900 placeholder:text-slate-400 bg-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-invite"
                    className="block text-[14px] font-medium text-slate-400 mb-2.5"
                  >
                    Invitation Code (Optional)
                  </label>
                  <div className="flex items-center border-b border-slate-200 focus-within:border-[#3A7BF8] pb-2.5 transition-colors">
                    <input
                      id="auth-invite"
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="Enter invitation code"
                      className="w-full text-[15px] text-slate-900 placeholder:text-slate-400 bg-transparent outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {error && (
              <p className="text-[13px] font-medium text-rose-600 bg-rose-50 px-3.5 py-2 rounded-lg">
                {error}
              </p>
            )}

            <div className="pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-[50px] rounded-[12px] bg-[#3E7BFA] hover:bg-[#2F6CEE] disabled:opacity-60 active:scale-[0.99] text-white text-[17px] font-semibold transition-all shadow-[0_8px_20px_rgba(62,123,250,0.28)] cursor-pointer"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Login'
                    : 'Register (+৳200 Bonus)'}
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-[12px] text-slate-400">
            New accounts automatically receive ৳200 registration bonus
          </p>
        </div>
      </div>
    </div>
  );
}
