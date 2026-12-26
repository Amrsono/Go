import React, { useState } from 'react';
import { 
  Share2, 
  Sparkles, 
  Send, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Smartphone, 
  TrendingUp, 
  Hash, 
  Flame, 
  Heart, 
  MessageCircle, 
  Bookmark, 
  Repeat,
  Plus,
  RefreshCw,
  Video
} from 'lucide-react';
import HelpBubble from './HelpBubble';

export default function SocialEngineTab({ state, updateState, viewOnly = false, helpEnabled = false }) {
  const [activePlatform, setActivePlatform] = useState('tiktok'); // 'tiktok', 'instagram', 'facebook'
  const [topic, setTopic] = useState('Autonomous Zero-to-Hero Product Launch');
  const [hook, setHook] = useState('');
  const [caption, setCaption] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPost, setSelectedPost] = useState(state.social.posts[0]);

  // AI Hook & Caption Generator
  const handleGenerateAI = () => {
    if (viewOnly) return;
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);

      const generatedHooks = {
        tiktok: 'Stop launching products like it is 2015 🛑 This new AI platform does 90% of the work in 60s.',
        instagram: 'The zero-to-hero blueprint top brands use to guarantee a sold-out product launch ✨',
        facebook: 'Introducing GO: The first all-in-one autonomous product launch operating system.'
      };

      const generatedCaptions = {
        tiktok: `${generatedHooks.tiktok}\n\n⚡ Instant Plan on a Page & Budget tracking\n⚡ 7rakni AI Video Reels generated automatically\n⚡ WhatsApp outreach bot closing pre-orders\n⚡ Zero-blocker QA verification\n\n👇 Comment "LAUNCH" or check link in bio for private alpha access!\n\n#startups #saas #aiagency #tiktokgrowth #automation #producthunt`,
        instagram: `${generatedHooks.instagram}\n\nLaunching a digital product usually means juggling 10 tabs, broken spreadsheets, and endless stress. GO solves that.\n\nKey Highlights:\n• Automated roadmap from day zero\n• High-def cinematic reels\n• 24/7 WhatsApp VIP conversion bot\n• Complete testing suite\n\n🔗 Link in Bio to test the demo!\n\n#growthhacking #techfounder #innovation #startuplife #entrepreneur`,
        facebook: `${generatedHooks.facebook}\n\nDesigned for modern founders and product teams who want to eliminate launch chaos. Get your plan on a page, viral video reels, and customer communication running autonomously today.\n\nExplore the interactive demo: https://go.launch/master`
      };

      const newHook = generatedHooks[activePlatform] || generatedHooks.tiktok;
      const newCaption = generatedCaptions[activePlatform] || generatedCaptions.tiktok;

      setHook(newHook);
      setCaption(newCaption);

      // Create new draft post
      const newPost = {
        id: `p_${Date.now()}`,
        platform: activePlatform,
        title: `${topic} (${activePlatform.toUpperCase()})`,
        hook: newHook,
        caption: newCaption,
        video: state.studio.selectedVideo || '/samples/test_vid.mp4',
        scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 16),
        status: 'Scheduled'
      };

      updateState(prev => ({
        ...prev,
        social: {
          ...prev.social,
          posts: [newPost, ...prev.social.posts]
        }
      }));
      setSelectedPost(newPost);
    }, 1200);
  };

  const publishNow = (postId) => {
    if (viewOnly) return;
    updateState(prev => ({
      ...prev,
      social: {
        ...prev.social,
        posts: prev.social.posts.map(p => p.id === postId ? { ...p, status: 'Published' } : p)
      }
    }));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <HelpBubble
        enabled={helpEnabled}
        step="Phase 3 · Organic & Viral Reach"
        title="How We Turn Reels Into Launch Momentum"
        message="Once videos leave 7rakni Studio, our Social Engine writes high-retention hooks, SEO captions, and hashtags tailored for TikTok, Instagram Reels, and Facebook — then schedules a synchronized rollout."
        bullets={[
          'Platform-native tone & hashtags for each channel',
          'Exact scheduling cadence across launch week',
          'Preview every post in the live phone mockup on the right'
        ]}
        position="bottom"
        align="center"
      >
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Share2 className="w-5 h-5 text-pink-400" />
              Social Media Engine
            </h2>
            <span className="badge badge-rose text-[10px]">Niche Content Engine</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated multi-platform post generation for TikTok, Instagram Reels, and Facebook Reels.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['tiktok', 'instagram', 'facebook'].map(plat => (
            <button
              key={plat}
              onClick={() => setActivePlatform(plat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                activePlatform === plat 
                  ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/30' 
                  : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {plat}
            </button>
          ))}
        </div>
      </div>
      </HelpBubble>

      {/* Grid: Generator on Left, Live Phone Viewport on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left 7 Cols: Post Creator & Queue */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* AI Generator Box */}
          <HelpBubble
            enabled={helpEnabled}
            step="Copywriting Automation"
            title="AI Viral Hook & Caption Engine"
            message="For each launch milestone, we draft 3-second scroll-stopping hooks, benefit-driven captions, and call-to-actions automatically. Generation is locked in View-Only mode."
            position="top"
            align="left"
          >
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading font-bold text-white text-base">AI Viral Content Generator</h3>
                <p className="text-xs text-slate-400">Generates 3-second thumb-stopping hooks and SEO-optimized captions</p>
              </div>
              <span className="badge badge-cyan font-mono text-[10px]">Niche AI Dispatcher</span>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1 font-semibold">Launch Topic / Feature Focus</label>
              <input 
                type="text" 
                disabled={viewOnly}
                className={`glass-input text-xs ${viewOnly ? 'opacity-75 cursor-not-allowed' : ''}`}
                value={topic}
                onChange={(e) => !viewOnly && setTopic(e.target.value)}
                placeholder="e.g. VIP Pre-order open, 3D Product Demo, Founder Journey"
              />
            </div>

            {!viewOnly ? (
              <button
                onClick={handleGenerateAI}
                disabled={isGenerating}
                className="w-full btn-primary bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 py-2.5 text-xs font-bold"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Generating {activePlatform.toUpperCase()} Viral Copy...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    Generate Hook, Caption & Hashtags for {activePlatform.toUpperCase()}
                  </span>
                )}
              </button>
            ) : (
              <div className="w-full py-2 px-3 rounded-xl bg-slate-900/80 border border-white/10 text-center text-[11px] font-semibold text-slate-400">
                Content generation disabled in Customer View-Only Mode
              </div>
            )}
          </div>
          </HelpBubble>

          {/* Scheduled Posts Queue */}
          <HelpBubble
            enabled={helpEnabled}
            step="Publishing Calendar"
            title="Scheduled Multi-Platform Queue"
            message="Every scheduled post lines up chronologically so your audience sees a consistent story across channels. Click any post card to preview how it looks on a smartphone."
            position="top"
            align="left"
          >
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-heading font-bold text-white text-base">Multi-Platform Scheduled Queue</h4>
              <span className="text-xs text-slate-400">{state.social.posts.length} Campaigns</span>
            </div>

            <div className="space-y-3">
              {state.social.posts.map((post) => (
                <div 
                  key={post.id}
                  onClick={() => setSelectedPost(post)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedPost?.id === post.id 
                      ? 'border-pink-500 bg-pink-500/10' 
                      : 'border-white/5 bg-slate-900/60 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-800 text-pink-300 font-mono">
                        {post.platform}
                      </span>
                      <span className="text-xs font-bold text-white truncate max-w-xs">{post.title}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {post.status === 'Published' ? (
                        <span className="badge badge-emerald text-[10px]">PUBLISHED</span>
                      ) : (
                        <span className="badge badge-amber text-[10px]">{post.status}</span>
                      )}
                      
                      {!viewOnly && post.status !== 'Published' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            publishNow(post.id);
                          }}
                          className="px-2 py-1 rounded bg-pink-600 hover:bg-pink-500 text-white text-[10px] font-bold"
                        >
                          Publish Now
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 mb-2 font-sans">
                    {post.hook}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {post.scheduledDate}
                    </span>
                    <span className="text-pink-300 font-semibold flex items-center gap-1 font-mono text-[10px]">
                      {post.platform.toUpperCase()} Reel Post
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </HelpBubble>

        </div>

        {/* Right 5 Cols: Ultra-Realistic Phone Viewport Mockup */}
        <HelpBubble
          enabled={helpEnabled}
          step="Customer Eye View"
          title="Live Mobile Viewport Preview"
          message="Before anything goes public, we inspect framing, captions, and safe zones inside this realistic phone frame so text and UI icons never cover your product."
          position="top"
          align="right"
          className="lg:col-span-5 lg:sticky lg:top-[168px] w-full"
        >
        <div className="glass-panel p-5 flex flex-col items-center w-full">
          
          <div className="w-full flex flex-col gap-1 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-heading font-bold text-white text-sm">Live Viewport Simulation</h4>
              <span className="badge badge-rose text-[10px] font-mono uppercase shrink-0">
                {selectedPost?.platform || activePlatform}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Previewing mobile safe zones &amp; captions</p>
          </div>

          {/* Smartphone Bezel */}
          <div className="w-full max-w-[290px] aspect-[9/17] max-h-[540px] bg-slate-950 rounded-[40px] border-[6px] border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between mx-auto">
            
            {/* Phone Notch / Dynamic Island */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-30"></div>

            {/* Video Background Layer */}
            <div className="absolute inset-0 z-0 bg-slate-900">
              <video 
                key={selectedPost?.video}
                src={selectedPost?.video || state.studio.selectedVideo} 
                className="w-full h-full object-cover" 
                autoPlay 
                loop 
                muted 
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80"></div>
            </div>

            {/* TikTok / Reels Floating Overlays */}
            <div className="relative z-10 p-4 pt-8 flex items-center justify-between text-white text-xs font-bold">
              <span>Following</span>
              <span className="border-b-2 border-white pb-0.5">For You</span>
              <span>Live</span>
            </div>

            {/* Right Action Icons (Like, Comment, Share) */}
            <div className="relative z-10 self-end mr-3 space-y-4 flex flex-col items-center text-white">
              <div className="flex flex-col items-center">
                <div className="p-2.5 rounded-full bg-black/40 backdrop-blur">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                </div>
                <span className="text-[10px] mt-0.5 font-bold">42.8K</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="p-2.5 rounded-full bg-black/40 backdrop-blur">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <span className="text-[10px] mt-0.5 font-bold">1,204</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="p-2.5 rounded-full bg-black/40 backdrop-blur">
                  <Bookmark className="w-5 h-5 text-amber-400 fill-amber-400" />
                </div>
                <span className="text-[10px] mt-0.5 font-bold">8.9K</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="p-2.5 rounded-full bg-black/40 backdrop-blur">
                  <Repeat className="w-5 h-5 text-white" />
                </div>
                <span className="text-[10px] mt-0.5 font-bold">Share</span>
              </div>
            </div>

            {/* Bottom Caption & User Details */}
            <div className="relative z-10 p-4 pb-6 space-y-1.5 text-white">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full overflow-hidden border border-white/40">
                  <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-cover" />
                </div>
                <span className="text-xs font-black">@go.mastermind</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-pink-600 text-white font-bold">Follow</span>
              </div>
              <p className="text-[11px] text-slate-100 line-clamp-3 leading-snug drop-shadow-md">
                {selectedPost?.caption || 'Excited to announce our public launch! #go #launch'}
              </p>
              <div className="text-[10px] text-slate-300 font-mono flex items-center gap-1">
                <span>🎵 Original Audio - GO Launch Beats</span>
              </div>
            </div>

          </div>

        </div>
        </HelpBubble>

      </div>

    </div>
  );
}
