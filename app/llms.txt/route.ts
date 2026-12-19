import { toMarkdown } from "@/lib/seo";

export const dynamic = "force-static";

/** The profile in Markdown for AI assistants (https://llmstxt.org). */
export const GET = () =>
  new Response(toMarkdown({ full: false }), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
