import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/TextPage";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
    return (
        <TextPage title="What we keep">
            <p>
                <strong className="text-white">We don’t ask who you are, but no website can promise perfect anonymity.</strong> If being linked to
                your story would put you in danger, please don’t send it.
            </p>
            <h2>What we save</h2>
            <ul>
                <li>Your title, your story and the day you sent it, in a private Google Sheet.</li>
                <li>Notes from an automatic check, such as “mentions a child”, so a person can review it with care.</li>
                <li>The code that lets you delete it.</li>
                <li>Reports you send, including any contact details you choose to add.</li>
            </ul>
            <h2>What we don’t save</h2>
            <ul>
                <li>Your name, email address or phone number. We don’t ask, and stories that contain them are turned away.</li>
                <li>Your internet address next to your story. This site adds no cookies, ads or trackers.</li>
            </ul>
            <h2>Who else is involved</h2>
            <p>
                Vercel hosts this site and, like any host, keeps its own short-term records of visits, including internet addresses. Google stores
                the sheet. Your school, employer or phone company may be able to see that you visited, but not what you wrote.
            </p>
            <p>
                To stop spam, the server briefly keeps a scrambled version of your internet address in memory. It isn’t written down or linked to
                your story.
            </p>
            <h2>Who can read it</h2>
            <p>The people who run Confessions. We could also be required by law to hand over what we have.</p>
            <h2>Deleting it</h2>
            <p>
                <Link href="/report">Use your code</Link> to clear your story from the sheet. Google may keep earlier versions of the sheet for a
                while. If your story is already in a video, report the video and ask for it to come down.
            </p>
        </TextPage>
    );
}
