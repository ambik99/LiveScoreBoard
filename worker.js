// Online saving for the scoreboard.
//
// GET  /api/state       anyone: the latest saved scores
// PUT  /api/state       scorer only (X-Scorer-Pin header): save new scores
// POST /api/check-pin   scorer only: check a PIN before turning online saving on
//
// The PIN is the SCORER_PIN secret, set in the Cloudflare dashboard. Without it,
// online saving stays off and the page keeps working from the device's own copy.
// Every other path is served as a static file and never reaches this script.

import { DurableObject } from 'cloudflare:workers';

const MAX_BODY = 512 * 1024;          // the whole scoreboard is a few KB
const MAX_FAILS = 10;                 // wrong PINs allowed...
const FAIL_WINDOW = 10 * 60 * 1000;   // ...in this many minutes, before a pause

const reply = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
});

async function sameText(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', enc.encode(String(s)))));
  return crypto.subtle.timingSafeEqual(x, y);
}

// One object holds the one scoreboard, so saves happen one at a time.
export class Scoreboard extends DurableObject {
  async load() {
    return (await this.ctx.storage.get('doc')) || { version: 0, savedAt: null, state: null };
  }

  // Returns 'ok', 'wrong', 'locked' or 'off'.
  async checkPin(pin) {
    const secret = this.env.SCORER_PIN;
    if (!secret) return 'off';
    // The right PIN always works, so wrong guesses from others cannot lock the scorer out.
    if (await sameText(pin || '', secret)) return 'ok';
    const now = Date.now();
    const fails = ((await this.ctx.storage.get('fails')) || []).filter(t => now - t < FAIL_WINDOW);
    if (fails.length >= MAX_FAILS) return 'locked';
    fails.push(now);
    await this.ctx.storage.put('fails', fails);
    return fails.length >= MAX_FAILS ? 'locked' : 'wrong';
  }

  async save(pin, state, baseVersion, force, by) {
    const pinState = await this.checkPin(pin);
    if (pinState !== 'ok') return { pin: pinState };
    const doc = await this.load();
    // Another device saved since this device last synced. (If this same device made the
    // last save, its reply was lost on the way back: that is not a conflict.)
    if (!force && baseVersion !== doc.version && !(by && doc.by === by)) return { conflict: true, doc };
    const next = { version: doc.version + 1, savedAt: new Date().toISOString(), by: by || '', state };
    await this.ctx.storage.put('doc', next);
    return { version: next.version, savedAt: next.savedAt };
  }
}

const PIN_ERRORS = {
  off: [503, 'Online saving is not set up. Add the SCORER_PIN secret in Cloudflare.'],
  wrong: [401, 'Wrong PIN.'],
  locked: [429, 'Too many wrong PINs. Wait 10 minutes and try again.']
};

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (err) {
      // e.g. storage not ready in the first minute after a deploy: the page retries by itself
      console.error(err);
      return reply({ error: 'Cloudflare storage is busy. Try again in a minute.', reason: 'busy' }, 503);
    }
  }
};

async function handle(request, env) {
  const { pathname } = new URL(request.url);
  const board = env.SCOREBOARD.getByName('main');

  if (pathname === '/api/state' && request.method === 'GET') {
    return reply(await board.load());
  }

  if (pathname === '/api/check-pin' && request.method === 'POST') {
    const result = await board.checkPin(request.headers.get('x-scorer-pin'));
    if (result === 'ok') return reply({ ok: true });
    const [status, error] = PIN_ERRORS[result];
    return reply({ error, reason: result }, status);
  }

  if (pathname === '/api/state' && request.method === 'PUT') {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply({ error: 'Too large.' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return reply({ error: 'Not JSON.' }, 400); }
    const state = body && body.state;
    if (!state || typeof state !== 'object' || !Array.isArray(state.events)) {
      return reply({ error: 'Not scoreboard data.' }, 400);
    }
    const by = typeof body.by === 'string' ? body.by.slice(0, 64) : '';
    const result = await board.save(request.headers.get('x-scorer-pin'), state, body.baseVersion, body.force === true, by);
    if (result.pin) {
      const [status, error] = PIN_ERRORS[result.pin];
      return reply({ error, reason: result.pin }, status);
    }
    if (result.conflict) return reply({ error: 'Changed on another device.', doc: result.doc }, 409);
    return reply(result);
  }

  return reply({ error: 'Not found.' }, 404);
}
