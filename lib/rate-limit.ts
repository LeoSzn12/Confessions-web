import { createHash, randomBytes } from 'node:crypto';

// Best effort: the counts live in this server's memory, so each running copy keeps its own
// and a restart clears them. Addresses are never stored, only a hash with a key that is
// made up at start-up and never leaves memory.
const salt = randomBytes(16);
const hits = new Map<string, number[]>();
const MAX_KEYS = 10_000;

export function allow(bucket: string, address: string, max: number, windowMs: number, now = Date.now()): boolean {
    const key = createHash('sha256').update(salt).update(`${bucket}:${address}`).digest('base64');
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
        hits.set(key, recent);
        return false;
    }
    recent.push(now);
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value as string);
    return true;
}
