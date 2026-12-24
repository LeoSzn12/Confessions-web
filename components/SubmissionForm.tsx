"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import HelpCard from "@/components/HelpCard";
import { BotTrap, Notice, buttonStyle, inputStyle, send } from "@/components/fields";
import { LIMITS } from "@/lib/limits";
import type { Mode } from "@/lib/mode";
import { normalize, screen } from "@/lib/screen";
import type { Help } from "@/lib/screen";

const PROMPTS = ["The lie I still keep up", "What I never told my family", "The apology I owe", "What I did for money"];

export default function SubmissionForm({ mode }: { mode: Mode }) {
    const [title, setTitle] = useState("");
    const [story, setStory] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [help, setHelp] = useState<Help | null>(null);
    const [code, setCode] = useState("");
    const storyBox = useRef<HTMLTextAreaElement>(null);

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError("");

        // Checked on this device first, so help shows before anything is sent,
        // and a story we would turn away never leaves the device.
        const check = screen(normalize(title), normalize(story));
        const newHelp = check.help !== null && check.help !== help;
        if (newHelp) setHelp(check.help);
        if (check.outcome === "reject") return setError(check.message);
        if (newHelp) return;

        setSending(true);
        const result = await send("/api/submit", {
            title,
            story,
            consent: form.get("consent") === "on",
            website: form.get("website"),
        });
        setSending(false);
        if (!result.ok) return setError(result.error);

        setCode(String(result.data.code));
        setTitle("");
        setStory("");
    }

    return (
        <section id="write" className="border-t border-gray-800 px-4 py-20">
            <div className="mx-auto max-w-2xl">
                <h2 className="font-heading text-4xl text-white md:text-5xl">Write yours</h2>
                <p className="mt-4 text-gray-300">
                    Hurting, or thinking about hurting yourself? In the US,{" "}
                    <a className="font-semibold text-white underline underline-offset-4" href="tel:988">
                        call or text 988
                    </a>
                    . Nobody watches this page live.
                </p>
                {mode === "preview" && (
                    <div className="mt-6">
                        <Notice>This is a test version. Nothing you send here is saved.</Notice>
                    </div>
                )}

                <div className="mt-10">
                    {mode === "paused" ? (
                        <p className="border border-gray-700 p-6 text-lg text-gray-200">
                            Confessions isn’t taking new stories right now. You can still{" "}
                            <a className="underline underline-offset-4" href="/report">
                                remove a story or report a video
                            </a>
                            .
                        </p>
                    ) : code ? (
                        <div role="status" className="space-y-6 border border-gray-700 p-6">
                            <h3 className="text-2xl font-semibold text-white">It’s off your chest.</h3>
                            {help && <HelpCard kind={help} />}
                            <div className="text-gray-300">
                                <p>Changed your mind later? This code deletes your story. It’s shown once, so save it now:</p>
                                <p className="mt-3 select-all break-all font-mono text-2xl text-white">{code}</p>
                                <p className="mt-3">
                                    Use it on{" "}
                                    <a className="underline underline-offset-4" href="/report">
                                        the remove page
                                    </a>
                                    .
                                </p>
                            </div>
                            <button
                                type="button"
                                className="border border-gray-500 px-6 py-3 text-white hover:border-white"
                                onClick={() => {
                                    setCode("");
                                    setHelp(null);
                                }}
                            >
                                Write another
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={onSubmit} className="relative space-y-6" autoComplete="off">
                            <BotTrap />
                            <div>
                                <label htmlFor="title" className="mb-2 block font-semibold text-white">
                                    Title
                                </label>
                                <input
                                    id="title"
                                    className={inputStyle}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    maxLength={LIMITS.title}
                                    required
                                />
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {PROMPTS.map((prompt) => (
                                        <button
                                            key={prompt}
                                            type="button"
                                            className="border border-gray-700 px-3 py-2 text-sm text-gray-300 hover:border-white hover:text-white"
                                            onClick={() => {
                                                setTitle(prompt);
                                                storyBox.current?.focus();
                                            }}
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="story" className="mb-2 block font-semibold text-white">
                                    Your confession
                                </label>
                                <textarea
                                    id="story"
                                    ref={storyBox}
                                    className={inputStyle}
                                    rows={9}
                                    value={story}
                                    onChange={(e) => setStory(e.target.value)}
                                    maxLength={LIMITS.story}
                                    aria-describedby="story-hint"
                                    required
                                />
                                <div id="story-hint" className="mt-2 flex justify-between gap-4 text-sm text-gray-400">
                                    <span>No names, workplaces, handles or numbers. Say “my boss”, not who.</span>
                                    <span className="shrink-0">{LIMITS.story - story.length} left</span>
                                </div>
                            </div>

                            <label className="flex items-start gap-3 text-gray-200">
                                <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 shrink-0 accent-brand-red" />
                                <span>I’m 18 or older, this is my own story, and I haven’t identified anyone else.</span>
                            </label>

                            {help && <HelpCard kind={help} />}
                            {error && <Notice>{error}</Notice>}

                            <button type="submit" disabled={sending} className={buttonStyle}>
                                {sending ? "Sending…" : help && !error ? "Send it anyway" : "Let it go"}
                            </button>
                            <p className="text-sm leading-relaxed text-gray-400">
                                Sending lets Confessions edit your story and use it in a video, under the{" "}
                                <a className="underline underline-offset-4" href="/rules">
                                    rules
                                </a>
                                . We save the title, the story and the date. See{" "}
                                <a className="underline underline-offset-4" href="/privacy">
                                    what we keep and who can see it
                                </a>
                                .
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}
