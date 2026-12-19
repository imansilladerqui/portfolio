import { describe, expect, it } from "vitest";
// @ts-expect-error plain ESM config without type declarations
import config from "../next.config.mjs";

type Redirect = { source: string; destination: string; permanent: boolean };
type HeaderRule = { headers: Array<{ key: string; value: string }> };
const nextConfig = config as {
  redirects: () => Promise<Redirect[]>;
  headers: () => Promise<HeaderRule[]>;
};

describe("old locale URLs", () => {
  it("redirect permanently to the root", async () => {
    const redirects = await nextConfig.redirects();
    for (const source of ["/en", "/es", "/:lang(en|es)/:path*"]) {
      expect(redirects).toContainEqual({
        source,
        destination: "/",
        permanent: true,
      });
    }
  });

  it("keeps the security headers", async () => {
    const [{ headers }] = await nextConfig.headers();
    const keys = headers.map((h) => h.key);
    expect(keys).toEqual(
      expect.arrayContaining([
        "X-Content-Type-Options",
        "X-Frame-Options",
        "Referrer-Policy",
        "Permissions-Policy",
        "Strict-Transport-Security",
      ]),
    );
  });
});
