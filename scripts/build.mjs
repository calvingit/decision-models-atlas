import { mkdirSync, copyFileSync, rmSync } from 'node:fs';
const files = ['index.html','demo.html','gateway.mjs','lab-readme.md'];
rmSync('dist', {recursive:true,force:true});
mkdirSync('dist');
for (const name of files) copyFileSync(name, `dist/${name}`);
console.log('Staged public assets:', files.join(', '));
