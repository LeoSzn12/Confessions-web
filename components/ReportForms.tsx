"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { BotTrap, Notice, buttonStyle, inputStyle, send } from "@/components/fields";
import { LIMITS } from "@/lib/limits";

function useForm(path: string) {
    const [state, setState] = useState<{ sending: boolean; done: boolean; error: string }>({ sending: false, done: false, error: "" });
    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(event.currentTarget));
        setState({ sending: true, done: false, error: "" });
        const result = await send(path, body);
        setState({ sending: false, done: result.ok, error: result.ok ? "" : result.error });
    }
    return { ...state, onSubmit };
}

export function RemoveForm() {
    const { sending, done, error, onSubmit } = useForm("/api/remove");
    if (done) return <p role="status" className="text-lg text-white">Your story is deleted from our list.</p>;
    return (
        <form onSubmit={onSubmit} className="space-y-4" autoComplete="off">
            <label htmlFor="code" className="block font-semibold text-white">
                Your 12-character code
            </label>
            <input id="code" name="code" className={`${inputStyle} font-mono uppercase`} maxLength={20} required />
            {error && <Notice>{error}</Notice>}
            <button type="submit" disabled={sending} className={buttonStyle}>
                {sending ? "Deleting…" : "Delete my story"}
            </button>
        </form>
    );
}

export function ReportForm({ reasons }: { reasons: Record<string, string> }) {
    const { sending, done, error, onSubmit } = useForm("/api/report");
    if (done) return <p role="status" className="text-lg text-white">Thank you. Your report is in the queue for review.</p>;
    return (
        <form onSubmit={onSubmit} className="relative space-y-6">
            <BotTrap />
            <fieldset className="space-y-3 text-gray-200">
                <legend className="mb-3 font-semibold text-white">What’s wrong?</legend>
                {Object.entries(reasons).map(([value, label]) => (
                    <label key={value} className="flex items-start gap-3">
                        <input type="radio" name="reason" value={value} required className="mt-1 h-5 w-5 shrink-0 accent-brand-red" />
                        {label}
                    </label>
                ))}
            </fieldset>
            <div>
                <label htmlFor="link" className="mb-2 block font-semibold text-white">
                    Link to the video, if you have it
                </label>
                <input id="link" name="link" className={inputStyle} maxLength={LIMITS.link} />
            </div>
            <div>
                <label htmlFor="details" className="mb-2 block font-semibold text-white">
                    Which story, and what should change?
                </label>
                <textarea id="details" name="details" rows={5} className={inputStyle} maxLength={LIMITS.report} required />
                <p className="mt-2 text-sm text-gray-400">Add a way to reach you only if you want a reply.</p>
            </div>
            {error && <Notice>{error}</Notice>}
            <button type="submit" disabled={sending} className={buttonStyle}>
                {sending ? "Sending…" : "Send report"}
            </button>
        </form>
    );
}
