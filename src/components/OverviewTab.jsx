import React from 'react';
import { 
  Rocket, 
  CheckCircle, 
  ArrowRight, 
  Sparkles, 
  TrendingUp, 
  Video, 
  MessageSquare, 
  Share2, 
  ShieldCheck, 
  DollarSign, 
  Users, 
  Flame,
  Zap,
  Play,
  Calendar,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import HelpBubble from './HelpBubble';

export default function OverviewTab({ state, updateState, setActiveTab, viewOnly = false, helpEnabled = false }) {
  const triggerBlast = () => {
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 }
    });
  };

  const completedMilestones = state.tdm.milestones.filter(m => m.status === 'Completed').length;
  const humanInterventions = state.whatsapp.conversations.filter(c => c.requiresHuman).length;

  const totalBudget = state.tdm.finances.totalBudget || 1;
  const projectedRevenue = state.tdm.finances.projectedRevenue || 0;
  const roi = (projectedRevenue / totalBudget).toFixed(1);

  const totalCampaigns = state.whatsapp.campaigns.length;
  const totalDispatches = state.whatsapp.campaigns.reduce((sum, c) => sum + (c.deliveredCount || 0), 0);
  const totalReads = state.whatsapp.campaigns.reduce((sum, c) => sum + (c.readCount || 0), 0);
  const readPct = totalDispatches > 0 ? Math.round((totalReads / totalDispatches) * 100) : 0;
  
  const totalConvs = state.whatsapp.conversations.length;
  const botHandledConvs = state.whatsapp.conversations.filter(c => !c.requiresHuman).length;
  const resolutionPct = totalConvs > 0 ? Math.round((botHandledConvs / totalConvs) * 100) : 100;

  const scheduledSocial = state.social.posts.filter(p => p.status === 'Scheduled').length;
  const publishedSocial = state.social.posts.filter(p => p.status === 'Published').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Hero Welcome Banner */}
      <HelpBubble
        enabled={helpEnabled}
        step="Overview · Zero to Hero"
        title="One Command Center for the Entire Launch"
        message="Instead of juggling spreadsheets, video tools, schedulers, and WhatsApp chats separately, we run your entire product launch inside one unified operating system so every phase stays aligned."
        bullets={[
          'Single source of truth from ideation to launch day',
          'Real-time visibility into progress, budget, assets & QA',
          'Click any phase card below to inspect how we execute it'
        ]}
        position="bottom"
        align="center"
      >
      <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 border border-white/10 bg-gradient-to-br from-indigo-950/80 via-slate-900/90 to-slate-950 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Autonomous Product Launch Operating System</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              From <span className="gradient-text">Zero to Hero</span> in One Workspace.
            </h2>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed">
              Every phase of your product launch orchestrated autonomously. TDM delivery tracking, 7rakni video reels, TikTok/Instagram auto-posting, WhatsApp marketing bot, and Test Nexus quality assurance all running synchronously.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => setActiveTab('tdm')}
              className="btn-secondary text-xs"
            >
              <Calendar className="w-4 h-4 text-indigo-400" />
              {viewOnly ? 'Explore Launch Plan' : 'View Launch Plan'}
            </button>
            {!viewOnly && (
              <button 
                onClick={() => {
                  triggerBlast();
                  setActiveTab('social');
                }}
                className="btn-primary text-xs"
              >
                <Rocket className="w-4 h-4" />
                Launch Quick Blast
              </button>
            )}
          </div>
        </div>
      </div>
      </HelpBubble>

      {/* Zero to Hero 5-Phase Interactive Pipeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Launch Pipeline Roadmap
            </h3>
            <p className="text-xs text-slate-400">Step-by-step autonomous progression from concept to global distribution</p>
          </div>
          <span className="badge badge-cyan font-mono text-[11px]">5 Modules Connected</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          
          {/* Phase 1: TDM */}
          <HelpBubble
            enabled={helpEnabled}
            step="Step 01 · Strategy"
            title="Plan on a Page (TDM)"
            message="We kick off by locking your product blueprint, target launch date, delivery milestones, and budget allocation inside a clear Plan on a Page."
            bullets={['Executive PPTX & Excel reporting', 'Owner-assigned delivery gates', 'Budget burn-down control']}
            position="top"
            align="left"
            showBadge={false}
          >
          <div 
            onClick={() => setActiveTab('tdm')}
            className="glass-card-interactive p-5 cursor-pointer relative group border-indigo-500/30 h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Phase 1</span>
              <span className="badge badge-emerald text-[10px]">Active</span>
            </div>
            <h4 className="font-heading font-bold text-white text-base group-hover:text-indigo-300 transition-colors">
              Plan on a Page
            </h4>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              TDM milestones, delivery gates, and budget burn-down governance.
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[11px] text-slate-400">
              <span>{completedMilestones} of {state.tdm.milestones.length} Gates</span>
              <ArrowRight className="w-3.5 h-3.5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
          </HelpBubble>

          {/* Phase 2: 7rakni */}
          <HelpBubble
            enabled={helpEnabled}
            step="Step 02 · Production"
            title="Visuals & Reels (7rakni)"
            message="Next, we produce scroll-stopping promo videos, product teasers, and talking-avatar reels tailored for TikTok, Instagram, and landscape showcases."
            bullets={['9:16 vertical & 16:9 widescreen formats', 'AI-assisted text-to-video & motion', 'Multi-track timeline & voiceover']}
            position="top"
            align="center"
            showBadge={false}
          >
          <div 
            onClick={() => setActiveTab('visuals')}
            className="glass-card-interactive p-5 cursor-pointer relative group border-purple-500/30 h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Phase 2</span>
              <span className="badge badge-violet text-[10px]">{state.studio.videos.length} Assets</span>
            </div>
            <h4 className="font-heading font-bold text-white text-base group-hover:text-purple-300 transition-colors">
              Visuals & Reels
            </h4>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              7rakni AI multimedia engine: text-to-video, lipsync, and promo clips.
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[11px] text-slate-400">
              <span className="text-purple-300 font-semibold">{state.studio.videos.length} Rendered</span>
              <ArrowRight className="w-3.5 h-3.5 text-purple-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
          </HelpBubble>

          {/* Phase 3: Social Engine */}
          <HelpBubble
            enabled={helpEnabled}
            step="Step 03 · Distribution"
            title="Social Media Engine"
            message="We pair each finished reel with thumb-stopping hooks, SEO captions, and hashtags, then queue them for TikTok, Instagram, and Facebook."
            bullets={['Platform-specific hooks & copy', 'Realistic live phone preview', 'Coordinated publishing calendar']}
            position="top"
            align="center"
            showBadge={false}
          >
          <div 
            onClick={() => setActiveTab('social')}
            className="glass-card-interactive p-5 cursor-pointer relative group border-pink-500/30 h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold text-pink-400 tracking-wider">Phase 3</span>
              <span className="badge badge-rose text-[10px]">{state.social.posts.length} Posts</span>
            </div>
            <h4 className="font-heading font-bold text-white text-base group-hover:text-pink-300 transition-colors">
              Social Engine
            </h4>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Niche Content Engine auto-generating viral hooks, captions & schedule.
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[11px] text-slate-400">
              <span>{scheduledSocial} Queued, {publishedSocial} Live</span>
              <ArrowRight className="w-3.5 h-3.5 text-pink-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
          </HelpBubble>

          {/* Phase 4: WhatsApp */}
          <HelpBubble
            enabled={helpEnabled}
            step="Step 04 · Conversion"
            title="WhatsApp CRM & Bot"
            message="Traffic converts directly in WhatsApp. Broadcast campaigns invite VIPs while our auto-responder answers FAQs 24/7 and escalates hot leads to a human."
            bullets={['Official Cloud API outreach', 'Instant keyword auto-replies', 'Seamless human takeover desk']}
            position="top"
            align="center"
            showBadge={false}
          >
          <div 
            onClick={() => setActiveTab('whatsapp')}
            className="glass-card-interactive p-5 cursor-pointer relative group border-emerald-500/30 h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Phase 4</span>
              {humanInterventions > 0 ? (
                <span className="badge bg-amber-500 text-slate-950 font-bold text-[10px] animate-pulse">
                  {humanInterventions} Human Needed
                </span>
              ) : (
                <span className="badge badge-emerald text-[10px]">Bot Online</span>
              )}
            </div>
            <h4 className="font-heading font-bold text-white text-base group-hover:text-emerald-300 transition-colors">
              WhatsApp CRM & Bot
            </h4>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Cloud API broadcast campaigns, auto-replies, and human takeover desk.
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[11px] text-slate-400">
              <span className="text-emerald-400 font-semibold">{totalDispatches > 0 ? `${totalDispatches} Dispatches` : 'Bot Active'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
          </HelpBubble>

          {/* Phase 5: Test Nexus */}
          <HelpBubble
            enabled={helpEnabled}
            step="Step 05 · Go-Live Safety"
            title="Test Nexus QA & Sign-Off"
            message="Before going public, every critical API, webhook, video stream, and responsive screen passes automated health checks to guarantee zero blockers."
            bullets={['Automated pre-launch test suites', 'Defect tracking & resolution register', 'Formal readiness score sign-off']}
            position="top"
            align="right"
            showBadge={false}
          >
          <div 
            onClick={() => setActiveTab('testing')}
            className="glass-card-interactive p-5 cursor-pointer relative group border-cyan-500/30 h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Phase 5</span>
              <span className="badge badge-cyan text-[10px]">{state.testing.readinessScore}% QA</span>
            </div>
            <h4 className="font-heading font-bold text-white text-base group-hover:text-cyan-300 transition-colors">
              Test Nexus QA
            </h4>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Automated launch health checks, webhook tests, and zero blocker signoff.
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[11px] text-slate-400">
              <span className="text-cyan-300 font-semibold">{state.testing.blockersCount} Blockers</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
          </HelpBubble>

        </div>
      </div>

      {/* Live Operational Metrics Grid */}
      <HelpBubble
        enabled={helpEnabled}
        step="Live Metrics"
        title="How We Measure Launch Readiness"
        message="Every KPI updates dynamically from the underlying modules — giving founders and stakeholders an instant snapshot of ROI, creative output, social queue, and WhatsApp responsiveness."
        position="top"
        align="center"
      >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Projected Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">
            ${(state.tdm.finances.projectedRevenue).toLocaleString()}
          </div>
          <div className="text-xs text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>ROI {roi}x (Budget: ${(state.tdm.finances.totalBudget).toLocaleString()})</span>
          </div>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Video Deliverables</span>
            <Video className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {state.studio.videos.length} Reels
          </div>
          <div className="text-xs text-purple-400 mt-1 font-semibold">
            {state.studio.videos.filter(v => v.status === 'Ready').length} Ready for Dissemination
          </div>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Social Content Queue</span>
            <Share2 className="w-4 h-4 text-pink-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {state.social.posts.length} Posts
          </div>
          <div className="text-xs text-pink-400 mt-1 font-semibold">
            {scheduledSocial} Scheduled • {publishedSocial} Live
          </div>
        </div>

        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">WhatsApp Performance</span>
            <MessageSquare className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {totalDispatches > 0 ? `${readPct}% Read` : `${totalConvs} Active Chats`}
          </div>
          <div className="text-xs text-emerald-400 mt-1 font-semibold">
            Auto-Bot: {resolutionPct}% Resolution Rate
          </div>
        </div>

      </div>
      </HelpBubble>

      {/* Featured Video Teaser & Recent Actions Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Live Launch Video Reel Preview */}
        <HelpBubble
          enabled={helpEnabled}
          step="Creative Showcase"
          title="Sample Launch Reel Output"
          message="This is where we preview the flagship launch video produced inside the 7rakni Studio before pushing it straight into your social schedule and paid ads."
          position="top"
          align="left"
          className="lg:col-span-2"
        >
        <div className="glass-panel p-6 space-y-4 h-full">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-heading font-bold text-white text-lg flex items-center gap-2">
                <Video className="w-4 h-4 text-indigo-400" />
                Featured Launch Reel Preview
              </h4>
              <p className="text-xs text-slate-400">Directly rendered by 7rakni Multimedia Suite</p>
            </div>
            <button 
              onClick={() => setActiveTab('visuals')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              {viewOnly ? 'Preview Studio' : 'Open Studio'} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-white/10 group">
            <video 
              src={state.studio.selectedVideo} 
              className="w-full h-full object-cover" 
              controls 
              loop 
              muted 
              autoPlay
            />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-mono text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              7RAKNI LIVE RENDER
            </div>
          </div>
        </div>
        </HelpBubble>

        {/* Right Col: Quick Launch Actions & Activity */}
        <HelpBubble
          enabled={helpEnabled}
          step="Guided Navigation"
          title={viewOnly ? 'Explore Every Launch Module' : 'Quick Action Deck'}
          message="In Admin mode, our launch team triggers broadcasts, video renders, and health checks in one click. In Customer Preview, click any row simply to tour that module."
          position="top"
          align="right"
        >
        <div className="glass-panel p-6 space-y-5 h-full">
          <div>
            <h4 className="font-heading font-bold text-white text-lg flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              {viewOnly ? 'Launch Modules Tour' : 'Quick Action Deck'}
            </h4>
            <p className="text-xs text-slate-400">
              {viewOnly ? 'Read-only navigation across all launch phases' : 'Instant triggers across all launch modules'}
            </p>
          </div>

          <div className="space-y-2.5">
            <button 
              onClick={() => setActiveTab('whatsapp')}
              className="w-full p-3 rounded-xl bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {viewOnly ? 'Preview WhatsApp CRM & Bot' : 'Broadcast WhatsApp VIP Offer'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {viewOnly
                      ? 'See broadcasts, bot rules & live desk'
                      : (state.whatsapp.campaigns[0] && state.whatsapp.campaigns[0].recipientsCount > 0 
                          ? `Send to ${state.whatsapp.campaigns[0].recipientsCount} waitlist contacts` 
                          : 'Configure broadcast campaign')}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
            </button>

            <button 
              onClick={() => setActiveTab('visuals')}
              className="w-full p-3 rounded-xl bg-white/5 hover:bg-purple-500/10 border border-white/5 hover:border-purple-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {viewOnly ? 'Preview 7rakni Video Studio' : 'Generate 7rakni TikTok Reel'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {viewOnly ? 'Inspect AI video workflow & timeline' : 'Text-to-Video with AI prompt'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400 transition-colors" />
            </button>

            <button 
              onClick={() => setActiveTab('testing')}
              className="w-full p-3 rounded-xl bg-white/5 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {viewOnly ? 'Inspect Test Nexus QA' : 'Run Test Nexus Health Check'}
                  </div>
                  <div className="text-[11px] text-slate-400">Verify APIs, webhooks, checkout</div>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            </button>

            <button 
              onClick={() => setActiveTab('tdm')}
              className="w-full p-3 rounded-xl bg-white/5 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Review Launch Budget & POAP</div>
                  <div className="text-[11px] text-slate-400">
                    {viewOnly ? 'Milestones, budgets & release gates' : 'Export PowerPoint & Excel'}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
            </button>
          </div>
        </div>
        </HelpBubble>

      </div>

    </div>
  );
}
