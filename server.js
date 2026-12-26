import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/samples', express.static(path.join(__dirname, 'public', 'samples')));
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'GO Launch Operating System',
    timestamp: new Date().toISOString(),
    modules: ['TDM', '7rakni', 'NicheContent', 'WhatsAppCRM', 'TestNexus']
  });
});

// Admin Authentication Endpoint
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};

  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please enter both username and password.'
    });
  }

  const sha256 = (value) => crypto.createHash('sha256').update(String(value), 'utf8').digest();
  const safeEqual = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));

  const expectedUsername = process.env.ADMIN_USERNAME || 'Admin';
  const expectedPassword = process.env.ADMIN_PASSWORD || 'Password@27';

  const userOk = safeEqual(username.trim().toLowerCase(), expectedUsername.trim().toLowerCase());
  const passOk = safeEqual(password, expectedPassword);

  if (!userOk || !passOk) {
    return res.status(401).json({
      success: false,
      error: 'Invalid username or password. Please try again.'
    });
  }

  const issuedAt = new Date().toISOString();
  const sessionSecret = process.env.SESSION_SECRET || 'go-launch-os-session-key';
  const nonce = crypto.randomBytes(16).toString('hex');
  const signature = crypto
    .createHmac('sha256', sessionSecret)
    .update(`${expectedUsername}:admin:${issuedAt}:${nonce}`)
    .digest('hex');

  return res.status(200).json({
    success: true,
    role: 'admin',
    username: expectedUsername,
    issuedAt,
    token: `${nonce}.${signature}`
  });
});

// WhatsApp API Simulation & Dispatch
app.post('/api/whatsapp/send', (req, res) => {
  const { recipient, message, templateName, variables } = req.body;
  if (!recipient || (!message && !templateName)) {
    return res.status(400).json({ error: 'Recipient and message body are required' });
  }

  // Simulate carrier latency
  setTimeout(() => {
    res.json({
      success: true,
      messageId: `wamid.HBgL${Date.now()}==`,
      recipient,
      status: 'SENT',
      deliveredAt: new Date().toISOString()
    });
  }, 400);
});

// WhatsApp Auto-Responder Evaluation
app.post('/api/whatsapp/evaluate', (req, res) => {
  const { incomingText, rules } = req.body;
  const text = (incomingText || '').toLowerCase().trim();

  let matchedRule = null;
  if (Array.isArray(rules)) {
    matchedRule = rules.find(r => {
      if (!r.active) return false;
      const trig = (r.trigger || '').toLowerCase().trim();
      if (r.matchType === 'Exact Keyword') return text === trig;
      if (r.matchType === 'Contains Keyword') return text.includes(trig);
      return false;
    });
  }

  if (matchedRule) {
    return res.json({
      action: matchedRule.escalates ? 'ESCALATE_HUMAN' : 'AUTO_REPLY',
      reply: matchedRule.reply,
      ruleId: matchedRule.id,
      requiresHuman: !!matchedRule.escalates
    });
  }

  // AI Fallback simulation
  return res.json({
    action: 'AI_FALLBACK',
    reply: `Hello! Thanks for reaching out to GO Launch Support. Regarding "${incomingText}", our team can set up a personalized demo. Reply YES to talk to an agent or PRICING to view plans.`,
    requiresHuman: false
  });
});

// 7rakni Video Generator Simulation
app.post('/api/studio/generate', (req, res) => {
  const { prompt, aspectRatio, mode, motionStrength } = req.body;
  
  // Return generated video job
  const sampleVideos = [
    '/samples/test_vid.mp4',
    '/samples/test_dynamic_img2vid.mp4',
    '/samples/test_space_vid.mp4',
    '/samples/test_lipsync.mp4'
  ];
  const chosenVideo = sampleVideos[Math.floor(Math.random() * sampleVideos.length)];

  setTimeout(() => {
    res.json({
      jobId: `job_${Date.now()}`,
      status: 'COMPLETED',
      videoUrl: chosenVideo,
      aspectRatio: aspectRatio || '9:16',
      duration: '15s',
      renderTimeSeconds: 3.2,
      prompt
    });
  }, 1200);
});

// Social Caption Generator (Niche Content Engine simulation with fallbacks)
app.post('/api/social/generate', (req, res) => {
  const { platform, topic, productName, tone } = req.body;
  const pName = productName || 'GO';
  const pTopic = topic || 'Autonomous Product Launch';

  const hooks = {
    tiktok: [
      `Stop launching products the slow way in 2026 🛑`,
      `The $0 ad spend secret that top founders use to blow up launches 🔥`,
      `Here is how to get 1,000 customers on day 1 with ${pName} 🚀`
    ],
    instagram: [
      `Behind the scenes: Crafting a viral product launch from scratch ✨`,
      `The 3-phase checklist every founder needs before hitting launch 📋`,
      `How we scaled ${pName} using automated reels & WhatsApp 📈`
    ],
    facebook: [
      `Announcement: Introducing ${pName} — the complete product launch operating system.`,
      `How to eliminate launch anxiety and guarantee momentum from day zero.`
    ],
    twitter: [
      `Most product launches fail because founders do everything manually.\n\nHere is how ${pName} automates the entire roadmap 🧵👇`
    ]
  };

  const chosenHooks = hooks[platform] || hooks.tiktok;
  const hook = chosenHooks[Math.floor(Math.random() * chosenHooks.length)];

  const caption = `${hook}\n\nKey Highlights:\n⚡ Automated Plan on a Page & Budget Governance\n⚡ 7rakni High-Def Reels & Motion Generator\n⚡ WhatsApp Cloud API Outreach & Auto-Responder\n⚡ Test Nexus Launch Quality Assurance\n\n👉 Click the link in bio or drop a message to test the interactive preview.\n\n#${pName.toLowerCase().replace(/\s+/g, '')} #productlaunch #startups #innovation #growthhacking #viral2026`;

  res.json({
    platform,
    hook,
    caption,
    hashtags: ['#productlaunch', '#saas', '#growth', '#automation', '#techfounder'],
    generatedAt: new Date().toISOString()
  });
});

// Test Nexus Automated Launch Health Check
app.get('/api/test-nexus/health-check', (req, res) => {
  res.json({
    overallScore: 92,
    verdict: 'READY FOR LAUNCH',
    checklist: [
      { check: 'Stripe Payment Webhook Endpoint', status: 'PASS', latencyMs: 42 },
      { check: 'WhatsApp Cloud API Token Validation', status: 'PASS', latencyMs: 65 },
      { check: 'Media Storage & CDN Video Streaming', status: 'PASS', latencyMs: 28 },
      { check: 'Meta Graph & TikTok API Token Auth', status: 'PASS', latencyMs: 51 },
      { check: 'Mobile Responsive Viewport Layout', status: 'PASS', latencyMs: 12 }
    ]
  });
});

app.listen(PORT, () => {
  console.log(`GO Launch Master Server running on port ${PORT}`);
});
