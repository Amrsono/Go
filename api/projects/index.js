import { requireAdmin, generateShareToken } from '../_lib/auth.js';
import {
  listProjects,
  upsertProject,
  getGlobalSettings,
  saveGlobalSettings,
  getStorageMode
} from '../_lib/kv.js';
import { createProjectTemplate } from '../_lib/defaults.js';

export default async function handler(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;

  try {
    if (req.method === 'GET') {
      const [projects, globalSettings] = await Promise.all([
        listProjects(),
        getGlobalSettings()
      ]);
      const projectMap = {};
      for (const proj of projects) {
        projectMap[proj.id] = proj;
      }
      return res.status(200).json({
        success: true,
        storageMode: getStorageMode(),
        projects: projectMap,
        globalSettings
      });
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const newProject = body.project?.id
        ? {
            ...body.project,
            shareToken: body.project.shareToken || generateShareToken()
          }
        : createProjectTemplate({
            name: body.name,
            tagline: body.tagline,
            description: body.description,
            targetAudience: body.targetAudience,
            launchDate: body.launchDate,
            totalBudget: body.totalBudget,
            projectedRevenue: body.projectedRevenue,
            currentPhase: body.currentPhase,
            status: body.status || 'Active',
            owner: body.owner,
            githubUrl: body.githubUrl,
            liveUrl: body.liveUrl,
            currency: body.currency || 'USD',
            showInShowcase: Boolean(body.showInShowcase)
          });

      const saved = await upsertProject(newProject);
      return res.status(201).json({
        success: true,
        storageMode: getStorageMode(),
        project: saved
      });
    }

    if (req.method === 'PUT') {
      const { globalSettings } = req.body || {};
      if (!globalSettings || typeof globalSettings !== 'object') {
        return res.status(400).json({ success: false, error: 'globalSettings object is required.' });
      }
      const saved = await saveGlobalSettings(globalSettings);
      return res.status(200).json({
        success: true,
        storageMode: getStorageMode(),
        globalSettings: saved
      });
    }

    res.setHeader('Allow', 'GET, POST, PUT');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  } catch (err) {
    console.error('Projects API error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Internal storage error'
    });
  }
}
