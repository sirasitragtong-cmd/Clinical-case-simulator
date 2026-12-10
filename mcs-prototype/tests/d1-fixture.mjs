import { database } from '../scripts/sqlite.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Normal app adapter backed by actual SQLite, including transactions and foreign keys.
export function memoryD1() { return database(':memory:'); }

export function initializedD1() {
  const db = memoryD1();
  const base = new URL('../src/', import.meta.url);
  const sources = readdirSync(fileURLToPath(base)).filter(file => file.endsWith('.sql'));
  // Tables may reference another module. SQLite defers cross-table checks
  // until a write to those tables, once all migrations have been applied.
  for (const source of sources) db.exec(readFileSync(new URL(source, base), 'utf8'));
  return db;
}

export function testClient(worker, env) {
  const cookies = new Map();
  return async function api(path, data, method) {
    const headers = { origin: 'https://app.mcs.test' };
    if (cookies.size) headers.cookie = [...cookies].map(([key, value]) => key + '=' + value).join('; ');
    if (data !== undefined) headers['content-type'] = 'application/json';
    const request = new Request(new URL(path, 'https://app.mcs.test'), {
      method: method || (data === undefined ? 'GET' : 'POST'),
      headers, body: data === undefined ? undefined : JSON.stringify(data)
    });
    const response = await worker.fetch(request, env, { waitUntil() {} });
    for (const header of response.headers.getSetCookie()) {
      const [pair] = header.split(';');
      const position = pair.indexOf('=');
      const key = pair.slice(0, position);
      const value = pair.slice(position + 1);
      if (!value) cookies.delete(key);
      else cookies.set(key, value);
    }
    const type = response.headers.get('content-type') || '';
    const body = type.includes('application/json') ? await response.json() : await response.text();
    return { status: response.status, body, headers: response.headers };
  };
}
