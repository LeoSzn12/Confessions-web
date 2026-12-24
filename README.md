# Confessions

A one-page site for the Confessions short-video channel. People can watch a video, send a confession without an account, delete it later with a code, and report a video. Stories go to a private Google Sheet for a person to review. Nothing is published automatically.

Next.js 16 (App Router), Tailwind CSS 4, Google Sheets, hosted on Vercel.

## Run it

```bash
npm install
npm run dev
npm test && npm run typecheck && npm run lint
```

Without the Google settings below, the form shows as closed.

| Setting | What it does |
| --- | --- |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | The sheet to write to |
| `GOOGLE_SHEETS_CLIENT_EMAIL` | The service account. Give it Editor access to the sheet |
| `GOOGLE_SHEETS_PRIVATE_KEY` | Its private key, newlines included |
| `SUBMISSIONS_PAUSED` | Set to `true` to close the form. Reports and removals keep working |

Changes to these settings take effect on the next deploy. Vercel preview builds never write to the sheet.

## The sheet

The site creates the tabs it needs. In an existing `Submissions` tab it adds the `Flags` and `Code` columns after the ones already there. `Email` is kept for old rows and no longer filled.

| Status | Meaning |
| --- | --- |
| `PENDING` | Nothing was flagged. Still needs a person to read it |
| `HOLD` | The check found something. Read `Flags` first |
| `USED` and a link | You type this when a story becomes a video |
| `REMOVED BY WRITER` | The writer used their code and the story is gone. If it says `was USED`, take that video down |

`Reports` holds what people report. Check it every day while the form is open.

The check in `lib/screen.ts` is simple word matching in English. It turns away contact details and writers who say they are under 18, and flags self-harm, violence, children and possible names. It will miss things, so read every story before using it.

## Before publishing a story

1. Change every detail that could point to a real person.
2. Don't use a story that names or accuses someone, or anything sexual that involves a minor.
3. Don't use a `HOLD` story about self-harm.
4. Label AI voices and pictures where the platform asks for it.
5. Don't call a story true unless you know that it is.

## Media in this repository

The clips, voiceover, cover art and subtitles in the root folder are working files for the channel. The site only uses `public/videos/`.
