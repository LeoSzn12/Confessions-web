import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LIMITS } from '../lib/limits.ts';
import { getMode } from '../lib/mode.ts';
import { allow } from '../lib/rate-limit.ts';
import { guard, logFailure } from '../lib/request.ts';
import { isBot, newCode, parseCode, parseReport, parseSubmission } from '../lib/submissions.ts';

const story = 'I told everyone I ran the marathon. I took the bus and bought the medal online.';
const good = { title: 'The medal', story, consent: true };

test('a good story is accepted and marked for review', () => {
    const parsed = parseSubmission(good);
    assert.ok(parsed.ok);
    assert.equal(parsed.value.status, 'PENDING');
});

test('a flagged story is held, not queued', () => {
    const parsed = parseSubmission({ ...good, story: `${story} Some days I want to die.` });
    assert.ok(parsed.ok);
    assert.equal(parsed.value.status, 'HOLD');
});

test('a short cry for help gets help, not a length error', () => {
    const parsed = parseSubmission({ ...good, story: 'I want to die.' });
    assert.ok(parsed.ok);
    assert.equal(parsed.value.help, 'self-harm');
});

test('bad input is refused with a reason', () => {
    for (const body of [
        null,
        'text',
        [],
        {},
        { ...good, title: '' },
        { ...good, title: { $gt: '' } },
        { ...good, story: 'too short' },
        { ...good, title: 'x'.repeat(LIMITS.title + 1) },
        { ...good, story: 'x'.repeat(LIMITS.story + 1) },
        { ...good, consent: false },
        { ...good, consent: 'true' },
    ]) {
        const parsed = parseSubmission(body);
        assert.equal(parsed.ok, false);
        if (!parsed.ok) assert.ok(parsed.error.length > 10);
    }
});

test('an email sent by an old copy of the page is dropped', () => {
    const parsed = parseSubmission({ ...good, email: 'someone@example.com' });
    assert.ok(parsed.ok);
    assert.equal(JSON.stringify(parsed.value).includes('example.com'), false);
});

test('only the hidden field marks a bot', () => {
    assert.equal(isBot(good), false);
    assert.equal(isBot({ ...good, website: 'http://spam' }), true);
});

test('codes round-trip however they are typed, and do not repeat', () => {
    const codes = new Set(Array.from({ length: 2000 }, newCode));
    assert.equal(codes.size, 2000);
    for (const code of codes) {
        assert.match(code, /^[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
        assert.equal(parseCode({ code: ` ${code.toLowerCase().replaceAll('-', ' ')} ` }), code);
    }
    for (const code of ['', 'ABCD', 'ABCD-EFGH-JKM0', null, 42]) assert.equal(parseCode({ code }), null);
});

test('reports need a known reason and some detail', () => {
    assert.ok(parseReport({ reason: 'me', details: 'The second video.' }).ok);
    assert.equal(parseReport({ reason: 'toString', details: 'x' }).ok, false);
    assert.equal(parseReport({ reason: 'me', details: ' ' }).ok, false);
});

test('the limit counts per address and resets after the window', () => {
    for (let i = 0; i < 3; i++) assert.equal(allow('t', 'a', 3, 1000, 0), true);
    assert.equal(allow('t', 'a', 3, 1000, 500), false);
    assert.equal(allow('t', 'b', 3, 1000, 500), true);
    assert.equal(allow('t', 'a', 3, 1000, 1001), true);
});

test('the form is open only with a sheet, and previews never save', () => {
    const sheet = { GOOGLE_SHEETS_CLIENT_EMAIL: 'x', GOOGLE_SHEETS_PRIVATE_KEY: 'x', GOOGLE_SHEETS_SPREADSHEET_ID: 'x' };
    assert.equal(getMode({}), 'paused');
    assert.equal(getMode(sheet), 'open');
    assert.equal(getMode({ ...sheet, SUBMISSIONS_PAUSED: 'true' }), 'paused');
    assert.equal(getMode({ ...sheet, VERCEL_ENV: 'preview' }), 'preview');
});

const request = (headers: Record<string, string>, body = '{}') =>
    new Request('https://confessions.test/api/submit', { method: 'POST', headers, body });

test('requests from other sites, oversized bodies and broken JSON are refused', async () => {
    const status = async (r: Request) => {
        const result = await guard(r, `g${Math.random()}`, 5);
        return result.ok ? 200 : result.status;
    };
    assert.equal(await status(request({})), 403);
    assert.equal(await status(request({ 'sec-fetch-site': 'cross-site' })), 403);
    assert.equal(await status(request({ origin: 'https://evil.test', host: 'confessions.test' })), 403);
    assert.equal(await status(request({ origin: 'https://confessions.test', host: 'confessions.test' })), 200);
    assert.equal(await status(request({ 'sec-fetch-site': 'same-origin' })), 200);
    assert.equal(await status(request({ 'sec-fetch-site': 'same-origin' }, 'x'.repeat(LIMITS.body + 1))), 413);
    assert.equal(await status(request({ 'sec-fetch-site': 'same-origin' }, '{')), 400);
});

test('a failure is logged without the story in it', (t) => {
    const log = t.mock.method(console, 'error', () => {});
    logFailure('submit', Object.assign(new Error(`Bad row: ${story}`), { response: { status: 429 }, options: { json: story } }));
    const line = String(log.mock.calls[0].arguments);
    assert.equal(line, 'submit failed: Error, status 429');
});
