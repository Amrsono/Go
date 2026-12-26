import { requireAdmin, generateShareToken } from '../_lib/auth.js';
import { getProject, upsertProject, removeProject, getStorageMode } from '../_lib/kv.js';

export default async function handler(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return;

  const id = req.query?.id || req.params?.id;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: 'Project ID is required.' });
  }

  try {
    if (req.method === 'GET') {
      const project = await getProject(id);
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found.' });
      }
      return res.status(200).json({
        success: true,
        storageMode: getStorageMode(),
        project
      });
    }

    if (req.method === 'PUT') {
      const body = req.body || {};
      const incoming = body.project || body;

      if (body.regenerateShareToken) {
        const existing = await getProject(id);
        if (!existing) {
          return res.status(404).json({ success: false, error: 'Project not found.' });
        }
        const updated = await upsertProject({
          ...existing,
          shareToken: generateShareToken()
        });
        return res.status(200).json({
          success: true,
          storageMode: getStorageMode(),
          project: updated
        });
      }

      const existing = await getProject(id);
      const merged = {
        ...(existing || {}),
        ...incoming,
        id,
        shareToken: incoming.shareToken || existing?.shareToken || generateShareToken()
      };

      const saved = await upsertProject(merged);
      return res.status(200).json({
        success: true,
        storageMode: getStorageMode(),
        project: saved
      });
    }

    if (req.method === 'DELETE') {
      const deleted = await removeProject(id);
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Project not found.' });
      }
      return res.status(200).json({
        success: true,
        storageMode: getStorageMode(),
        deletedId: id
      });
    }

    res.setHeader('Allow', 'GET, PUT, DELETE');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  } catch (err) {
    console.error(`Project ${id} API error:`, err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Internal storage error'
    });
  }
}
