"use client";

import { useEffect } from "react";

export const ErrorPage = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="section-shell flex min-h-screen flex-col justify-center">
      <p className="mb-4 font-mono text-xs tracking-[0.18em] text-coral uppercase">
        Error
      </p>
      <h1 className="font-display text-4xl font-bold text-primary">
        Something went wrong · Algo salió mal
      </h1>
      <button
        type="button"
        onClick={reset}
        className="mt-8 w-fit cursor-pointer rounded-sm bg-teal px-4 py-2 font-mono text-xs font-semibold text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
      >
        Try again · Reintentar
      </button>
    </main>
  );
};

export default ErrorPage;
