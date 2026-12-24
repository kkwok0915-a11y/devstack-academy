import { app } from './app.js';
import { pool } from './db.js';
import { closeStreams, listenForChanges } from './events.js';

const port = process.env.PORT ?? 3000;
listenForChanges();
const server = app.listen(port, (error) => {
  if (error) throw error;
  console.log(`The Node.js server is ready: http://localhost:${port}`);
});

// Finish what is running before the process ends
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    closeStreams();
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
