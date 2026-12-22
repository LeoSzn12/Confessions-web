import Link from "next/link";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";

export default function TextPage({ title, children }: { title: string; children: ReactNode }) {
    return (
        <>
            <main className="mx-auto max-w-2xl px-4 py-12">
                <Link href="/" className="font-heading text-xl text-brand-red-light">
                    CONFESSIONS
                </Link>
                <h1 className="mt-10 font-heading text-4xl text-white md:text-5xl">{title}</h1>
                <div className="mt-8 space-y-5 leading-relaxed text-gray-300 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-6 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
                    {children}
                </div>
            </main>
            <Footer />
        </>
    );
}
