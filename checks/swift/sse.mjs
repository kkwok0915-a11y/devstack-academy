import { createServer } from 'node:http';
createServer((req, res) => {
  console.log('SSE request', req.url, req.headers.accept);
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  res.write(': connected\n\n');
  ['Milk', 'Bread', 'Tea'].forEach((name, i) => setTimeout(() => res.write(`data: ${JSON.stringify({ id: crypto.randomUUID(), name, done: false })}\n\n`), 300 + i * 700));
  setTimeout(() => res.end(), 2600);
}).listen(4055);
