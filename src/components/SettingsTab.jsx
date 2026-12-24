import React, { useState } from 'react';
import { 
  Settings, 
  Palette, 
  Key, 
  Shield, 
  Save, 
  RotateCcw, 
  Download, 
  CheckCircle2, 
  Sparkles, 
  Volume2, 
  Server, 
  Check, 
  Cpu
} from 'lucide-react';
import { initialLaunchState, resetLaunchState } from '../services/launchStore';

export default function SettingsTab({ state, updateState }) {
  const [activeSubTab, setActiveSubTab] = useState('ui'); // 'ui', 'api', 'admin'
  const [saveToast, setSaveToast] = useState(false);

  const [uiTheme, setUiTheme] = useState(state.settings.theme);
  const [soundEnabled, setSoundEnabled] = useState(state.settings.soundEffects);
  const [confettiEnabled, setConfettiEnabled] = useState(state.settings.confettiEnabled);

  const [keys, setKeys] = useState({ ...state.settings.keys });
  const [productDetails, setProductDetails] = useState({ ...state.product });

  const handleSave = () => {
    updateState(prev => ({
      ...prev,
      product: productDetails,
      settings: {
        ...prev.settings,
        theme: uiTheme,
        soundEffects: soundEnabled,
        confettiEnabled: confettiEnabled,
        keys: keys
      }
    }));

    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleResetClean = () => {
    if (window.confirm('Clear all stored launch data and reset to a clean state?')) {
      const fresh = resetLaunchState();
      updateState(() => fresh);
      setKeys({ ...fresh.settings.keys });
      setProductDetails({ ...fresh.product });
    }
  };

  const handleExportBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `GO_Launch_Backup_${Date.now()}.json`);
    dlAnchorElem.click();
  };

  const handleThemeSelect = (themeId) => {
    setUiTheme(themeId);
    updateState(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: themeId
      }
    }));
  };

  const currentActiveTheme = state.settings.theme || uiTheme || 'dark';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-400" />
              Settings & Integrations Hub
            </h2>
            <span className="badge badge-cyan text-[10px]">System Control</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure UI preferences, API credentials for WhatsApp & Meta, and administrative launch parameters.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {saveToast && (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-in fade-in">
              <Check className="w-4 h-4" /> Preferences Saved!
            </span>
          )}
          <button
            onClick={handleSave}
            className="btn-primary text-xs px-4 py-2"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>

      {/* Sub-Tabs: UI Settings / API Settings / Admin Settings */}
      <div className="flex items-center gap-3 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveSubTab('ui')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'ui'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          UI & Appearance
        </button>

        <button
          onClick={() => setActiveSubTab('api')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'api'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          API & Gateway Settings
        </button>

        <button
          onClick={() => setActiveSubTab('admin')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'admin'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          Admin & Brand Settings
        </button>
      </div>

      {/* VIEW 1: UI SETTINGS */}
      {activeSubTab === 'ui' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-white text-base">Visual Theme Presets</h3>
                <p className="text-xs text-slate-400">Click any theme preset to apply live instantly across the entire interface</p>
              </div>
              <span className="badge badge-emerald text-[10px]">Instant Live Preview</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'dark', name: 'Cyber Obsidian', color: 'from-slate-900 to-black', accent: '#6366f1', desc: 'Deep Space & Cyan Neon' },
                { id: 'neon-violet', name: 'Neon Violet', color: 'from-purple-950 to-indigo-950', accent: '#a855f7', desc: 'Vibrant Magenta & Violet' },
                { id: 'emerald', name: 'Matrix Emerald', color: 'from-emerald-950 to-slate-950', accent: '#10b981', desc: 'Cyberpunk Neon Green' },
                { id: 'midnight', name: 'Midnight Azure', color: 'from-cyan-950 to-blue-950', accent: '#3b82f6', desc: 'Electric Deep Blue' }
              ].map(th => {
                const isSelected = currentActiveTheme === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => handleThemeSelect(th.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden group cursor-pointer ${
                      isSelected 
                        ? 'border-indigo-400 bg-indigo-500/20 shadow-lg shadow-indigo-500/20 ring-2 ring-indigo-500/40' 
                        : 'border-white/10 bg-slate-900/60 hover:bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-full h-9 rounded-lg bg-gradient-to-r ${th.color} mb-2 border border-white/10 shadow-inner flex items-center justify-end px-2`}>
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: th.accent }}></span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">{th.name}</div>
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
                  <div className="text-xs font-bold text-white">Audio & Sound FX</div>
                  <div className="text-[11px] text-slate-400">Play micro-interactions on button clicks</div>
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
                  <div className="text-[11px] text-slate-400">Trigger celebratory confetti on milestones</div>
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
            <h3 className="font-heading font-bold text-white text-base">Brand Logo & Aesthetic</h3>
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-950/70 border border-white/5">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-indigo-500/60 shadow-lg bg-slate-900">
                <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-white">Project Logo: logo.jpeg</div>
                <div className="text-[11px] text-slate-400 font-mono">D:\github repos\Go\logo.jpeg</div>
                <div className="text-[10px] text-emerald-400 font-semibold">Mounted & Optimized for High-DPI screens</div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* VIEW 2: API SETTINGS */}
      {activeSubTab === 'api' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* WhatsApp & Meta API */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-white text-base">WhatsApp Cloud API (Meta Graph)</h3>
              <span className="badge badge-emerald text-[9px]">Verified</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">WhatsApp Business Account ID (WABA)</label>
                <input 
                  type="text" 
                  className="glass-input font-mono text-xs" 
                  placeholder="e.g. 109283746592837"
                  value={keys.wabaId || state.whatsapp.account.wabaId || ''} 
                  onChange={(e) => {
                    const val = e.target.value;
                    setKeys({ ...keys, wabaId: val });
                    updateState(prev => ({
                      ...prev,
                      whatsapp: {
                        ...prev.whatsapp,
                        account: { ...prev.whatsapp.account, wabaId: val }
                      }
                    }));
                  }}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Phone Number ID</label>
                <input 
                  type="text" 
                  className="glass-input font-mono text-xs" 
                  placeholder="e.g. 10938491829"
                  value={keys.whatsappPhoneId || ''} 
                  onChange={(e) => setKeys({ ...keys, whatsappPhoneId: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">System User Access Token</label>
                <input 
                  type="password" 
                  className="glass-input font-mono text-xs" 
                  placeholder="Enter Meta System User Token (EAAB...)"
                  value={keys.whatsappToken || ''} 
                  onChange={(e) => setKeys({ ...keys, whatsappToken: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* AI Providers & Local Engine */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-white text-base">AI Providers & 7rakni ComfyUI</h3>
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
                  placeholder="Enter Gemini API Key (AIzaSy...)"
                  value={keys.geminiApiKey || ''} 
                  onChange={(e) => setKeys({ ...keys, geminiApiKey: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">OpenAI API Key</label>
                <input 
                  type="password" 
                  className="glass-input font-mono text-xs" 
                  placeholder="Enter OpenAI API Key (sk-proj-...)"
                  value={keys.openaiApiKey || ''} 
                  onChange={(e) => setKeys({ ...keys, openaiApiKey: e.target.value })}
                />
              </div>
            </div>
          </div>

        </div>
      )}

      {/* VIEW 3: ADMIN SETTINGS */}
      {activeSubTab === 'admin' && (
        <div className="glass-panel p-6 space-y-5">
          <h3 className="font-heading font-bold text-white text-base">Product Launch Metadata & Dossier</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Product Name</label>
              <input 
                type="text" 
                className="glass-input text-xs" 
                value={productDetails.name} 
                onChange={(e) => setProductDetails({ ...productDetails, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Target Launch Date</label>
              <input 
                type="date" 
                className="glass-input text-xs" 
                value={productDetails.launchDate} 
                onChange={(e) => setProductDetails({ ...productDetails, launchDate: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-slate-400 block mb-1 font-semibold">Product Tagline</label>
              <input 
                type="text" 
                className="glass-input text-xs" 
                value={productDetails.tagline} 
                onChange={(e) => setProductDetails({ ...productDetails, tagline: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-slate-400 block mb-1 font-semibold">Product Description & Positioning</label>
              <textarea 
                rows="3" 
                className="glass-input text-xs resize-none" 
                value={productDetails.description} 
                onChange={(e) => setProductDetails({ ...productDetails, description: e.target.value })}
              ></textarea>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleExportBackup}
              className="btn-secondary text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download Full Launch Dossier Backup (JSON)
            </button>

            <button
              onClick={handleResetClean}
              className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Stored Data & Reset to Clean State
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
