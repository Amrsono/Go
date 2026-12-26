import React from 'react';
import { 
  Rocket, 
  Kanban, 
  Video, 
  Share2, 
  MessageSquare, 
  CheckCircle2, 
  BarChart3, 
  Settings,
  Sparkles,
  Layers,
  AlertTriangle
} from 'lucide-react';

export default function NavigationTabs({ activeTab, setActiveTab, state, viewOnly = false }) {
  // Count active human interventions needed in WhatsApp
  const humanEscalationsCount = (state?.whatsapp?.conversations || []).filter(c => c.requiresHuman).length;
  // Count open defects in Test Nexus
  const openDefectsCount = (state?.testing?.defects || []).filter(d => d.status !== 'Fixed').length;
  const activePhase = (state?.tdm?.phases || []).find(p => p.id === state?.tdm?.currentPhase) || state?.tdm?.phases?.[0];

  const tabs = [
    { 
      id: 'overview', 
      label: 'Launch Command', 
      phase: 'Control',
      icon: Rocket, 
      color: 'from-blue-500 to-indigo-600',
      badge: 'Zero to Hero'
    },
    { 
      id: 'tdm', 
      label: 'Planner & TDM', 
      phase: 'Phase 1',
      icon: Kanban, 
      color: 'from-indigo-500 to-purple-600',
      badge: `${activePhase?.progress ?? 0}%`
    },
    { 
      id: 'visuals', 
      label: 'Visuals Studio (7rakni)', 
      phase: 'Phase 2',
      icon: Video, 
      color: 'from-purple-500 to-pink-600',
      badge: `${state.studio.videos.length} Reels`
    },
    { 
      id: 'social', 
      label: 'Social Engine', 
      phase: 'Phase 3',
      icon: Share2, 
      color: 'from-pink-500 to-rose-600',
      badge: 'Auto-Post'
    },
    { 
      id: 'whatsapp', 
      label: 'WhatsApp CRM & Bot', 
      phase: 'Phase 4',
      icon: MessageSquare, 
      color: 'from-emerald-500 to-teal-600',
      badge: humanEscalationsCount > 0 ? `${humanEscalationsCount} Escalate` : 'Online',
      badgeClass: humanEscalationsCount > 0 ? 'bg-amber-500 text-slate-950 font-black animate-pulse' : 'badge-emerald'
    },
    { 
      id: 'testing', 
      label: 'Test Nexus QA', 
      phase: 'Phase 5',
      icon: CheckCircle2, 
      color: 'from-teal-500 to-cyan-600',
      badge: `${state.testing.readinessScore}% QA`
    },
    { 
      id: 'analytics', 
      label: 'Intelligence', 
      phase: 'Analytics',
      icon: BarChart3, 
      color: 'from-cyan-500 to-blue-600',
      badge: 'Live ROI'
    },
    { 
      id: 'settings', 
      label: 'Project Settings', 
      phase: 'Config',
      icon: Settings, 
      color: 'from-slate-600 to-slate-800',
      badge: null
    }
  ];

  const visibleTabs = viewOnly ? tabs.filter(t => t.id !== 'settings') : tabs;

  return (
    <nav className="w-full bg-slate-950/85 backdrop-blur-md border-b border-white/10 px-4 lg:px-6 py-1.5 sticky top-[57px] z-40 overflow-x-auto no-scrollbar">
      <div className="max-w-7xl mx-auto flex items-center gap-1.5 min-w-max">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r ' + tab.color + ' text-white shadow-lg shadow-indigo-500/25 border border-white/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`} />
              <div className="flex flex-col items-start text-left">
                <span className={`text-[8px] uppercase font-bold tracking-wider leading-none ${
                  isActive ? 'text-white/80' : 'text-slate-500 group-hover:text-slate-400'
                }`}>
                  {tab.phase}
                </span>
                <span className="font-heading font-medium tracking-tight whitespace-nowrap text-[11.5px] leading-tight mt-0.5">{tab.label}</span>
              </div>

              {tab.badge && (
                <span className={`ml-0.5 text-[9.5px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tight ${
                  tab.badgeClass || (isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300 border border-white/5')
                }`}>
                  {tab.badge}
                </span>
              )}

              {isActive && (
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-white rounded-full shadow-sm shadow-white"></span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
