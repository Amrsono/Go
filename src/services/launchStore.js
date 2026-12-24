// Global Reactive Launch Store for GO Product Launch Operating System
const STORAGE_KEY = 'go_launch_master_state_v2';

export const initialLaunchState = {
  product: {
    name: 'Go Product Launch OS',
    tagline: 'The Autonomous Zero-to-Hero Product Launch Operating System',
    description: 'Autonomous multi-channel product launch operating system unifying delivery planning, 7rakni video studio, social engine, WhatsApp CRM, and QA test governance.',
    targetAudience: 'Founders, E-commerce Brands, Creators, Enterprise Innovators',
    launchDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    currency: 'USD',
    logo: '/logo.jpeg',
    status: 'In Progress'
  },
  
  // Tab 1 & 2: TDM Delivery & POAP
  tdm: {
    currentPhase: 'implementing',
    phases: [
      { id: 'funnel', name: '1. Funnel & Ideation', progress: 100, status: 'Completed', owner: 'Product Strategy' },
      { id: 'analysing', name: '2. Market & Architecture', progress: 100, status: 'Completed', owner: 'Technical Lead' },
      { id: 'implementing', name: '3. Build & Creative Assets', progress: 65, status: 'In Progress', owner: 'Full-stack & Studio' },
      { id: 'testing', name: '4. QA & Test Nexus Verification', progress: 40, status: 'In Progress', owner: 'QA Lead' },
      { id: 'launch', name: '5. Launch & Go-Live Campaign', progress: 15, status: 'Planned', owner: 'Growth & Marketing' }
    ],
    milestones: [
      { id: 'm1', title: 'Product Architecture & Technical Blueprint Sign-Off', phase: 'analysing', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'Completed', owner: 'Technical Lead', weight: 'High' },
      { id: 'm2', title: '7rakni High-Def Promo Video Suite Creation', phase: 'implementing', date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'In Progress', owner: 'Creative Lead', weight: 'Critical' },
      { id: 'm3', title: 'Social Media Content Schedule & Publishing Queue', phase: 'implementing', date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'In Progress', owner: 'Social Growth', weight: 'High' },
      { id: 'm4', title: 'WhatsApp Business Cloud API & Webhook Dispatch Active', phase: 'implementing', date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'In Progress', owner: 'Comms Ops', weight: 'Critical' },
      { id: 'm5', title: 'End-to-End Test Nexus Automated Health Verification', phase: 'testing', date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'Planned', owner: 'QA Lead', weight: 'High' },
      { id: 'm6', title: 'Public Global Launch Blast & Campaign Deployment', phase: 'launch', date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'Planned', owner: 'Launch Master', weight: 'Critical' }
    ],
    finances: {
      totalBudget: 35000,
      spentBudget: 11400,
      projectedRevenue: 120000,
      burnRateMonthly: 5500,
      categories: [
        { name: 'Core Engineering & R&D', allocated: 15000, spent: 6800, color: '#6366f1' },
        { name: 'Multimedia & Video Production', allocated: 8000, spent: 2600, color: '#06b6d4' },
        { name: 'Paid Social Ads & Distribution', allocated: 6000, spent: 1100, color: '#ec4899' },
        { name: 'WhatsApp API & Comms Infra', allocated: 3500, spent: 650, color: '#10b981' },
        { name: 'QA Testing & Compliance', allocated: 2500, spent: 250, color: '#f59e0b' }
      ]
    }
  },

  // Tab 3: Visuals & Reels Studio (7rakni)
  studio: {
    activeEngine: 'local',
    comfyStatus: 'Connected (127.0.0.1:8188)',
    selectedVideo: '/samples/test_vid.mp4',
    videos: [
      { id: 'v1', title: 'Product Launch Teaser Reel', url: '/samples/test_vid.mp4', aspect: '9:16', duration: '15s', status: 'Ready' },
      { id: 'v2', title: 'Dynamic Feature Showcase', url: '/samples/test_dynamic_img2vid.mp4', aspect: '9:16', duration: '12s', status: 'Ready' },
      { id: 'v3', title: 'Cinematic Hardware View', url: '/samples/test_space_vid.mp4', aspect: '16:9', duration: '20s', status: 'Ready' }
    ],
    aspectRatio: '9:16',
    prompt: 'Ultra-cinematic product launch teaser, glowing neon interface, futuristic holographic dashboard displaying GO operating system, 8k resolution, photorealistic cinematic lighting',
    motionStrength: 0.85
  },

  // Tab 4: Social Media Engine (Niche Content Engine)
  social: {
    targetPlatform: 'tiktok',
    platforms: ['tiktok', 'instagram', 'facebook', 'twitter'],
    posts: [
      {
        id: 'p1',
        platform: 'tiktok',
        title: 'Launching a Product in 2026? Stop Doing It Manually 🚀',
        hook: 'This AI builds your entire launch plan, reels, and WhatsApp bot in 60 seconds.',
        caption: '🔥 Zero to Hero with GO: Stop jumping between 10 different tools. GO unifies launch planning, AI video reels, automated social publishing, and WhatsApp CRM into one unstoppable machine.\n\n👇 Drop "LAUNCH" in the comments or tap the link in bio for early access!\n\n#techfounder #productlaunch #aiagency #tiktokgrowth #automation',
        video: '/samples/test_vid.mp4',
        scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 16),
        status: 'Scheduled'
      },
      {
        id: 'p2',
        platform: 'instagram',
        title: 'Meet GO: The Launch Operating System',
        hook: 'How top tech brands automate 90% of their product launches.',
        caption: 'Building something great is only half the battle. Getting it seen, tested, and purchased is the other 90%.\n\n✨ Features:\n• Automated Plan on a Page & Budget tracking\n• 7rakni Video & Reels AI Generator\n• Autonomous WhatsApp outreach bot\n• Built-in QA with Test Nexus\n\n🔗 Link in Bio for the private alpha waitlist.\n\n#startuplife #saas #growthhacking #entrepreneur #innovation',
        video: '/samples/test_dynamic_img2vid.mp4',
        scheduledDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().replace('T', ' ').slice(0, 16),
        status: 'Scheduled'
      }
    ]
  },

  // Tab 5: WhatsApp CRM & Bot (Frappe saas_core)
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
        name: 'VIP Waitlist Exclusive Early-Bird Offer',
        recipientsCount: 0,
        deliveredCount: 0,
        readCount: 0,
        repliedCount: 0,
        status: 'Draft',
        template: 'Hey {{first_name}}, early access for our product launch is officially live! Claim your launch access here: {{link}}.'
      }
    ],
    autoResponders: [
      { id: 'ar1', trigger: 'demo', matchType: 'Contains Keyword', reply: '🎥 Here is your instant 90-second product demo video: https://go.launch/video-demo. Would you like to schedule a 1-on-1 walkthrough?', active: true },
      { id: 'ar2', trigger: 'pricing', matchType: 'Contains Keyword', reply: '💳 Launch plans start at $99 for early-stage products and $299 for agency access. View all tier comparisons here: https://go.launch/pricing', active: true },
      { id: 'ar3', trigger: 'human', matchType: 'Contains Keyword', reply: '🔔 Connecting you to a live Product Launch Specialist immediately. Please hold on!', active: true, escalates: true },
      { id: 'ar4', trigger: 'discount', matchType: 'Exact Keyword', reply: '🎁 Use promo code GOHERO2026 for an instant 25% launch discount on annual subscriptions!', active: true }
    ],
    conversations: []
  },

  // Tab 6: Launch Testing & QA (Test Nexus)
  testing: {
    readinessScore: 75,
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

  // Tab 8: Settings
  settings: {
    theme: 'dark',
    accentColor: 'indigo',
    soundEffects: true,
    confettiEnabled: true,
    keys: {
      whatsappToken: '',
      whatsappPhoneId: '',
      metaSecret: '',
      tiktokKey: '',
      geminiApiKey: '',
      openaiApiKey: '',
      comfyUrl: 'http://127.0.0.1:8188'
    }
  }
};

export function loadLaunchState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...initialLaunchState, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load saved state from localStorage', e);
  }
  return initialLaunchState;
}

export function saveLaunchState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state to localStorage', e);
  }
}

export function resetLaunchState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('go_launch_master_state_v1');
  } catch (e) {
    console.error('Failed to clear state', e);
  }
  return initialLaunchState;
}
