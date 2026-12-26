import { listProjects, findProjectByShareToken, getGlobalSettings, getStorageMode } from './_lib/kv.js';
import { sanitizeProjectForViewer } from './_lib/defaults.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const token = req.query?.token;
    const mode = req.query?.mode || (token ? 'project' : 'showcase');
    const globalSettings = await getGlobalSettings();
    const safeTheme = globalSettings?.theme || 'dark';

    // Mode B: Isolated Single-Project Customer Share Link
    if (token && typeof token === 'string') {
      const project = await findProjectByShareToken(token.trim());
      if (!project) {
        return res.status(404).json({
          success: false,
          error: 'This preview link is invalid or has been revoked.'
        });
      }
      return res.status(200).json({
        success: true,
        mode: 'project',
        storageMode: getStorageMode(),
        theme: safeTheme,
        project: sanitizeProjectForViewer(project)
      });
    }

    // Mode A: Public Showcase Portfolio (only projects marked showInShowcase: true)
    if (mode === 'showcase') {
      const allProjects = await listProjects();
      const showcaseList = allProjects.filter((p) => p.showInShowcase && p.status !== 'Archived');
      const projectMap = {};
      for (const proj of showcaseList) {
        projectMap[proj.id] = sanitizeProjectForViewer(proj);
      }
      return res.status(200).json({
        success: true,
        mode: 'showcase',
        storageMode: getStorageMode(),
        theme: safeTheme,
        projects: projectMap
      });
    }

    return res.status(400).json({ success: false, error: 'Invalid preview request.' });
  } catch (err) {
    console.error('Preview API error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Unable to load preview data.'
    });
  }
}
