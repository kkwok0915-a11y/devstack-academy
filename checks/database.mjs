// Starts a new PostgreSQL without Docker, and runs the SQL files. For the Macs of GitHub.
import EmbeddedPostgres from 'embedded-postgres';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const database = new EmbeddedPostgres({
  databaseDir: join(mkdtempSync(join(tmpdir(), 'database-')), 'data'),
  user: 'shop',
  password: 'only-for-development',
  port: 5432,
  persistent: false,
});
await database.initialise();
await database.start();
await database.createDatabase('shop');
const client = database.getPgClient('shop');
await client.connect();
for (const file of process.argv.slice(2)) await client.query(readFileSync(file, 'utf8'));
await client.end();
console.log('READY');
