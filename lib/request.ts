import { LIMITS } from './limits.ts';
import { allow } from './rate-limit.ts';

type Guarded = { ok: true; body: unknown } | { ok: false; status: number; error: string };

const TEN_MINUTES = 10 * 60 * 1000;

function sameSite(request: Request): boolean {
    const site = request.headers.get('sec-fetch-site');
    if (site) return site === 'same-origin';
    const origin = request.headers.get('origin');
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    if (!origin) return false;
    try {
        return new URL(origin).host === host;
    } catch {
        return false;
    }
}

/** The checks every form shares: right site, right size, valid JSON, not too often. */
export async function guard(request: Request, bucket: string, max: number): Promise<Guarded> {
    if (!sameSite(request)) return { ok: false, status: 403, error: 'Send this from the Confessions site.' };

    const address =
        request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
    if (!allow(bucket, address, max, TEN_MINUTES)) {
        return { ok: false, status: 429, error: 'That is a lot in a short time. Wait ten minutes and try again.' };
    }

    if (Number(request.headers.get('content-length') ?? 0) > LIMITS.body) {
        return { ok: false, status: 413, error: 'That is too long.' };
    }
    const text = await request.text();
    if (new TextEncoder().encode(text).length > LIMITS.body) return { ok: false, status: 413, error: 'That is too long.' };

    try {
        return { ok: true, body: JSON.parse(text) };
    } catch {
        return { ok: false, status: 400, error: 'Something went wrong. Reload the page and try again.' };
    }
}

/** Error details from the Sheets library can hold the row being written, so log only the kind of error. */
export function logFailure(where: string, error: unknown): void {
    const name = error instanceof Error ? error.name : 'UnknownError';
    const response = (error as { response?: { status?: unknown } } | null)?.response;
    const status = typeof response?.status === 'number' ? response.status : 'none';
    console.error(`${where} failed: ${name}, status ${status}`);
}
