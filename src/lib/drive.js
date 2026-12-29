const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3/files';

export function extractFolderId(input) {
  if (!input) return '';
  const trimmed = input.trim();
  const match = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : trimmed;
}

export function getDriveDefaults() {
  return {
    apiKey: import.meta.env.VITE_GDRIVE_API_KEY || '',
    folderId: import.meta.env.VITE_GDRIVE_FOLDER_ID || '',
  };
}

/**
 * List audio files from a public/shared Google Drive folder.
 */
export async function listDriveSongs({ folderId, apiKey } = {}) {
  const defaults = getDriveDefaults();
  const resolvedKey = (apiKey ?? defaults.apiKey).trim();
  const resolvedFolder = extractFolderId(folderId ?? defaults.folderId);

  if (!resolvedKey || !resolvedFolder) {
    throw new Error('Google Drive API key and Folder ID are required');
  }

  const query = `'${resolvedFolder}' in parents and trashed = false and mimeType contains 'audio/'`;
  const params = new URLSearchParams({
    q: query,
    fields: 'files(id,name,mimeType,size)',
    orderBy: 'name',
    pageSize: '100',
    key: resolvedKey,
  });

  const res = await fetch(`${DRIVE_API_BASE}?${params.toString()}`);
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || `Drive list failed (${res.status})`);
  }

  const data = await res.json();
  return (data.files || []).map((f) => ({
    id: f.id,
    name: f.name,
    mimeType: f.mimeType || 'audio/mpeg',
    size: Number(f.size || 0),
    source: 'drive',
  }));
}

/**
 * Download an audio file from Google Drive and return { file, url } ready for Web Audio + <audio>.
 */
export async function downloadDriveSong(fileId, { apiKey, fileName, mimeType } = {}) {
  const defaults = getDriveDefaults();
  const resolvedKey = (apiKey ?? defaults.apiKey).trim();

  if (!resolvedKey || !fileId) {
    throw new Error('Google Drive API key and fileId are required');
  }

  const url = `${DRIVE_API_BASE}/${encodeURIComponent(fileId)}?alt=media&key=${encodeURIComponent(resolvedKey)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Drive download failed (${res.status})`);
  }

  const blob = await res.blob();
  const resolvedType = mimeType || blob.type || 'audio/mpeg';
  const file = new File([blob], fileName || `${fileId}.mp3`, { type: resolvedType });
  const objectUrl = URL.createObjectURL(file);

  return { file, url: objectUrl };
}
