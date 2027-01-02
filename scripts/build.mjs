import { cp, mkdir, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';

await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, ['scripts/migrate.mjs'], { stdio: 'inherit' });
  child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error('migrate failed'))));
});

await rm('public', { recursive: true, force: true });
await mkdir('public', { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'register.html']) {
  await cp(file, `public/${file}`);
}
await cp('assets', 'public/assets', { recursive: true });
console.log('build: wrote public/');
