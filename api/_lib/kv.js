import fs from 'fs';
import path from 'path';
import { defaultGlobalSettings, createSeedProjects } from './defaults.js';

const KEY_PREFIX = 'go:v3:';
const INDEX_KEY = `${KEY_PREFIX}index`;
const SETTINGS_KEY = `${KEY_PREFIX}settings`;
const projectKey = (id) => `${KEY_PREFIX}project:${id}`;

const LOCAL_FILE_PATH = path.join(process.cwd(), '.local-kv-store.json');

// In-memory fallback (for serverless lambdas when KV env vars are not configured yet)
let memoryStore = null;

function getKvConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

export function isKvConfigured() {
  return Boolean(getKvConfig());
}

export function getStorageMode() {
  return isKvConfigured() ? 'vercel-kv' : 'local-fallback';
}

async function kvCommand(...args) {
  const cfg = getKvConfig();
  if (!cfg) {
    throw new Error('Vercel KV is not configured');
  }
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`KV command failed (${res.status}): ${text}`);
  }
  const data = await res.json();
  if (data.error) {
    throw new Error(`KV error: ${data.error}`);
  }
  return data.result;
}

async function kvGetJson(key) {
  const raw = await kvCommand('GET', key);
  if (raw == null) return null;
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
}

async function kvSetJson(key, value) {
  return kvCommand('SET', key, JSON.stringify(value));
}

async function kvDel(key) {
  return kvCommand('DEL', key);
}

// Local fallback persistence (file on disk locally, memory in read-only serverless)
function readLocalStore() {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(LOCAL_FILE_PATH)) {
      memoryStore = JSON.parse(fs.readFileSync(LOCAL_FILE_PATH, 'utf8'));
      return memoryStore;
    }
  } catch {
    // ignore read error on read-only fs
  }
  memoryStore = {
    projects: createSeedProjects(),
    globalSettings: structuredClone(defaultGlobalSettings)
  };
  writeLocalStore(memoryStore);
  return memoryStore;
}

function writeLocalStore(data) {
  memoryStore = data;
  try {
    fs.writeFileSync(LOCAL_FILE_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Read-only filesystem (e.g., Vercel without KV configured yet)
  }
}

export async function ensureSeededKv() {
  if (!isKvConfigured()) {
    return readLocalStore();
  }
  const existingIndex = await kvGetJson(INDEX_KEY);
  if (Array.isArray(existingIndex)) {
    return null;
  }
  const seededProjects = createSeedProjects();
  const ids = Object.keys(seededProjects);
  for (const id of ids) {
    await kvSetJson(projectKey(id), seededProjects[id]);
  }
  await kvSetJson(INDEX_KEY, ids);
  await kvSetJson(SETTINGS_KEY, defaultGlobalSettings);
  return { projects: seededProjects, globalSettings: defaultGlobalSettings };
}

export async function listProjects() {
  if (!isKvConfigured()) {
    const store = readLocalStore();
    return Object.values(store.projects || {});
  }

  await ensureSeededKv();
  const ids = (await kvGetJson(INDEX_KEY)) || [];
  if (ids.length === 0) return [];

  const keys = ids.map(projectKey);
  const rawList = await kvCommand('MGET', ...keys);
  const projects = [];
  if (Array.isArray(rawList)) {
    for (const raw of rawList) {
      if (!raw) continue;
      try {
        projects.push(typeof raw === 'string' ? JSON.parse(raw) : raw);
      } catch {
        // skip corrupted record
      }
    }
  }
  return projects;
}

export async function getProject(id) {
  if (!id) return null;
  if (!isKvConfigured()) {
    const store = readLocalStore();
    return store.projects?.[id] || null;
  }
  await ensureSeededKv();
  return kvGetJson(projectKey(id));
}

export async function upsertProject(project) {
  if (!project || !project.id) {
    throw new Error('Project must have an id');
  }
  const next = {
    ...project,
    updatedAt: new Date().toISOString()
  };

  if (!isKvConfigured()) {
    const store = readLocalStore();
    store.projects = store.projects || {};
    store.projects[next.id] = next;
    writeLocalStore(store);
    return next;
  }

  await ensureSeededKv();
  await kvSetJson(projectKey(next.id), next);
  const ids = (await kvGetJson(INDEX_KEY)) || [];
  if (!ids.includes(next.id)) {
    await kvSetJson(INDEX_KEY, [next.id, ...ids]);
  }
  return next;
}

export async function removeProject(id) {
  if (!id) return false;
  if (!isKvConfigured()) {
    const store = readLocalStore();
    if (!store.projects?.[id]) return false;
    delete store.projects[id];
    writeLocalStore(store);
    return true;
  }

  await ensureSeededKv();
  const ids = (await kvGetJson(INDEX_KEY)) || [];
  const nextIds = ids.filter((item) => item !== id);
  await kvDel(projectKey(id));
  await kvSetJson(INDEX_KEY, nextIds);
  return ids.length !== nextIds.length;
}

export async function getGlobalSettings() {
  if (!isKvConfigured()) {
    const store = readLocalStore();
    return store.globalSettings || defaultGlobalSettings;
  }
  await ensureSeededKv();
  return (await kvGetJson(SETTINGS_KEY)) || defaultGlobalSettings;
}

export async function saveGlobalSettings(settings) {
  const merged = {
    ...defaultGlobalSettings,
    ...settings,
    keys: {
      ...defaultGlobalSettings.keys,
      ...(settings?.keys || {})
    }
  };
  if (!isKvConfigured()) {
    const store = readLocalStore();
    store.globalSettings = merged;
    writeLocalStore(store);
    return merged;
  }
  await ensureSeededKv();
  await kvSetJson(SETTINGS_KEY, merged);
  return merged;
}

export async function findProjectByShareToken(token) {
  if (!token) return null;
  const projects = await listProjects();
  return projects.find((p) => p.shareToken === token) || null;
}
