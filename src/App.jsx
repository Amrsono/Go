import React, { useState, useEffect } from 'react';
import { Eye, HelpCircle, LogOut } from 'lucide-react';
import Header from './components/Header';
import NavigationTabs from './components/NavigationTabs';
import LoginPage from './components/LoginPage';
import OverviewTab from './components/OverviewTab';
import TdmPlannerTab from './components/TdmPlannerTab';
import VisualsStudioTab from './components/VisualsStudioTab';
import SocialEngineTab from './components/SocialEngineTab';
import WhatsAppTab from './components/WhatsAppTab';
import TestNexusTab from './components/TestNexusTab';
import AnalyticsTab from './components/AnalyticsTab';
import SettingsTab from './components/SettingsTab';
import { loadLaunchState, saveLaunchState } from './services/launchStore';
import { loadAuthSession, clearAuthSession, loginAsViewer } from './services/authService';

export default function App() {
  const [authSession, setAuthSession] = useState(() => loadAuthSession());
  const [state, setState] = useState(() => loadLaunchState());
  const [activeTab, setActiveTab] = useState('overview');
  const [showHelpBubbles, setShowHelpBubbles] = useState(true);

  const isViewOnly = authSession?.role === 'viewer';
  const helpEnabled = isViewOnly && showHelpBubbles;

  // Apply theme to document element and body
  useEffect(() => {
    const currentTheme = state.settings.theme || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    document.body.className = `theme-${currentTheme}`;
  }, [state.settings.theme]);

  // Sync to local storage on state changes (Admin only)
  useEffect(() => {
    if (authSession?.role === 'admin') {
      saveLaunchState(state);
    }
  }, [state, authSession]);

  // Prevent View-Only users from landing on the Settings tab
  useEffect(() => {
    if (isViewOnly && activeTab === 'settings') {
      setActiveTab('overview');
    }
  }, [isViewOnly, activeTab]);

  const updateState = (updater) => {
    if (isViewOnly) return;
    setState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  };

  const handleAdminLogin = (session) => {
    setAuthSession(session);
    setActiveTab('overview');
  };

  const handleViewerLogin = () => {
    const session = loginAsViewer();
    setAuthSession(session);
    setShowHelpBubbles(true);
    setActiveTab('overview');
  };

  const handleLogout = () => {
    clearAuthSession();
    setAuthSession(null);
    setActiveTab('overview');
  };

  const currentTheme = state.settings.theme || 'dark';

  // Gate entire app behind Login Page
  if (!authSession) {
    return (
      <LoginPage
        onAdminLogin={handleAdminLogin}
        onViewerLogin={handleViewerLogin}
        theme={currentTheme}
      />
    );
  }

  return (
    <div 
      data-theme={currentTheme}
      className={`min-h-screen flex flex-col text-slate-100 theme-container theme-${currentTheme} selection:bg-indigo-500 selection:text-white`}
    >
      {/* Top Header */}
      <Header 
        state={state} 
        updateState={updateState} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        authSession={authSession}
        viewOnly={isViewOnly}
        onLogout={handleLogout}
      />

      {/* Navigation Tabs Bar */}
      <NavigationTabs 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        state={state}
        viewOnly={isViewOnly}
      />

      {/* Read-Only Customer Preview Banner */}
      {isViewOnly && (
        <div className="bg-gradient-to-r from-cyan-950/90 via-slate-900/95 to-indigo-950/90 border-b border-cyan-500/25 px-4 lg:px-8 py-2.5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black uppercase tracking-wider shrink-0">
                <Eye className="w-3 h-3" />
                View Only
              </span>
              <span className="text-slate-200">
                Customer Preview: Explore how we launch your product from{' '}
                <strong className="text-white">Zero to Hero</strong>. Actions are disabled —{' '}
                <span className="text-cyan-300 font-semibold">hover over sections</span> for step-by-step explanations.
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowHelpBubbles(prev => !prev)}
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
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-all cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Admin Login</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'overview' && (
          <OverviewTab 
            state={state} 
            updateState={updateState} 
            setActiveTab={setActiveTab}
            viewOnly={isViewOnly}
            helpEnabled={helpEnabled}
          />
        )}

        {activeTab === 'tdm' && (
          <TdmPlannerTab 
            state={state} 
            updateState={updateState}
            viewOnly={isViewOnly}
            helpEnabled={helpEnabled}
          />
        )}

        {activeTab === 'visuals' && (
          <VisualsStudioTab 
            state={state} 
            updateState={updateState} 
            setActiveTab={setActiveTab}
            viewOnly={isViewOnly}
            helpEnabled={helpEnabled}
          />
        )}

        {activeTab === 'social' && (
          <SocialEngineTab 
            state={state} 
            updateState={updateState}
            viewOnly={isViewOnly}
            helpEnabled={helpEnabled}
          />
        )}

        {activeTab === 'whatsapp' && (
          <WhatsAppTab 
            state={state} 
            updateState={updateState}
            setActiveTab={setActiveTab}
            viewOnly={isViewOnly}
            helpEnabled={helpEnabled}
          />
        )}

        {activeTab === 'testing' && (
          <TestNexusTab 
            state={state} 
            updateState={updateState}
            viewOnly={isViewOnly}
            helpEnabled={helpEnabled}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab 
            state={state}
            viewOnly={isViewOnly}
            helpEnabled={helpEnabled}
          />
        )}

        {!isViewOnly && activeTab === 'settings' && (
          <SettingsTab 
            state={state} 
            updateState={updateState} 
          />
        )}
      </main>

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
