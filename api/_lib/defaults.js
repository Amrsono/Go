import crypto from 'crypto';

function dateOffset(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
}

function dateTimeOffset(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 16);
}

function normalizeUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+/.test(trimmed)) return `https://${trimmed}`;
  return '';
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

export function createProjectTemplate(overrides = {}) {
  const id = overrides.id || `proj_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const shareToken = overrides.shareToken || crypto.randomBytes(10).toString('hex');
  const launchDays = Number(overrides.launchDays ?? 14);
  const name = overrides.name || 'New Product Launch';
  const budget = Number(overrides.totalBudget ?? 25000);
  const projectedRevenue = Number(overrides.projectedRevenue ?? 90000);
  const phase = overrides.currentPhase || 'funnel';

  return {
    id,
    shareToken,
    showInShowcase: overrides.showInShowcase ?? false,
    status: overrides.status || 'Active', // 'Draft' | 'Active' | 'On Hold' | 'Launched' | 'Archived'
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
      owner: overrides.owner || 'Launch Lead',
      githubUrl: normalizeUrl(overrides.githubUrl),
      liveUrl: normalizeUrl(overrides.liveUrl)
    },
    tdm: overrides.tdm || {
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
    studio: overrides.studio || {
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
    social: overrides.social || {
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
    whatsapp: overrides.whatsapp || {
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
    testing: overrides.testing || {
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
    integrations: overrides.integrations || {}
  };
}

export function sanitizeProjectForViewer(project, { includeShareToken = false } = {}) {
  if (!project) return null;
  const { integrations, shareToken, ...rest } = project;
  return {
    ...rest,
    ...(includeShareToken ? { shareToken } : {}),
    integrations: {}
  };
}
