import type { Help } from "@/lib/screen";

const COPY: Record<Help, { title: string; body: string }> = {
    "self-harm": {
        title: "You don’t have to carry this alone",
        body: "It sounds like you may be in a lot of pain. Nobody watches this page live, so please reach someone who can answer right now.",
    },
    "child-safety": {
        title: "If a child is being hurt, or you were",
        body: "Nobody watches this page live. These people can help now, whether it is happening today or happened long ago.",
    },
    violence: {
        title: "If someone is in danger right now",
        body: "Nobody watches this page live. Please call emergency services, or talk to someone before anything happens.",
    },
};

const linkStyle = "font-semibold text-white underline underline-offset-4";

export default function HelpCard({ kind }: { kind: Help }) {
    return (
        <div role="alert" className="border-l-4 border-white bg-white/10 p-5 text-gray-200">
            <h3 className="text-lg font-semibold text-white">{COPY[kind].title}</h3>
            <p className="mt-2 leading-relaxed">{COPY[kind].body}</p>
            <ul className="mt-4 space-y-2">
                {kind === "child-safety" && (
                    <li>
                        Childhelp (US): <a className={linkStyle} href="tel:18004224453">call 1-800-422-4453</a>
                    </li>
                )}
                {kind !== "child-safety" && (
                    <li>
                        988 Lifeline (US): <a className={linkStyle} href="tel:988">call</a> or{" "}
                        <a className={linkStyle} href="sms:988">text 988</a>, any time
                    </li>
                )}
                <li>
                    Outside the US:{" "}
                    <a className={linkStyle} href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">
                        find a helpline near you
                    </a>
                </li>
                <li>In immediate danger: call 911 or your local emergency number</li>
            </ul>
        </div>
    );
}
