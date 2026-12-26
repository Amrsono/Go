import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Eye, 
  MessageSquare, 
  Share2, 
  ShieldCheck, 
  Video, 
  Filter, 
  ArrowUpRight, 
  ArrowDownRight,
  Flame,
  Zap,
  Globe,
  Kanban,
  CheckCircle2
} from 'lucide-react';
import HelpBubble from './HelpBubble';

export default function AnalyticsTab({ state, viewOnly = false, helpEnabled = false }) {
  const [timeRange, setTimeRange] = useState('7d');

  // Compute real dynamic metrics from live store state
  const totalPosts = state.social.posts.length;
  const scheduledPosts = state.social.posts.filter(p => p.status === 'Scheduled').length;
  const publishedPosts = state.social.posts.filter(p => p.status === 'Published').length;

  const totalCampaigns = state.whatsapp.campaigns.length;
  const totalDispatches = state.whatsapp.campaigns.reduce((sum, c) => sum + (c.deliveredCount || 0), 0);
  const totalRecipients = state.whatsapp.campaigns.reduce((sum, c) => sum + (c.recipientsCount || 0), 0);
  const totalReads = state.whatsapp.campaigns.reduce((sum, c) => sum + (c.readCount || 0), 0);
  const readRate = totalDispatches > 0 ? Math.round((totalReads / totalDispatches) * 100) : 0;

  const totalConvs = state.whatsapp.conversations.length;
  const botHandledConvs = state.whatsapp.conversations.filter(c => !c.requiresHuman).length;
  const botResolutionRate = totalConvs > 0 ? Math.round((botHandledConvs / totalConvs) * 100) : 100;

  const completedMilestones = state.tdm.milestones.filter(m => m.status === 'Completed').length;
  const totalMilestones = state.tdm.milestones.length;
  const milestonePct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const totalBudget = state.tdm.finances.totalBudget;
  const spentBudget = state.tdm.finances.spentBudget;
  const budgetUtilization = totalBudget > 0 ? Math.round((spentBudget / totalBudget) * 100) : 0;

  const openDefects = state.testing.defects.filter(d => d.status !== 'Fixed').length;

  // Real channel metrics breakdown
  const channelMetrics = [
    { 
      channel: 'TikTok', 
      posts: state.social.posts.filter(p => p.platform === 'tiktok').length,
      status: `${state.social.posts.filter(p => p.platform === 'tiktok' && p.status === 'Published').length} Published, ${state.social.posts.filter(p => p.platform === 'tiktok' && p.status === 'Scheduled').length} Scheduled`,
      color: 'from-pink-500 to-rose-600',
      tag: 'Short-Form Video'
    },
    { 
      channel: 'Instagram Reels', 
      posts: state.social.posts.filter(p => p.platform === 'instagram').length,
      status: `${state.social.posts.filter(p => p.platform === 'instagram' && p.status === 'Published').length} Published, ${state.social.posts.filter(p => p.platform === 'instagram' && p.status === 'Scheduled').length} Scheduled`,
      color: 'from-purple-500 to-pink-600',
      tag: 'Visual Showcase'
    },
    { 
      channel: 'Facebook Video', 
      posts: state.social.posts.filter(p => p.platform === 'facebook').length,
      status: `${state.social.posts.filter(p => p.platform === 'facebook' && p.status === 'Published').length} Published, ${state.social.posts.filter(p => p.platform === 'facebook' && p.status === 'Scheduled').length} Scheduled`,
      color: 'from-blue-600 to-indigo-600',
      tag: 'Community Blast'
    },
    { 
      channel: 'WhatsApp Cloud CRM', 
      posts: `${totalCampaigns} Campaigns`,
      status: `${totalDispatches} Dispatched • ${readRate}% Read Rate`,
      color: 'from-emerald-500 to-teal-600',
      tag: 'Direct Messaging'
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner & Telemetry Status */}
      <HelpBubble
        enabled={helpEnabled}
        step="Executive Intelligence"
        title="Unified Reporting Across Every Channel"
        message="Rather than pulling separate spreadsheets from TikTok, Instagram, WhatsApp, and finance tools, we aggregate real launch metrics into one executive scorecard."
        position="bottom"
        align="center"
      >
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              Unified Launch Intelligence & Analytics
            </h2>
            <span className="badge badge-cyan text-[10px]">Real-Time Telemetry</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real dynamic metrics aggregated directly from TDM, 7rakni Video Studio, Social Engine, WhatsApp CRM, and Test Nexus.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['24h', '7d', 'all'].map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                timeRange === r 
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30' 
                  : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {r === '24h' ? 'Last 24 Hours' : (r === '7d' ? 'Last 7 Days' : 'Lifetime')}
            </button>
          ))}
        </div>
      </div>
      </HelpBubble>

      {/* Primary Real KPI Ribbon */}
      <HelpBubble
        enabled={helpEnabled}
        step="Core KPIs"
        title="Live Performance Indicators"
        message="These four pillars track the exact health of your launch: social reach pipeline, bot efficiency, financial discipline, and technical stability."
        position="top"
        align="center"
      >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Social Engine Distribution */}
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs uppercase font-semibold">Active Social Queue</span>
            <Share2 className="w-4 h-4 text-pink-400" />
          </div>
          <div className="text-3xl font-black text-white">{totalPosts}</div>
          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-medium">
            <span className="text-emerald-400 font-bold">{scheduledPosts} Scheduled</span>
            <span>•</span>
            <span className="text-indigo-400 font-bold">{publishedPosts} Published</span>
          </div>
        </div>

        {/* Card 2: WhatsApp CRM Resolution */}
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs uppercase font-semibold">WhatsApp Bot Resolution</span>
            <MessageSquare className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">{botResolutionRate}%</div>
          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-medium">
            <span className="text-emerald-400 font-bold">{botHandledConvs} Handled by Bot</span>
            <span>•</span>
            <span className="text-amber-400 font-bold">{totalConvs - botHandledConvs} Escalated</span>
          </div>
        </div>

        {/* Card 3: Budget Spent vs Target */}
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs uppercase font-semibold">Budget Executed</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-black text-white">${spentBudget.toLocaleString()}</div>
          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-medium">
            <span className="text-amber-300 font-bold">{budgetUtilization}%</span>
            <span>of ${totalBudget.toLocaleString()} Total</span>
          </div>
        </div>

        {/* Card 4: Test Nexus QA Stability */}
        <div className="glass-panel p-5">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs uppercase font-semibold">QA Readiness Score</span>
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-black text-white">{state.testing.readinessScore}%</div>
          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1 font-medium">
            {openDefects === 0 ? (
              <span className="text-emerald-400 font-bold">0 Critical Blockers</span>
            ) : (
              <span className="text-rose-400 font-bold">{openDefects} Open Defects</span>
            )}
          </div>
        </div>

      </div>
      </HelpBubble>

      {/* Cross-Channel Performance Grid */}
      <HelpBubble
        enabled={helpEnabled}
        step="Channel Attribution"
        title="Where Demand Comes From"
        message="We break down deliverables and execution status per channel so you can quickly see which platform carries the strongest momentum."
        position="top"
        align="center"
      >
      <div className="glass-panel p-6 space-y-4">
        <h3 className="font-heading font-bold text-white text-base">Channel Attribution & Real Pipeline Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {channelMetrics.map((cm, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-900/80 border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">{cm.channel}</span>
                <span className="badge badge-cyan text-[10px] font-mono">{cm.tag}</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Queued Deliverables:</span>
                  <span className="font-mono text-white font-bold">{cm.posts}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Execution Status:</span>
                  <span className="font-mono text-slate-300 font-semibold">{cm.status}</span>
                </div>
              </div>

              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className={`h-full bg-gradient-to-r ${cm.color}`} style={{ width: '100%' }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </HelpBubble>

      {/* End-to-End Real Launch Pipeline Funnel */}
      <HelpBubble
        enabled={helpEnabled}
        step="Zero-to-Hero Progress"
        title="Full-Lifecycle Completion Tracker"
        message="Track the entire journey from Phase 1 planning gates through final QA sign-off in one view — confirming every stage is ready before scale-up."
        position="top"
        align="center"
      >
      <div className="glass-panel p-6 space-y-4">
        <h3 className="font-heading font-bold text-white text-base">End-to-End Launch Execution Progress</h3>
        
        <div className="space-y-3">
          {[
            { 
              stage: '1. POAP Milestones Delivery Gates', 
              count: `${completedMilestones} / ${totalMilestones} Gates Completed`, 
              pct: milestonePct, 
              color: 'from-blue-500 to-indigo-500' 
            },
            { 
              stage: '2. 7rakni Video & Reels Assets Ready', 
              count: `${state.studio.videos.length} Video Clips Produced`, 
              pct: Math.min(100, state.studio.videos.length * 25), 
              color: 'from-indigo-500 to-purple-500' 
            },
            { 
              stage: '3. Social Engine Scheduled Content', 
              count: `${totalPosts} Posts Queued across Channels`, 
              pct: Math.min(100, totalPosts * 30), 
              color: 'from-purple-500 to-pink-500' 
            },
            { 
              stage: '4. WhatsApp CRM Broadcast Setup', 
              count: `${totalCampaigns} Campaigns Configured (${totalDispatches} Dispatches)`, 
              pct: totalCampaigns > 0 ? 100 : 0, 
              color: 'from-emerald-500 to-teal-500' 
            },
            { 
              stage: '5. Test Nexus Automated Launch Health Verification', 
              count: `${state.testing.readinessScore}% QA Readiness Passed`, 
              pct: state.testing.readinessScore, 
              color: 'from-cyan-500 to-emerald-400' 
            }
          ].map((st, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-300">{st.stage}</span>
                <span className="font-mono text-white">{st.count} ({st.pct}%)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full bg-gradient-to-r ${st.color} transition-all duration-700`}
                  style={{ width: `${Math.max(3, st.pct)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </HelpBubble>

    </div>
  );
}
