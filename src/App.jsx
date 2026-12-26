import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Eye, HelpCircle, LogOut, Lock, AlertCircle, Loader2, ArrowLeft, Cloud, CloudOff } from 'lucide-react';
import Header from './components/Header';
import NavigationTabs from './components/NavigationTabs';
import LoginPage from './components/LoginPage';
import PortfolioHub from './components/PortfolioHub';
import NewProjectModal from './components/NewProjectModal';
import OverviewTab from './components/OverviewTab';
import TdmPlannerTab from './components/TdmPlannerTab';
import VisualsStudioTab from './components/VisualsStudioTab';
import SocialEngineTab from './components/SocialEngineTab';
import WhatsAppTab from './components/WhatsAppTab';
import TestNexusTab from './components/TestNexusTab';
import AnalyticsTab from './components/AnalyticsTab';
import SettingsTab from './components/SettingsTab';
import {
  defaultGlobalSettings,
  createClientProjectTemplate,
  buildProjectViewState,
  loadLocalWorkspace,
  saveLocalWorkspace,
  resetLocalWorkspace,
  fetchWorkspaceFromServer,
  createProjectOnServer,
  updateProjectOnServer,
  deleteProjectOnServer,
  saveGlobalSettingsOnServer,
  fetchPreviewFromServer
} from './services/launchStore';
import { loadAuthSession, clearAuthSession, loginAsViewer } from './services/authService';

function getPreviewTokenFromUrl() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const token = params.get('preview');
  return token && token.trim() ? token.trim() : null;
}

export default function App() {
  const [previewToken, setPreviewToken] = useState(() => getPreviewTokenFromUrl());
  const [authSession, setAuthSession] = useState(() => loadAuthSession());

  const [workspace, setWorkspace] = useState(() => loadLocalWorkspace());
  const [storageMode, setStorageMode] = useState('local-fallback');
  const [syncState, setSyncState] = useState('idle'); // 'idle' | 'loading' | 'saving' | 'synced' | 'offline'
  const [syncError, setSyncError] = useState('');

  // Navigation state: null activeProjectId = Portfolio Hub
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showGlobalSettings, setShowGlobalSettings] = useState(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [showHelpBubbles, setShowHelpBubbles] = useState(true);

  // Isolated per-project customer preview state (Option B: ?preview=<token>)
  const [previewLoading, setPreviewLoading] = useState(() => Boolean(getPreviewTokenFromUrl()));
  const [previewError, setPreviewError] = useState('');
  const [previewTheme, setPreviewTheme] = useState('dark');
  const [isolatedProject, setIsolatedProject] = useState(null);

  // Public Showcase state (Option A: View Only without login)
  const [showcaseProjects, setShowcaseProjects] = useState(null);
  const [showcaseLoading, setShowcaseLoading] = useState(false);

  const saveTimersRef = useRef({});
  const isIsolatedPreview = Boolean(previewToken);
  const isViewOnly = isIsolatedPreview || authSession?.role === 'viewer';
  const isAdmin = !isIsolatedPreview && authSession?.role === 'admin';
  const helpEnabled = isViewOnly && showHelpBubbles;

  const globalSettings = workspace?.globalSettings || defaultGlobalSettings;
  const currentTheme = isIsolatedPreview ? previewTheme : (globalSettings?.theme || 'dark');

  // Apply theme to document element and body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme);
    document.body.className = `theme-${currentTheme}`;
  }, [currentTheme]);

  // Clear pending save timers on unmount
  useEffect(() => {
    return () => {
      Object.values(saveTimersRef.current).forEach((t) => clearTimeout(t));
    };
  }, []);

  // Load isolated per-project preview when URL has ?preview=<shareToken> (Option B)
  useEffect(() => {
    if (!previewToken) return;
    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError('');
    setShowHelpBubbles(true);
    setActiveTab('overview');

    fetchPreviewFromServer({ token: previewToken })
      .then((data) => {
        if (cancelled) return;
        setIsolatedProject(data.project);
        setPreviewTheme(data.theme || 'dark');
        setStorageMode(data.storageMode || 'local-fallback');
        setPreviewLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        // Fallback to local cache only if the error looks like a network failure (not a 404/revoked token)
        const msg = err?.message || '';
        const isNotFound = msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('revoked') || msg.includes('404');
        if (!isNotFound) {
          const local = loadLocalWorkspace();
          const match = Object.values(local.projects || {}).find((p) => p.shareToken === previewToken);
          if (match) {
            setIsolatedProject({ ...match, integrations: {} });
            setPreviewTheme(local.globalSettings?.theme || 'dark');
            setStorageMode('local-fallback');
            setPreviewLoading(false);
            return;
          }
        }
        setIsolatedProject(null);
        setPreviewError(msg || 'This preview link is invalid or has been revoked.');
        setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [previewToken]);

  // Load Admin workspace from Vercel KV backend when signed in as Admin
  const loadAdminWorkspace = useCallback(async (token) => {
    if (!token) return;
    setSyncState('loading');
    setSyncError('');
    try {
      const data = await fetchWorkspaceFromServer(token);
      const next = {
        projects: data.projects || {},
        globalSettings: {
          ...defaultGlobalSettings,
          ...(data.globalSettings || {}),
          keys: {
            ...defaultGlobalSettings.keys,
            ...(data.globalSettings?.keys || {})
          }
        }
      };
      setWorkspace(next);
      saveLocalWorkspace(next);
      setStorageMode(data.storageMode || 'vercel-kv');
      setSyncState('synced');
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('401')) {
        clearAuthSession();
        setAuthSession(null);
        setActiveProjectId(null);
        setSyncState('idle');
        setSyncError('Your session expired. Please sign in again.');
        return;
      }
      // Graceful offline/local cache fallback
      setWorkspace(loadLocalWorkspace());
      setStorageMode('local-fallback');
      setSyncState('offline');
    }
  }, []);

  useEffect(() => {
    if (isAdmin && authSession?.token) {
      loadAdminWorkspace(authSession.token);
    }
  }, [isAdmin, authSession?.token, loadAdminWorkspace]);

  // Load Showcase portfolio when in Option A Customer Preview
  const loadShowcase = useCallback(async () => {
    setShowcaseLoading(true);
    try {
      const data = await fetchPreviewFromServer({ mode: 'showcase' });
      setShowcaseProjects(data.projects || {});
      setStorageMode(data.storageMode || 'local-fallback');
      if (data.theme) {
        setWorkspace((prev) => ({
          ...prev,
          globalSettings: { ...prev.globalSettings, theme: data.theme }
        }));
      }
    } catch {
      const local = loadLocalWorkspace();
      const filtered = {};
      Object.values(local.projects || {}).forEach((p) => {
        if (p.showInShowcase && p.status !== 'Archived') {
          filtered[p.id] = { ...p, integrations: {} };
        }
      });
      setShowcaseProjects(filtered);
      setStorageMode('local-fallback');
    } finally {
      setShowcaseLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isIsolatedPreview && authSession?.role === 'viewer') {
      loadShowcase();
    }
  }, [isIsolatedPreview, authSession?.role, loadShowcase]);

  // Persist local cache for Admin changes
  useEffect(() => {
    if (isAdmin) {
      saveLocalWorkspace(workspace);
    }
  }, [workspace, isAdmin]);

  // Prevent View-Only users from landing on the Settings tab or global settings
  useEffect(() => {
    if (isViewOnly && activeTab === 'settings') {
      setActiveTab('overview');
    }
    if (isViewOnly && showGlobalSettings) {
      setShowGlobalSettings(false);
    }
  }, [isViewOnly, activeTab, showGlobalSettings]);

  // Derive visible projects map
  const visibleProjects = useMemo(() => {
    if (isIsolatedPreview) {
      return isolatedProject ? { [isolatedProject.id]: isolatedProject } : {};
    }
    if (authSession?.role === 'viewer') {
      return showcaseProjects || {};
    }
    return workspace?.projects || {};
  }, [isIsolatedPreview, isolatedProject, authSession?.role, showcaseProjects, workspace?.projects]);

  const effectiveProjectId = isIsolatedPreview ? isolatedProject?.id || null : activeProjectId;
  const activeProject = effectiveProjectId ? visibleProjects[effectiveProjectId] || null : null;

  const projectViewState = useMemo(() => {
    if (!activeProject) return null;
    if (isViewOnly) {
      return buildProjectViewState(activeProject, {
        ...defaultGlobalSettings,
        theme: currentTheme,
        keys: {}
      });
    }
    return buildProjectViewState(activeProject, globalSettings);
  }, [activeProject, isViewOnly, currentTheme, globalSettings]);

  // If the currently open project was removed (e.g. after refresh/delete), return to Portfolio Hub
  useEffect(() => {
    if (!isIsolatedPreview && activeProjectId && !visibleProjects[activeProjectId] && !showcaseLoading && syncState !== 'loading') {
      setActiveProjectId(null);
      setActiveTab('overview');
    }
  }, [isIsolatedPreview, activeProjectId, visibleProjects, showcaseLoading, syncState]);

  // Debounced sync of a single project to Vercel KV
  const scheduleProjectSync = useCallback((project) => {
    if (!isAdmin || !authSession?.token || !project?.id) return;
    setSyncState('saving');
    if (saveTimersRef.current[project.id]) {
      clearTimeout(saveTimersRef.current[project.id]);
    }
    saveTimersRef.current[project.id] = setTimeout(async () => {
      try {
        const res = await updateProjectOnServer(authSession.token, project.id, project);
        setStorageMode(res.storageMode || storageMode);
        setSyncState('synced');
      } catch {
        setSyncState('offline');
      }
    }, 600);
  }, [isAdmin, authSession?.token, storageMode]);

  // Update active project state (Admin only)
  const updateProjectState = useCallback((updater) => {
    if (isViewOnly || !effectiveProjectId) return;
    setWorkspace((prev) => {
      const existing = prev.projects?.[effectiveProjectId];
      if (!existing) return prev;
      const viewState = buildProjectViewState(existing, prev.globalSettings);
      const updated = typeof updater === 'function' ? updater(viewState) : updater;
      if (!updated) return prev;
      const { settings, ...projectFields } = updated;
      const nextProject = {
        ...existing,
        ...projectFields,
        id: existing.id,
        shareToken: projectFields.shareToken || existing.shareToken,
        updatedAt: new Date().toISOString()
      };
      scheduleProjectSync(nextProject);
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [existing.id]: nextProject
        }
      };
    });
  }, [isViewOnly, effectiveProjectId, scheduleProjectSync]);

  // Admin CRUD Actions
  const handleCreateProject = async (formData) => {
    if (!isAdmin) return;
    const optimistic = createClientProjectTemplate(formData);
    try {
      const res = await createProjectOnServer(authSession.token, formData);
      const saved = res.project || optimistic;
      setStorageMode(res.storageMode || storageMode);
      setSyncState('synced');
      setWorkspace((prev) => ({
        ...prev,
        projects: { [saved.id]: saved, ...prev.projects }
      }));
      setActiveProjectId(saved.id);
      setActiveTab('overview');
      setShowGlobalSettings(false);
    } catch {
      setWorkspace((prev) => ({
        ...prev,
        projects: { [optimistic.id]: optimistic, ...prev.projects }
      }));
      setSyncState('offline');
      setActiveProjectId(optimistic.id);
      setActiveTab('overview');
      setShowGlobalSettings(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!isAdmin || !projectId) return;
    if (saveTimersRef.current[projectId]) {
      clearTimeout(saveTimersRef.current[projectId]);
      delete saveTimersRef.current[projectId];
    }
    setWorkspace((prev) => {
      const nextProjects = { ...prev.projects };
      delete nextProjects[projectId];
      return { ...prev, projects: nextProjects };
    });
    if (activeProjectId === projectId) {
      setActiveProjectId(null);
      setActiveTab('overview');
    }
    try {
      const res = await deleteProjectOnServer(authSession.token, projectId);
      setStorageMode(res.storageMode || storageMode);
      setSyncState('synced');
    } catch {
      setSyncState('offline');
    }
  };

  const handleToggleShowcase = async (projectId) => {
    if (!isAdmin || !projectId) return;
    let nextProject = null;
    setWorkspace((prev) => {
      const existing = prev.projects?.[projectId];
      if (!existing) return prev;
      nextProject = {
        ...existing,
        showInShowcase: !existing.showInShowcase,
        updatedAt: new Date().toISOString()
      };
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: nextProject
        }
      };
    });
    if (nextProject) {
      setSyncState('saving');
      try {
        const res = await updateProjectOnServer(authSession.token, projectId, nextProject);
        setStorageMode(res.storageMode || storageMode);
        setSyncState('synced');
      } catch {
        setSyncState('offline');
      }
    }
  };

  const handleChangeStage = async (projectId, nextPhase) => {
    if (!isAdmin || !projectId || !nextPhase) return;
    const order = ['funnel', 'analysing', 'implementing', 'testing', 'launch'];
    const targetIdx = order.indexOf(nextPhase);
    let nextProject = null;
    setWorkspace((prev) => {
      const existing = prev.projects?.[projectId];
      if (!existing) return prev;
      const updatedPhases = (existing.tdm?.phases || []).map((ph) => {
        const idx = order.indexOf(ph.id);
        if (idx < targetIdx) return { ...ph, status: 'Completed', progress: 100 };
        if (idx === targetIdx) return { ...ph, status: 'In Progress', progress: Math.max(ph.progress || 0, 20) };
        return { ...ph, status: 'Planned', progress: 0 };
      });
      nextProject = {
        ...existing,
        tdm: {
          ...existing.tdm,
          currentPhase: nextPhase,
          phases: updatedPhases
        },
        updatedAt: new Date().toISOString()
      };
      return {
        ...prev,
        projects: {
          ...prev.projects,
          [projectId]: nextProject
        }
      };
    });
    if (nextProject) {
      setSyncState('saving');
      try {
        const res = await updateProjectOnServer(authSession.token, projectId, nextProject);
        setStorageMode(res.storageMode || storageMode);
        setSyncState('synced');
      } catch {
        setSyncState('offline');
      }
    }
  };

  const handleRegenerateShareToken = async (projectId) => {
    if (!isAdmin || !projectId) return;
    setSyncState('saving');
    try {
      const res = await updateProjectOnServer(authSession.token, projectId, {}, { regenerateShareToken: true });
      if (res.project) {
        setWorkspace((prev) => ({
          ...prev,
          projects: { ...prev.projects, [projectId]: res.project }
        }));
      }
      setStorageMode(res.storageMode || storageMode);
      setSyncState('synced');
    } catch {
      const fallbackToken = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
      setWorkspace((prev) => {
        const existing = prev.projects?.[projectId];
        if (!existing) return prev;
        return {
          ...prev,
          projects: { ...prev.projects, [projectId]: { ...existing, shareToken: fallbackToken } }
        };
      });
      setSyncState('offline');
    }
  };

  const handleSaveGlobalSettings = async (nextGlobalSettings) => {
    if (!isAdmin) return;
    const merged = {
      ...defaultGlobalSettings,
      ...nextGlobalSettings,
      keys: {
        ...defaultGlobalSettings.keys,
        ...(nextGlobalSettings?.keys || {})
      }
    };
    setWorkspace((prev) => ({ ...prev, globalSettings: merged }));
    setSyncState('saving');
    try {
      const res = await saveGlobalSettingsOnServer(authSession.token, merged);
      setStorageMode(res.storageMode || storageMode);
      setSyncState('synced');
    } catch {
      setSyncState('offline');
    }
  };

  const handleResetWorkspace = () => {
    if (!isAdmin) return;
    const fresh = resetLocalWorkspace();
    setWorkspace(fresh);
    setActiveProjectId(null);
    setShowGlobalSettings(false);
    setActiveTab('overview');
  };

  // Auth / Navigation handlers
  const handleAdminLogin = (session) => {
    setSyncError('');
    setAuthSession(session);
    setActiveProjectId(null);
    setShowGlobalSettings(false);
    setActiveTab('overview');
  };

  const handleViewerLogin = () => {
    const session = loginAsViewer();
    setAuthSession(session);
    setActiveProjectId(null);
    setShowGlobalSettings(false);
    setShowHelpBubbles(true);
    setActiveTab('overview');
  };

  const handleExitPreviewOrLogout = () => {
    if (isIsolatedPreview) {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('preview');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
      setPreviewToken(null);
      setIsolatedProject(null);
      setPreviewError('');
      setActiveProjectId(null);
      setActiveTab('overview');
      return;
    }
    clearAuthSession();
    setAuthSession(null);
    setShowcaseProjects(null);
    setActiveProjectId(null);
    setShowGlobalSettings(false);
    setActiveTab('overview');
  };

  const handleSelectProject = (projectId) => {
    setActiveProjectId(projectId);
    setShowGlobalSettings(false);
    setActiveTab('overview');
  };

  const handleBackToPortfolio = () => {
    if (isIsolatedPreview) return;
    setActiveProjectId(null);
    setShowGlobalSettings(false);
    setActiveTab('overview');
  };

  // 1. Isolated Share-Link Loading & Error Screens (Option B)
  if (isIsolatedPreview && previewLoading) {
    return (
      <div
        data-theme={currentTheme}
        className={`min-h-screen flex items-center justify-center p-6 theme-container theme-${currentTheme}`}
      >
        <div className="glass-panel p-8 max-w-md w-full text-center space-y-3 border border-cyan-500/30">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
          <h2 className="text-lg font-black text-white">Loading Customer Preview...</h2>
          <p className="text-xs text-slate-400">Fetching isolated read-only launch workspace.</p>
        </div>
      </div>
    );
  }

  if (isIsolatedPreview && (previewError || !isolatedProject)) {
    return (
      <div
        data-theme={currentTheme}
        className={`min-h-screen flex items-center justify-center p-6 theme-container theme-${currentTheme}`}
      >
        <div className="glass-panel p-8 max-w-md w-full text-center space-y-4 border border-rose-500/30">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-white">Preview Link Unavailable</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            {previewError || 'This customer preview link is invalid, expired, or has been revoked by the Admin.'}
          </p>
          <button
            type="button"
            onClick={handleExitPreviewOrLogout}
            className="btn-primary text-xs mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to GO Launch OS
          </button>
        </div>
      </div>
    );
  }

  // 2. Login Gate (when not in isolated share-link preview and not signed in)
  if (!isIsolatedPreview && !authSession) {
    return (
      <div className="relative">
        {syncError && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-xl bg-rose-950/95 border border-rose-500/50 text-rose-200 text-xs font-semibold shadow-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <span>{syncError}</span>
          </div>
        )}
        <LoginPage
          onAdminLogin={handleAdminLogin}
          onViewerLogin={handleViewerLogin}
          theme={currentTheme}
        />
      </div>
    );
  }

  const isInsideProject = Boolean(projectViewState);

  return (
    <div
      data-theme={currentTheme}
      className={`min-h-screen flex flex-col text-slate-100 theme-container theme-${currentTheme} selection:bg-indigo-500 selection:text-white`}
    >
      {/* Top Header */}
      <Header
        state={projectViewState}
        projects={visibleProjects}
        activeProjectId={effectiveProjectId}
        onSelectProject={handleSelectProject}
        onBackToPortfolio={handleBackToPortfolio}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        authSession={authSession}
        viewOnly={isViewOnly}
        isolatedPreview={isIsolatedPreview}
        onLogout={handleExitPreviewOrLogout}
      />

      {/* Slim Horizontal Module Tabs (only inside a project workspace) */}
      {isInsideProject && (
        <NavigationTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          state={projectViewState}
          viewOnly={isViewOnly}
        />
      )}

      {/* Read-Only Customer Preview Banner (Option A Showcase & Option B Isolated Link) */}
      {isViewOnly && (
        <div className="bg-gradient-to-r from-cyan-950/90 via-slate-900/95 to-indigo-950/90 border-b border-cyan-500/25 px-4 lg:px-8 py-2">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black uppercase tracking-wider shrink-0">
                {isIsolatedPreview ? <Lock className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {isIsolatedPreview ? 'Private Client Link' : 'Showcase View'}
              </span>
              <span className="text-slate-200">
                {isIsolatedPreview ? (
                  <>
                    Dedicated read-only workspace for{' '}
                    <strong className="text-white">{projectViewState?.product?.name}</strong> —{' '}
                    <span className="text-cyan-300 font-semibold">hover over sections</span> for step-by-step explanations.
                  </>
                ) : (
                  <>
                    Customer Showcase: Explore how we launch products from{' '}
                    <strong className="text-white">Zero to Hero</strong> —{' '}
                    <span className="text-cyan-300 font-semibold">hover over sections</span> for guided tips.
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowHelpBubbles((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                  showHelpBubbles
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50 hover:bg-cyan-500/30'
                    : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Hover Guides: {showHelpBubbles ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={handleExitPreviewOrLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-all cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>{isIsolatedPreview ? 'Exit Preview' : 'Admin Login'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Admin Cloud Sync Bar when saving or offline */}
      {isAdmin && (syncState === 'saving' || syncState === 'offline' || syncState === 'loading') && (
        <div className="bg-slate-950/90 border-b border-white/5 px-4 lg:px-6 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-end gap-2 text-[11px]">
            {syncState === 'loading' && (
              <span className="text-indigo-300 flex items-center gap-1.5">
                <Loader2 className="w-3 h-3 animate-spin" /> Syncing workspace from cloud...
              </span>
            )}
            {syncState === 'saving' && (
              <span className="text-cyan-300 flex items-center gap-1.5">
                <Cloud className="w-3 h-3 animate-pulse" /> Saving changes to {storageMode === 'vercel-kv' ? 'Vercel KV' : 'storage'}...
              </span>
            )}
            {syncState === 'offline' && (
              <span className="text-amber-300 flex items-center gap-1.5">
                <CloudOff className="w-3 h-3" /> Working in local browser cache (cloud sync unavailable)
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {!isInsideProject ? (
          isAdmin && showGlobalSettings ? (
            <SettingsTab
              mode="global"
              globalSettings={globalSettings}
              onSaveGlobalSettings={handleSaveGlobalSettings}
              onResetWorkspace={handleResetWorkspace}
              onCloseGlobal={() => setShowGlobalSettings(false)}
            />
          ) : showcaseLoading ? (
            <div className="glass-panel p-12 text-center space-y-3">
              <Loader2 className="w-7 h-7 text-cyan-400 animate-spin mx-auto" />
              <div className="text-sm font-bold text-white">Loading Showcase Portfolio...</div>
            </div>
          ) : (
            <PortfolioHub
              projects={visibleProjects}
              viewOnly={isViewOnly}
              helpEnabled={helpEnabled}
              storageMode={storageMode}
              onOpenProject={handleSelectProject}
              onOpenNewProject={() => setShowNewProjectModal(true)}
              onDeleteProject={handleDeleteProject}
              onToggleShowcase={handleToggleShowcase}
              onChangeStage={handleChangeStage}
              onOpenGlobalSettings={() => setShowGlobalSettings(true)}
            />
          )
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewTab
                key={`overview-${effectiveProjectId}`}
                state={projectViewState}
                updateState={updateProjectState}
                setActiveTab={setActiveTab}
                viewOnly={isViewOnly}
                helpEnabled={helpEnabled}
              />
            )}

            {activeTab === 'tdm' && (
              <TdmPlannerTab
                key={`tdm-${effectiveProjectId}`}
                state={projectViewState}
                updateState={updateProjectState}
                viewOnly={isViewOnly}
                helpEnabled={helpEnabled}
              />
            )}

            {activeTab === 'visuals' && (
              <VisualsStudioTab
                key={`visuals-${effectiveProjectId}`}
                state={projectViewState}
                updateState={updateProjectState}
                setActiveTab={setActiveTab}
                viewOnly={isViewOnly}
                helpEnabled={helpEnabled}
              />
            )}

            {activeTab === 'social' && (
              <SocialEngineTab
                key={`social-${effectiveProjectId}`}
                state={projectViewState}
                updateState={updateProjectState}
                viewOnly={isViewOnly}
                helpEnabled={helpEnabled}
              />
            )}

            {activeTab === 'whatsapp' && (
              <WhatsAppTab
                key={`whatsapp-${effectiveProjectId}`}
                state={projectViewState}
                updateState={updateProjectState}
                setActiveTab={setActiveTab}
                viewOnly={isViewOnly}
                helpEnabled={helpEnabled}
              />
            )}

            {activeTab === 'testing' && (
              <TestNexusTab
                key={`testing-${effectiveProjectId}`}
                state={projectViewState}
                updateState={updateProjectState}
                viewOnly={isViewOnly}
                helpEnabled={helpEnabled}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsTab
                key={`analytics-${effectiveProjectId}`}
                state={projectViewState}
                viewOnly={isViewOnly}
                helpEnabled={helpEnabled}
              />
            )}

            {!isViewOnly && activeTab === 'settings' && (
              <SettingsTab
                key={`settings-${effectiveProjectId}`}
                mode="project"
                state={projectViewState}
                globalSettings={globalSettings}
                updateState={updateProjectState}
                onSaveGlobalSettings={handleSaveGlobalSettings}
                onDeleteProject={handleDeleteProject}
                onRegenerateShareToken={handleRegenerateShareToken}
              />
            )}
          </>
        )}
      </main>

      {/* New Project Modal (Admin only) */}
      {isAdmin && (
        <NewProjectModal
          isOpen={showNewProjectModal}
          onClose={() => setShowNewProjectModal(false)}
          onCreate={handleCreateProject}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950/80 backdrop-blur py-5 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-heading font-black text-white text-sm">GO</span>
            <span>— The All-in-One Autonomous Product Launch Operating System</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>TDM Delivery</span>
            <span>•</span>
            <span>7rakni Studio</span>
            <span>•</span>
            <span>Niche Social</span>
            <span>•</span>
            <span>WhatsApp CRM</span>
            <span>•</span>
            <span>Test Nexus QA</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
