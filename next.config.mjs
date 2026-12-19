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
