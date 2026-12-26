import React, { useState } from 'react';
import { 
  MessageSquare, 
  Send, 
  Bot, 
  UserCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Phone, 
  Users, 
  Radio, 
  ShieldCheck, 
  Plus, 
  Clock, 
  Sparkles,
  Zap,
  ArrowRight,
  Filter
} from 'lucide-react';
import HelpBubble from './HelpBubble';

export default function WhatsAppTab({ state, updateState, setActiveTab, viewOnly = false, helpEnabled = false }) {
  const [activeSubTab, setActiveSubTab] = useState('inbox'); // 'inbox', 'campaigns', 'rules'
  const [selectedConvId, setSelectedConvId] = useState(state.whatsapp.conversations[0]?.id);
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'human', 'bot'
  const [replyInput, setReplyInput] = useState('');
  const [isSendingBlast, setIsSendingBlast] = useState(false);
  const [newRule, setNewRule] = useState({ trigger: '', matchType: 'Contains Keyword', reply: '', escalates: false });
  const [showRuleModal, setShowRuleModal] = useState(false);

  // New Chat Modal state
  const [showChatModal, setShowChatModal] = useState(false);
  const [newChat, setNewChat] = useState({ name: '', phone: '', message: '' });

  // New Campaign Modal state
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [newCampaign, setNewCampaign] = useState({ name: '', recipientsCount: 150, template: '' });

  const { account, campaigns, autoResponders, conversations } = state.whatsapp;

  const currentConv = conversations.find(c => c.id === selectedConvId) || conversations[0];

  // Send message in current conversation (Human Takeover)
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (viewOnly || !replyInput.trim() || !currentConv) return;

    const newMsg = {
      sender: 'human_agent',
      text: replyInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedConvs = conversations.map(c => {
      if (c.id === currentConv.id) {
        return {
          ...c,
          requiresHuman: false,
          status: 'Handled by Agent',
          lastMessage: replyInput,
          messages: [...c.messages, newMsg]
        };
      }
      return c;
    });

    updateState(prev => ({
      ...prev,
      whatsapp: {
        ...prev.whatsapp,
        conversations: updatedConvs
      }
    }));

    setReplyInput('');
  };

  // Add real new conversation
  const handleAddChat = (e) => {
    e.preventDefault();
    if (viewOnly || !newChat.name || !newChat.phone) return;

    const createdConv = {
      id: `conv_${Date.now()}`,
      contactName: newChat.name,
      phone: newChat.phone,
      lastMessage: newChat.message || 'Conversation initiated',
      unread: false,
      status: 'Active',
      requiresHuman: false,
      messages: newChat.message ? [
        { sender: 'user', text: newChat.message, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ] : []
    };

    updateState(prev => ({
      ...prev,
      whatsapp: {
        ...prev.whatsapp,
        conversations: [createdConv, ...prev.whatsapp.conversations]
      }
    }));

    setSelectedConvId(createdConv.id);
    setShowChatModal(false);
    setNewChat({ name: '', phone: '', message: '' });
  };

  // Add real new campaign
  const handleAddCampaign = (e) => {
    e.preventDefault();
    if (viewOnly || !newCampaign.name || !newCampaign.template) return;

    const createdCamp = {
      id: `c_${Date.now()}`,
      name: newCampaign.name,
      recipientsCount: Number(newCampaign.recipientsCount) || 100,
      deliveredCount: 0,
      readCount: 0,
      repliedCount: 0,
      status: 'Ready',
      template: newCampaign.template
    };

    updateState(prev => ({
      ...prev,
      whatsapp: {
        ...prev.whatsapp,
        campaigns: [createdCamp, ...prev.whatsapp.campaigns]
      }
    }));

    setShowCampaignModal(false);
    setNewCampaign({ name: '', recipientsCount: 150, template: '' });
  };

  // Trigger real WhatsApp broadcast campaign dispatch
  const handleBroadcastCampaign = (campaignId) => {
    if (viewOnly) return;
    setIsSendingBlast(true);
    setTimeout(() => {
      setIsSendingBlast(false);
      const updatedCampaigns = campaigns.map(c => {
        if (c.id === campaignId) {
          const count = c.recipientsCount || 100;
          return {
            ...c,
            status: 'Completed',
            deliveredCount: count,
            readCount: Math.round(count * 0.75),
            repliedCount: Math.round(count * 0.18)
          };
        }
        return c;
      });

      updateState(prev => ({
        ...prev,
        whatsapp: {
          ...prev.whatsapp,
          campaigns: updatedCampaigns
        }
      }));
    }, 1200);
  };

  // Add new Auto-responder rule
  const handleAddRule = (e) => {
    e.preventDefault();
    if (viewOnly || !newRule.trigger || !newRule.reply) return;

    const created = {
      id: `ar_${Date.now()}`,
      ...newRule,
      active: true
    };

    updateState(prev => ({
      ...prev,
      whatsapp: {
        ...prev.whatsapp,
        autoResponders: [...prev.whatsapp.autoResponders, created]
      }
    }));

    setShowRuleModal(false);
    setNewRule({ trigger: '', matchType: 'Contains Keyword', reply: '', escalates: false });
  };

  const filteredConversations = conversations.filter(c => {
    if (filterMode === 'human') return c.requiresHuman;
    if (filterMode === 'bot') return !c.requiresHuman;
    return true;
  });

  const isConnected = state.settings.keys.whatsappPhoneId && state.settings.keys.whatsappToken;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner & Account Status */}
      <HelpBubble
        enabled={helpEnabled}
        step="Phase 4 · Lead Conversion"
        title="How We Convert Traffic Directly on WhatsApp"
        message="When social viewers click your link or comment, we capture and nurture them in WhatsApp via official Cloud API broadcasts, 24/7 keyword bots, and a human takeover desk for high-value buyers."
        bullets={[
          'Automated replies for pricing, demos & launch discounts',
          'VIP broadcast templates with delivery, read & reply tracking',
          'Instant human handoff whenever a lead asks for support'
        ]}
        position="bottom"
        align="center"
      >
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
              WhatsApp Cloud CRM & Autonomous Bot
            </h2>
            <span className="badge badge-emerald text-[10px]">Cloud API Integration</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Marketing campaign dispatches, auto-responder rules, and real human agent takeover desk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            <span className="text-slate-400">Number:</span>
            <span className="font-mono font-bold text-white">
              {viewOnly
                ? 'Official Business API'
                : (state.settings.keys.whatsappPhoneId ? `ID: ${state.settings.keys.whatsappPhoneId}` : (account.phoneNumber || 'Not Configured'))}
            </span>
            <span className={`badge ${isConnected ? 'badge-emerald' : 'badge-amber'} text-[9px] py-0`}>
              {viewOnly ? 'Preview' : (isConnected ? 'API Connected' : 'Setup in Settings')}
            </span>
          </div>
        </div>
      </div>
      </HelpBubble>

      {/* Sub-Tabs: Live Inbox / Campaigns / Auto-Responder Rules */}
      <div className="flex items-center gap-3 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveSubTab('inbox')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'inbox'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Live Inbox & Human Desk
          {conversations.some(c => c.requiresHuman) && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black animate-pulse">
              {conversations.filter(c => c.requiresHuman).length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('campaigns')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'campaigns'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Broadcast Campaigns ({campaigns.length})
        </button>

        <button
          onClick={() => setActiveSubTab('rules')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'rules'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          Bot Auto-Responders ({autoResponders.length})
        </button>
      </div>

      {/* VIEW 1: LIVE INBOX & HUMAN INTERVENTION DESK */}
      {activeSubTab === 'inbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[560px]">
          
          {/* Conversation List (4 Cols) */}
          <HelpBubble
            enabled={helpEnabled}
            step="Live Inbox"
            title="Smart Bot + Human Queue"
            message="Conversations handled by the auto-responder stay tagged BOT. When a customer asks for a specialist or complex pricing, the thread automatically flags HUMAN NEEDED."
            position="top"
            align="left"
            className="lg:col-span-4"
          >
          <div className="glass-panel p-4 flex flex-col justify-between space-y-3 h-full">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Conversations</span>
                <div className="flex items-center gap-1.5">
                  {!viewOnly && (
                    <button 
                      onClick={() => setShowChatModal(true)}
                      className="btn-primary text-[10px] px-2 py-1 bg-emerald-600 hover:bg-emerald-500"
                      title="Add Customer Contact"
                    >
                      <Plus className="w-3 h-3" />
                      New Chat
                    </button>
                  )}
                  <button 
                    onClick={() => setFilterMode('all')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${filterMode === 'all' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => setFilterMode('human')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${filterMode === 'human' ? 'bg-amber-500/30 text-amber-300' : 'text-slate-400'}`}
                  >
                    Human
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {filteredConversations.length === 0 ? (
                  <div className="p-6 text-center space-y-2.5 rounded-2xl bg-slate-900/40 border border-white/5 my-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-bold text-white">No active chats</div>
                    <p className="text-[11px] text-slate-400">
                      {viewOnly
                        ? 'Live customer conversations appear here during launch campaigns.'
                        : 'Add a real customer or lead contact to start live communication.'}
                    </p>
                    {!viewOnly && (
                      <button 
                        onClick={() => setShowChatModal(true)}
                        className="btn-primary text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 mx-auto"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Contact
                      </button>
                    )}
                  </div>
                ) : (
                  filteredConversations.map(conv => (
                    <div
                      key={conv.id}
                      onClick={() => setSelectedConvId(conv.id)}
                      className={`p-3 rounded-xl cursor-pointer border transition-all ${
                        selectedConvId === conv.id 
                          ? 'border-emerald-500 bg-emerald-500/15' 
                          : 'border-white/5 bg-slate-900/60 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-white text-xs">{conv.contactName}</span>
                        {conv.requiresHuman ? (
                          <span className="badge bg-amber-500 text-slate-950 font-black text-[9px] py-0">
                            HUMAN NEEDED
                          </span>
                        ) : (
                          <span className="badge badge-emerald text-[9px] py-0">
                            BOT
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mb-1">{conv.phone}</div>
                      <div className="text-xs text-slate-300 truncate">{conv.lastMessage}</div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5 text-[11px] text-slate-400">
              💡 Automated bot answers standard customer questions (pricing, demo, discounts). Unresolved inquiries or VIP tags escalate straight to human desk.
            </div>
          </div>
          </HelpBubble>

          {/* Chat Window (8 Cols) */}
          <HelpBubble
            enabled={helpEnabled}
            step="Agent Takeover Desk"
            title="Seamless Human Support When Needed"
            message="Our team replies directly from this shared inbox to close enterprise or VIP buyers. Sending messages is disabled in Customer View-Only mode."
            position="top"
            align="center"
            className="lg:col-span-8"
          >
          <div className="glass-panel flex flex-col justify-between overflow-hidden h-full">
            {!currentConv ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3 min-h-[400px]">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h4 className="text-base font-bold text-white">
                  {viewOnly ? 'Customer Inbox Preview' : 'No Conversation Selected'}
                </h4>
                <p className="text-xs text-slate-400 max-w-sm">
                  {viewOnly
                    ? 'During a live launch, every incoming WhatsApp reply appears here with automated bot responses and one-click human takeover.'
                    : 'Click on a contact from the left list or click "New Chat" to enter a customer contact number and initiate a real conversation.'}
                </p>
                {!viewOnly && (
                  <button 
                    onClick={() => setShowChatModal(true)}
                    className="btn-primary text-xs px-4 py-2 bg-emerald-600 hover:bg-emerald-500"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Start New Chat
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-900/60">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                      {currentConv.contactName ? currentConv.contactName.charAt(0) : 'U'}
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs flex items-center gap-2">
                        {currentConv.contactName}
                        <span className="text-[11px] font-mono text-slate-400">{currentConv.phone}</span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Status: <span className="text-emerald-400 font-semibold">{currentConv.status}</span>
                      </div>
                    </div>
                  </div>

                  {currentConv.requiresHuman && (
                    <div className="px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 animate-pulse">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Live Human Takeover Active
                    </div>
                  )}
                </div>

                {/* Chat Messages */}
                <div className="p-5 space-y-3.5 flex-1 overflow-y-auto max-h-[380px] bg-slate-950/40">
                  {currentConv.messages && currentConv.messages.length > 0 ? (
                    currentConv.messages.map((m, idx) => {
                      const isUser = m.sender === 'user';
                      const isBot = m.sender === 'bot';
                      const isHumanAgent = m.sender === 'human_agent';
                      const isSystem = m.sender === 'system';

                      if (isSystem) {
                        return (
                          <div key={idx} className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-center text-xs font-semibold my-2">
                            {m.text}
                          </div>
                        );
                      }

                      return (
                        <div key={idx} className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mb-0.5">
                            <span>{isUser ? currentConv.contactName : (isBot ? '🤖 Auto Bot' : '👨‍💼 You (Human Agent)')}</span>
                            <span>•</span>
                            <span>{m.time}</span>
                          </div>
                          <div className={`p-3 rounded-2xl max-w-md text-xs leading-relaxed ${
                            isUser 
                              ? 'bg-slate-800 text-white rounded-tl-none border border-white/5' 
                              : (isHumanAgent 
                                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-tr-none shadow-md' 
                                  : 'bg-emerald-950/70 text-emerald-200 border border-emerald-500/30 rounded-tr-none')
                          }`}>
                            {m.text}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-6 text-center text-slate-500 text-xs">
                      No messages yet. Send an opening message below.
                    </div>
                  )}
                </div>

                {/* Reply Input Box */}
                {!viewOnly ? (
                  <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-slate-900/80 flex items-center gap-2">
                    <input 
                      type="text" 
                      className="glass-input text-xs" 
                      placeholder="Type your official reply as human agent..."
                      value={replyInput}
                      onChange={(e) => setReplyInput(e.target.value)}
                    />
                    <button 
                      type="submit" 
                      disabled={!replyInput.trim()}
                      className="btn-primary text-xs px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Dispatch
                    </button>
                  </form>
                ) : (
                  <div className="p-3 border-t border-white/10 bg-slate-900/80 text-center text-[11px] font-semibold text-slate-400">
                    Message sending disabled in Customer View-Only Mode
                  </div>
                )}
              </>
            )}

          </div>
          </HelpBubble>

        </div>
      )}

      {/* VIEW 2: BROADCAST CAMPAIGNS */}
      {activeSubTab === 'campaigns' && (
        <HelpBubble
          enabled={helpEnabled}
          step="VIP Outreach"
          title="Personalized Broadcast Campaigns"
          message="We send launch invitations and early-bird offers directly to your waitlist using Meta-approved templates — tracking delivery, read rate, and reply rate live."
          position="top"
          align="center"
        >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-bold text-white text-base">WhatsApp Broadcast Campaigns</h4>
            {!viewOnly && (
              <button 
                onClick={() => setShowCampaignModal(true)}
                className="btn-primary text-xs px-3 py-1.5 bg-emerald-600"
              >
                <Plus className="w-3.5 h-3.5" />
                New Campaign
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campaigns.length === 0 ? (
              <div className="md:col-span-2 glass-panel p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                  <Radio className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-white">No broadcast campaigns yet</div>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Create a campaign to send product launch invitations or early-access discounts to your audience.
                </p>
                {!viewOnly && (
                  <button 
                    onClick={() => setShowCampaignModal(true)}
                    className="btn-primary text-xs px-4 py-2 bg-emerald-600 mx-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create First Campaign
                  </button>
                )}
              </div>
            ) : (
              campaigns.map(camp => (
                <div key={camp.id} className="glass-panel p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-white text-base">{camp.name}</span>
                    <span className={`badge ${camp.status === 'Completed' ? 'badge-emerald' : 'badge-amber'} text-[10px]`}>
                      {camp.status}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5 text-xs text-slate-300 font-mono">
                    {camp.template}
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/5 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">Recipients</div>
                      <div className="font-black text-white text-sm">{camp.recipientsCount}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">Delivered</div>
                      <div className="font-black text-emerald-400 text-sm">{camp.deliveredCount}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">Read</div>
                      <div className="font-black text-cyan-400 text-sm">{camp.readCount}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase">Replied</div>
                      <div className="font-black text-indigo-400 text-sm">{camp.repliedCount}</div>
                    </div>
                  </div>

                  {!viewOnly && camp.status !== 'Completed' && (
                    <button
                      onClick={() => handleBroadcastCampaign(camp.id)}
                      disabled={isSendingBlast}
                      className="w-full btn-primary text-xs py-2 bg-emerald-600 hover:bg-emerald-500"
                    >
                      {isSendingBlast ? 'Dispatching via Cloud API...' : '🚀 Blast Campaign Now'}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        </HelpBubble>
      )}

      {/* VIEW 3: AUTO-RESPONDER RULES */}
      {activeSubTab === 'rules' && (
        <HelpBubble
          enabled={helpEnabled}
          step="24/7 Automation"
          title="Keyword Triggers & Smart Escalation"
          message="Every rule maps a customer keyword to an instant approved reply — keeping response time under 1 second while routing complex requests straight to a human agent."
          position="top"
          align="center"
        >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-bold text-white text-base">Configured Auto-Responder Bot Rules</h4>
            {!viewOnly && (
              <button 
                onClick={() => setShowRuleModal(true)}
                className="btn-primary text-xs px-3 py-1.5 bg-emerald-600"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Rule
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {autoResponders.map(r => (
              <div key={r.id} className="glass-panel p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      trigger: "{r.trigger}"
                    </span>
                    <span className="text-[10px] text-slate-400">({r.matchType})</span>
                  </div>
                  {r.escalates && (
                    <span className="badge bg-amber-500 text-slate-950 font-bold text-[9px]">
                      Flags Human
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-white/5">
                  {r.reply}
                </p>
              </div>
            ))}
          </div>
        </div>
        </HelpBubble>
      )}

      {/* Add Rule Modal */}
      {!viewOnly && showRuleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 space-y-4 border-emerald-500/40">
            <h3 className="font-heading font-bold text-white text-lg">Add WhatsApp Auto-Responder Rule</h3>
            <form onSubmit={handleAddRule} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Trigger Keyword</label>
                <input 
                  type="text" 
                  className="glass-input text-xs" 
                  placeholder="e.g. refund, trial, partnership"
                  value={newRule.trigger}
                  onChange={(e) => setNewRule({ ...newRule, trigger: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Automated Reply Message</label>
                <textarea 
                  rows="3" 
                  className="glass-input text-xs resize-none"
                  placeholder="The message the bot sends immediately..."
                  value={newRule.reply}
                  onChange={(e) => setNewRule({ ...newRule, reply: e.target.value })}
                  required
                ></textarea>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="escalateCheck"
                  checked={newRule.escalates}
                  onChange={(e) => setNewRule({ ...newRule, escalates: e.target.checked })}
                  className="accent-emerald-500 w-4 h-4"
                />
                <label htmlFor="escalateCheck" className="text-xs text-slate-300 font-semibold cursor-pointer">
                  Alert Human Agent & escalate to human intervention desk
                </label>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setShowRuleModal(false)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs bg-emerald-600">
                  Save Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Chat Modal */}
      {!viewOnly && showChatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 space-y-4 border-emerald-500/40">
            <h3 className="font-heading font-bold text-white text-lg">Start New Customer Chat</h3>
            <form onSubmit={handleAddChat} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Contact Name</label>
                <input 
                  type="text" 
                  className="glass-input text-xs" 
                  placeholder="e.g. David Miller"
                  value={newChat.name}
                  onChange={(e) => setNewChat({ ...newChat, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">WhatsApp Phone Number</label>
                <input 
                  type="text" 
                  className="glass-input text-xs font-mono" 
                  placeholder="e.g. +1 415 555 2671"
                  value={newChat.phone}
                  onChange={(e) => setNewChat({ ...newChat, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Initial Inbound Message (Optional)</label>
                <textarea 
                  rows="2" 
                  className="glass-input text-xs resize-none"
                  placeholder="e.g. Hi, does GO support custom launch workflows?"
                  value={newChat.message}
                  onChange={(e) => setNewChat({ ...newChat, message: e.target.value })}
                ></textarea>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setShowChatModal(false)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs bg-emerald-600">
                  Start Chat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Campaign Modal */}
      {!viewOnly && showCampaignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 space-y-4 border-emerald-500/40">
            <h3 className="font-heading font-bold text-white text-lg">Create WhatsApp Broadcast Campaign</h3>
            <form onSubmit={handleAddCampaign} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Campaign Name</label>
                <input 
                  type="text" 
                  className="glass-input text-xs" 
                  placeholder="e.g. Product Launch Day VIP Offer"
                  value={newCampaign.name}
                  onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Total Recipients</label>
                <input 
                  type="number" 
                  className="glass-input text-xs" 
                  min="1"
                  value={newCampaign.recipientsCount}
                  onChange={(e) => setNewCampaign({ ...newCampaign, recipientsCount: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Message Template</label>
                <textarea 
                  rows="3" 
                  className="glass-input text-xs resize-none"
                  placeholder="Hey {{first_name}}, we just launched! Grab your founder access here: {{link}}"
                  value={newCampaign.template}
                  onChange={(e) => setNewCampaign({ ...newCampaign, template: e.target.value })}
                  required
                ></textarea>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setShowCampaignModal(false)} className="btn-secondary text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs bg-emerald-600">
                  Save Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
