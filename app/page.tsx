import FeaturedVideo from "@/components/FeaturedVideo";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import SubmissionForm from "@/components/SubmissionForm";
import { getMode } from "@/lib/mode";

export default function Home() {
    return (
        <>
            <main>
                <Hero />
                <FeaturedVideo />
                <SubmissionForm mode={getMode()} />
            </main>
            <Footer />
        </>
    );
}
