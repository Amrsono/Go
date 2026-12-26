import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  Sparkles,
  Flame,
  LogOut,
  Eye,
  ShieldCheck,
  ArrowLeft,
  ChevronDown,
  Presentation,
  FileSpreadsheet,
  Lock,
  GitBranch,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { computeProjectMetrics, normalizeExternalUrl } from '../services/launchStore';
import { exportProjectPptx, exportProjectExcel } from '../services/reportExporter';

export default function Header({
  state,
  projects = {},
  activeProjectId = null,
  onSelectProject,
  onBackToPortfolio,
  activeTab,
  setActiveTab,
  authSession,
  viewOnly = false,
  isolatedPreview = false,
  onLogout
}) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef(null);

  const projectList = Object.values(projects || {});
  const isInsideProject = Boolean(activeProjectId && state?.product);

  useEffect(() => {
    const onDocClick = (e) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const calculateTimeLeft = () => {
    const dateStr = state?.product?.launchDate;
    if (!dateStr) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: false };
    }
    const target = new Date(`${dateStr}T00:00:00`).getTime();
    const diff = target - Date.now();
    if (isNaN(diff) || diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
    }
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      isLive: false
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    if (!isInsideProject) return;
    const timer = setInterval(() => setTimeLeft(calculateTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [state?.product?.launchDate, isInsideProject]);

  const metrics = isInsideProject ? computeProjectMetrics(state) : null;

  const triggerLaunchCelebration = () => {
    confetti({ particleCount: 110, spread: 85, origin: { y: 0.6 } });
  };

  return (
    <header className="sticky top-0 z-50 glass-nav border-b border-white/10 px-4 lg:px-6 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
        {/* Left: Brand + Back to Portfolio + Project Switcher */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (isolatedPreview) {
                setActiveTab?.('overview');
              } else {
                onBackToPortfolio?.();
              }
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
            title={isolatedPreview ? 'GO Launch Overview' : 'Back to Portfolio Hub'}
          >
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-indigo-500/60 shadow shadow-indigo-500/20 group-hover:scale-105 transition-transform bg-slate-900 flex items-center justify-center">
              <img
                src="/logo.jpeg"
                alt="GO Logo"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
            <span className="font-heading font-black text-lg text-white tracking-tight hidden sm:inline">
              GO
            </span>
          </button>

          {isInsideProject ? (
            <>
              {!isolatedPreview && (
                <>
                  <button
                    type="button"
                    onClick={onBackToPortfolio}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
                    title="Return to All Projects"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Projects</span>
                  </button>
                  <span className="text-slate-600 text-xs">/</span>
                </>
              )}

              {/* Project Switcher Dropdown */}
              <div className="relative min-w-0" ref={switcherRef}>
                <button
                  type="button"
                  onClick={() => !isolatedPreview && projectList.length > 1 && setSwitcherOpen((prev) => !prev)}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left max-w-[220px] sm:max-w-[280px] transition-all ${
                    isolatedPreview || projectList.length <= 1
                      ? 'bg-slate-900/70 border-white/10 cursor-default'
                      : 'bg-slate-900/80 border-indigo-500/35 hover:border-indigo-400 cursor-pointer'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate leading-tight">
                      {state.product.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate leading-tight">
                      {state.status} · {(state.tdm?.currentPhase || 'funnel').toUpperCase()}
                    </div>
                  </div>
                  {!isolatedPreview && projectList.length > 1 && (
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
                  )}
                </button>

                {switcherOpen && (
                  <div className="absolute left-0 top-full mt-2 w-72 rounded-xl bg-slate-950/98 backdrop-blur-xl border border-white/15 shadow-2xl p-2 z-[70] space-y-1">
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Switch Project Workspace
                    </div>
                    {projectList.map((proj) => {
                      const pm = computeProjectMetrics(proj);
                      const isCurrent = proj.id === activeProjectId;
                      return (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => {
                            setSwitcherOpen(false);
                            onSelectProject?.(proj.id);
                          }}
                          className={`w-full p-2 rounded-lg text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-indigo-500/20 border border-indigo-400/40'
                              : 'hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{proj.product.name}</div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {(proj.tdm?.currentPhase || 'funnel').toUpperCase()} · {proj.status}
                            </div>
                          </div>
                          <span className="text-[11px] font-black text-emerald-400 shrink-0">
                            {pm.overallReadiness}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {(normalizeExternalUrl(state.product.githubUrl) || normalizeExternalUrl(state.product.liveUrl)) && (
                <div className="hidden lg:flex items-center gap-1.5 shrink-0">
                  {normalizeExternalUrl(state.product.githubUrl) && (
                    <a
                      href={normalizeExternalUrl(state.product.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-300 hover:text-white transition-all"
                      title="Open GitHub repository"
                    >
                      <GitBranch className="w-3 h-3" />
                      <span>Repo</span>
                    </a>
                  )}
                  {normalizeExternalUrl(state.product.liveUrl) && (
                    <a
                      href={normalizeExternalUrl(state.product.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-[10px] font-bold text-cyan-200 hover:text-white transition-all"
                      title="Open live website"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Live</span>
                    </a>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-300 px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30">
                PORTFOLIO HUB
              </span>
              <span className="hidden md:inline text-xs text-slate-400">
                {projectList.length} {projectList.length === 1 ? 'Project' : 'Projects'}
              </span>
            </div>
          )}
        </div>

        {/* Center: Compact Project Telemetry (only inside a project) */}
        {isInsideProject && metrics && (
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900/80 border border-white/10">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-[10px] uppercase font-bold text-slate-400">Ready</span>
              <span className="text-xs font-black text-emerald-400">{metrics.overallReadiness}%</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900/80 border border-white/10 text-[11px] font-mono">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              {timeLeft.isLive ? (
                <span className="text-emerald-400 font-bold">LIVE</span>
              ) : (
                <>
                  <span className="text-white font-bold">{timeLeft.days}d</span>:
                  <span className="text-white font-bold">{String(timeLeft.hours).padStart(2, '0')}h</span>:
                  <span className="text-white font-bold">{String(timeLeft.minutes).padStart(2, '0')}m</span>:
                  <span className="text-indigo-400 font-bold">{String(timeLeft.seconds).padStart(2, '0')}s</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Right: Role-aware Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {!viewOnly && isInsideProject && (
            <>
              <button
                type="button"
                onClick={() => exportProjectPptx(state)}
                className="hidden sm:inline-flex btn-secondary text-[11px] px-2.5 py-1.5 text-indigo-300 hover:text-white"
                title="Export this project's report as PowerPoint"
              >
                <Presentation className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden xl:inline">PPTX</span>
              </button>
              <button
                type="button"
                onClick={() => exportProjectExcel(state)}
                className="hidden sm:inline-flex btn-secondary text-[11px] px-2.5 py-1.5 text-emerald-300 hover:text-white"
                title="Export this project's report as Excel"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden xl:inline">Excel</span>
              </button>
              <button
                type="button"
                onClick={triggerLaunchCelebration}
                className="btn-primary text-[11px] px-3 py-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden sm:inline">Launch Blast</span>
              </button>
            </>
          )}

          {viewOnly ? (
            <span className="badge badge-cyan flex items-center gap-1 px-2.5 py-1 text-[10px]">
              {isolatedPreview ? <Lock className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{isolatedPreview ? 'Client Preview' : 'Showcase'}</span>
            </span>
          ) : (
            <span className="hidden xl:inline-flex badge badge-violet items-center gap-1 px-2.5 py-1 text-[10px]">
              <ShieldCheck className="w-3 h-3" />
              <span>{authSession?.username || 'Admin'}</span>
            </span>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="btn-secondary text-[11px] px-2.5 py-1.5"
              title={viewOnly ? 'Exit preview and return to login' : 'Sign out'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{viewOnly ? 'Exit' : 'Logout'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
