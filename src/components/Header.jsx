import React, { useState, useEffect } from 'react';
import { Rocket, ShieldCheck, Clock, Sparkles, Volume2, VolumeX, CheckCircle, Flame, LogOut, Eye } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Header({ state, updateState, activeTab, setActiveTab, authSession, viewOnly = false, onLogout }) {
  const calculateTimeLeft = () => {
    if (!state.product.launchDate) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: false };
    }
    const target = new Date(`${state.product.launchDate}T00:00:00`).getTime();
    const now = Date.now();
    const diff = target - now;
    if (isNaN(diff) || diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds, isLive: false };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);
  const [soundOn, setSoundOn] = useState(true);

  // Dynamic real countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [state.product.launchDate]);

  const triggerLaunchCelebration = () => {
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.6 }
    });
  };

  // Calculate dynamic readiness score
  const completedMilestones = state.tdm.milestones.filter(m => m.status === 'Completed').length;
  const totalMilestones = state.tdm.milestones.length;
  const milestoneScore = Math.round((completedMilestones / totalMilestones) * 30);
  const qaScore = Math.round((state.testing.readinessScore / 100) * 40);
  const studioScore = state.studio.videos.length >= 3 ? 15 : 8;
  const commsScore = state.whatsapp.account.status === 'Connected' ? 15 : 5;
  const overallReadiness = Math.min(100, milestoneScore + qaScore + studioScore + commsScore);

  return (
    <header className="sticky top-0 z-50 glass-nav border-b border-white/10 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: Brand & Product Info */}
        <div className="flex items-center gap-3.5">
          <div className="relative group cursor-pointer" onClick={() => setActiveTab('overview')}>
            <div className="w-11 h-11 rounded-xl overflow-hidden border-2 border-indigo-500/50 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform bg-slate-900 flex items-center justify-center">
              <img 
                src="/logo.jpeg" 
                alt="GO Logo" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'block';
                }}
              />
              <span className="hidden font-black text-xl text-indigo-400">GO</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full" title="System Online"></div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                GO <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold tracking-wider">MASTER</span>
              </h1>
              <span className="badge badge-emerald flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ACTIVE LAUNCH
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium truncate max-w-xs md:max-w-md">
              {state.product.name} — <span className="text-slate-300">{state.product.tagline}</span>
            </p>
          </div>
        </div>

        {/* Center: Launch Readiness Score & Countdown */}
        <div className="flex items-center gap-5">
          {/* Readiness Meter */}
          <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-white/10">
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Launch Readiness</div>
              <div className="text-sm font-black text-emerald-400 flex items-center justify-end gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {overallReadiness}%
              </div>
            </div>
            <div className="w-12 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-white/5">
              <div 
                className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${overallReadiness}%` }}
              ></div>
            </div>
          </div>

          {/* Countdown Clock */}
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 text-xs font-mono">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            {timeLeft.isLive ? (
              <span className="text-emerald-400 font-bold animate-pulse">LAUNCH ACTIVE</span>
            ) : (
              <>
                <span className="text-slate-400">T-MINUS</span>
                <span className="text-white font-bold">{timeLeft.days}d</span>:
                <span className="text-white font-bold">{String(timeLeft.hours).padStart(2, '0')}h</span>:
                <span className="text-white font-bold">{String(timeLeft.minutes).padStart(2, '0')}m</span>:
                <span className="text-indigo-400 font-bold">{String(timeLeft.seconds).padStart(2, '0')}s</span>
              </>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          {viewOnly ? (
            <span className="badge badge-cyan flex items-center gap-1.5 px-3 py-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>Customer View</span>
            </span>
          ) : (
            <>
              <span className="hidden lg:inline-flex badge badge-violet items-center gap-1 px-2.5 py-1">
                <ShieldCheck className="w-3 h-3" />
                <span>{authSession?.username || 'Admin'}</span>
              </span>

              <button 
                onClick={() => setSoundOn(!soundOn)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-colors"
                title={soundOn ? 'Sound FX Enabled' : 'Sound FX Muted'}
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
              </button>

              <button 
                onClick={triggerLaunchCelebration}
                className="btn-primary text-xs px-3.5 py-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Launch Blast</span>
              </button>
            </>
          )}

          {onLogout && (
            <button
              onClick={onLogout}
              className="btn-secondary text-xs px-3 py-2"
              title={viewOnly ? 'Exit preview and return to login' : 'Sign out'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{viewOnly ? 'Exit View' : 'Logout'}</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
