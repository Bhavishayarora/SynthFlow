import express from 'express';
import cors from 'cors';
import { DatabaseSync } from 'node:sqlite';
import { nanoid } from 'nanoid';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'synthflow.db');

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS presets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    config TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'synthflow-presets' });
});

app.get('/api/presets', (_req, res) => {
  const rows = db
    .prepare('SELECT id, name, config, created_at FROM presets ORDER BY created_at DESC LIMIT 50')
    .all();

  const presets = rows.map((row) => ({
    id: row.id,
    name: row.name,
    config: JSON.parse(row.config),
    createdAt: row.created_at,
  }));

  res.json({ presets });
});

app.get('/api/presets/:id', (req, res) => {
  const row = db
    .prepare('SELECT id, name, config, created_at FROM presets WHERE id = ?')
    .get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: 'Preset not found' });
  }

  return res.json({
    id: row.id,
    name: row.name,
    config: JSON.parse(row.config),
    createdAt: row.created_at,
  });
});

app.post('/api/presets', (req, res) => {
  const { name, config } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || !config || typeof config !== 'object') {
    return res.status(400).json({ error: 'Valid preset name and config object are required' });
  }

  const id = nanoid(8);
  const trimmedName = name.trim().slice(0, 64);

  db.prepare('INSERT INTO presets (id, name, config) VALUES (?, ?, ?)').run(
    id,
    trimmedName,
    JSON.stringify(config)
  );

  return res.status(201).json({
    id,
    name: trimmedName,
    config,
  });
});

app.delete('/api/presets/:id', (req, res) => {
  const info = db.prepare('DELETE FROM presets WHERE id = ?').run(req.params.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Preset not found' });
  }
  return res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`SynthFlow preset server listening on http://localhost:${PORT}`);
});
