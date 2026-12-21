import { readFile } from 'node:fs/promises';

const blueprint = await readFile(new URL('../render.yaml', import.meta.url), 'utf8');
const match = blueprint.match(
  /^\s*name: Content-Security-Policy\s*\n\s*value: "([^"]+)"\s*$/m,
);
if (!match) throw new Error('Render blueprint is missing the Content-Security-Policy header.');

const directives = new Map(
  match[1].split(';').map((entry) => {
    const [name, ...values] = entry.trim().split(/\s+/);
    return [name, values];
  }),
);
const requireDirective = (name, expected) => {
  const actual = directives.get(name);
  if (!actual || expected.some((value) => !actual.includes(value))) {
    throw new Error(`CSP directive ${name} is missing required values: ${expected.join(' ')}`);
  }
};
requireDirective('default-src', ["'self'"]);
requireDirective('base-uri', ["'self'"]);
requireDirective('object-src', ["'none'"]);
requireDirective('frame-ancestors', ["'none'"]);
requireDirective('form-action', ["'self'"]);
requireDirective('script-src', ["'self'"]);
requireDirective('style-src', ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com']);
requireDirective('font-src', ["'self'", 'https://fonts.gstatic.com']);
requireDirective('img-src', ["'self'", 'https://images.unsplash.com']);
requireDirective('connect-src', [
  "'self'",
  'https://cambodia-trip-booking-prod-api-edge.hunsokheng676.workers.dev',
  'https://cambodia-trip-booking-staging-api.onrender.com',
]);
if (directives.get('script-src')?.some((value) => value.includes('unsafe-'))) {
  throw new Error('CSP must not permit unsafe script execution.');
}
console.log('Render CSP policy contains the required restrictive directives and application origins.');
