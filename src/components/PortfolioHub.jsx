import React, { useState, useMemo } from 'react';
import {
  LayoutGrid,
  Kanban,
  Table2,
  Plus,
  Search,
  Presentation,
  FileSpreadsheet,
  ArrowRight,
  Trash2,
  Link2,
  Check,
  Flame,
  DollarSign,
  AlertTriangle,
  Eye,
  EyeOff,
  Clock,
  Rocket,
  Video,
  Share2,
  ShieldCheck,
  Settings,
  Database,
  Globe,
  GitBranch,
  ExternalLink
} from 'lucide-react';
import { computeProjectMetrics, buildProjectShareUrl, normalizeExternalUrl } from '../services/launchStore';
import {
  exportProjectPptx,
  exportProjectExcel,
  exportPortfolioPptx,
  exportPortfolioExcel
} from '../services/reportExporter';
import HelpBubble from './HelpBubble';

const PHASES = [
  { id: 'funnel', label: '1. Funnel', color: 'border-slate-500/40', badge: 'badge-cyan' },
  { id: 'analysing', label: '2. Analysing', color: 'border-blue-500/40', badge: 'badge-cyan' },
  { id: 'implementing', label: '3. Implementing', color: 'border-indigo-500/40', badge: 'badge-violet' },
  { id: 'testing', label: '4. Testing', color: 'border-amber-500/40', badge: 'badge-amber' },
  { id: 'launch', label: '5. Launch', color: 'border-emerald-500/40', badge: 'badge-emerald' }
];

const STATUS_BADGES = {
  Active: 'badge-emerald',
  Draft: 'badge-cyan',
  'On Hold': 'badge-amber',
  Launched: 'badge-violet',
  Archived: 'badge-rose'
};

export default function PortfolioHub({
  projects,
  viewOnly = false,
  helpEnabled = false,
  storageMode = 'local',
  onOpenProject,
  onOpenNewProject,
  onDeleteProject,
  onToggleShowcase,
  onChangeStage,
  onOpenGlobalSettings
}) {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'kanban' | 'table'
  const [searchQuery, setSearchQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const projectList = useMemo(() => Object.values(projects || {}), [projects]);

  const enriched = useMemo(
    () =>
      projectList.map((project) => ({
        project,
        metrics: computeProjectMetrics(project)
      })),
    [projectList]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enriched.filter(({ project }) => {
      if (phaseFilter !== 'all' && project.tdm?.currentPhase !== phaseFilter) return false;
      if (statusFilter !== 'all' && project.status !== statusFilter) return false;
      if (q) {
        const hay = `${project.product.name} ${project.product.tagline} ${project.product.owner || ''} ${project.product.githubUrl || ''} ${project.product.liveUrl || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enriched, phaseFilter, statusFilter, searchQuery]);

  // Roll-up Portfolio KPIs
  const portfolioKpis = useMemo(() => {
    if (enriched.length === 0) {
      return {
        totalProjects: 0,
        activeCount: 0,
        avgReadiness: 0,
        totalBudget: 0,
        totalSpent: 0,
        totalRevenue: 0,
        totalBlockers: 0,
        totalEscalations: 0
      };
    }
    const activeCount = enriched.filter((x) => x.project.status === 'Active' || x.project.status === 'Launched').length;
    const totalBudget = enriched.reduce((s, x) => s + x.metrics.totalBudget, 0);
    const totalSpent = enriched.reduce((s, x) => s + x.metrics.spentBudget, 0);
    const totalRevenue = enriched.reduce((s, x) => s + x.metrics.projectedRevenue, 0);
    const avgReadiness = Math.round(enriched.reduce((s, x) => s + x.metrics.overallReadiness, 0) / enriched.length);
    const totalBlockers = enriched.reduce((s, x) => s + x.metrics.blockers, 0);
    const totalEscalations = enriched.reduce((s, x) => s + x.metrics.humanEscalations, 0);
    return {
      totalProjects: enriched.length,
      activeCount,
      avgReadiness,
      totalBudget,
      totalSpent,
      totalRevenue,
      totalBlockers,
      totalEscalations
    };
  }, [enriched]);

  const handleCopyShareLink = (e, project) => {
    e.stopPropagation();
    const url = buildProjectShareUrl(project.shareToken || project.id);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedId(project.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = (e, project) => {
    e.stopPropagation();
    if (viewOnly) return;
    if (window.confirm(`Delete "${project.product.name}" and all of its isolated launch data? This cannot be undone.`)) {
      onDeleteProject(project.id);
    }
  };

  const getPhaseObj = (phaseId) => PHASES.find((p) => p.id === phaseId) || PHASES[0];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Portfolio Hero Bar */}
      <HelpBubble
        enabled={helpEnabled}
        step="Multi-Project Portfolio"
        title="Manage Multiple Product Launches in Parallel"
        message="GO is a multi-tenant Launch Operating System. Every product launch sits in its own isolated workspace with its own milestones, budget, reels, social schedule, WhatsApp CRM, and QA readiness."
        bullets={[
          'Track every project stage across Card Grid, Stage Kanban, or Table views',
          'Open any card to tour that project from Zero to Hero',
          'Admins can pull a single-project report or one consolidated portfolio report'
        ]}
        position="bottom"
        align="center"
      >
        <div className="glass-panel p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-white/10">
          <div className="space-y-1.5">
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                <Rocket className="w-5 h-5 text-indigo-400" />
                {viewOnly ? 'Customer Showcase Portfolio' : 'Multi-Project Launch Hub'}
              </h2>
              <span className={`badge text-[10px] flex items-center gap-1 ${storageMode === 'vercel-kv' ? 'badge-emerald' : 'badge-amber'}`}>
                <Database className="w-3 h-3" />
                {storageMode === 'vercel-kv' ? 'Vercel KV Synced' : 'Local Cache Mode'}
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl">
              {viewOnly
                ? 'Select any showcase project below to inspect its complete Zero-to-Hero launch roadmap in read-only mode.'
                : 'Launch several products simultaneously with full tenant isolation, per-project share links, and separate or consolidated reporting.'}
            </p>
          </div>

          {!viewOnly && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => exportPortfolioPptx(projectList)}
                disabled={projectList.length === 0}
                className="btn-secondary text-xs px-3 py-2 text-indigo-300 hover:text-white"
                title="Download consolidated PPTX covering all projects"
              >
                <Presentation className="w-4 h-4 text-indigo-400" />
                All Projects PPTX
              </button>
              <button
                type="button"
                onClick={() => exportPortfolioExcel(projectList)}
                disabled={projectList.length === 0}
                className="btn-secondary text-xs px-3 py-2 text-emerald-300 hover:text-white"
                title="Download consolidated Excel workbook covering all projects"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                All Projects Excel
              </button>
              <button
                type="button"
                onClick={onOpenGlobalSettings}
                className="btn-secondary text-xs px-3 py-2"
                title="Global theme & default API settings"
              >
                <Settings className="w-4 h-4" />
                Global Settings
              </button>
              <button
                type="button"
                onClick={onOpenNewProject}
                className="btn-primary text-xs px-4 py-2"
              >
                <Plus className="w-4 h-4" />
                New Project
              </button>
            </div>
          )}
        </div>
      </HelpBubble>

      {/* Portfolio Roll-Up KPI Strip */}
      <HelpBubble
        enabled={helpEnabled}
        step="Executive Roll-Up"
        title="Cross-Project Health at a Glance"
        message="These KPIs roll up totals and averages across all visible launch projects so leadership spots budget burn, readiness trends, and blockers instantly."
        position="top"
        align="center"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div className="glass-panel p-4">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Projects</div>
            <div className="text-2xl font-black text-white mt-1">{portfolioKpis.totalProjects}</div>
            <div className="text-[11px] text-emerald-400 font-semibold mt-0.5">{portfolioKpis.activeCount} active / launched</div>
          </div>

          <div className="glass-panel p-4">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Avg Readiness</div>
            <div className="text-2xl font-black text-cyan-300 mt-1 flex items-center gap-1.5">
              <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
              {portfolioKpis.avgReadiness}%
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                style={{ width: `${portfolioKpis.avgReadiness}%` }}
              />
            </div>
          </div>

          <div className="glass-panel p-4">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider flex items-center justify-between">
              <span>Total Budget</span>
              <DollarSign className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">${portfolioKpis.totalBudget.toLocaleString()}</div>
            <div className="text-[11px] text-indigo-300 font-semibold mt-0.5">
              Spent: ${portfolioKpis.totalSpent.toLocaleString()}
            </div>
          </div>

          <div className="glass-panel p-4">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Projected Revenue</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">${portfolioKpis.totalRevenue.toLocaleString()}</div>
            <div className="text-[11px] text-emerald-300 font-semibold mt-0.5">
              ROI {portfolioKpis.totalBudget > 0 ? (portfolioKpis.totalRevenue / portfolioKpis.totalBudget).toFixed(1) : '0.0'}x
            </div>
          </div>

          <div className="glass-panel p-4">
            <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider flex items-center justify-between">
              <span>Risks &amp; Desk</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">{portfolioKpis.totalBlockers}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Blockers · {portfolioKpis.totalEscalations} WA Escalations
            </div>
          </div>
        </div>
      </HelpBubble>

      {/* Toolbar: Search, Stage Filters, Status Dropdown & View Switcher */}
      <div className="glass-panel p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              className="glass-input text-xs py-2"
              style={{ paddingLeft: '2.1rem' }}
              placeholder="Search projects or owners..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="glass-input text-xs py-2 bg-slate-900 w-auto min-w-[130px]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="On Hold">On Hold</option>
            <option value="Launched">Launched</option>
            <option value="Archived">Archived</option>
          </select>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setPhaseFilter('all')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-all ${
                phaseFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              All Stages
            </button>
            {PHASES.map((ph) => (
              <button
                key={ph.id}
                type="button"
                onClick={() => setPhaseFilter(phaseFilter === ph.id ? 'all' : ph.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                  phaseFilter === ph.id ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {ph.label}
              </button>
            ))}
          </div>
        </div>

        {/* View Mode Toggle: Card Grid / Stage Kanban / Table */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/80 border border-white/10 self-start lg:self-auto shrink-0">
          {[
            { id: 'grid', label: 'Cards', icon: LayoutGrid },
            { id: 'kanban', label: 'Kanban', icon: Kanban },
            { id: 'table', label: 'Table', icon: Table2 }
          ].map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === mode.id
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="glass-panel p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto">
            <Rocket className="w-7 h-7" />
          </div>
          <h4 className="text-base font-bold text-white">
            {projectList.length === 0 ? 'No projects yet' : 'No matching projects found'}
          </h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {viewOnly
              ? 'No projects are currently marked for the public showcase. Contact Admin for a private preview link.'
              : projectList.length === 0
                ? 'Your workspace is clean and connected to live storage. Create your first real product launch to get started.'
                : 'Adjust your filters or create a new isolated project workspace to begin launching.'}
          </p>
          {!viewOnly && (
            <button type="button" onClick={onOpenNewProject} className="btn-primary text-xs mx-auto">
              <Plus className="w-4 h-4" />
              {projectList.length === 0 ? 'Create Your First Project' : 'Create New Project'}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* VIEW 1: CARD GRID (DEFAULT) */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map(({ project, metrics }) => {
                const ph = getPhaseObj(project.tdm?.currentPhase);
                return (
                  <div
                    key={project.id}
                    onClick={() => onOpenProject(project.id)}
                    className={`glass-card-interactive p-5 flex flex-col justify-between gap-4 cursor-pointer border ${ph.color} group`}
                  >
                    <div className="space-y-3">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl overflow-hidden border border-indigo-500/40 bg-slate-900 shrink-0">
                            <img
                              src={project.product.logo || '/logo.jpeg'}
                              alt={project.product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-heading font-black text-white text-base truncate group-hover:text-indigo-300 transition-colors">
                              {project.product.name}
                            </h3>
                            <p className="text-[11px] text-slate-400 truncate">
                              Owner: {project.product.owner || 'Unassigned'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0" onClick={(e) => !viewOnly && onChangeStage && e.stopPropagation()}>
                          <span className={`badge ${STATUS_BADGES[project.status] || 'badge-cyan'} text-[9px]`}>
                            {project.status}
                          </span>
                          {!viewOnly && onChangeStage ? (
                            <select
                              value={project.tdm?.currentPhase || 'funnel'}
                              onChange={(e) => onChangeStage(project.id, e.target.value)}
                              className="text-[9.5px] font-bold rounded-md bg-slate-900/90 border border-indigo-500/40 text-indigo-200 px-1.5 py-0.5 cursor-pointer hover:border-indigo-400 focus:outline-none"
                              title="Update project stage"
                            >
                              {PHASES.map((p) => (
                                <option key={p.id} value={p.id}>{p.label}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`badge ${ph.badge} text-[9px]`}>{ph.label}</span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-2 min-h-[2rem]">
                        {project.product.tagline}
                      </p>

                      {/* Linked GitHub Repo & Live Web URLs */}
                      {(normalizeExternalUrl(project.product.githubUrl) || normalizeExternalUrl(project.product.liveUrl)) && (
                        <div className="flex flex-wrap items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {normalizeExternalUrl(project.product.githubUrl) && (
                            <a
                              href={normalizeExternalUrl(project.product.githubUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-semibold text-slate-200 hover:text-white transition-colors"
                              title={project.product.githubUrl}
                            >
                              <GitBranch className="w-3 h-3 text-slate-400" />
                              <span>GitHub Repo</span>
                            </a>
                          )}
                          {normalizeExternalUrl(project.product.liveUrl) && (
                            <a
                              href={normalizeExternalUrl(project.product.liveUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-[10px] font-semibold text-cyan-200 hover:text-white transition-colors"
                              title={project.product.liveUrl}
                            >
                              <ExternalLink className="w-3 h-3 text-cyan-300" />
                              <span>Live Site</span>
                            </a>
                          )}
                        </div>
                      )}

                      {/* Readiness Bar */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-400 font-semibold">Launch Readiness</span>
                          <span className="font-black text-emerald-400">{metrics.overallReadiness}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-emerald-400 transition-all duration-500"
                            style={{ width: `${metrics.overallReadiness}%` }}
                          />
                        </div>
                      </div>

                      {/* Mini Stats Grid */}
                      <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/5 text-center">
                        <div className="p-1.5 rounded-lg bg-slate-950/60">
                          <div className="text-[9px] text-slate-400 uppercase">Gates</div>
                          <div className="text-xs font-black text-white">{metrics.completedMilestones}/{metrics.totalMilestones}</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-slate-950/60">
                          <div className="text-[9px] text-slate-400 uppercase flex items-center justify-center gap-0.5"><Video className="w-2.5 h-2.5 text-purple-400" />Reels</div>
                          <div className="text-xs font-black text-purple-300">{metrics.videosCount}</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-slate-950/60">
                          <div className="text-[9px] text-slate-400 uppercase flex items-center justify-center gap-0.5"><Share2 className="w-2.5 h-2.5 text-pink-400" />Posts</div>
                          <div className="text-xs font-black text-pink-300">{metrics.postsCount}</div>
                        </div>
                        <div className="p-1.5 rounded-lg bg-slate-950/60">
                          <div className="text-[9px] text-slate-400 uppercase flex items-center justify-center gap-0.5"><ShieldCheck className="w-2.5 h-2.5 text-cyan-400" />QA</div>
                          <div className="text-xs font-black text-cyan-300">{metrics.qaReadiness}%</div>
                        </div>
                      </div>

                      {/* Budget + Countdown */}
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono">
                          <span className="text-white font-bold">${metrics.spentBudget.toLocaleString()}</span> / ${metrics.totalBudget.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-indigo-300">
                          <Clock className="w-3 h-3" />
                          {metrics.daysToLaunch == null ? 'No date' : (metrics.daysToLaunch <= 0 ? 'Live' : `T-${metrics.daysToLaunch}d`)}
                        </span>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      {!viewOnly ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              exportProjectPptx(project);
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-indigo-500/20 text-slate-300 hover:text-indigo-300 transition-colors cursor-pointer"
                            title="Export this project (PPTX)"
                          >
                            <Presentation className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              exportProjectExcel(project);
                            }}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 transition-colors cursor-pointer"
                            title="Export this project (Excel)"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleCopyShareLink(e, project)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
                            title="Copy isolated customer preview link"
                          >
                            {copiedId === project.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleShowcase(project.id);
                            }}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              project.showInShowcase
                                ? 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30'
                                : 'bg-white/5 text-slate-500 hover:text-slate-200'
                            }`}
                            title={project.showInShowcase ? 'Visible in Public Showcase (click to hide)' : 'Private project (click to show in Public Showcase)'}
                          >
                            {project.showInShowcase ? <Globe className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDelete(e, project)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                            title="Delete project"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                          <Eye className="w-3 h-3" /> Read-Only Tour
                        </span>
                      )}

                      <span className="text-xs font-bold text-indigo-300 group-hover:text-white flex items-center gap-1 shrink-0">
                        Open <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW 2: STAGE KANBAN */}
          {viewMode === 'kanban' && (
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
              {PHASES.map((phase) => {
                const colItems = filtered.filter((x) => (x.project.tdm?.currentPhase || 'funnel') === phase.id);
                return (
                  <div key={phase.id} className={`glass-panel p-3.5 space-y-3 border ${phase.color} min-h-[260px]`}>
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <span className="text-xs font-black text-white uppercase tracking-wide">{phase.label}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-200 font-bold">
                        {colItems.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {colItems.length === 0 ? (
                        <div className="p-4 rounded-xl border border-dashed border-white/10 text-center text-[11px] text-slate-500">
                          No projects
                        </div>
                      ) : (
                        colItems.map(({ project, metrics }) => (
                          <div
                            key={project.id}
                            onClick={() => onOpenProject(project.id)}
                            className="p-3 rounded-xl bg-slate-900/80 border border-white/10 hover:border-indigo-400/60 cursor-pointer space-y-2 transition-all"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white truncate">{project.product.name}</span>
                              <span className={`badge ${STATUS_BADGES[project.status] || 'badge-cyan'} text-[8px] py-0`}>
                                {project.status}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {project.product.owner || 'Unassigned'} · {metrics.daysToLaunch == null ? 'TBD' : `T-${Math.max(0, metrics.daysToLaunch)}d`}
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                                style={{ width: `${metrics.overallReadiness}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-mono">
                              <span className="text-emerald-400 font-bold">{metrics.overallReadiness}% Ready</span>
                              <span className="text-slate-300">${metrics.totalBudget.toLocaleString()}</span>
                            </div>
                            {(normalizeExternalUrl(project.product.githubUrl) || normalizeExternalUrl(project.product.liveUrl)) && (
                              <div className="flex items-center gap-1.5 pt-1 border-t border-white/5" onClick={(e) => e.stopPropagation()}>
                                {normalizeExternalUrl(project.product.githubUrl) && (
                                  <a
                                    href={normalizeExternalUrl(project.product.githubUrl)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[9.5px] font-semibold text-slate-300 hover:text-white"
                                    title={project.product.githubUrl}
                                  >
                                    <GitBranch className="w-2.5 h-2.5" /> Repo
                                  </a>
                                )}
                                {normalizeExternalUrl(project.product.liveUrl) && (
                                  <a
                                    href={normalizeExternalUrl(project.product.liveUrl)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/25 text-[9.5px] font-semibold text-cyan-200 hover:text-white"
                                    title={project.product.liveUrl}
                                  >
                                    <ExternalLink className="w-2.5 h-2.5" /> Live
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW 3: EXECUTIVE TABLE */}
          {viewMode === 'table' && (
            <div className="glass-panel overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-900/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-3">Stage</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Owner</th>
                    <th className="py-3 px-3">Launch</th>
                    <th className="py-3 px-3">Ready %</th>
                    <th className="py-3 px-3">Budget / Spent</th>
                    <th className="py-3 px-3">Proj. Rev</th>
                    <th className="py-3 px-3">QA</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map(({ project, metrics }) => {
                    const ph = getPhaseObj(project.tdm?.currentPhase);
                    return (
                      <tr
                        key={project.id}
                        onClick={() => onOpenProject(project.id)}
                        className="hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4">
                          <div className="font-bold text-white flex items-center gap-2">
                            <span>{project.product.name}</span>
                            {project.showInShowcase && !viewOnly && (
                              <Globe className="w-3 h-3 text-cyan-400" title="Public Showcase" />
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[220px]">{project.product.tagline}</div>
                          {(normalizeExternalUrl(project.product.githubUrl) || normalizeExternalUrl(project.product.liveUrl)) && (
                            <div className="flex items-center gap-2 mt-1" onClick={(e) => e.stopPropagation()}>
                              {normalizeExternalUrl(project.product.githubUrl) && (
                                <a
                                  href={normalizeExternalUrl(project.product.githubUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[10px] text-slate-300 hover:text-white"
                                  title={project.product.githubUrl}
                                >
                                  <GitBranch className="w-2.5 h-2.5" /> Repo
                                </a>
                              )}
                              {normalizeExternalUrl(project.product.liveUrl) && (
                                <a
                                  href={normalizeExternalUrl(project.product.liveUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[10px] text-cyan-300 hover:text-cyan-200"
                                  title={project.product.liveUrl}
                                >
                                  <ExternalLink className="w-2.5 h-2.5" /> Live
                                </a>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3" onClick={(e) => !viewOnly && onChangeStage && e.stopPropagation()}>
                          {!viewOnly && onChangeStage ? (
                            <select
                              value={project.tdm?.currentPhase || 'funnel'}
                              onChange={(e) => onChangeStage(project.id, e.target.value)}
                              className="text-[10px] font-bold rounded-md bg-slate-900 border border-indigo-500/40 text-indigo-200 px-1.5 py-1 cursor-pointer hover:border-indigo-400 focus:outline-none"
                              title="Update project stage"
                            >
                              {PHASES.map((p) => (
                                <option key={p.id} value={p.id}>{p.label}</option>
                              ))}
                            </select>
                          ) : (
                            <span className={`badge ${ph.badge} text-[9px]`}>{ph.label}</span>
                          )}
                        </td>
                        <td className="py-3 px-3"><span className={`badge ${STATUS_BADGES[project.status] || 'badge-cyan'} text-[9px]`}>{project.status}</span></td>
                        <td className="py-3 px-3 text-slate-300">{project.product.owner || '-'}</td>
                        <td className="py-3 px-3 font-mono text-slate-300">{project.product.launchDate || 'TBD'}</td>
                        <td className="py-3 px-3 font-black text-emerald-400">{metrics.overallReadiness}%</td>
                        <td className="py-3 px-3 font-mono text-slate-200">
                          ${metrics.totalBudget.toLocaleString()} / <span className="text-indigo-300">${metrics.spentBudget.toLocaleString()}</span>
                        </td>
                        <td className="py-3 px-3 font-mono text-emerald-400">${metrics.projectedRevenue.toLocaleString()}</td>
                        <td className="py-3 px-3 font-mono text-cyan-300">{metrics.qaReadiness}%</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                            {!viewOnly && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => exportProjectPptx(project)}
                                  className="p-1.5 rounded bg-white/5 hover:bg-indigo-500/20 text-indigo-300 cursor-pointer"
                                  title="Export Project PPTX"
                                >
                                  <Presentation className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => exportProjectExcel(project)}
                                  className="p-1.5 rounded bg-white/5 hover:bg-emerald-500/20 text-emerald-300 cursor-pointer"
                                  title="Export Project Excel"
                                >
                                  <FileSpreadsheet className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleCopyShareLink(e, project)}
                                  className="p-1.5 rounded bg-white/5 hover:bg-cyan-500/20 text-cyan-300 cursor-pointer"
                                  title="Copy customer preview link"
                                >
                                  {copiedId === project.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDelete(e, project)}
                                  className="p-1.5 rounded bg-white/5 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                                  title="Delete project"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenProject(project.id)}
                              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold cursor-pointer"
                            >
                              Open
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
