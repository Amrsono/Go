// Multi-Tenant Project Store & Vercel KV Sync Service for GO Product Launch OS
const WORKSPACE_STORAGE_KEY = 'go_launch_workspace_v3';
const LEGACY_STORAGE_KEY = 'go_launch_master_state_v2';

function dateOffset(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
}

function dateTimeOffset(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 16);
}

function randomHex(bytes = 8) {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const defaultGlobalSettings = {
  theme: 'dark',
  accentColor: 'indigo',
  soundEffects: true,
  confettiEnabled: true,
  keys: {
    whatsappToken: '',
    whatsappPhoneId: '',
    wabaId: '',
    metaSecret: '',
    tiktokKey: '',
    geminiApiKey: '',
    openaiApiKey: '',
    comfyUrl: 'http://127.0.0.1:8188'
  }
};

export function createClientProjectTemplate(overrides = {}) {
  const id = overrides.id || `proj_${Date.now()}_${randomHex(3)}`;
  const shareToken = overrides.shareToken || randomHex(10);
  const name = overrides.name || 'New Product Launch';
  const launchDays = Number(overrides.launchDays ?? 14);
  const budget = Number(overrides.totalBudget ?? 25000);
  const projectedRevenue = Number(overrides.projectedRevenue ?? 90000);
  const phase = overrides.currentPhase || 'funnel';

  return {
    id,
    shareToken,
    showInShowcase: overrides.showInShowcase ?? false,
    status: overrides.status || 'Active',
    createdAt: overrides.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    product: {
      name,
      tagline: overrides.tagline || 'Zero-to-Hero Product Launch Roadmap',
      description: overrides.description || 'Coordinated multi-channel product launch unifying delivery planning, creative studio, social publishing, WhatsApp CRM, and QA sign-off.',
      targetAudience: overrides.targetAudience || 'Founders, E-commerce Brands, Early Adopters',
      launchDate: overrides.launchDate || dateOffset(launchDays),
      currency: overrides.currency || 'USD',
      logo: overrides.logo || '/logo.jpeg',
      status: overrides.status || 'Active',
      owner: overrides.owner || 'Launch Lead'
    },
    tdm: {
      currentPhase: phase,
      phases: [
        { id: 'funnel', name: '1. Funnel & Ideation', progress: phase === 'funnel' ? 40 : 100, status: phase === 'funnel' ? 'In Progress' : 'Completed', owner: 'Product Strategy' },
        { id: 'analysing', name: '2. Market & Architecture', progress: phase === 'funnel' ? 0 : (phase === 'analysing' ? 50 : 100), status: phase === 'funnel' ? 'Planned' : (phase === 'analysing' ? 'In Progress' : 'Completed'), owner: 'Technical Lead' },
        { id: 'implementing', name: '3. Build & Creative Assets', progress: ['implementing', 'testing', 'launch'].includes(phase) ? 65 : 0, status: phase === 'implementing' ? 'In Progress' : (['testing', 'launch'].includes(phase) ? 'Completed' : 'Planned'), owner: 'Full-stack & Studio' },
        { id: 'testing', name: '4. QA & Test Nexus Verification', progress: ['testing', 'launch'].includes(phase) ? 60 : 0, status: phase === 'testing' ? 'In Progress' : (phase === 'launch' ? 'Completed' : 'Planned'), owner: 'QA Lead' },
        { id: 'launch', name: '5. Launch & Go-Live Campaign', progress: phase === 'launch' ? 85 : 0, status: phase === 'launch' ? 'In Progress' : 'Planned', owner: 'Growth & Marketing' }
      ],
      milestones: [
        { id: 'm1', title: 'Product Architecture & Technical Blueprint Sign-Off', phase: 'analysing', date: dateOffset(-4), status: phase === 'funnel' ? 'Planned' : 'Completed', owner: 'Technical Lead', weight: 'High' },
        { id: 'm2', title: '7rakni High-Def Promo Video Suite Creation', phase: 'implementing', date: dateOffset(3), status: ['testing', 'launch'].includes(phase) ? 'Completed' : 'In Progress', owner: 'Creative Lead', weight: 'Critical' },
        { id: 'm3', title: 'Social Media Content Schedule & Publishing Queue', phase: 'implementing', date: dateOffset(6), status: phase === 'launch' ? 'Completed' : 'Planned', owner: 'Social Growth', weight: 'High' },
        { id: 'm4', title: 'WhatsApp Business Cloud API & Webhook Dispatch', phase: 'implementing', date: dateOffset(8), status: 'Planned', owner: 'Comms Ops', weight: 'Critical' },
        { id: 'm5', title: 'End-to-End Test Nexus Automated Health Check', phase: 'testing', date: dateOffset(11), status: 'Planned', owner: 'QA Lead', weight: 'High' },
        { id: 'm6', title: 'Public Global Launch Blast & Campaign Deployment', phase: 'launch', date: dateOffset(launchDays), status: 'Planned', owner: 'Launch Master', weight: 'Critical' }
      ],
      gates: [
        { id: 'g1', gate: 'Gate 1: Architecture & Technical Sign-Off', signed: phase !== 'funnel', approver: 'Technical Lead', date: phase !== 'funnel' ? dateOffset(-4) : 'Pending' },
        { id: 'g2', gate: 'Gate 2: Creative & Brand Compliance', signed: ['testing', 'launch'].includes(phase), approver: 'Creative Lead', date: ['testing', 'launch'].includes(phase) ? dateOffset(-1) : 'Pending' },
        { id: 'g3', gate: 'Gate 3: WhatsApp API Cloud Verification', signed: false, approver: 'Comms Director', date: 'Pending' },
        { id: 'g4', gate: 'Gate 4: Test Nexus 0-Defect QA Pass', signed: false, approver: 'QA Lead', date: 'Pending' },
        { id: 'g5', gate: 'Gate 5: Financial & Legal Go-Live Signoff', signed: false, approver: 'Launch Lead', date: 'Pending' }
      ],
      finances: {
        totalBudget: budget,
        spentBudget: Math.round(budget * 0.25),
        projectedRevenue,
        burnRateMonthly: Math.round(budget / 6),
        categories: [
          { name: 'Core Engineering & R&D', allocated: Math.round(budget * 0.43), spent: Math.round(budget * 0.14), color: '#6366f1' },
          { name: 'Multimedia & Video Production', allocated: Math.round(budget * 0.23), spent: Math.round(budget * 0.06), color: '#06b6d4' },
          { name: 'Paid Social Ads & Distribution', allocated: Math.round(budget * 0.17), spent: Math.round(budget * 0.03), color: '#ec4899' },
          { name: 'WhatsApp API & Comms Infra', allocated: Math.round(budget * 0.1), spent: Math.round(budget * 0.015), color: '#10b981' },
          { name: 'QA Testing & Compliance', allocated: Math.round(budget * 0.07), spent: Math.round(budget * 0.005), color: '#f59e0b' }
        ]
      }
    },
    studio: {
      activeEngine: 'local',
      comfyStatus: 'Connected (127.0.0.1:8188)',
      selectedVideo: '/samples/test_vid.mp4',
      videos: [
        { id: 'v1', title: `${name} Teaser Reel`, url: '/samples/test_vid.mp4', aspect: '9:16', duration: '15s', status: 'Ready' },
        { id: 'v2', title: 'Dynamic Feature Showcase', url: '/samples/test_dynamic_img2vid.mp4', aspect: '9:16', duration: '12s', status: 'Ready' }
      ],
      aspectRatio: '9:16',
      prompt: `Ultra-cinematic product launch teaser for ${name}, glowing neon interface, futuristic showcase, 8k resolution, photorealistic lighting`,
      motionStrength: 0.85
    },
    social: {
      targetPlatform: 'tiktok',
      platforms: ['tiktok', 'instagram', 'facebook', 'twitter'],
      posts: [
        {
          id: 'p1',
          platform: 'tiktok',
          title: `Introducing ${name} 🚀`,
          hook: `The smartest way to experience ${name} is almost here.`,
          caption: `Zero to Hero with ${name}. Follow our countdown and drop "LAUNCH" in the comments for early access!\n\n#productlaunch #innovation #growth #2026`,
          video: '/samples/test_vid.mp4',
          scheduledDate: dateTimeOffset(2),
          status: 'Scheduled'
        }
      ]
    },
    whatsapp: {
      account: {
        status: 'Ready to Connect',
        phoneNumber: '',
        wabaId: '',
        dailyQuota: 5000,
        usedToday: 0
      },
      campaigns: [
        {
          id: 'c1',
          name: `${name} VIP Early-Bird Offer`,
          recipientsCount: 150,
          deliveredCount: 0,
          readCount: 0,
          repliedCount: 0,
          status: 'Draft',
          template: `Hey {{first_name}}, early access for ${name} is opening soon! Claim your launch offer here: {{link}}.`
        }
      ],
      autoResponders: [
        { id: 'ar1', trigger: 'demo', matchType: 'Contains Keyword', reply: `Here is your instant demo preview for ${name}. Would you like a 1-on-1 walkthrough?`, active: true },
        { id: 'ar2', trigger: 'pricing', matchType: 'Contains Keyword', reply: `Launch plans and early-bird pricing for ${name} are available on request. Reply YES for the deck.`, active: true },
        { id: 'ar3', trigger: 'human', matchType: 'Contains Keyword', reply: 'Connecting you to a live Launch Specialist immediately. Please hold on!', active: true, escalates: true }
      ],
      conversations: []
    },
    testing: {
      readinessScore: phase === 'launch' ? 92 : (phase === 'testing' ? 80 : 60),
      blockersCount: 0,
      testSuites: [
        { id: 'ts1', name: 'Local Server API & Endpoint Health', total: 1, passed: 1, failed: 0, status: 'PASSED' },
        { id: 'ts2', name: 'Browser LocalStorage Data Persistence', total: 1, passed: 1, failed: 0, status: 'PASSED' },
        { id: 'ts3', name: '7rakni Media Assets & Video Streaming', total: 1, passed: 1, failed: 0, status: 'PASSED' },
        { id: 'ts4', name: 'WhatsApp Cloud API Gateway Token Check', total: 1, passed: 0, failed: 0, status: 'PENDING' },
        { id: 'ts5', name: 'Responsive Layout & Browser Compatibility', total: 1, passed: 1, failed: 0, status: 'PASSED' }
      ],
      defects: []
    },
    integrations: {}
  };
}

export function createSeedWorkspace() {
  const proj1 = createClientProjectTemplate({
    id: 'proj_go_os',
    shareToken: 'go-os-showcase-2026',
    showInShowcase: true,
    name: 'GO Product Launch OS',
    tagline: 'The Autonomous Zero-to-Hero Product Launch Operating System',
    description: 'Flagship autonomous multi-channel launch platform unifying delivery planning, 7rakni video studio, social engine, WhatsApp CRM, and QA test governance.',
    launchDays: 14,
    totalBudget: 35000,
    projectedRevenue: 120000,
    currentPhase: 'implementing',
    status: 'Active',
    owner: 'Amr S.'
  });
  proj1.tdm.finances.spentBudget = 11400;
  proj1.studio.videos = [
    { id: 'v1', title: 'Product Launch Teaser Reel', url: '/samples/test_vid.mp4', aspect: '9:16', duration: '15s', status: 'Ready' },
    { id: 'v2', title: 'Dynamic Feature Showcase', url: '/samples/test_dynamic_img2vid.mp4', aspect: '9:16', duration: '12s', status: 'Ready' },
    { id: 'v3', title: 'Cinematic Hardware View', url: '/samples/test_space_vid.mp4', aspect: '16:9', duration: '20s', status: 'Ready' }
  ];
  proj1.social.posts.push({
    id: 'p2',
    platform: 'instagram',
    title: 'Meet GO: The Launch Operating System',
    hook: 'How top tech brands automate 90% of their product launches.',
    caption: 'Building something great is only half the battle. Getting it seen, tested, and purchased is the other 90%.\n\n#startuplife #saas #growthhacking',
    video: '/samples/test_dynamic_img2vid.mp4',
    scheduledDate: dateTimeOffset(4),
    status: 'Scheduled'
  });
  proj1.testing.readinessScore = 75;

  const proj2 = createClientProjectTemplate({
    id: 'proj_7rakni_pro',
    shareToken: '7rakni-pro-preview-2026',
    showInShowcase: true,
    name: '7rakni Studio Pro',
    tagline: 'AI Short-Form Video & Avatar Motion Engine',
    description: 'Commercial launch of the standalone creator studio with automated lipsync, kinetic captions, and multi-track social export.',
    launchDays: 5,
    totalBudget: 22000,
    projectedRevenue: 85000,
    currentPhase: 'testing',
    status: 'Active',
    owner: 'Sara M.'
  });
  proj2.testing.readinessScore = 88;
  proj2.tdm.finances.spentBudget = 16900;
  proj2.studio.selectedVideo = '/samples/test_space_vid.mp4';
  proj2.studio.videos = [
    { id: 'v1', title: 'Creator Avatar Demo', url: '/samples/test_lipsync.mp4', aspect: '9:16', duration: '18s', status: 'Ready' },
    { id: 'v2', title: 'Space Product Flythrough', url: '/samples/test_space_vid.mp4', aspect: '16:9', duration: '20s', status: 'Ready' }
  ];
  proj2.whatsapp.campaigns = [
    {
      id: 'c1',
      name: 'Agency Beta Invite Wave',
      recipientsCount: 320,
      deliveredCount: 312,
      readCount: 248,
      repliedCount: 64,
      status: 'Completed',
      template: 'Hey {{first_name}}, 7rakni Studio Pro beta is live! Claim your creator pass here: {{link}}.'
    }
  ];

  const proj3 = createClientProjectTemplate({
    id: 'proj_nexus_qa',
    shareToken: 'nexus-qa-preview-2026',
    showInShowcase: false,
    name: 'Test Nexus Cloud',
    tagline: 'Automated Launch Readiness & Webhook QA Suite',
    description: 'Enterprise SaaS spin-off offering continuous pre-launch health verification and automated regression scorecards.',
    launchDays: 28,
    totalBudget: 18000,
    projectedRevenue: 64000,
    currentPhase: 'analysing',
    status: 'Draft',
    owner: 'Karim H.'
  });
  proj3.tdm.finances.spentBudget = 3200;
  proj3.testing.readinessScore = 52;

  return {
    projects: {
      [proj1.id]: proj1,
      [proj2.id]: proj2,
      [proj3.id]: proj3
    },
    globalSettings: structuredClone(defaultGlobalSettings)
  };
}

// Compute consistent KPIs for any single project
export function computeProjectMetrics(project) {
  const milestones = project?.tdm?.milestones || [];
  const completedMilestones = milestones.filter((m) => m.status === 'Completed').length;
  const totalMilestones = milestones.length || 1;
  const milestoneScore = Math.round((completedMilestones / totalMilestones) * 30);

  const qaReadiness = project?.testing?.readinessScore ?? 0;
  const qaScore = Math.round((qaReadiness / 100) * 40);

  const videos = project?.studio?.videos || [];
  const studioScore = videos.length >= 3 ? 15 : (videos.length > 0 ? 8 : 0);

  const commsConnected = project?.whatsapp?.account?.status === 'Connected';
  const commsScore = commsConnected ? 15 : 5;

  const overallReadiness = Math.min(100, milestoneScore + qaScore + studioScore + commsScore);

  const finances = project?.tdm?.finances || { totalBudget: 0, spentBudget: 0, projectedRevenue: 0 };
  const totalBudget = Number(finances.totalBudget) || 0;
  const spentBudget = Number(finances.spentBudget) || 0;
  const projectedRevenue = Number(finances.projectedRevenue) || 0;
  const budgetPct = totalBudget > 0 ? Math.min(100, Math.round((spentBudget / totalBudget) * 100)) : 0;
  const roi = totalBudget > 0 ? (projectedRevenue / totalBudget).toFixed(1) : '0.0';

  const openDefects = (project?.testing?.defects || []).filter((d) => d.status !== 'Fixed').length;
  const blockers = Number(project?.testing?.blockersCount || 0) + (project?.testing?.defects || []).filter((d) => d.severity === 'Critical' && d.status !== 'Fixed').length;
  const humanEscalations = (project?.whatsapp?.conversations || []).filter((c) => c.requiresHuman).length;

  const launchDate = project?.product?.launchDate;
  let daysToLaunch = null;
  if (launchDate) {
    const diff = new Date(`${launchDate}T00:00:00`).getTime() - Date.now();
    daysToLaunch = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  return {
    overallReadiness,
    completedMilestones,
    totalMilestones: milestones.length,
    videosCount: videos.length,
    postsCount: (project?.social?.posts || []).length,
    campaignsCount: (project?.whatsapp?.campaigns || []).length,
    qaReadiness,
    openDefects,
    blockers,
    humanEscalations,
    totalBudget,
    spentBudget,
    projectedRevenue,
    budgetPct,
    roi,
    daysToLaunch
  };
}

export function buildProjectViewState(project, globalSettings) {
  if (!project) return null;
  return {
    ...project,
    settings: {
      ...defaultGlobalSettings,
      ...(globalSettings || {}),
      keys: {
        ...defaultGlobalSettings.keys,
        ...(globalSettings?.keys || {}),
        ...(project.integrations || {})
      }
    }
  };
}

// Local Cache Helpers
export function loadLocalWorkspace() {
  try {
    const saved = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.projects === 'object') {
        return {
          projects: parsed.projects,
          globalSettings: {
            ...defaultGlobalSettings,
            ...(parsed.globalSettings || {}),
            keys: {
              ...defaultGlobalSettings.keys,
              ...(parsed.globalSettings?.keys || {})
            }
          }
        };
      }
    }

    // Auto-migrate legacy single-project state into Project #1
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const old = JSON.parse(legacy);
      const seeded = createSeedWorkspace();
      const migratedId = 'proj_migrated';
      seeded.projects[migratedId] = {
        ...createClientProjectTemplate({ id: migratedId, name: old?.product?.name || 'My Product Launch', showInShowcase: true }),
        product: old.product || seeded.projects[migratedId].product,
        tdm: old.tdm || seeded.projects[migratedId].tdm,
        studio: old.studio || seeded.projects[migratedId].studio,
        social: old.social || seeded.projects[migratedId].social,
        whatsapp: old.whatsapp || seeded.projects[migratedId].whatsapp,
        testing: old.testing || seeded.projects[migratedId].testing
      };
      if (old.settings) {
        seeded.globalSettings = {
          ...defaultGlobalSettings,
          ...old.settings,
          keys: { ...defaultGlobalSettings.keys, ...(old.settings.keys || {}) }
        };
      }
      saveLocalWorkspace(seeded);
      return seeded;
    }
  } catch (e) {
    console.error('Failed to load local workspace:', e);
  }
  return createSeedWorkspace();
}

export function saveLocalWorkspace(workspace) {
  try {
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
  } catch (e) {
    console.error('Failed to save local workspace:', e);
  }
}

export function resetLocalWorkspace() {
  try {
    localStorage.removeItem(WORKSPACE_STORAGE_KEY);
  } catch {
    // ignore
  }
  return createSeedWorkspace();
}

// Remote Vercel KV API Helpers
function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export async function fetchWorkspaceFromServer(token) {
  const res = await fetch('/api/projects', { headers: authHeaders(token) });
  if (!res.ok) {
    throw new Error(`Failed to fetch projects (${res.status})`);
  }
  return res.json();
}

export async function createProjectOnServer(token, payload) {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Create failed (${res.status})`);
  }
  return res.json();
}

export async function updateProjectOnServer(token, projectId, project, extra = {}) {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ project, ...extra })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Update failed (${res.status})`);
  }
  return res.json();
}

export async function deleteProjectOnServer(token, projectId) {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, {
    method: 'DELETE',
    headers: authHeaders(token)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Delete failed (${res.status})`);
  }
  return res.json();
}

export async function saveGlobalSettingsOnServer(token, globalSettings) {
  const res = await fetch('/api/projects', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ globalSettings })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Settings save failed (${res.status})`);
  }
  return res.json();
}

export async function fetchPreviewFromServer({ token, mode = 'showcase' } = {}) {
  const qs = token ? `token=${encodeURIComponent(token)}` : `mode=${encodeURIComponent(mode)}`;
  const res = await fetch(`/api/preview?${qs}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || `Preview unavailable (${res.status})`);
  }
  return data;
}

export function buildProjectShareUrl(shareToken) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://go-gray-phi.vercel.app';
  return `${origin}/?preview=${encodeURIComponent(shareToken)}`;
}
