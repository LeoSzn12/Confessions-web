import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/TextPage";

export const metadata: Metadata = { title: "Rules" };

export default function Rules() {
    return (
        <TextPage title="The rules">
            <h2>Who can write</h2>
            <p>Adults only: you must be 18 or older.</p>
            <h2>What to leave out</h2>
            <ul>
                <li>Names, handles, workplaces, addresses, numbers, or details that would let someone work out who a person is.</li>
                <li>Anything sexual about someone who was under 18.</li>
                <li>Threats, plans to hurt someone, or encouragement to self-harm.</li>
                <li>Attacks on people for who they are.</li>
                <li>Other people’s words. Write your own story, not one you read somewhere.</li>
            </ul>
            <h2>What happens to your story</h2>
            <p>
                A person reads it before it’s used, and it may never be published. If it is, it’s edited to remove identifying details and
                read by an AI voice. By sending it, you give Confessions permission to edit it and publish it in videos and posts, without payment
                or credit.
            </p>
            <p>
                If a story describes a child being abused or someone in danger, we may pass it to the authorities, along with whatever our host
                has recorded.
            </p>
            <h2>What we don’t promise</h2>
            <p>We can’t check whether a story is true. Videos are entertainment, not reporting, and nothing here is advice.</p>
            <h2>If something is wrong</h2>
            <p>
                <Link href="/report">Report a video or delete your story</Link>. If a video is about you, tell us, even if you’re not named.
            </p>
        </TextPage>
    );
}
