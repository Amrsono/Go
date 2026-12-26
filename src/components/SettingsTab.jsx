import React, { useState, useEffect } from 'react';
import {
  Settings,
  Palette,
  Key,
  Shield,
  Save,
  RotateCcw,
  Download,
  CheckCircle2,
  Check,
  Link2,
  RefreshCw,
  Trash2,
  Globe,
  EyeOff,
  ArrowLeft,
  GitBranch,
  ExternalLink
} from 'lucide-react';
import { buildProjectShareUrl, normalizeExternalUrl } from '../services/launchStore';

export default function SettingsTab({
  mode = 'project', // 'global' | 'project'
  state,
  globalSettings,
  updateState,
  onSaveGlobalSettings,
  onResetWorkspace,
  onDeleteProject,
  onRegenerateShareToken,
  onCloseGlobal
}) {
  const isGlobal = mode === 'global';
  const [activeSubTab, setActiveSubTab] = useState(isGlobal ? 'ui' : 'project');
  const [saveToast, setSaveToast] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const activeSettings = isGlobal ? globalSettings : state.settings;
  const [uiTheme, setUiTheme] = useState(activeSettings?.theme || 'dark');
  const [soundEnabled, setSoundEnabled] = useState(Boolean(activeSettings?.soundEffects));
  const [confettiEnabled, setConfettiEnabled] = useState(Boolean(activeSettings?.confettiEnabled));
  const [keys, setKeys] = useState({ ...(isGlobal ? globalSettings?.keys : state?.integrations) || {} });

  const [productDetails, setProductDetails] = useState(() => ({ ...(state?.product || {}) }));
  const [projectMeta, setProjectMeta] = useState(() => ({
    status: state?.status || 'Active',
    currentPhase: state?.tdm?.currentPhase || 'funnel',
    totalBudget: state?.tdm?.finances?.totalBudget ?? 25000,
    projectedRevenue: state?.tdm?.finances?.projectedRevenue ?? 90000,
    showInShowcase: Boolean(state?.showInShowcase)
  }));

  useEffect(() => {
    if (!isGlobal && state?.id) {
      setProductDetails({ ...(state.product || {}) });
      setProjectMeta({
        status: state.status || 'Active',
        currentPhase: state.tdm?.currentPhase || 'funnel',
        totalBudget: state.tdm?.finances?.totalBudget ?? 25000,
        projectedRevenue: state.tdm?.finances?.projectedRevenue ?? 90000,
        showInShowcase: Boolean(state.showInShowcase)
      });
      setKeys({ ...(state.integrations || {}) });
    }
  }, [state?.id, isGlobal]);

  const showSaved = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleSave = () => {
    if (isGlobal) {
      onSaveGlobalSettings?.({
        ...globalSettings,
        theme: uiTheme,
        soundEffects: soundEnabled,
        confettiEnabled: confettiEnabled,
        keys
      });
    } else {
      updateState((prev) => ({
        ...prev,
        status: projectMeta.status,
        showInShowcase: projectMeta.showInShowcase,
        product: {
          ...prev.product,
          ...productDetails,
          githubUrl: normalizeExternalUrl(productDetails.githubUrl),
          liveUrl: normalizeExternalUrl(productDetails.liveUrl),
          status: projectMeta.status
        },
        tdm: {
          ...prev.tdm,
          currentPhase: projectMeta.currentPhase,
          phases: (() => {
            const order = ['funnel', 'analysing', 'implementing', 'testing', 'launch'];
            const targetIdx = order.indexOf(projectMeta.currentPhase);
            return (prev.tdm?.phases || []).map((ph) => {
              const idx = order.indexOf(ph.id);
              if (idx < targetIdx) return { ...ph, status: 'Completed', progress: 100 };
              if (idx === targetIdx) return { ...ph, status: 'In Progress', progress: Math.max(ph.progress || 0, 20) };
              return { ...ph, status: 'Planned', progress: 0 };
            });
          })(),
          finances: {
            ...prev.tdm.finances,
            totalBudget: Number(projectMeta.totalBudget) || 0,
            projectedRevenue: Number(projectMeta.projectedRevenue) || 0
          }
        },
        integrations: keys
      }));
    }
    showSaved();
  };

  const handleThemeSelect = (themeId) => {
    setUiTheme(themeId);
    onSaveGlobalSettings?.({
      ...globalSettings,
      theme: themeId
    });
  };

  const handleCopyShare = () => {
    const url = buildProjectShareUrl(state.shareToken || state.id);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleExportBackup = () => {
    const payload = isGlobal ? globalSettings : state;
    const filename = isGlobal
      ? `GO_Global_Settings_${Date.now()}.json`
      : `GO_Project_${(state?.product?.name || 'Launch').replace(/\s+/g, '_')}.json`;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const anchor = document.createElement('a');
    anchor.setAttribute('href', dataStr);
    anchor.setAttribute('download', filename);
    anchor.click();
  };

  const currentActiveTheme = globalSettings?.theme || uiTheme || 'dark';
  const shareUrl = !isGlobal && state ? buildProjectShareUrl(state.shareToken || state.id) : '';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {isGlobal && onCloseGlobal && (
              <button
                type="button"
                onClick={onCloseGlobal}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                title="Back to Portfolio Hub"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-400" />
              {isGlobal ? 'Global Workspace Settings' : `Project Settings — ${state?.product?.name}`}
            </h2>
            <span className="badge badge-cyan text-[10px]">{isGlobal ? 'All Projects' : 'Isolated Tenant'}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {isGlobal
              ? 'Manage visual themes, default API credentials across projects, and workspace backup.'
              : 'Configure this launch project’s metadata, stage, budget, customer share link, and optional API overrides.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {saveToast && (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <Check className="w-4 h-4" /> Saved!
            </span>
          )}
          <button type="button" onClick={handleSave} className="btn-primary text-xs px-4 py-2">
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-3 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar">
        {isGlobal ? (
          <>
            <button
              type="button"
              onClick={() => setActiveSubTab('ui')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'ui' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              UI &amp; Appearance
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('api')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'api' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              Default API Keys
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setActiveSubTab('project')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'project' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Project Profile &amp; Sharing
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('api')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'api' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              Per-Project API Overrides
            </button>
          </>
        )}
      </div>

      {/* GLOBAL: UI THEME */}
      {isGlobal && activeSubTab === 'ui' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-white text-base">Visual Theme Presets</h3>
                <p className="text-xs text-slate-400">Applies live across the Portfolio Hub and all project workspaces</p>
              </div>
              <span className="badge badge-emerald text-[10px]">Live Preview</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'dark', name: 'Cyber Obsidian', color: 'from-slate-900 to-black', accent: '#6366f1', desc: 'Deep Space & Cyan Neon' },
                { id: 'neon-violet', name: 'Neon Violet', color: 'from-purple-950 to-indigo-950', accent: '#a855f7', desc: 'Vibrant Magenta & Violet' },
                { id: 'emerald', name: 'Matrix Emerald', color: 'from-emerald-950 to-slate-950', accent: '#10b981', desc: 'Cyberpunk Neon Green' },
                { id: 'midnight', name: 'Midnight Azure', color: 'from-cyan-950 to-blue-950', accent: '#3b82f6', desc: 'Electric Deep Blue' }
              ].map((th) => {
                const isSelected = currentActiveTheme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => handleThemeSelect(th.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-500/20 shadow-lg ring-2 ring-indigo-500/40'
                        : 'border-white/10 bg-slate-900/60 hover:bg-white/5'
                    }`}
                  >
                    <div className={`w-full h-9 rounded-lg bg-gradient-to-r ${th.color} mb-2 border border-white/10 flex items-center justify-end px-2`}>
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: th.accent }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-white">{th.name}</div>
                      {isSelected && (
                        <span className="badge badge-emerald text-[9px] py-0 px-1.5 flex items-center gap-1 font-bold">
                          <CheckCircle2 className="w-2.5 h-2.5" /> ACTIVE
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{th.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Audio &amp; Sound FX</div>
                  <div className="text-[11px] text-slate-400">Micro-interactions on clicks</div>
                </div>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="accent-indigo-500 w-4 h-4 cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">Launch Confetti Explosions</div>
                  <div className="text-[11px] text-slate-400">Celebrate milestones &amp; readiness checks</div>
                </div>
                <input
                  type="checkbox"
                  checked={confettiEnabled}
                  onChange={(e) => setConfettiEnabled(e.target.checked)}
                  className="accent-indigo-500 w-4 h-4 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 space-y-4">
            <h3 className="font-heading font-bold text-white text-base">Workspace Data Controls</h3>
            <p className="text-xs text-slate-400">
              Export your configuration or clear the local browser cache (cloud projects stored in Vercel KV are unaffected).
            </p>
            <div className="space-y-3 pt-2">
              <button type="button" onClick={handleExportBackup} className="btn-secondary text-xs w-full">
                <Download className="w-3.5 h-3.5" />
                Download Settings Backup (JSON)
              </button>
              {onResetWorkspace && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Clear local browser cache? Projects already saved in Vercel KV will reload on sync.')) {
                      onResetWorkspace();
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear Local Cache
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PROJECT: METADATA & SHARE LINK */}
      {!isGlobal && activeSubTab === 'project' && (
        <div className="space-y-6">
          {/* Customer Preview Link Card */}
          <div className="glass-panel p-6 space-y-4 border-cyan-500/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-heading font-bold text-white text-base flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-cyan-400" />
                  Isolated Customer Preview Link
                </h3>
                <p className="text-xs text-slate-400">
                  Share this link with the client for this project only. They land directly inside this project in read-only mode with hover guides — zero access to any other project.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextVal = !projectMeta.showInShowcase;
                  setProjectMeta((p) => ({ ...p, showInShowcase: nextVal }));
                  updateState((prev) => ({ ...prev, showInShowcase: nextVal }));
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer shrink-0 ${
                  projectMeta.showInShowcase
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                    : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                }`}
              >
                {projectMeta.showInShowcase ? <Globe className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{projectMeta.showInShowcase ? 'Listed in Public Showcase' : 'Private (Share Link Only)'}</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="glass-input font-mono text-xs flex-1"
              />
              <button type="button" onClick={handleCopyShare} className="btn-primary text-xs px-4 py-2 shrink-0">
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
              </button>
              {onRegenerateShareToken && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Revoke the old share link and generate a brand new one?')) {
                      onRegenerateShareToken(state.id);
                    }
                  }}
                  className="btn-secondary text-xs px-3 py-2 shrink-0"
                  title="Revoke old link and rotate token"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Rotate</span>
                </button>
              )}
            </div>
          </div>

          {/* Project Profile Form */}
          <div className="glass-panel p-6 space-y-5">
            <h3 className="font-heading font-bold text-white text-base">Project Launch Profile</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Project / Product Name</label>
                <input
                  type="text"
                  className="glass-input text-xs"
                  value={productDetails.name || ''}
                  onChange={(e) => setProductDetails({ ...productDetails, name: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Launch Owner</label>
                <input
                  type="text"
                  className="glass-input text-xs"
                  value={productDetails.owner || ''}
                  onChange={(e) => setProductDetails({ ...productDetails, owner: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Current Stage</label>
                <select
                  className="glass-input text-xs bg-slate-900"
                  value={projectMeta.currentPhase}
                  onChange={(e) => setProjectMeta({ ...projectMeta, currentPhase: e.target.value })}
                >
                  <option value="funnel">1. Funnel &amp; Ideation</option>
                  <option value="analysing">2. Market &amp; Architecture</option>
                  <option value="implementing">3. Build &amp; Creative Assets</option>
                  <option value="testing">4. QA &amp; Test Nexus</option>
                  <option value="launch">5. Launch &amp; Go-Live</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Project Status</label>
                <select
                  className="glass-input text-xs bg-slate-900"
                  value={projectMeta.status}
                  onChange={(e) => setProjectMeta({ ...projectMeta, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Draft">Draft</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Launched">Launched</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-semibold">Target Launch Date</label>
                <input
                  type="date"
                  className="glass-input text-xs"
                  value={productDetails.launchDate || ''}
                  onChange={(e) => setProductDetails({ ...productDetails, launchDate: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Total Budget ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="glass-input text-xs font-mono"
                    value={projectMeta.totalBudget}
                    onChange={(e) => setProjectMeta({ ...projectMeta, totalBudget: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-semibold">Projected Rev ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="glass-input text-xs font-mono"
                    value={projectMeta.projectedRevenue}
                    onChange={(e) => setProjectMeta({ ...projectMeta, projectedRevenue: e.target.value })}
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-400 block mb-1 font-semibold">Tagline</label>
                <input
                  type="text"
                  className="glass-input text-xs"
                  value={productDetails.tagline || ''}
                  onChange={(e) => setProductDetails({ ...productDetails, tagline: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 mb-1 font-semibold flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-slate-300" />
                  GitHub Repo Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    className="glass-input text-xs font-mono flex-1"
                    placeholder="https://github.com/user/repo"
                    value={productDetails.githubUrl || ''}
                    onChange={(e) => setProductDetails({ ...productDetails, githubUrl: e.target.value })}
                  />
                  {normalizeExternalUrl(productDetails.githubUrl) && (
                    <a
                      href={normalizeExternalUrl(productDetails.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs px-2.5 py-2 shrink-0"
                      title="Open GitHub repo"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
              <div>
                <label className="text-slate-400 mb-1 font-semibold flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                  Live Web Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    className="glass-input text-xs font-mono flex-1"
                    placeholder="https://your-app.vercel.app"
                    value={productDetails.liveUrl || ''}
                    onChange={(e) => setProductDetails({ ...productDetails, liveUrl: e.target.value })}
                  />
                  {normalizeExternalUrl(productDetails.liveUrl) && (
                    <a
                      href={normalizeExternalUrl(productDetails.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs px-2.5 py-2 shrink-0"
                      title="Open live site"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-400 block mb-1 font-semibold">Description &amp; Positioning</label>
                <textarea
                  rows="3"
                  className="glass-input text-xs resize-none"
                  value={productDetails.description || ''}
                  onChange={(e) => setProductDetails({ ...productDetails, description: e.target.value })}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={handleExportBackup} className="btn-secondary text-xs">
                <Download className="w-3.5 h-3.5" />
                Download Project Backup (JSON)
              </button>
              {onDeleteProject && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Permanently delete "${state.product.name}"?`)) {
                      onDeleteProject(state.id);
                    }
                  }}
                  className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete This Project
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* API KEYS (Global Defaults or Per-Project Overrides) */}
      {activeSubTab === 'api' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-white text-base">WhatsApp Cloud API (Meta Graph)</h3>
              <span className="badge badge-emerald text-[9px]">{isGlobal ? 'Default' : 'Project Override'}</span>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">WhatsApp Business Account ID (WABA)</label>
                <input
                  type="text"
                  className="glass-input font-mono text-xs"
                  placeholder={isGlobal ? 'e.g. 109283746592837' : 'Leave blank to use global default'}
                  value={keys.wabaId || ''}
                  onChange={(e) => setKeys({ ...keys, wabaId: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Phone Number ID</label>
                <input
                  type="text"
                  className="glass-input font-mono text-xs"
                  placeholder={isGlobal ? 'e.g. 10938491829' : 'Leave blank to use global default'}
                  value={keys.whatsappPhoneId || ''}
                  onChange={(e) => setKeys({ ...keys, whatsappPhoneId: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">System User Access Token</label>
                <input
                  type="password"
                  className="glass-input font-mono text-xs"
                  placeholder={isGlobal ? 'EAAB...' : 'Leave blank to use global default'}
                  value={keys.whatsappToken || ''}
                  onChange={(e) => setKeys({ ...keys, whatsappToken: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-white text-base">AI Providers &amp; 7rakni ComfyUI</h3>
              <span className="badge badge-violet text-[9px]">Local + Cloud</span>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">7rakni Local ComfyUI Endpoint</label>
                <input
                  type="text"
                  className="glass-input font-mono text-xs"
                  placeholder="http://127.0.0.1:8188"
                  value={keys.comfyUrl || ''}
                  onChange={(e) => setKeys({ ...keys, comfyUrl: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Google Gemini API Key</label>
                <input
                  type="password"
                  className="glass-input font-mono text-xs"
                  placeholder="AIzaSy..."
                  value={keys.geminiApiKey || ''}
                  onChange={(e) => setKeys({ ...keys, geminiApiKey: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">OpenAI API Key</label>
                <input
                  type="password"
                  className="glass-input font-mono text-xs"
                  placeholder="sk-proj-..."
                  value={keys.openaiApiKey || ''}
                  onChange={(e) => setKeys({ ...keys, openaiApiKey: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
