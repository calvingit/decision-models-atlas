import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
for (const file of ['index.html', 'demo.html']) {
  const html = readFileSync(file, 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert(scripts.length, `${file}: missing inline scripts`);
  scripts.forEach((m, i) => new Script(m[1], {filename:`${file}:script-${i+1}`}));
  console.log(`PASS ${file}: ${scripts.length} inline script(s) parsed`);
}
