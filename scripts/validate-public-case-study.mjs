import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const failures = [];

const ignoredDirs = new Set(['.git', 'node_modules', 'dist', 'coverage']);
const scannedExtensions = new Set([
  '.md',
  '.json',
  '.js',
  '.mjs',
  '.yml',
  '.yaml',
  '.txt',
  '',
]);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function listFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (ignoredDirs.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(fullPath));
      continue;
    }
    if (scannedExtensions.has(path.extname(entry.name))) files.push(fullPath);
  }

  return files;
}

const bannedPatterns = [
  [/https?:\/\//i, 'URL'],
  [/\b[a-z0-9-]+\.(?:de|eu|com|io|app|cloud|dev|net|org)\b/i, 'domain-like server reference'],
  [/\/(?:webhook|webhook-test)\/[A-Za-z0-9_-]+/i, 'webhook path'],
  [/\/Users\/[^"'\s)]+/i, 'local machine path'],
  [/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/, 'JWT-like token'],
  [/[0-9]{8,10}:[A-Za-z0-9_-]{30,}/, 'Telegram bot token-like value'],
  [/(?:^|[^A-Za-z0-9_-])-?\d{9,13}(?:$|[^A-Za-z0-9_-])/, 'literal chat or account id'],
  [/sk-[A-Za-z0-9_-]{20,}/, 'OpenAI-style API key'],
  [/gh[pousr]_[A-Za-z0-9_]{20,}/, 'GitHub token-like value'],
  [/github_pat_[A-Za-z0-9_]{20,}/, 'GitHub fine-grained token-like value'],
  [/hf_[A-Za-z0-9]{20,}/, 'Hugging Face token-like value'],
  [/AIza[0-9A-Za-z_-]{20,}/, 'Google API key-like value'],
  [/AKIA[0-9A-Z]{16}/, 'AWS access key-like value'],
  [/xox[baprs]-[A-Za-z0-9-]{20,}/, 'Slack token-like value'],
  [/Basic\s+[A-Za-z0-9+/=]{12,}/i, 'Basic auth value'],
  [/Bearer\s+[A-Za-z0-9._-]{20,}/i, 'Bearer auth value'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key block'],
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, 'email address'],
];

const configuredPrivateTerms = (process.env.SHOWCASE_PRIVATE_TERMS || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

for (const term of configuredPrivateTerms) {
  bannedPatterns.push([new RegExp(escapeRegExp(term), 'i'), 'configured private term']);
}

function checkJsonExportShape(file, text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return;
  }

  if (Array.isArray(parsed.nodes) || parsed.connections) {
    failures.push(`${file}: looks like an n8n workflow export`);
  }

  function walk(value, keyPath = []) {
    if (Array.isArray(value)) {
      value.forEach((entry, index) => walk(entry, [...keyPath, String(index)]));
      return;
    }
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        if (/credentials|credentialData|accessToken|refreshToken|clientSecret|apiKey/i.test(key)) {
          failures.push(`${file}: credential-like JSON key at ${[...keyPath, key].join('.')}`);
        }
        walk(child, [...keyPath, key]);
      }
    }
  }

  walk(parsed);
}

for (const filePath of listFiles(root)) {
  const relativePath = path.relative(root, filePath);
  const text = fs.readFileSync(filePath, 'utf8');

  if (
    relativePath.split(path.sep).includes('workflows') &&
    !relativePath.startsWith(`.github${path.sep}workflows${path.sep}`)
  ) {
    failures.push(`${relativePath}: workflow export directory is not allowed`);
  }

  for (const [pattern, label] of bannedPatterns) {
    if (pattern.test(text)) failures.push(`${relativePath}: found ${label}`);
  }

  if (path.extname(filePath) === '.json') checkJsonExportShape(relativePath, text);
}

if (failures.length) {
  console.error('Validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(JSON.stringify({
  status: 'ok',
  repository: path.basename(root),
  scannedFiles: listFiles(root).length,
}, null, 2));
