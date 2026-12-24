// First-pass screening of a submitted story. It is deliberately simple word matching:
// it sorts stories for the person who reviews them and never replaces that person.
// Nothing here publishes anything.

export type Flag = 'self-harm' | 'minor' | 'child-safety' | 'violence' | 'possible-name';
export type Help = 'self-harm' | 'child-safety' | 'violence';

export type ScreenResult =
    | { outcome: 'reject'; message: string; help: Help | null }
    | { outcome: 'ok' | 'hold'; flags: Flag[]; help: Help | null };

const CONTACT_PATTERNS: { what: string; pattern: RegExp }[] = [
    { what: 'an email address', pattern: /[^\s@]+@[^\s@]+\.[a-z]{2,}/i },
    { what: 'a link', pattern: /\bhttps?:\/\/|\bwww\.|\b[a-z0-9-]+\.(?:com|net|org|io|gg|xyz|app|link|site|info|biz|tv)\b/i },
    { what: 'a social security number', pattern: /\b\d{3}-\d{2}-\d{4}\b/ },
    { what: 'a phone number', pattern: /(?<![\d$.,])(?:\+?\d{1,2}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)/ },
    { what: 'a social media handle', pattern: /(?:^|[\s(,:])@[a-z0-9_.]{2,}/i },
    {
        what: 'a street address',
        pattern: /\b\d{1,5}\s+(?:[NSEW]\.?\s+)?(?:[A-Z][a-z]+\s+){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Place|Pl|Way)\b/,
    },
];

// The writer saying they are under 18 now. "When I was 15" and "I'm 5 weeks pregnant" must not match.
const UNDER_18_NOW = new RegExp(
    [
        String.raw`\b(?:i am|i'm|im)\s+(?:only\s+|just\s+|currently\s+)?(?:a\s+)?(?:[1-9]|1[0-7])[\s-]*(?:years?[\s-]*old|yrs?[\s-]*old|y\/?o)\b`,
        String.raw`\b(?:i am|i'm|im)\s+(?:only\s+|just\s+|currently\s+)?1[0-7]\s*(?:[.,;!?)]|$|and\b|but\b)`,
        String.raw`\b(?:i am|i'm|im)\s+(?:a\s+minor|under\s*(?:18|eighteen)|in\s+(?:middle|elementary)\s+school)\b`,
    ].join('|'),
    'im',
);

const SELF_HARM =
    /\b(?:kill(?:ing)?\s+my\s?self|end(?:ing)?\s+(?:my\s+life|it\s+all)|suicid\w*|want(?:ed)?\s+to\s+die|wanna\s+die|(?:don'?t|do\s+not)\s+want\s+to\s+(?:live|be\s+alive|be\s+here\s+any\s?more)|better\s+off\s+(?:dead|without\s+me)|self[\s-]?harm\w*|(?:cut|cutting|hurt|hurting|harm|harming)\s+my\s?self)\b/i;

const MINOR =
    /\b(?:child|children|kid|kids|toddler|baby|minor|underage|under\s?age|preteen|(?:[1-9]|1[0-7])[\s-]*(?:years?[\s-]*old|y\/?o)|(?:was|were|turned|is)\s+(?:only\s+|just\s+)?(?:[5-9]|1[0-7])\b(?!\s*(?:%|percent|dollars|hours|days|weeks|months|minutes|miles|people|of\b)))/i;

const SEXUAL_OR_ABUSE =
    /\b(?:sex\w*|nude\w*|naked|molest\w*|rap(?:e|ed|ing|ist)|grop\w*|groom\w*|abus\w*|touched\s+(?:me|him|her|them)|slept\s+with|hook(?:ed|ing)?\s+up)\b/i;

const VIOLENCE =
    /\b(?:(?:going\s+to|gonna|want\s+to|wanna|plan(?:ning)?\s+to|will)\s+(?:kill|shoot|stab|murder|bomb|poison)\s+(?!my\s?self|me\b|it\b|time\b)\w+|shoot\s+up\b|(?:killed|murdered|stabbed|shot|raped)\s+(?:him|her|them|someone|somebody|a\s+(?:man|woman|person|guy|girl|boy)))\b/i;

// "Firstname Lastname" in the middle of a sentence, or a title followed by a name.
const NAME = /(?<![.!?]\s|^|\n)\b(?!I\b)[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}\b|\b(?:Mr|Mrs|Ms|Dr|Prof|Coach|Pastor|Officer|Judge)\.?\s+[A-Z][a-z]+/;

export function normalize(text: string): string {
    return text
        .normalize('NFKC')
        .replace(/[\u2018\u2019\u02BC]/g, "'")
        .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '')
        .replace(/\r\n?/g, '\n')
        .replace(/[^\S\n]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

export function screen(title: string, story: string): ScreenResult {
    const text = `${title}\n${story}`;

    const flags: Flag[] = [];
    if (SELF_HARM.test(text)) flags.push('self-harm');
    if (MINOR.test(text)) {
        // Both in one sentence, so a story that mentions the kids once isn't treated as abuse.
        const together = text.split(/[.!?\n]+/).some((s) => MINOR.test(s) && SEXUAL_OR_ABUSE.test(s));
        flags.push(together ? 'child-safety' : 'minor');
    }
    if (VIOLENCE.test(text)) flags.push('violence');
    // Titles are often written In Title Case, so only the story is checked for names.
    if (NAME.test(story)) flags.push('possible-name');

    const help: Help | null = flags.includes('self-harm')
        ? 'self-harm'
        : flags.includes('child-safety')
          ? 'child-safety'
          : flags.includes('violence')
            ? 'violence'
            : null;

    // A story we turn away can still come from someone in danger, so every answer carries help.
    const contact = CONTACT_PATTERNS.find(({ pattern }) => pattern.test(text));
    if (contact) {
        return {
            outcome: 'reject',
            message: `This looks like it includes ${contact.what}. Take it out so nobody can be traced, then send again.`,
            help,
        };
    }

    if (UNDER_18_NOW.test(text)) {
        return {
            outcome: 'reject',
            message:
                'Confessions is for adults, so we can’t take this and nothing was saved. If something is wrong at home or someone is hurting you, Childhelp answers at 1-800-422-4453 in the US, any time.',
            help,
        };
    }

    return { outcome: flags.length > 0 ? 'hold' : 'ok', flags, help };
}
