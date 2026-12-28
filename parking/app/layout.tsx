import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/overpass";
import "./globals.css";
import { SITE_BLURB, SITE_NAME } from "@/lib/site";

// Everything reads live data, so nothing is built ahead of time.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
    title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
    description: SITE_BLURB,
    openGraph: { siteName: SITE_NAME, title: SITE_NAME, description: SITE_BLURB },
  };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <Link href="/" className="name">{SITE_NAME}</Link>
          <Link href="/submit" className="button">Submit a photo</Link>
        </header>
        <main>{children}</main>
        <footer>
          <Link href="/rules">Rules and takedowns</Link>
        </footer>
      </body>
    </html>
  );
}
