const isDev = process.env.NODE_ENV === "development";

/** Google Tag Manager and GA4 (see app/layout.tsx). */
const google = "https://*.googletagmanager.com https://*.google-analytics.com";

/**
 * What the page may load. Report only for now: browsers log what it would
 * block in the console and block nothing. Once Tag Manager has run for a while
 * with no reports, move these rules to `Content-Security-Policy` below.
 * Scripts need 'unsafe-inline' because the page is static (no nonces).
 */
const fullPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com ${google}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: ${google}`,
  "font-src 'self'",
  `connect-src 'self' https://*.analytics.google.com ${google}${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** Enforced: nothing on the site uses any of these. */
const enforcedPolicy = [
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // The site used to live at /en and /es; it is English only at / now.
  redirects: async () => [
    { source: "/en", destination: "/", permanent: true },
    { source: "/es", destination: "/", permanent: true },
    { source: "/:lang(en|es)/:path*", destination: "/", permanent: true },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy", value: enforcedPolicy },
        { key: "Content-Security-Policy-Report-Only", value: fullPolicy },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=()",
        },
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ],
    },
  ],
};

export default nextConfig;
