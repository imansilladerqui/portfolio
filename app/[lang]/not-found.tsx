import Link from "next/link";

export const NotFound = () => (
  <main className="section-shell flex min-h-screen flex-col justify-center">
    <p className="mb-4 font-mono text-xs tracking-[0.18em] text-teal uppercase">
      404
    </p>
    <h1 className="font-display text-4xl font-bold text-primary">
      Page not found · Página no encontrada
    </h1>
    <Link
      href="/en"
      className="mt-8 w-fit rounded-sm border border-line px-4 py-2 font-mono text-xs text-muted transition-colors hover:border-teal hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
    >
      Return home
    </Link>
  </main>
);

export default NotFound;
