import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"] });

const description = "Say the thing you’ve never said. No account, no name, no email.";

export const metadata: Metadata = {
    metadataBase: new URL("https://confessions-web.vercel.app"),
    title: { default: "Confessions", template: "%s | Confessions" },
    description,
    openGraph: { title: "Confessions", description, type: "website" },
    twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
            <body className={`${inter.variable} ${oswald.variable} antialiased`}>{children}</body>
        </html>
    );
}
