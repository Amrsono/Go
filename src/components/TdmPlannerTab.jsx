import React, { useState } from 'react';
import { 
  Kanban, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Download, 
  FileSpreadsheet, 
  Presentation, 
  ShieldCheck, 
  Layers,
  ChevronRight,
  Filter
} from 'lucide-react';
import pptxgen from 'pptxgenjs';
import * as XLSX from 'xlsx';
import HelpBubble from './HelpBubble';

export default function TdmPlannerTab({ state, updateState, viewOnly = false, helpEnabled = false }) {
  const [activeSubTab, setActiveSubTab] = useState('poap'); // 'poap', 'finances', 'governance'
  const [filterPhase, setFilterPhase] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMilestone, setNewMilestone] = useState({
    title: '',
    phase: 'implementing',
    date: new Date().toISOString().split('T')[0],
    owner: '',
    weight: 'High'
  });

  const { phases, milestones, finances } = state.tdm;

  // Toggle milestone status
  const toggleMilestoneStatus = (id) => {
    if (viewOnly) return;
    const updated = milestones.map(m => {
      if (m.id === id) {
        const nextStatus = m.status === 'Completed' ? 'In Progress' : (m.status === 'In Progress' ? 'Blocked' : 'Completed');
        return { ...m, status: nextStatus };
      }
      return m;
    });
    updateState(prev => ({
      ...prev,
      tdm: { ...prev.tdm, milestones: updated }
    }));
  };

  // Add new milestone
  const handleAddMilestone = (e) => {
    e.preventDefault();
    if (viewOnly || !newMilestone.title) return;
    const added = {
      id: `m_${Date.now()}`,
      ...newMilestone,
      status: 'In Progress'
    };
    updateState(prev => ({
      ...prev,
      tdm: { ...prev.tdm, milestones: [...prev.tdm.milestones, added] }
    }));
    setShowAddModal(false);
    setNewMilestone({
      title: '',
      phase: 'implementing',
      date: new Date().toISOString().split('T')[0],
      owner: '',
      weight: 'High'
    });
  };

  // Export to PowerPoint PPTX
  const exportPptx = () => {
    const pres = new pptxgen();
    pres.layout = 'LAYOUT_16x9';

    // Slide 1: Title Slide
    const slide1 = pres.addSlide();
    slide1.background = { color: '07090E' };
    slide1.addText('GO — Plan on a Page (POAP)', {
      x: 1, y: 1.5, w: 11, h: 1, fontSize: 36, bold: true, color: '38BDF8'
    });
    slide1.addText(`${state.product.name} — Comprehensive Delivery & Launch Roadmap`, {
      x: 1, y: 2.7, w: 11, h: 0.8, fontSize: 18, color: 'CBD5E1'
    });
    slide1.addText(`Target Launch Date: ${state.product.launchDate} | Generated autonomously by GO Master`, {
      x: 1, y: 5.5, w: 11, h: 0.5, fontSize: 12, color: '94A3B8'
    });

    // Slide 2: POAP Milestones Slide
    const slide2 = pres.addSlide();
    slide2.background = { color: '07090E' };
    slide2.addText('Delivery Milestones & Phase Progress', {
      x: 0.8, y: 0.6, w: 11, h: 0.6, fontSize: 24, bold: true, color: 'F8FAFC'
    });

    const rows = [
      ['Milestone Title', 'Phase', 'Target Date', 'Owner', 'Status']
    ];
    milestones.forEach(m => {
      rows.push([m.title, m.phase.toUpperCase(), m.date, m.owner, m.status]);
    });

    slide2.addTable(rows, {
      x: 0.8, y: 1.5, w: 11.5, colW: [4.5, 2.0, 1.8, 1.8, 1.4],
      fill: { color: '0F172A' },
      color: 'FFFFFF',
      fontSize: 11,
      border: { pt: 1, color: '334155' }
    });

    // Slide 3: Finances
    const slide3 = pres.addSlide();
    slide3.background = { color: '07090E' };
    slide3.addText('Launch Budget & Financial Governance', {
      x: 0.8, y: 0.6, w: 11, h: 0.6, fontSize: 24, bold: true, color: 'F8FAFC'
    });
    slide3.addText(`Total Budget: $${finances.totalBudget.toLocaleString()} | Spent: $${finances.spentBudget.toLocaleString()} | Projected Revenue: $${finances.projectedRevenue.toLocaleString()}`, {
      x: 0.8, y: 1.3, w: 11, h: 0.5, fontSize: 14, color: '34D399'
    });

    const finRows = [
      ['Category', 'Allocated ($)', 'Spent ($)', 'Remaining ($)']
    ];
    finances.categories.forEach(c => {
      finRows.push([c.name, `$${c.allocated.toLocaleString()}`, `$${c.spent.toLocaleString()}`, `$${(c.allocated - c.spent).toLocaleString()}`]);
    });

    slide3.addTable(finRows, {
      x: 0.8, y: 2.0, w: 11.5, colW: [4.5, 2.3, 2.3, 2.4],
      fill: { color: '0F172A' },
      color: 'FFFFFF',
      fontSize: 11,
      border: { pt: 1, color: '334155' }
    });

    pres.writeFile({ fileName: `GO_Launch_Plan_${state.product.name.replace(/\s+/g, '_')}.pptx` });
  };

  // Export to Excel XLSX
  const exportExcel = () => {
    const wb = XLSX.utils.book_new();
    
    // Milestones Sheet
    const wsMilestones = XLSX.utils.json_to_sheet(milestones);
    XLSX.utils.book_append_sheet(wb, wsMilestones, 'Milestones');

    // Finances Sheet
    const wsFinances = XLSX.utils.json_to_sheet(finances.categories);
    XLSX.utils.book_append_sheet(wb, wsFinances, 'Budget_Categories');

    XLSX.writeFile(wb, `GO_Launch_Finances_${state.product.name.replace(/\s+/g, '_')}.xlsx`);
  };

  const filteredMilestones = filterPhase === 'all' 
    ? milestones 
    : milestones.filter(m => m.phase === filterPhase);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner & Exporter Controls */}
      <HelpBubble
        enabled={helpEnabled}
        step="Phase 1 · TDM Governance"
        title="How We Plan Your Launch From Day Zero"
        message="We turn your vision into a structured Plan on a Page (POAP). Every task gets an owner, deadline, priority, and budget line — eliminating launch guesswork."
        bullets={[
          'Structured 5-phase delivery pipeline',
          'Executive PPTX decks & Excel financial ledgers generated for stakeholders',
          'Formal release gates prevent launching before everything is ready'
        ]}
        position="bottom"
        align="center"
      >
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Kanban className="w-5 h-5 text-indigo-400" />
              TDM Launch Plan & Governance
            </h2>
            <span className="badge badge-violet text-[10px]">TDM Concept</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Plan on a page (POAP), delivery milestones, budget burn-down, and release gate sign-offs.
          </p>
        </div>

        {!viewOnly ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <button 
              onClick={exportPptx}
              className="btn-secondary text-xs px-3 py-2 text-indigo-300 hover:text-white"
              title="Download Plan on a Page PowerPoint Deck"
            >
              <Presentation className="w-4 h-4 text-indigo-400" />
              Export PPTX
            </button>
            <button 
              onClick={exportExcel}
              className="btn-secondary text-xs px-3 py-2 text-emerald-300 hover:text-white"
              title="Download Excel Financial & Delivery Ledger"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              Export Excel
            </button>
            <button 
              onClick={() => setShowAddModal(true)}
              className="btn-primary text-xs px-3.5 py-2"
            >
              <Plus className="w-4 h-4" />
              Add Milestone
            </button>
          </div>
        ) : (
          <span className="badge badge-cyan text-[10px]">Read-Only Blueprint</span>
        )}
      </div>
      </HelpBubble>

      {/* Sub-Navigation: POAP vs Finances vs Governance */}
      <div className="flex items-center gap-3 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveSubTab('poap')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'poap'
              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Plan on a Page (POAP)
        </button>
        <button
          onClick={() => setActiveSubTab('finances')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'finances'
              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Finances & Budget
        </button>
        <button
          onClick={() => setActiveSubTab('governance')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'governance'
              ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          Release Governance
        </button>
      </div>

      {/* VIEW 1: POAP TIMELINE & MILESTONES */}
      {activeSubTab === 'poap' && (
        <div className="space-y-6">
          
          {/* Phase Progress Bars */}
          <HelpBubble
            enabled={helpEnabled}
            step="Stage Tracking"
            title="5-Phase Delivery Progression"
            message="Each launch moves sequentially from Funnel & Ideation to Go-Live Campaign. You can click any phase card to filter the milestones table below and inspect its exact deliverables."
            position="bottom"
            align="center"
          >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {phases.map((ph) => (
              <div 
                key={ph.id}
                onClick={() => setFilterPhase(filterPhase === ph.id ? 'all' : ph.id)}
                className={`glass-panel p-4 cursor-pointer transition-all ${
                  filterPhase === ph.id ? 'border-indigo-500 bg-indigo-500/10' : ''
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-white truncate">{ph.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{ph.progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                    style={{ width: `${ph.progress}%` }}
                  ></div>
                </div>
                <div className="text-[10px] text-slate-400 truncate">Owner: {ph.owner}</div>
              </div>
            ))}
          </div>
          </HelpBubble>

          {/* Filter & Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs text-slate-400">Filtering:</span>
              <span className="text-xs font-bold text-white uppercase">{filterPhase}</span>
              {filterPhase !== 'all' && (
                <button 
                  onClick={() => setFilterPhase('all')} 
                  className="text-[11px] text-indigo-400 hover:underline ml-2"
                >
                  Clear filter
                </button>
              )}
            </div>
            <div className="text-xs text-slate-400">
              Showing {filteredMilestones.length} of {milestones.length} milestones
            </div>
          </div>

          {/* Milestones Table */}
          <HelpBubble
            enabled={helpEnabled}
            step="Execution Tracker"
            title="Milestones & Accountability Matrix"
            message="Every deliverable has a clear owner, target date, and priority weight. Our Admin team updates milestone statuses live — customers see real-time progress without accidental changes."
            position="top"
            align="center"
          >
          <div className="glass-panel overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-slate-900/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Milestone</th>
                  <th className="py-3 px-4">Phase</th>
                  <th className="py-3 px-4">Target Date</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {filteredMilestones.map((m) => (
                  <tr key={m.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4">
                      {viewOnly ? (
                        <div className="flex items-center gap-1.5 cursor-default">
                          {m.status === 'Completed' && (
                            <span className="badge badge-emerald flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> Completed
                            </span>
                          )}
                          {m.status === 'In Progress' && (
                            <span className="badge badge-amber flex items-center gap-1">
                              <Clock className="w-3 h-3" /> In Progress
                            </span>
                          )}
                          {m.status === 'Blocked' && (
                            <span className="badge badge-rose flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> Blocked
                            </span>
                          )}
                          {m.status === 'Planned' && (
                            <span className="badge badge-cyan flex items-center gap-1">
                              Planned
                            </span>
                          )}
                        </div>
                      ) : (
                        <button 
                          onClick={() => toggleMilestoneStatus(m.id)}
                          className="flex items-center gap-1.5 focus:outline-none cursor-pointer"
                          title="Click to cycle status"
                        >
                          {m.status === 'Completed' && (
                            <span className="badge badge-emerald flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> Completed
                            </span>
                          )}
                          {m.status === 'In Progress' && (
                            <span className="badge badge-amber flex items-center gap-1">
                              <Clock className="w-3 h-3" /> In Progress
                            </span>
                          )}
                          {m.status === 'Blocked' && (
                            <span className="badge badge-rose flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> Blocked
                            </span>
                          )}
                          {m.status === 'Planned' && (
                            <span className="badge badge-cyan flex items-center gap-1">
                              Planned
                            </span>
                          )}
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white max-w-md">
                      {m.title}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300 uppercase text-[11px]">
                      {m.phase}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">
                      {m.date}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {m.owner}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        m.weight === 'Critical' ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {m.weight}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </HelpBubble>

        </div>
      )}

      {/* VIEW 2: FINANCES & BUDGET */}
      {activeSubTab === 'finances' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="glass-panel p-5">
              <div className="text-xs text-slate-400 uppercase font-semibold">Total Allocated Budget</div>
              <div className="text-2xl font-black text-white mt-1">${finances.totalBudget.toLocaleString()}</div>
            </div>
            <div className="glass-panel p-5">
              <div className="text-xs text-slate-400 uppercase font-semibold">Actual Spend</div>
              <div className="text-2xl font-black text-indigo-400 mt-1">${finances.spentBudget.toLocaleString()}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {Math.round((finances.spentBudget / finances.totalBudget) * 100)}% utilized
              </div>
            </div>
            <div className="glass-panel p-5">
              <div className="text-xs text-slate-400 uppercase font-semibold">Projected Revenue</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">${finances.projectedRevenue.toLocaleString()}</div>
              <div className="text-[11px] text-emerald-400 mt-0.5">Net Profit: +${(finances.projectedRevenue - finances.totalBudget).toLocaleString()}</div>
            </div>
            <div className="glass-panel p-5">
              <div className="text-xs text-slate-400 uppercase font-semibold">Monthly Burn Rate</div>
              <div className="text-2xl font-black text-amber-400 mt-1">${finances.burnRateMonthly.toLocaleString()}/mo</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Runway: 3.8 months</div>
            </div>
          </div>

          {/* Category Breakdown */}
          <HelpBubble
            enabled={helpEnabled}
            step="Financial Governance"
            title="Transparent Budget Burn-Down"
            message="We split your investment across Engineering, Video Production, Paid Ads, WhatsApp Infra, and QA — tracking actual spend against allocation so there are zero surprise overruns."
            position="top"
            align="center"
          >
          <div className="glass-panel p-6 space-y-4">
            <h3 className="font-heading font-bold text-white text-base">Budget Allocation by Category</h3>
            <div className="space-y-4">
              {finances.categories.map((cat, idx) => {
                const pct = Math.round((cat.spent / cat.allocated) * 100);
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
                        {cat.name}
                      </span>
                      <span className="text-slate-300 font-mono">
                        ${cat.spent.toLocaleString()} / ${cat.allocated.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: cat.color }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          </HelpBubble>
        </div>
      )}

      {/* VIEW 3: RELEASE GOVERNANCE */}
      {activeSubTab === 'governance' && (
        <HelpBubble
          enabled={helpEnabled}
          step="Quality Gates"
          title="Stage-Gate Approvals Before Go-Live"
          message="No product goes live on guesswork. Every major discipline — Tech, Creative, Comms, QA, and Finance — must approve its gate before the public launch blast is unlocked."
          position="top"
          align="center"
        >
        <div className="glass-panel p-6 space-y-5">
          <div>
            <h3 className="font-heading font-bold text-white text-lg">Release Governance & Gate Sign-Offs</h3>
            <p className="text-xs text-slate-400">Formal launch criteria required before unlocking public dissemination</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(state.tdm.gates || [
              { id: 'g1', gate: 'Gate 1: Architecture & Technical Sign-Off', signed: true, approver: 'Technical Lead', date: '2026-10-12' },
              { id: 'g2', gate: 'Gate 2: Creative & Brand Compliance', signed: false, approver: 'Creative Lead', date: 'Pending' },
              { id: 'g3', gate: 'Gate 3: WhatsApp API Cloud Verification', signed: false, approver: 'Comms Director', date: 'Pending' },
              { id: 'g4', gate: 'Gate 4: Test Nexus 0-Defect QA Pass', signed: false, approver: 'QA Lead', date: 'Pending' },
              { id: 'g5', gate: 'Gate 5: Financial & Legal Go-Live Signoff', signed: false, approver: 'Launch Lead', date: 'Pending' }
            ]).map((g) => (
              <div key={g.id} className="p-4 rounded-xl bg-slate-900/60 border border-white/5 flex items-start justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{g.gate}</div>
                  <div className="text-[11px] text-slate-400 mt-1">Approver: {g.approver} ({g.date})</div>
                </div>
                {viewOnly ? (
                  <span className={`badge ${g.signed ? 'badge-emerald' : 'badge-amber'} text-[10px]`}>
                    {g.signed ? 'APPROVED ✓' : 'PENDING'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const currentGates = state.tdm.gates || [
                        { id: 'g1', gate: 'Gate 1: Architecture & Technical Sign-Off', signed: true, approver: 'Technical Lead', date: '2026-10-12' },
                        { id: 'g2', gate: 'Gate 2: Creative & Brand Compliance', signed: false, approver: 'Creative Lead', date: 'Pending' },
                        { id: 'g3', gate: 'Gate 3: WhatsApp API Cloud Verification', signed: false, approver: 'Comms Director', date: 'Pending' },
                        { id: 'g4', gate: 'Gate 4: Test Nexus 0-Defect QA Pass', signed: false, approver: 'QA Lead', date: 'Pending' },
                        { id: 'g5', gate: 'Gate 5: Financial & Legal Go-Live Signoff', signed: false, approver: 'Launch Lead', date: 'Pending' }
                      ];
                      const updated = currentGates.map(item => {
                        if (item.id === g.id) {
                          const nextSigned = !item.signed;
                          return {
                            ...item,
                            signed: nextSigned,
                            date: nextSigned ? new Date().toISOString().split('T')[0] : 'Pending'
                          };
                        }
                        return item;
                      });
                      updateState(prev => ({
                        ...prev,
                        tdm: { ...prev.tdm, gates: updated }
                      }));
                    }}
                    className={`badge cursor-pointer transition-transform hover:scale-105 ${g.signed ? 'badge-emerald' : 'badge-amber'} text-[10px]`}
                    title="Click to toggle sign-off status"
                  >
                    {g.signed ? 'APPROVED ✓' : 'CLICK TO SIGN OFF'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
        </HelpBubble>
      )}

      {/* Add Milestone Modal */}
      {!viewOnly && showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 space-y-4 border-indigo-500/40">
            <h3 className="font-heading font-bold text-white text-lg">Add New Launch Milestone</h3>
            <form onSubmit={handleAddMilestone} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Milestone Title</label>
                <input 
                  type="text" 
                  className="glass-input text-xs" 
                  placeholder="e.g. Influencer Seeding Packets Dispatched"
                  value={newMilestone.title}
                  onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Phase</label>
                  <select 
                    className="glass-input text-xs bg-slate-900"
                    value={newMilestone.phase}
                    onChange={(e) => setNewMilestone({ ...newMilestone, phase: e.target.value })}
                  >
                    <option value="funnel">1. Funnel</option>
                    <option value="analysing">2. Analysing</option>
                    <option value="implementing">3. Implementing</option>
                    <option value="testing">4. Testing</option>
                    <option value="launch">5. Launch</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Priority</label>
                  <select 
                    className="glass-input text-xs bg-slate-900"
                    value={newMilestone.weight}
                    onChange={(e) => setNewMilestone({ ...newMilestone, weight: e.target.value })}
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Target Date</label>
                  <input 
                    type="date" 
                    className="glass-input text-xs"
                    value={newMilestone.date}
                    onChange={(e) => setNewMilestone({ ...newMilestone, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Owner</label>
                  <input 
                    type="text" 
                    className="glass-input text-xs"
                    placeholder="e.g. Sarah J."
                    value={newMilestone.owner}
                    onChange={(e) => setNewMilestone({ ...newMilestone, owner: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs">
                  Save Milestone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
