import { NextResponse } from 'next/server';
import { getMode } from '@/lib/mode';
import { guard, logFailure } from '@/lib/request';
import { appendReport } from '@/lib/sheets';
import { isBot, parseReport } from '@/lib/submissions';

// Reports keep working while new stories are paused.
export async function POST(request: Request) {
    const guarded = await guard(request, 'report', 5);
    if (!guarded.ok) return NextResponse.json({ error: guarded.error }, { status: guarded.status });
    if (isBot(guarded.body)) return NextResponse.json({ ok: true });

    const parsed = parseReport(guarded.body);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

    try {
        if (getMode() !== 'preview') await appendReport(parsed.value);
        return NextResponse.json({ ok: true });
    } catch (error) {
        logFailure('report', error);
        return NextResponse.json({ error: 'We couldn’t send that just now. Try again in a minute.' }, { status: 500 });
    }
}
