import React, { useState } from 'react';
import { Plus, X, Rocket, Calendar, DollarSign, User, Layers, Eye, GitBranch, ExternalLink } from 'lucide-react';
import { normalizeExternalUrl } from '../services/launchStore';

export default function NewProjectModal({ isOpen, onClose, onCreate }) {
  const defaultDate = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [form, setForm] = useState({
    name: '',
    tagline: '',
    description: '',
    owner: '',
    githubUrl: '',
    liveUrl: '',
    currentPhase: 'funnel',
    status: 'Active',
    launchDate: defaultDate,
    totalBudget: 25000,
    projectedRevenue: 90000,
    showInShowcase: false
  });
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({
        ...form,
        name: form.name.trim(),
        tagline: form.tagline.trim() || `${form.name.trim()} — Zero-to-Hero Product Launch`,
        githubUrl: normalizeExternalUrl(form.githubUrl),
        liveUrl: normalizeExternalUrl(form.liveUrl),
        totalBudget: Number(form.totalBudget) || 0,
        projectedRevenue: Number(form.projectedRevenue) || 0
      });
      setForm({
        name: '',
        tagline: '',
        description: '',
        owner: '',
        githubUrl: '',
        liveUrl: '',
        currentPhase: 'funnel',
        status: 'Active',
        launchDate: defaultDate,
        totalBudget: 25000,
        projectedRevenue: 90000,
        showInShowcase: false
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="glass-panel max-w-xl w-full p-6 border-indigo-500/40 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300 mb-1">
              <Rocket className="w-3.5 h-3.5" />
              New Launch Tenant
            </div>
            <h3 className="text-xl font-black text-white tracking-tight">Create New Project</h3>
            <p className="text-xs text-slate-400">
              Each project gets its own isolated roadmap, budget, reels, social queue, WhatsApp CRM, QA tracker, and shareable preview link.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">Project / Product Name *</label>
              <input
                type="text"
                required
                className="glass-input text-xs"
                placeholder="e.g. Nova Smartwatch Launch"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">Tagline</label>
              <input
                type="text"
                className="glass-input text-xs"
                placeholder="e.g. Next-gen wearable launching Q1 2027"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 flex items-center gap-1">
                <GitBranch className="w-3 h-3 text-slate-300" />
                GitHub Repo Link
              </label>
              <input
                type="text"
                className="glass-input text-xs font-mono"
                placeholder="https://github.com/user/repo"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 flex items-center gap-1">
                <ExternalLink className="w-3 h-3 text-cyan-400" />
                Live Web Link
              </label>
              <input
                type="text"
                className="glass-input text-xs font-mono"
                placeholder="https://your-app.vercel.app"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 flex items-center gap-1">
                <Layers className="w-3 h-3 text-indigo-400" />
                Starting Stage
              </label>
              <select
                className="glass-input text-xs bg-slate-900"
                value={form.currentPhase}
                onChange={(e) => setForm({ ...form, currentPhase: e.target.value })}
              >
                <option value="funnel">1. Funnel &amp; Ideation</option>
                <option value="analysing">2. Market &amp; Architecture</option>
                <option value="implementing">3. Build &amp; Creative Assets</option>
                <option value="testing">4. QA &amp; Test Nexus</option>
                <option value="launch">5. Launch &amp; Go-Live</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1">Project Status</label>
              <select
                className="glass-input text-xs bg-slate-900"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="On Hold">On Hold</option>
                <option value="Launched">Launched</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 flex items-center gap-1">
                <User className="w-3 h-3 text-cyan-400" />
                Launch Owner
              </label>
              <input
                type="text"
                className="glass-input text-xs"
                placeholder="e.g. Amr S."
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-amber-400" />
                Target Launch Date
              </label>
              <input
                type="date"
                className="glass-input text-xs"
                value={form.launchDate}
                onChange={(e) => setForm({ ...form, launchDate: e.target.value })}
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-indigo-400" />
                Total Budget (USD)
              </label>
              <input
                type="number"
                min="0"
                className="glass-input text-xs font-mono"
                value={form.totalBudget}
                onChange={(e) => setForm({ ...form, totalBudget: e.target.value })}
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-emerald-400" />
                Projected Revenue (USD)
              </label>
              <input
                type="number"
                min="0"
                className="glass-input text-xs font-mono"
                value={form.projectedRevenue}
                onChange={(e) => setForm({ ...form, projectedRevenue: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-slate-300 font-semibold block mb-1">Description</label>
              <textarea
                rows="2"
                className="glass-input text-xs resize-none"
                placeholder="Brief launch positioning and scope..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/25 cursor-pointer">
            <input
              type="checkbox"
              className="accent-cyan-400 w-4 h-4 mt-0.5"
              checked={form.showInShowcase}
              onChange={(e) => setForm({ ...form, showInShowcase: e.target.checked })}
            />
            <div>
              <div className="font-bold text-cyan-200 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                Show in Public Customer Showcase
              </div>
              <div className="text-[11px] text-cyan-100/70">
                Leave unchecked to keep this project private (only accessible via Admin or its own unique customer preview link).
              </div>
            </div>
          </label>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
            <button type="button" onClick={onClose} className="btn-secondary text-xs">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary text-xs">
              <Plus className="w-4 h-4" />
              {submitting ? 'Creating...' : 'Create Project Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
