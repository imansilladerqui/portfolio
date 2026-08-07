import type { Metadata } from "next";
import Link from "next/link";
import { GridBackdrop } from "@/components/atoms/GridBackdrop";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 | Ignacio Mansilla Derqui",
  description: "The requested page does not exist.",
  robots: {
    index: false,
    follow: false,
  },
};

export const GlobalNotFound = () => (
  <html lang="en">
    <body style={{ fontFamily: "Arial, sans-serif" }}>
      <GridBackdrop />
      <main className="section-shell flex min-h-screen flex-col justify-center">
        <p className="mb-4 font-mono text-xs tracking-[0.18em] text-teal uppercase">
          404
        </p>
        <h1 className="text-4xl font-bold text-primary">
          Page not found · Página no encontrada
        </h1>
        <div className="mt-8 flex gap-3">
          <Link
            href="/en"
            className="rounded-sm bg-brand-cyan px-4 py-2 font-mono text-xs font-semibold text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
          >
            English
          </Link>
          <Link
            href="/es"
            className="rounded-sm border border-line px-4 py-2 font-mono text-xs text-muted transition-colors hover:border-teal hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
          >
            Español
          </Link>
        </div>
      </main>
    </body>
  </html>
);

export default GlobalNotFound;
