import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const vite = join(dirname(frontendRequire.resolve('vite/package.json')), 'bin', 'vite.js');

const processes = [
  spawn(process.execPath, ['--env-file-if-exists=.env', '--import', 'tsx', 'server/index.ts'], {
    cwd: new URL('../backend/', import.meta.url), stdio: 'inherit', windowsHide: true,
  }),
  spawn(process.execPath, [vite, '--host', '0.0.0.0', '--strictPort'], {
    cwd: new URL('../frontend/', import.meta.url), stdio: 'inherit', windowsHide: true,
  }),
];
let stopping = false;
function stop(code = 0) { if (stopping) return; stopping = true; for (const child of processes) child.kill(); process.exitCode = code; }
for (const child of processes) child.on('exit', code => { if (!stopping && code) stop(code); });
process.on('SIGINT', () => stop()); process.on('SIGTERM', () => stop());
