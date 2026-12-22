import { mkdirSync, writeFileSync } from 'node:fs';
import { code, exercise } from '../lessons.mjs';
const dir = new URL('./work/', import.meta.url);
mkdirSync(new URL('src/', dir), { recursive: true });
mkdirSync(new URL('compose/', dir), { recursive: true });
const put = (name, text) => writeFileSync(new URL(name, dir), text);
put('package.json', code('nd-b2'));
put('src/server.js', `import express from 'express';
const app = express();
app.get('/health', (req, res) => res.json({ status: 'ok', user: process.getuid(), env: process.env.NODE_ENV }));
app.get('/slow', (req, res) => setTimeout(() => res.json({ ok: true }), 1500));
const server = app.listen(3000);
${process.env.PLAIN ? '' : "process.on('SIGTERM', () => { server.close(() => { console.log('All requests are answered'); process.exit(0); }); });"}
`);
put('Dockerfile', code('nd-p3'));
put('Dockerfile.exercise', exercise('nd-p3'));
put('Dockerfile.npm', code('nd-p3').replace('CMD ["node", "src/server.js"]', 'CMD npm start').replace('COPY src ./src', 'COPY src ./src\nCOPY src/server.js ./server.js'));
put('.dockerignore', 'node_modules\n.env\n.git\n');
put('compose/compose.yaml', code('mb-5', 'compose.yaml'));
