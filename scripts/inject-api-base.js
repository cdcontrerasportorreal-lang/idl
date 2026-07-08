const fs = require('fs');
const path = require('path');

const repoRoot = path.join(__dirname, '..');
const sourceFile = path.join(repoRoot, 'studysphere.min.html');
const publicDir = path.join(repoRoot, 'public');
const indexFile = path.join(publicDir, 'index.html');
const headersFile = path.join(publicDir, '_headers');

const rawApiBase = (process.env.STUDYSPHERE_API_BASE || '').trim().replace(/\/+$/, '');

function getApiOrigin(apiBase) {
  if (!apiBase) return '';

  try {
    const url = new URL(apiBase);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      throw new Error('unsupported protocol');
    }
    return url.origin;
  } catch (error) {
    throw new Error('STUDYSPHERE_API_BASE must be an absolute http(s) URL when set.');
  }
}

function escapeForInlineScript(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function buildCsp(apiOrigin) {
  const connectSrc = apiOrigin ? `'self' ${apiOrigin}` : "'self'";

  return [
    "default-src 'self'",
    "script-src 'self' https://cdnjs.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join('; ') + ';';
}

if (!fs.existsSync(sourceFile)) {
  throw new Error(`Missing frontend source: ${sourceFile}`);
}

const apiOrigin = getApiOrigin(rawApiBase);
const csp = buildCsp(apiOrigin);

let html = fs.readFileSync(sourceFile, 'utf8');

html = html.replace(
  /<meta http-equiv="Content-Security-Policy" content="[^"]*">/,
  `<meta http-equiv="Content-Security-Policy" content="${csp}">`
);

html = html.replace(
  /<script>window\.STUDYSPHERE_API_BASE\s*=\s*['"][^'"]*['"];\s*<\/script>/,
  `<script>window.STUDYSPHERE_API_BASE = ${escapeForInlineScript(rawApiBase)};</script>`
);

fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(indexFile, html);
fs.writeFileSync(headersFile, `/*
  Content-Security-Policy: ${csp}
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`);

console.log('Generated public frontend assets.');
