export default function handler(req, res) {
  res.status(200).json({
    status: 'online',
    system: 'GO Launch Operating System',
    timestamp: new Date().toISOString(),
    modules: ['TDM', '7rakni', 'NicheContent', 'WhatsAppCRM', 'TestNexus']
  });
}
