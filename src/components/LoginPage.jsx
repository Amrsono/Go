import React, { useState } from 'react';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Kanban,
  Video,
  Share2,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HelpCircle
} from 'lucide-react';
import { loginAsAdmin } from '../services/authService';

const PROCESS_STEPS = [
  { icon: Kanban, label: '1. Plan & Budget (TDM)', desc: 'POAP roadmap, milestones & financial governance', color: 'text-indigo-400' },
  { icon: Video, label: '2. Visuals Studio (7rakni)', desc: 'AI promo reels, lipsync & motion teasers', color: 'text-purple-400' },
  { icon: Share2, label: '3. Social Engine', desc: 'Hooks, captions & multi-platform schedule', color: 'text-pink-400' },
  { icon: MessageSquare, label: '4. WhatsApp CRM & Bot', desc: 'VIP broadcasts, auto-replies & live desk', color: 'text-emerald-400' },
  { icon: CheckCircle2, label: '5. Test Nexus QA', desc: 'Automated readiness checks & zero blockers', color: 'text-cyan-400' }
];

export default function LoginPage({ onAdminLogin, onViewerLogin, theme = 'dark' }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both your login username and password.');
      return;
    }

    setIsLoading(true);
    try {
      const session = await loginAsAdmin(username.trim(), password);
      onAdminLogin(session);
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      data-theme={theme}
      className={`min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10 theme-container theme-${theme} relative overflow-hidden`}
    >
      {/* Ambient Background Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-cyan-500/15 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-72 h-72 rounded-full bg-purple-500/10 blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side: Brand Story & Zero-to-Hero Blueprint */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-indigo-500/60 shadow-lg shadow-indigo-500/25 bg-slate-900 flex items-center justify-center shrink-0">
              <img
                src="/logo.jpeg"
                alt="GO Logo"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight text-white">GO</h1>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold tracking-wider uppercase">
                  Launch OS
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                All-in-One Autonomous Product Launch Operating System
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Zero-to-Hero Launch Command Center</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tight">
              Plan, Create, Promote &amp; Launch from{' '}
              <span className="gradient-text">Zero to Hero</span>.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Every product launch follows a disciplined 5-phase system uniting delivery planning, AI video production, social scheduling, WhatsApp CRM automation, and launch QA verification.
            </p>
          </div>

          {/* 5-Phase Process Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.label}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-white/8 backdrop-blur-sm"
                >
                  <div className={`p-2 rounded-lg bg-white/5 ${step.color} shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{step.label}</div>
                    <div className="text-[11px] text-slate-400 leading-snug">{step.desc}</div>
                  </div>
                </div>
              );
            })}

            <div className="flex items-start gap-3 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/25 backdrop-blur-sm">
              <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-300 shrink-0">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-cyan-200">Interactive Customer Guide</div>
                <div className="text-[11px] text-cyan-100/75 leading-snug">
                  View-Only mode adds hover bubbles explaining how each phase works.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Card */}
        <div className="lg:col-span-5">
          <div className="glass-panel p-6 sm:p-8 border border-white/15 shadow-2xl space-y-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Workspace Access</span>
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight">Welcome Back</h3>
              <p className="text-xs text-slate-400">
                Sign in with your Admin credentials to manage the launch, or explore the customer preview without logging in.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="login-username" className="text-xs font-semibold text-slate-300 block">
                  Login / Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    className="glass-input text-sm"
                    style={{ paddingLeft: '2.5rem' }}
                    placeholder="Admin"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="text-xs font-semibold text-slate-300 block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="glass-input text-sm"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem' }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary py-3 text-sm font-bold"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Sign In as Admin</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-white/10"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                Or preview without login
              </span>
              <div className="flex-1 h-px bg-white/10"></div>
            </div>

            {/* View-Only Guest / Customer Button */}
            <button
              type="button"
              onClick={onViewerLogin}
              className="w-full group p-4 rounded-xl border border-cyan-500/40 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-purple-500/10 hover:from-cyan-500/20 hover:via-indigo-500/20 hover:to-purple-500/20 hover:border-cyan-400/70 transition-all text-left cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      View Only (Customer Preview)
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 font-bold uppercase">
                        No Login
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      See how we launch from Zero to Hero — read-only with hover process guides.
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-cyan-300 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            <div className="text-center text-[11px] text-slate-500 pt-1">
              Customer Preview disables all editing, sending &amp; export actions.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
