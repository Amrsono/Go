import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import NavigationTabs from './components/NavigationTabs';
import OverviewTab from './components/OverviewTab';
import TdmPlannerTab from './components/TdmPlannerTab';
import VisualsStudioTab from './components/VisualsStudioTab';
import SocialEngineTab from './components/SocialEngineTab';
import WhatsAppTab from './components/WhatsAppTab';
import TestNexusTab from './components/TestNexusTab';
import AnalyticsTab from './components/AnalyticsTab';
import SettingsTab from './components/SettingsTab';
import { loadLaunchState, saveLaunchState } from './services/launchStore';

export default function App() {
  const [state, setState] = useState(() => loadLaunchState());
  const [activeTab, setActiveTab] = useState('overview');

  // Apply theme to document element and body
  useEffect(() => {
    const currentTheme = state.settings.theme || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    document.body.className = `theme-${currentTheme}`;
  }, [state.settings.theme]);

  // Sync to local storage on state changes
  useEffect(() => {
    saveLaunchState(state);
  }, [state]);

  const updateState = (updater) => {
    setState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  };

  const currentTheme = state.settings.theme || 'dark';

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
      />

      {/* Navigation Tabs Bar */}
      <NavigationTabs 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        state={state} 
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'overview' && (
          <OverviewTab 
            state={state} 
            updateState={updateState} 
            setActiveTab={setActiveTab} 
          />
        )}

        {activeTab === 'tdm' && (
          <TdmPlannerTab 
            state={state} 
            updateState={updateState} 
          />
        )}

        {activeTab === 'visuals' && (
          <VisualsStudioTab 
            state={state} 
            updateState={updateState} 
            setActiveTab={setActiveTab} 
          />
        )}

        {activeTab === 'social' && (
          <SocialEngineTab 
            state={state} 
            updateState={updateState} 
          />
        )}

        {activeTab === 'whatsapp' && (
          <WhatsAppTab 
            state={state} 
            updateState={updateState} 
          />
        )}

        {activeTab === 'testing' && (
          <TestNexusTab 
            state={state} 
            updateState={updateState} 
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab 
            state={state} 
          />
        )}

        {activeTab === 'settings' && (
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
