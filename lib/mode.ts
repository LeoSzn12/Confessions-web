/**
 * open: stories are checked and saved.
 * paused: the form is replaced by a short note and the server refuses new stories.
 * preview: a Vercel preview build. Everything works, but nothing is saved, so testing never touches the real sheet.
 */
export type Mode = 'open' | 'paused' | 'preview';

export function getMode(env: Record<string, string | undefined> = process.env): Mode {
    if (env.VERCEL_ENV === 'preview') return 'preview';
    if (env.SUBMISSIONS_PAUSED === 'true') return 'paused';
    const ready = env.GOOGLE_SHEETS_CLIENT_EMAIL && env.GOOGLE_SHEETS_PRIVATE_KEY && env.GOOGLE_SHEETS_SPREADSHEET_ID;
    return ready ? 'open' : 'paused';
}
