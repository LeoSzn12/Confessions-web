import { NextResponse } from 'next/server';
import { getMode } from '@/lib/mode';
import { guard, logFailure } from '@/lib/request';
import { removeSubmission } from '@/lib/sheets';
import { parseCode } from '@/lib/submissions';

// Removal keeps working while new stories are paused.
export async function POST(request: Request) {
    const guarded = await guard(request, 'remove', 10);
    if (!guarded.ok) return NextResponse.json({ error: guarded.error }, { status: guarded.status });

    const code = parseCode(guarded.body);
    if (!code) return NextResponse.json({ error: 'That code doesn’t look right. It has 12 letters and numbers.' }, { status: 400 });

    try {
        if (getMode() !== 'preview' && !(await removeSubmission(code))) {
            return NextResponse.json({ error: 'We found no story with that code. It may already be removed.' }, { status: 404 });
        }
        return NextResponse.json({ ok: true });
    } catch (error) {
        logFailure('remove', error);
        return NextResponse.json({ error: 'We couldn’t remove it just now. Try again in a minute.' }, { status: 500 });
    }
}
