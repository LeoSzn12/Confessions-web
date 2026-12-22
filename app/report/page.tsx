import type { Metadata } from "next";
import { RemoveForm, ReportForm } from "@/components/ReportForms";
import TextPage from "@/components/TextPage";
import { REPORT_REASONS } from "@/lib/submissions";

export const metadata: Metadata = { title: "Report or remove" };

export default function ReportPage() {
    return (
        <TextPage title="Report or remove">
            <p>
                If a child is in danger, call 911 in the US or your local emergency number. Nobody watches this page live.
            </p>
            <h2>Delete a story you sent</h2>
            <RemoveForm />
            <h2>Report a video</h2>
            <ReportForm reasons={REPORT_REASONS} />
        </TextPage>
    );
}
