export const LIMITS = {
    title: 100,
    storyMin: 40,
    story: 2000,
    report: 1500,
    link: 300,
    /** Largest request body we read, in bytes. */
    body: 16_384,
} as const;
