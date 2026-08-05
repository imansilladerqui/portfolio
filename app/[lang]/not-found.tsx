"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

const copy = {
  en: { title: "Page not found", action: "Return home" },
  es: { title: "Página no encontrada", action: "Volver al inicio" },
};

export const NotFound = () => {
  const { lang } = useParams<{ lang: string }>();
  const locale = lang === "es" ? "es" : "en";

  return (
    <main className="section-shell flex min-h-screen flex-col justify-center">
      <p className="mb-4 font-mono text-xs tracking-[0.18em] text-teal uppercase">
        404
      </p>
      <h1 className="font-display text-4xl font-bold text-primary">
        {copy[locale].title}
      </h1>
      <Link
        href={`/${locale}`}
        className="mt-8 w-fit rounded-sm border border-line px-4 py-2 font-mono text-xs text-muted transition-colors hover:border-teal hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
      >
        {copy[locale].action}
      </Link>
    </main>
  );
};

export default NotFound;
