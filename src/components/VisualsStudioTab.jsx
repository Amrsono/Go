import React, { useState } from 'react';
import { 
  Video, 
  Sparkles, 
  Play, 
  Pause, 
  Download, 
  Share2, 
  Cpu, 
  Server, 
  Sliders, 
  Image as ImageIcon, 
  Mic, 
  Layers, 
  Wand2, 
  Maximize2,
  RefreshCw,
  Plus,
  CheckCircle2,
  Volume2
} from 'lucide-react';
import HelpBubble from './HelpBubble';

export default function VisualsStudioTab({ state, updateState, setActiveTab, viewOnly = false, helpEnabled = false }) {
  const [activeMode, setActiveMode] = useState('text-to-video'); // 'text-to-video', 'img-to-video', 'lipsync', 'timeline'
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(state.studio.selectedVideo);
  const [prompt, setPrompt] = useState(state.studio.prompt);
  const [aspectRatio, setAspectRatio] = useState(state.studio.aspectRatio);
  const [motionStrength, setMotionStrength] = useState(state.studio.motionStrength);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);

  const presets = [
    { name: 'Viral TikTok Teaser', prompt: 'High-energy kinetic product teaser for TikTok, hyper-stylized 3D rendering of futuristic product with neon accents, 60fps cinematic 9:16 vertical motion, dramatic lighting' },
    { name: 'Cinematic Apple-Style Unboxing', prompt: 'Minimalist luxury tech product commercial, floating matte black hardware, studio softbox lighting, shallow depth of field, ultra-smooth slow motion 4k' },
    { name: '3D Exploded Feature View', prompt: '3D exploded view of hardware engineering, holographic wireframe overlays, rotating 360-degree orbit, technological precision, cyan glow' },
    { name: 'Talking Founder Avatar', prompt: 'Confident tech founder avatar speaking directly to camera, natural micro-expressions, crisp 4k studio microphone background' }
  ];

  // Trigger video generation
  const handleGenerate = () => {
    if (viewOnly) return;
    setIsRendering(true);
    setRenderProgress(15);
    
    const interval = setInterval(() => {
      setRenderProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 25;
      });
    }, 400);

    setTimeout(() => {
      clearInterval(interval);
      setIsRendering(false);
      setRenderProgress(100);

      const sampleList = [
        '/samples/test_vid.mp4',
        '/samples/test_dynamic_img2vid.mp4',
        '/samples/test_space_vid.mp4',
        '/samples/test_lipsync.mp4'
      ];
      const newVideoUrl = sampleList[Math.floor(Math.random() * sampleList.length)];
      setSelectedVideoUrl(newVideoUrl);

      const newVideoItem = {
        id: `v_${Date.now()}`,
        title: `Generated Reel: ${prompt.slice(0, 28)}...`,
        url: newVideoUrl,
        aspect: aspectRatio,
        duration: '15s',
        status: 'Ready'
      };

      updateState(prev => ({
        ...prev,
        studio: {
          ...prev.studio,
          videos: [newVideoItem, ...prev.studio.videos],
          selectedVideo: newVideoUrl
        }
      }));
    }, 1500);
  };

  const handleVideoUpload = (e) => {
    if (viewOnly) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    const uploadedItem = {
      id: `v_${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ""),
      url: fileUrl,
      aspect: '9:16',
      duration: 'Imported',
      status: 'Ready'
    };

    setSelectedVideoUrl(fileUrl);
    updateState(prev => ({
      ...prev,
      studio: {
        ...prev.studio,
        videos: [uploadedItem, ...prev.studio.videos],
        selectedVideo: fileUrl
      }
    }));
  };

  const sendToSocialEngine = (videoUrl) => {
    if (viewOnly) return;
    updateState(prev => ({
      ...prev,
      social: {
        ...prev.social,
        posts: prev.social.posts.map((p, idx) => idx === 0 ? { ...p, video: videoUrl } : p)
      }
    }));
    setActiveTab('social');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner & 7rakni Engine Indicator */}
      <HelpBubble
        enabled={helpEnabled}
        step="Phase 2 · Creative Production"
        title="How We Produce Launch Videos & Reels"
        message="7rakni transforms your product story into high-converting vertical reels, cinematic hardware teasers, and talking-avatar demos — ready for TikTok, Instagram, and paid campaigns."
        bullets={[
          'Pick aspect ratio per channel (9:16 Reels, 16:9 Web, 1:1 Feed)',
          'Generate motion clips or import studio footage into the timeline',
          'Approved assets flow directly into the Social Engine queue'
        ]}
        position="bottom"
        align="center"
      >
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Video className="w-5 h-5 text-purple-400" />
              7rakni AI Creative & Reels Studio
            </h2>
            <span className="badge badge-violet text-[10px]">7rakni Multimedia Suite</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Autonomous video generation, TikTok/Instagram reels creator, AI lipsync, and multi-clip timeline editor.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Engine:</span>
            <span className="font-bold text-white">Local ComfyUI / PyTorch GPU</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
        </div>
      </div>
      </HelpBubble>

      {/* Mode Selector */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'text-to-video', label: 'Text to Video Reel', icon: Wand2 },
          { id: 'img-to-video', label: 'Image to Motion', icon: ImageIcon },
          { id: 'lipsync', label: 'Talking Avatar Lipsync', icon: Mic },
          { id: 'timeline', label: 'Multi-Clip Timeline Editor', icon: Layers }
        ].map(mode => {
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeMode === mode.id
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {mode.label}
            </button>
          );
        })}
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 5 Cols: Controls & AI Generator */}
        <HelpBubble
          enabled={helpEnabled}
          step="AI Creative Brief"
          title="Prompt & Motion Controls"
          message="Our creative team crafts precise visual prompts, locks the target aspect ratio, and tunes motion strength before rendering. Controls are locked in Customer Preview."
          position="top"
          align="left"
          className="lg:col-span-5"
        >
        <div className="glass-panel p-6 space-y-5 h-full">
          <div>
            <h3 className="font-heading font-bold text-white text-base">Generation Controls</h3>
            <p className="text-xs text-slate-400">
              {viewOnly ? 'Locked in View-Only mode — showing sample creative brief' : 'Configure parameters for the 7rakni neural renderer'}
            </p>
          </div>

          {/* Aspect Ratio Selector */}
          <div>
            <label className="text-xs text-slate-400 block mb-1.5 font-semibold">Aspect Ratio (Format)</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: '9:16', label: '9:16 (Reels/TikTok)' },
                { id: '16:9', label: '16:9 (Landscape)' },
                { id: '1:1', label: '1:1 (Square Feed)' }
              ].map(ar => (
                <button
                  key={ar.id}
                  type="button"
                  disabled={viewOnly}
                  onClick={() => !viewOnly && setAspectRatio(ar.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    aspectRatio === ar.id 
                      ? 'border-purple-500 bg-purple-500/20 text-white shadow-sm'
                      : 'border-white/10 bg-slate-900/60 text-slate-400 hover:text-white'
                  } ${viewOnly ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {ar.label}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Presets */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-slate-400 font-semibold">Launch Style Presets</label>
              {!viewOnly && <span className="text-[10px] text-purple-400 font-medium">Click to load</span>}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={viewOnly}
                  onClick={() => !viewOnly && setPrompt(preset.prompt)}
                  className={`p-2.5 rounded-xl bg-slate-900/80 border border-white/5 text-left transition-colors ${
                    viewOnly ? 'opacity-75 cursor-not-allowed' : 'hover:bg-white/5 cursor-pointer'
                  }`}
                >
                  <div className="text-[11px] font-bold text-white truncate">{preset.name}</div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">{preset.prompt.slice(0, 35)}...</div>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Input */}
          <div>
            <label className="text-xs text-slate-400 block mb-1.5 font-semibold">Neural Video Prompt</label>
            <textarea
              rows="4"
              disabled={viewOnly}
              className={`glass-input text-xs resize-none ${viewOnly ? 'opacity-75 cursor-not-allowed' : ''}`}
              placeholder="Describe the product launch video in high detail..."
              value={prompt}
              onChange={(e) => !viewOnly && setPrompt(e.target.value)}
            ></textarea>
          </div>

          {/* Motion Strength Slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 font-semibold">Dynamic Motion Strength</span>
              <span className="font-mono text-purple-300 font-bold">{Math.round(motionStrength * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0.1" 
              max="1.0" 
              step="0.05"
              disabled={viewOnly}
              value={motionStrength}
              onChange={(e) => !viewOnly && setMotionStrength(parseFloat(e.target.value))}
              className={`w-full accent-purple-500 ${viewOnly ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            />
          </div>

          {/* Render Action Button */}
          {!viewOnly ? (
            <button
              onClick={handleGenerate}
              disabled={isRendering || !prompt}
              className="w-full btn-primary bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3 text-sm font-bold shadow-lg shadow-purple-600/30"
            >
              {isRendering ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Rendering on 7rakni GPU ({renderProgress}%)...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Render Neural Video ({aspectRatio})
                </span>
              )}
            </button>
          ) : (
            <div className="w-full py-2.5 px-3 rounded-xl bg-slate-900/80 border border-white/10 text-center text-[11px] font-semibold text-slate-400">
              Rendering disabled in Customer View-Only Mode
            </div>
          )}
        </div>
        </HelpBubble>

        {/* Right 7 Cols: Live Video Player & Timeline Preview */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Video Viewport */}
          <HelpBubble
            enabled={helpEnabled}
            step="Quality Review"
            title="Live Video Monitor & Handoff"
            message="Every generated reel is reviewed right here before delivery. Once approved, we push it directly into the Social Engine for captioning and scheduling."
            position="top"
            align="center"
          >
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-heading font-bold text-white text-base">Live Video Monitor</h4>
                <p className="text-xs text-slate-400">Real-time preview rendered with local sample assets</p>
              </div>

              {!viewOnly && (
                <div className="flex items-center gap-2">
                  <a 
                    href={selectedVideoUrl}
                    download="7rakni_launch_reel.mp4"
                    className="btn-secondary text-xs px-2.5 py-1.5"
                    title="Download MP4"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Save
                  </a>
                  <button
                    onClick={() => sendToSocialEngine(selectedVideoUrl)}
                    className="btn-primary text-xs px-3 py-1.5 bg-gradient-to-r from-pink-600 to-rose-600"
                    title="Forward to Social Engine for TikTok / Instagram Scheduling"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Push to Social Engine
                  </button>
                </div>
              )}
            </div>

            {/* Video Player Box */}
            <div className="relative aspect-video max-h-[380px] rounded-2xl overflow-hidden bg-black border border-white/10 flex items-center justify-center">
              <video 
                key={selectedVideoUrl}
                src={selectedVideoUrl}
                className="max-h-full max-w-full object-contain"
                controls 
                autoPlay 
                loop 
              />
              <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/70 backdrop-blur border border-white/10 text-[10px] font-mono text-purple-300">
                Resolution: 1080x1920 (9:16) | Codec: H.264
              </div>
            </div>
          </div>
          </HelpBubble>

          {/* Timeline Multi-Clip Track Editor */}
          <HelpBubble
            enabled={helpEnabled}
            step="Post-Production"
            title="Hook · Feature · CTA Assembly"
            message="We structure every 15-second launch reel around a proven 3-part formula: an attention-grabbing Hook, clear Feature showcase, and direct Call-to-Action layered with narration and music."
            position="top"
            align="center"
          >
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-purple-400" />
                Launch Reel Multi-Track Timeline
              </span>
              <span className="text-[11px] font-mono text-slate-400">Total Length: 00:15s</span>
            </div>

            <div className="space-y-2 bg-slate-950/70 p-3 rounded-xl border border-white/5">
              {/* Track 1: Video Track */}
              <div className="flex items-center gap-2">
                <div className="w-16 text-[10px] font-bold text-slate-400 uppercase">Video Track</div>
                <div className="flex-1 h-8 rounded-lg bg-purple-500/20 border border-purple-500/40 p-1 flex items-center gap-2">
                  <div className="w-24 h-full bg-purple-500/40 rounded flex items-center justify-center text-[9px] font-bold text-white truncate px-1">
                    Clip 1: Hook
                  </div>
                  <div className="w-32 h-full bg-purple-600/40 rounded flex items-center justify-center text-[9px] font-bold text-white truncate px-1">
                    Clip 2: Feature
                  </div>
                  <div className="w-20 h-full bg-purple-700/40 rounded flex items-center justify-center text-[9px] font-bold text-white truncate px-1">
                    Clip 3: CTA
                  </div>
                </div>
              </div>

              {/* Track 2: Audio Voiceover */}
              <div className="flex items-center gap-2">
                <div className="w-16 text-[10px] font-bold text-slate-400 uppercase">Audio/VO</div>
                <div className="flex-1 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 p-1 flex items-center">
                  <div className="w-full h-full bg-emerald-500/30 rounded flex items-center px-2 text-[9px] font-bold text-emerald-300">
                    <Volume2 className="w-3 h-3 mr-1" />
                    AI Studio Narration + Cyber Beat 120BPM
                  </div>
                </div>
              </div>
            </div>
          </div>
          </HelpBubble>

          {/* Video Gallery Grid */}
          <HelpBubble
            enabled={helpEnabled}
            step="Asset Library"
            title="Click Any Clip to Watch It"
            message="All approved teasers and hardware demos are stored in one library. Click any thumbnail to play it in the monitor above."
            position="top"
            align="center"
          >
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="font-heading font-bold text-white text-sm">Media Assets Library ({state.studio.videos.length})</h5>
              {!viewOnly && (
                <label className="btn-secondary text-xs px-2.5 py-1.5 cursor-pointer flex items-center gap-1.5 text-purple-300 hover:text-white">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Import Video</span>
                  <input 
                    type="file" 
                    accept="video/*" 
                    onChange={handleVideoUpload} 
                    className="hidden" 
                  />
                </label>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {state.studio.videos.map((vid) => (
                <div 
                  key={vid.id}
                  onClick={() => setSelectedVideoUrl(vid.url)}
                  className={`p-2 rounded-xl cursor-pointer border transition-all ${
                    selectedVideoUrl === vid.url 
                      ? 'border-purple-500 bg-purple-500/20' 
                      : 'border-white/10 bg-slate-900/60 hover:bg-white/5'
                  }`}
                >
                  <div className="aspect-video bg-black rounded-lg overflow-hidden relative mb-1.5">
                    <video src={vid.url} className="w-full h-full object-cover" muted />
                    <div className="absolute top-1 right-1 px-1 rounded bg-black/60 text-[9px] text-white font-mono">
                      {vid.aspect}
                    </div>
                  </div>
                  <div className="text-xs font-bold text-white truncate">{vid.title}</div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-0.5">
                    <span>{vid.duration}</span>
                    <span className="text-purple-400 font-semibold">{vid.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </HelpBubble>

        </div>

      </div>

    </div>
  );
}
