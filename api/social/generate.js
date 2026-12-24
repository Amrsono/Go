export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { platform, productName } = req.body || {};
  const pName = productName || 'GO';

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

  res.status(200).json({
    platform,
    hook,
    caption,
    hashtags: ['#productlaunch', '#saas', '#growth', '#automation', '#techfounder'],
    generatedAt: new Date().toISOString()
  });
}
