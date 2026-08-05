"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";

const copy = {
  en: {
    title: "Something went wrong",
    action: "Try again",
  },
  es: {
    title: "Algo salió mal",
    action: "Reintentar",
  },
};

export const ErrorPage = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  const { lang } = useParams<{ lang: string }>();
  const text = lang === "es" ? copy.es : copy.en;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="section-shell flex min-h-screen flex-col justify-center">
      <p className="mb-4 font-mono text-xs tracking-[0.18em] text-coral uppercase">
        Error
      </p>
      <h1 className="font-display text-4xl font-bold text-primary">
        {text.title}
      </h1>
      <button
        type="button"
        onClick={reset}
        className="mt-8 w-fit cursor-pointer rounded-sm bg-teal px-4 py-2 font-mono text-xs font-semibold text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
      >
        {text.action}
      </button>
    </main>
  );
};

export default ErrorPage;
