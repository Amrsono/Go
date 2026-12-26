import pptxgen from 'pptxgenjs';
import * as XLSX from 'xlsx';
import { computeProjectMetrics } from './launchStore';

function safeFileSlug(name) {
  return String(name || 'GO_Launch').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'GO_Launch';
}

function phaseLabel(phaseId) {
  const map = {
    funnel: '1. Funnel',
    analysing: '2. Analysing',
    implementing: '3. Implementing',
    testing: '4. Testing',
    launch: '5. Launch'
  };
  return map[phaseId] || String(phaseId || 'N/A').toUpperCase();
}

function applyDarkThemeSlide(slide) {
  slide.background = { color: '07090E' };
  return slide;
}

// ------------------------------------------------------------
// 1. SINGLE PROJECT PPTX REPORT
// ------------------------------------------------------------
export function exportProjectPptx(project) {
  if (!project) return;
  const metrics = computeProjectMetrics(project);
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';

  // Slide 1: Cover
  const s1 = applyDarkThemeSlide(pres.addSlide());
  s1.addText('GO — Single Project Launch Report', {
    x: 0.8, y: 1.1, w: 11.5, h: 0.6, fontSize: 16, bold: true, color: '818CF8'
  });
  s1.addText(project.product.name, {
    x: 0.8, y: 1.9, w: 11.5, h: 1.0, fontSize: 38, bold: true, color: 'FFFFFF'
  });
  s1.addText(project.product.tagline || '', {
    x: 0.8, y: 2.95, w: 11.5, h: 0.7, fontSize: 18, color: 'CBD5E1'
  });
  s1.addText(
    `Stage: ${phaseLabel(project.tdm?.currentPhase)}   |   Status: ${project.status}   |   Readiness: ${metrics.overallReadiness}%   |   Launch: ${project.product.launchDate || 'TBD'}`,
    { x: 0.8, y: 4.5, w: 11.5, h: 0.5, fontSize: 13, color: '38BDF8', bold: true }
  );
  s1.addText(`Owner: ${project.product.owner || 'Unassigned'}   |   Generated: ${new Date().toISOString().split('T')[0]}`, {
    x: 0.8, y: 6.4, w: 11.5, h: 0.4, fontSize: 11, color: '94A3B8'
  });

  // Slide 2: Milestones (POAP)
  const s2 = applyDarkThemeSlide(pres.addSlide());
  s2.addText('Plan on a Page (POAP) — Milestones', {
    x: 0.7, y: 0.5, w: 11.5, h: 0.6, fontSize: 24, bold: true, color: 'F8FAFC'
  });
  const mRows = [['Milestone', 'Phase', 'Target Date', 'Owner', 'Priority', 'Status']];
  (project.tdm?.milestones || []).forEach((m) => {
    mRows.push([m.title, phaseLabel(m.phase), m.date, m.owner || '-', m.weight || '-', m.status]);
  });
  s2.addTable(mRows, {
    x: 0.7, y: 1.3, w: 11.9, colW: [4.3, 1.7, 1.4, 1.6, 1.2, 1.7],
    fill: { color: '0F172A' }, color: 'FFFFFF', fontSize: 10.5, border: { pt: 1, color: '334155' }
  });

  // Slide 3: Budget & Finances
  const s3 = applyDarkThemeSlide(pres.addSlide());
  s3.addText('Budget & Financial Governance', {
    x: 0.7, y: 0.5, w: 11.5, h: 0.6, fontSize: 24, bold: true, color: 'F8FAFC'
  });
  s3.addText(
    `Total Budget: $${metrics.totalBudget.toLocaleString()}   |   Spent: $${metrics.spentBudget.toLocaleString()} (${metrics.budgetPct}%)   |   Projected Revenue: $${metrics.projectedRevenue.toLocaleString()}   |   ROI: ${metrics.roi}x`,
    { x: 0.7, y: 1.2, w: 11.9, h: 0.5, fontSize: 13, color: '34D399', bold: true }
  );
  const fRows = [['Category', 'Allocated ($)', 'Spent ($)', 'Remaining ($)']];
  (project.tdm?.finances?.categories || []).forEach((c) => {
    fRows.push([c.name, `$${c.allocated.toLocaleString()}`, `$${c.spent.toLocaleString()}`, `$${(c.allocated - c.spent).toLocaleString()}`]);
  });
  s3.addTable(fRows, {
    x: 0.7, y: 1.9, w: 11.9, colW: [4.9, 2.3, 2.3, 2.4],
    fill: { color: '0F172A' }, color: 'FFFFFF', fontSize: 11, border: { pt: 1, color: '334155' }
  });

  // Slide 4: Creative, Social, Comms & QA Snapshot
  const s4 = applyDarkThemeSlide(pres.addSlide());
  s4.addText('Channel Execution & QA Readiness', {
    x: 0.7, y: 0.5, w: 11.5, h: 0.6, fontSize: 24, bold: true, color: 'F8FAFC'
  });
  const snapRows = [
    ['Area', 'Metric', 'Status / Notes'],
    ['7rakni Studio', `${metrics.videosCount} Video Deliverables`, 'Ready for social & ad distribution'],
    ['Social Engine', `${metrics.postsCount} Posts Queued`, (project.social?.posts || []).map((p) => p.platform.toUpperCase()).join(', ') || 'No posts yet'],
    ['WhatsApp CRM', `${metrics.campaignsCount} Campaigns`, `${metrics.humanEscalations} Human Escalations`],
    ['Test Nexus QA', `${metrics.qaReadiness}% Passed`, `${metrics.blockers} Blockers · ${metrics.openDefects} Open Defects`]
  ];
  s4.addTable(snapRows, {
    x: 0.7, y: 1.4, w: 11.9, colW: [2.8, 3.6, 5.5],
    fill: { color: '0F172A' }, color: 'FFFFFF', fontSize: 12, border: { pt: 1, color: '334155' }
  });

  pres.writeFile({ fileName: `GO_Report_${safeFileSlug(project.product.name)}.pptx` });
}

// ------------------------------------------------------------
// 2. SINGLE PROJECT EXCEL REPORT
// ------------------------------------------------------------
export function exportProjectExcel(project) {
  if (!project) return;
  const metrics = computeProjectMetrics(project);
  const wb = XLSX.utils.book_new();

  const summary = [{
    Project: project.product.name,
    Status: project.status,
    Current_Phase: phaseLabel(project.tdm?.currentPhase),
    Owner: project.product.owner || '',
    Launch_Date: project.product.launchDate || '',
    Readiness_Pct: metrics.overallReadiness,
    QA_Readiness_Pct: metrics.qaReadiness,
    Total_Budget: metrics.totalBudget,
    Spent_Budget: metrics.spentBudget,
    Projected_Revenue: metrics.projectedRevenue,
    ROI_x: metrics.roi,
    Milestones_Done: `${metrics.completedMilestones}/${metrics.totalMilestones}`,
    Reels_Count: metrics.videosCount,
    Social_Posts: metrics.postsCount,
    WA_Campaigns: metrics.campaignsCount,
    Open_Defects: metrics.openDefects,
    Critical_Blockers: metrics.blockers
  }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summary), 'Summary');

  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(project.tdm?.milestones || []), 'Milestones');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(project.tdm?.finances?.categories || []), 'Budget');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet((project.social?.posts || []).map(({ video, ...rest }) => rest)), 'Social_Queue');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(project.whatsapp?.campaigns || []), 'WhatsApp_Campaigns');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(project.testing?.testSuites || []), 'QA_Suites');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(project.testing?.defects || []), 'Defects');

  XLSX.writeFile(wb, `GO_Report_${safeFileSlug(project.product.name)}.xlsx`);
}

// ------------------------------------------------------------
// 3. ALL-PROJECTS PORTFOLIO PPTX REPORT
// ------------------------------------------------------------
export function exportPortfolioPptx(projectsList = []) {
  const list = Array.isArray(projectsList) ? projectsList : Object.values(projectsList || {});
  if (list.length === 0) return;

  const metricsList = list.map((p) => ({ project: p, metrics: computeProjectMetrics(p) }));
  const totalBudget = metricsList.reduce((s, x) => s + x.metrics.totalBudget, 0);
  const totalSpent = metricsList.reduce((s, x) => s + x.metrics.spentBudget, 0);
  const totalRev = metricsList.reduce((s, x) => s + x.metrics.projectedRevenue, 0);
  const avgReadiness = Math.round(metricsList.reduce((s, x) => s + x.metrics.overallReadiness, 0) / metricsList.length);
  const totalBlockers = metricsList.reduce((s, x) => s + x.metrics.blockers, 0);

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9';

  // Slide 1: Executive Portfolio Cover
  const cover = applyDarkThemeSlide(pres.addSlide());
  cover.addText('GO — Executive Multi-Project Portfolio Report', {
    x: 0.8, y: 1.4, w: 11.5, h: 0.6, fontSize: 18, bold: true, color: '38BDF8'
  });
  cover.addText(`${list.length} Active Launch Projects Consolidated`, {
    x: 0.8, y: 2.2, w: 11.5, h: 1.0, fontSize: 38, bold: true, color: 'FFFFFF'
  });
  cover.addText(
    `Avg Readiness: ${avgReadiness}%   |   Total Budget: $${totalBudget.toLocaleString()}   |   Spent: $${totalSpent.toLocaleString()}   |   Projected Revenue: $${totalRev.toLocaleString()}`,
    { x: 0.8, y: 3.7, w: 11.8, h: 0.6, fontSize: 14, color: '34D399', bold: true }
  );
  cover.addText(`Open Critical Blockers: ${totalBlockers}   |   Report Date: ${new Date().toISOString().split('T')[0]}`, {
    x: 0.8, y: 6.3, w: 11.5, h: 0.4, fontSize: 11, color: '94A3B8'
  });

  // Slide 2: Side-by-Side Comparison Table
  const comp = applyDarkThemeSlide(pres.addSlide());
  comp.addText('Portfolio Comparison Matrix', {
    x: 0.6, y: 0.5, w: 12, h: 0.6, fontSize: 24, bold: true, color: 'F8FAFC'
  });
  const rows = [['Project', 'Status', 'Phase', 'Launch Date', 'Ready %', 'Budget', 'Spent', 'Proj. Rev', 'Blockers']];
  metricsList.forEach(({ project: p, metrics: m }) => {
    rows.push([
      p.product.name,
      p.status,
      phaseLabel(p.tdm?.currentPhase),
      p.product.launchDate || 'TBD',
      `${m.overallReadiness}%`,
      `$${m.totalBudget.toLocaleString()}`,
      `$${m.spentBudget.toLocaleString()}`,
      `$${m.projectedRevenue.toLocaleString()}`,
      String(m.blockers)
    ]);
  });
  comp.addTable(rows, {
    x: 0.6, y: 1.3, w: 12.1, colW: [2.5, 1.0, 1.6, 1.25, 0.9, 1.25, 1.2, 1.4, 1.0],
    fill: { color: '0F172A' }, color: 'FFFFFF', fontSize: 9.5, border: { pt: 1, color: '334155' }
  });

  // Slide per Project Snapshot
  metricsList.forEach(({ project: p, metrics: m }) => {
    const s = applyDarkThemeSlide(pres.addSlide());
    s.addText(`${p.product.name}  —  ${phaseLabel(p.tdm?.currentPhase)}`, {
      x: 0.7, y: 0.5, w: 11.8, h: 0.6, fontSize: 24, bold: true, color: '38BDF8'
    });
    s.addText(p.product.tagline || '', {
      x: 0.7, y: 1.15, w: 11.8, h: 0.45, fontSize: 13, color: 'CBD5E1'
    });
    const detailRows = [
      ['Metric', 'Value', 'Metric', 'Value'],
      ['Status', p.status, 'Owner', p.product.owner || 'Unassigned'],
      ['Launch Date', p.product.launchDate || 'TBD', 'Overall Readiness', `${m.overallReadiness}%`],
      ['Milestones Done', `${m.completedMilestones} / ${m.totalMilestones}`, 'QA Score', `${m.qaReadiness}% (${m.blockers} blockers)`],
      ['Budget / Spent', `$${m.totalBudget.toLocaleString()} / $${m.spentBudget.toLocaleString()} (${m.budgetPct}%)`, 'Projected Revenue', `$${m.projectedRevenue.toLocaleString()} (${m.roi}x ROI)`],
      ['Reels / Social Posts', `${m.videosCount} reels · ${m.postsCount} posts`, 'WhatsApp Campaigns', `${m.campaignsCount} (${m.humanEscalations} escalations)`]
    ];
    s.addTable(detailRows, {
      x: 0.7, y: 1.9, w: 11.9, colW: [2.5, 3.45, 2.5, 3.45],
      fill: { color: '0F172A' }, color: 'FFFFFF', fontSize: 11, border: { pt: 1, color: '334155' }
    });
  });

  pres.writeFile({ fileName: `GO_Portfolio_All_Projects_${new Date().toISOString().split('T')[0]}.pptx` });
}

// ------------------------------------------------------------
// 4. ALL-PROJECTS PORTFOLIO EXCEL REPORT
// ------------------------------------------------------------
export function exportPortfolioExcel(projectsList = []) {
  const list = Array.isArray(projectsList) ? projectsList : Object.values(projectsList || {});
  if (list.length === 0) return;

  const wb = XLSX.utils.book_new();
  const overview = [];
  const allMilestones = [];
  const allBudgets = [];
  const allCampaigns = [];
  const allDefects = [];

  let sumBudget = 0;
  let sumSpent = 0;
  let sumRev = 0;
  let sumReadiness = 0;
  let sumBlockers = 0;

  list.forEach((p) => {
    const m = computeProjectMetrics(p);
    sumBudget += m.totalBudget;
    sumSpent += m.spentBudget;
    sumRev += m.projectedRevenue;
    sumReadiness += m.overallReadiness;
    sumBlockers += m.blockers;

    overview.push({
      Project: p.product.name,
      Status: p.status,
      Phase: phaseLabel(p.tdm?.currentPhase),
      Owner: p.product.owner || '',
      Launch_Date: p.product.launchDate || '',
      Readiness_Pct: m.overallReadiness,
      QA_Pct: m.qaReadiness,
      Milestones: `${m.completedMilestones}/${m.totalMilestones}`,
      Total_Budget: m.totalBudget,
      Spent_Budget: m.spentBudget,
      Utilization_Pct: m.budgetPct,
      Projected_Revenue: m.projectedRevenue,
      ROI_x: m.roi,
      Reels: m.videosCount,
      Social_Posts: m.postsCount,
      WA_Campaigns: m.campaignsCount,
      Blockers: m.blockers,
      Show_In_Showcase: p.showInShowcase ? 'Yes' : 'No'
    });

    (p.tdm?.milestones || []).forEach((ms) => allMilestones.push({ Project: p.product.name, ...ms }));
    (p.tdm?.finances?.categories || []).forEach((cat) => allBudgets.push({ Project: p.product.name, ...cat, Remaining: cat.allocated - cat.spent }));
    (p.whatsapp?.campaigns || []).forEach((camp) => allCampaigns.push({ Project: p.product.name, ...camp }));
    (p.testing?.defects || []).forEach((def) => allDefects.push({ Project: p.product.name, ...def }));
  });

  overview.push({
    Project: 'PORTFOLIO TOTAL / AVG',
    Status: `${list.length} Projects`,
    Phase: '-',
    Owner: '-',
    Launch_Date: '-',
    Readiness_Pct: Math.round(sumReadiness / list.length),
    QA_Pct: '-',
    Milestones: '-',
    Total_Budget: sumBudget,
    Spent_Budget: sumSpent,
    Utilization_Pct: sumBudget > 0 ? Math.round((sumSpent / sumBudget) * 100) : 0,
    Projected_Revenue: sumRev,
    ROI_x: sumBudget > 0 ? (sumRev / sumBudget).toFixed(1) : '0.0',
    Reels: list.reduce((s, p) => s + (p.studio?.videos?.length || 0), 0),
    Social_Posts: list.reduce((s, p) => s + (p.social?.posts?.length || 0), 0),
    WA_Campaigns: list.reduce((s, p) => s + (p.whatsapp?.campaigns?.length || 0), 0),
    Blockers: sumBlockers,
    Show_In_Showcase: '-'
  });

  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(overview), 'Portfolio_Overview');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(allMilestones), 'All_Milestones');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(allBudgets), 'All_Budgets');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(allCampaigns), 'All_Campaigns');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(allDefects), 'All_QA_Blockers');

  XLSX.writeFile(wb, `GO_Portfolio_All_Projects_${new Date().toISOString().split('T')[0]}.xlsx`);
}
