export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { incomingText, rules } = req.body || {};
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
    return res.status(200).json({
      action: matchedRule.escalates ? 'ESCALATE_HUMAN' : 'AUTO_REPLY',
      reply: matchedRule.reply,
      ruleId: matchedRule.id,
      requiresHuman: !!matchedRule.escalates
    });
  }

  return res.status(200).json({
    action: 'AI_FALLBACK',
    reply: `Hello! Thanks for reaching out to GO Launch Support. Regarding "${incomingText}", our team can set up a personalized demo. Reply YES to talk to an agent or PRICING to view plans.`,
    requiresHuman: false
  });
}
