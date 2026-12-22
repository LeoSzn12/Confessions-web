import type { ReactNode } from "react";

export const inputStyle =
    "w-full border border-gray-600 bg-black p-3 text-base text-white placeholder:text-gray-500 focus:border-white";

export const buttonStyle =
    "w-full bg-brand-red px-6 py-4 text-lg font-bold text-white hover:bg-red-800 disabled:cursor-wait disabled:opacity-60";

export function Notice({ children }: { children: ReactNode }) {
    return (
        <p role="alert" className="border-l-4 border-brand-yellow bg-white/5 p-4 text-gray-100">
            {children}
        </p>
    );
}

/** Hidden from people and screen readers. Bots fill it in and give themselves away. */
export function BotTrap() {
    return (
        <div aria-hidden="true" className="absolute -left-[9999px]">
            <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
        </div>
    );
}

export async function send(path: string, body: unknown): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; error: string }> {
    try {
        const response = await fetch(path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
        if (response.ok) return { ok: true, data };
        return { ok: false, error: typeof data.error === "string" ? data.error : "Something went wrong. Try again." };
    } catch {
        return { ok: false, error: "You seem to be offline. Your text is still here, so try again." };
    }
}
