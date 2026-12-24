import { NextResponse } from 'next/server';
import { getMode } from '@/lib/mode';
import { guard, logFailure } from '@/lib/request';
import { appendSubmission } from '@/lib/sheets';
import { isBot, newCode, parseSubmission } from '@/lib/submissions';

export async function POST(request: Request) {
    const mode = getMode();
    if (mode === 'paused') {
        return NextResponse.json({ error: 'Confessions isn’t taking new stories right now.' }, { status: 503 });
    }

    const guarded = await guard(request, 'submit', 5);
    if (!guarded.ok) return NextResponse.json({ error: guarded.error }, { status: guarded.status });

    const code = newCode();
    // Answer a bot as if it worked, so it has nothing to learn from.
    if (isBot(guarded.body)) return NextResponse.json({ code, help: null });

    const parsed = parseSubmission(guarded.body);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

    try {
        if (mode === 'open') await appendSubmission(parsed.value, code);
        return NextResponse.json({ code, help: parsed.value.help });
    } catch (error) {
        logFailure('submit', error);
        return NextResponse.json({ error: 'We couldn’t save that. Your text is still here, so try again.' }, { status: 500 });
    }
}
