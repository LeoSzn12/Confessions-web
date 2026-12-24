import { GoogleSpreadsheet } from 'google-spreadsheet';
import type { GoogleSpreadsheetWorksheet } from 'google-spreadsheet';
import { JWT } from 'google-auth-library';
import type { Report, Submission } from './submissions.ts';

// "Email" stays in the header so an existing sheet keeps its shape. Nothing is written to it any more.
const SUBMISSIONS = ['Timestamp', 'Title', 'Story', 'Email', 'Status', 'Flags', 'Code'];
const REPORTS = ['Date', 'Reason', 'Details', 'Link', 'Status'];

async function openDoc(): Promise<GoogleSpreadsheet> {
    const { GOOGLE_SHEETS_CLIENT_EMAIL: email, GOOGLE_SHEETS_PRIVATE_KEY: key, GOOGLE_SHEETS_SPREADSHEET_ID: id } = process.env;
    if (!email || !key || !id) throw new Error('Missing Google Sheets credentials');
    const auth = new JWT({
        email,
        key: key.replace(/\\n/g, '\n'),
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    const doc = new GoogleSpreadsheet(id, auth);
    await doc.loadInfo();
    return doc;
}

/** Opens a tab, creating it if needed and adding any missing columns after the ones already there. */
async function openTab(title: string, columns: string[]): Promise<GoogleSpreadsheetWorksheet> {
    const doc = await openDoc();
    const sheet = doc.sheetsByTitle[title];
    if (!sheet) return doc.addSheet({ title, headerValues: columns });

    await sheet.loadHeaderRow();
    const existing = sheet.headerValues.filter(Boolean);
    const missing = columns.filter((column) => !existing.includes(column));
    if (missing.length > 0) {
        const all = [...existing, ...missing];
        if (sheet.columnCount < all.length) {
            await sheet.resize({ rowCount: sheet.rowCount, columnCount: all.length });
        }
        await sheet.setHeaderRow(all);
    }
    return sheet;
}

// The day only: an exact time could be matched against the host's request logs.
const today = () => new Date().toISOString().slice(0, 10);

// raw: true stores text as typed. Without it, Google Sheets would run a story starting with "=" as a formula.
const RAW = { raw: true };

export async function appendSubmission(data: Submission, code: string): Promise<void> {
    const sheet = await openTab('Submissions', SUBMISSIONS);
    await sheet.addRow(
        {
            Timestamp: today(),
            Title: data.title,
            Story: data.story,
            Status: data.status,
            Flags: data.flags.join(', '),
            Code: code,
        },
        RAW,
    );
}

export async function appendReport(data: Report): Promise<void> {
    const sheet = await openTab('Reports', REPORTS);
    await sheet.addRow({ Date: today(), Reason: data.reason, Details: data.details, Link: data.link, Status: 'NEW' }, RAW);
}

const REMOVED = 'REMOVED BY WRITER';

/** Blanks the story behind a code. Returns false when no story is left under that code. */
export async function removeSubmission(code: string): Promise<boolean> {
    const sheet = await openTab('Submissions', SUBMISSIONS);
    const row = (await sheet.getRows()).find((candidate) => candidate.get('Code') === code);
    const status = String(row?.get('Status') ?? '');
    if (!row || status.startsWith(REMOVED)) return false;
    // Blank the row instead of deleting it, so two removals at once can't shift rows and hit the wrong story.
    // The old status stays: if it says where the story was used, that video has to come down too.
    row.assign({ Title: '', Story: '', Email: '', Flags: '', Status: `${REMOVED} (was ${status || 'blank'})` });
    await row.save(RAW);
    return true;
}
