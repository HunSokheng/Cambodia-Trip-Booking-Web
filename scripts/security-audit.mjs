#!/usr/bin/env node
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const SKIP_DIRS = new Set([
  '.git',
  '.angular',
  'node_modules',
  'dist',
  'coverage',
  'playwright-report',
  'test-results',
  '.next',
  'vendor',
]);
const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.html',
  '.css',
  '.scss',
  '.json',
  '.yaml',
  '.yml',
  '.env',
  '.md',
]);
const ROOT_CONFIGS = [
  'angular.json',
  'package.json',
  'tsconfig.json',
  'tsconfig.app.json',
  'tsconfig.spec.json',
  'playwright.config.ts',
  'playwright.portal.config.ts',
  'eslint.config.js',
  'prettier.config.js',
];
const ROOT_ENV_FILES = [
  '.env',
  '.env.local',
  '.env.development',
  '.env.production',
  '.env.staging',
  '.env.example',
];

const RULES = [
  {
    id: 'SEC001',
    severity: 'HIGH',
    title: 'Possible hard-coded credential',
    pattern:
      /(?:api[_-]?key|client[_-]?secret|password|access[_-]?token|auth[_-]?token)\s*[:=]\s*(['"])(?!\s*(?:your[_ -]|replace[_ -]|example|changeme|process\.env|import\.meta\.env|<))[A-Za-z0-9_./+=:@-]{12,}\1/gi,
    recommendation:
      'Move the value to an approved secret store or server-side environment variable; rotate it if committed.',
  },
  {
    id: 'SEC002',
    severity: 'CRITICAL',
    title: 'Private key material in source',
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
    recommendation: 'Remove the key from source history and rotate/revoke it immediately.',
  },
  {
    id: 'SEC003',
    severity: 'HIGH',
    title: 'Possible AWS access key',
    pattern: /\bAKIA[0-9A-Z]{16}\b/g,
    recommendation: 'Revoke the exposed AWS access key and use short-lived workload credentials.',
  },
  {
    id: 'SEC004',
    severity: 'HIGH',
    title: 'Unsafe HTML injection API',
    pattern: /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/g,
    recommendation:
      'Prefer Angular template binding and textContent; sanitize only when trusted HTML is required.',
  },
  {
    id: 'SEC005',
    severity: 'HIGH',
    title: 'Angular security bypass API',
    pattern: /\bbypassSecurityTrust(?:Html|Script|Style|Url|ResourceUrl)\b/g,
    recommendation:
      'Remove the bypass where possible; validate and sanitize any unavoidable trusted input.',
  },
  {
    id: 'SEC006',
    severity: 'HIGH',
    title: 'Dynamic code execution',
    pattern: /\b(?:eval\s*\(|new\s+Function\s*\()/g,
    recommendation: 'Remove dynamic code execution and use explicit, typed application logic.',
  },
  {
    id: 'SEC007',
    severity: 'MEDIUM',
    title: 'Possible authentication data in browser storage',
    pattern:
      /\b(?:localStorage|sessionStorage)\s*\.\s*(?:setItem|getItem)\s*\(\s*['"][^'"]*(?:token|auth|session|password|credential)[^'"]*['"]/gi,
    recommendation:
      'Avoid persistent browser storage for session credentials; prefer secure HttpOnly SameSite cookies where supported.',
  },
  {
    id: 'SEC008',
    severity: 'HIGH',
    title: 'TLS certificate verification disabled',
    pattern: /NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['"]?0\b/g,
    recommendation: 'Re-enable TLS certificate verification and fix the certificate chain.',
  },
  {
    id: 'SEC009',
    severity: 'MEDIUM',
    title: 'New-tab link without explicit safe rel attribute',
    pattern:
      /<a\b(?=[^>]*\btarget\s*=\s*["']_blank["'])(?![^>]*\brel\s*=\s*["'][^"']*\bnoopener\b)[^>]*>/gi,
    recommendation: 'Add rel="noopener noreferrer" to links using target="_blank".',
  },
  {
    id: 'SEC010',
    severity: 'MEDIUM',
    title: 'Insecure HTTP URL literal',
    pattern: /https?:\/\/(?!localhost\b|127\.0\.0\.1\b|0\.0\.0\.0\b)[^\s"'<> \x60]+/gi,
    recommendation: 'Use HTTPS for production services and external resources; confirm any HTTP URL is intentional.',
  },
];

function lineAt(source, index) {
  return source.slice(0, index).split('\n').length;
}

function scanText(source, file) {
  const findings = [];
  for (const rule of RULES) {
    rule.pattern.lastIndex = 0;
    for (const match of source.matchAll(rule.pattern)) {
      findings.push({
        file,
        line: lineAt(source, match.index ?? 0),
        id: rule.id,
        severity: rule.severity,
        title: rule.title,
        recommendation: rule.recommendation,
      });
    }
  }
  return findings;
}

async function collectFiles(directory, output = []) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error?.code === 'ENOENT') return output;
    throw error;
  }

  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) await collectFiles(absolute, output);
    } else if (
      entry.isFile() &&
      (TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase()) || entry.name.startsWith('.env'))
    ) {
      output.push(absolute);
    }
  }
  return output;
}

function selfTest() {
  const cases = [
    ['SEC001', "const password = 'example-secret-value-not-real';", false],
    ['SEC002', '-----BEGIN PRIVATE KEY-----', true],
    ['SEC003', 'const access = "AKIA1234567890ABCDEF";', true],
    ['SEC004', 'element.innerHTML = userInput;', true],
    ['SEC005', 'sanitizer.bypassSecurityTrustHtml(value);', true],
    ['SEC006', 'eval(userInput);', true],
    ['SEC007', "localStorage.setItem('authToken', token);", true],
    ['SEC008', "process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';", true],
    ['SEC009', '<a href="https://example.com" target="_blank">open</a>', true],
    ['SEC010', 'const api = "http://api.example.test";', true],
  ];
  let failed = 0;
  for (const [id, sample, expected] of cases) {
    const found = scanText(sample, 'self-test.ts').some((item) => item.id === id);
    const pass = found === expected;
    console.log((pass ? 'PASS ' : 'FAIL ') + id + ' detector self-test');
    if (!pass) failed++;
  }
  if (failed) process.exitCode = 1;
  else console.log('All ' + cases.length + ' detector self-tests passed.');
}

async function main() {
  if (process.argv.includes('--self-test')) {
    selfTest();
    return;
  }

  const files = [];
  for (const root of ['src', 'public']) {
    await collectFiles(path.join(ROOT, root), files);
  }
  for (const name of [...ROOT_CONFIGS, ...ROOT_ENV_FILES]) {
    const fullPath = path.join(ROOT, name);
    try {
      if ((await stat(fullPath)).isFile()) files.push(fullPath);
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
    }
  }

  const findings = [];
  for (const file of [...new Set(files)]) {
    const source = await readFile(file, 'utf8');
    findings.push(...scanText(source, path.relative(ROOT, file)));
  }

  console.log('Local frontend security audit: ' + files.length + ' files inspected.');
  if (!findings.length) {
    console.log(
      'No configured heuristic findings. This is not proof that the application is vulnerability-free.',
    );
    return;
  }

  for (const item of findings) {
    console.log(
      item.severity + ' ' + item.id + ' ' + item.file + ':' + item.line + ' — ' + item.title,
    );
    console.log('  Recommendation: ' + item.recommendation);
  }

  const high = findings.filter(
    (item) => item.severity === 'HIGH' || item.severity === 'CRITICAL',
  ).length;
  console.log('\n' + findings.length + ' finding(s): ' + high + ' high/critical.');
  if (high) process.exitCode = 1;
}

main().catch((error) => {
  console.error('Security audit failed: ' + error.message);
  process.exitCode = 2;
});
