import { AsyncLocalStorage } from 'node:async_hooks';

const journey = new AsyncLocalStorage();

// Every line is JSON, and contains the id of the request by itself.
export function log(message, details = {}) {
  console.log(JSON.stringify({ time: new Date(), requestId: journey.getStore(), message, ...details }));
}

// The app sends an id with each request. With it, you find the same tap in all logs.
export function followRequest(req, res, next) {
  const sent = req.get('X-Request-ID') ?? '';
  const id = /^[0-9a-f-]{36}$/.test(sent) ? sent : crypto.randomUUID();
  res.set('X-Request-ID', id);

  const start = performance.now();
  journey.run(id, () => {
    res.on('finish', () => {
      const ms = Math.round(performance.now() - start);
      const path = req.originalUrl.split('?')[0];
      log('answered', { method: req.method, path, status: res.statusCode, ms });
    });
    next();
  });
}
