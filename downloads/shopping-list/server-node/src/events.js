import { Router } from 'express';
import pg from 'pg';
import { memberOf } from './lists.js';

const HEARTBEAT = 25_000;
const openLists = new Map(); // list id -> all open answers

export const events = Router();

events.get('/lists/:listId/events', async (req, res) => {
  const listId = await memberOf(req);
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
  res.write(': connected\n\n');

  const answers = openLists.get(listId) ?? new Set();
  openLists.set(listId, answers.add(res));
  // Without a sign of life, a proxy closes a quiet connection.
  const heartbeat = setInterval(() => res.write(': still here\n\n'), HEARTBEAT);

  res.on('close', () => {
    clearInterval(heartbeat);
    answers.delete(res);
    if (answers.size === 0) openLists.delete(listId);
  });
});

// One connection that hears about the changes of all servers, also those of Spring Boot.
export async function listenForChanges() {
  const client = new pg.Client();
  client.on('notification', ({ payload }) => {
    for (const res of openLists.get(Number(payload)) ?? []) {
      res.write(`data: ${JSON.stringify({ listId: Number(payload) })}\n\n`);
    }
  });
  // "end" also comes after a failed start, so one place is enough to try again.
  client.on('error', (error) => console.error('Cannot hear about changes:', error.message));
  client.on('end', () => setTimeout(listenForChanges, 1000).unref());
  try {
    await client.connect();
    await client.query('LISTEN list_changed');
    // Something may have happened while nobody was listening. So everybody asks once.
    for (const [listId, answers] of openLists) {
      for (const res of answers) res.write(`data: ${JSON.stringify({ listId })}\n\n`);
    }
  } catch {
    // reported by the listener above
  }
}

export function closeStreams() {
  for (const answers of openLists.values()) for (const res of answers) res.end();
}
