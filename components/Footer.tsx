import Link from "next/link";

const LINKS = [
    { href: "/rules", label: "Rules" },
    { href: "/privacy", label: "Privacy" },
    { href: "/report", label: "Report or remove" },
];

export default function Footer() {
    return (
        <footer className="border-t border-gray-800 px-4 py-10">
            <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 sm:flex-row">
                <p className="text-sm text-gray-400">© Confessions</p>
                <nav aria-label="Footer" className="flex flex-wrap justify-center gap-6">
                    {LINKS.map(({ href, label }) => (
                        <Link key={href} href={href} className="py-2 text-gray-300 underline-offset-4 hover:text-white hover:underline">
                            {label}
                        </Link>
                    ))}
                </nav>
            </div>
        </footer>
    );
}
