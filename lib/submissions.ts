import { randomInt } from 'node:crypto';
import { normalize, screen } from './screen.ts';
import type { Flag, Help } from './screen.ts';
import { LIMITS } from './limits.ts';

export type Submission = { title: string; story: string; flags: Flag[]; status: 'PENDING' | 'HOLD' };
export type Report = { reason: string; details: string; link: string };

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

export const REPORT_REASONS = {
    me: 'It is about me, or someone could recognise me',
    minor: 'It involves someone under 18',
    harm: 'It threatens or encourages harm',
    stolen: 'It uses my words or work without permission',
    other: 'Something else',
} as const;

function field(body: unknown, key: string): string {
    if (typeof body !== 'object' || body === null) return '';
    const value = (body as Record<string, unknown>)[key];
    return typeof value === 'string' ? normalize(value) : '';
}

export function parseSubmission(body: unknown): Parsed<Submission & { help: Help | null }> {
    const title = field(body, 'title');
    const story = field(body, 'story');

    if (!title) return { ok: false, error: 'Give your confession a title.' };
    if (title.length > LIMITS.title) return { ok: false, error: `Keep the title under ${LIMITS.title} characters.` };
    if (!story) return { ok: false, error: 'Write your confession first.' };
    if (story.length > LIMITS.story) return { ok: false, error: `Keep the story under ${LIMITS.story} characters.` };
    if ((body as Record<string, unknown>).consent !== true) {
        return { ok: false, error: 'Tick the box to confirm you are 18 or older and named nobody.' };
    }

    const result = screen(title, story);
    if (result.outcome === 'reject') return { ok: false, error: result.message };
    // Never answer a short cry for help with "write more".
    if (story.length < LIMITS.storyMin && !result.help) {
        return { ok: false, error: `Tell us a little more: at least ${LIMITS.storyMin} characters.` };
    }

    return {
        ok: true,
        value: {
            title,
            story,
            flags: result.flags,
            status: result.outcome === 'hold' ? 'HOLD' : 'PENDING',
            help: result.help,
        },
    };
}

export function parseReport(body: unknown): Parsed<Report> {
    const reason = field(body, 'reason');
    const details = field(body, 'details');
    const link = field(body, 'link');
    if (!Object.hasOwn(REPORT_REASONS, reason)) return { ok: false, error: 'Pick what is wrong.' };
    if (!details) return { ok: false, error: 'Say which video or story, and what is wrong.' };
    if (details.length > LIMITS.report) return { ok: false, error: `Keep it under ${LIMITS.report} characters.` };
    if (link.length > LIMITS.link) return { ok: false, error: 'That link is too long.' };
    return { ok: true, value: { reason, details, link } };
}

/** Bots fill every field they find. People never see this one. */
export function isBot(body: unknown): boolean {
    return field(body, 'website') !== '';
}

// No 0/O, 1/I/L or U, so a code survives being written down.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

/** 12 characters, about 58 bits: enough that a code cannot be guessed. */
export function newCode(): string {
    const chars = Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
    return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8)}`;
}

export function parseCode(body: unknown): string | null {
    const raw = field(body, 'code').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (raw.length !== 12 || [...raw].some((c) => !ALPHABET.includes(c))) return null;
    return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}`;
}
