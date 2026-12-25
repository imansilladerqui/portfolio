import { describe, expect, it } from "vitest";
import {
  buildReport,
  buildSuggestions,
  parseFixes,
  visibleLines,
} from "./pr-report.mjs";

const patch = "@@ -1,3 +1,4 @@\n a\n-b\n+B\n+c\n d";
const files = [{ filename: "a.ts", patch }];
const suggest = (diff) => buildSuggestions(parseFixes(diff), files, () => "a");
const diffOf = (hunk) =>
  `diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n${hunk}`;

describe("PR report", () => {
  it("never shows missing results as a pass", () => {
    const report = buildReport({
      outcomes: { Lint: "success", Build: "skipped" },
    });
    expect(report).toContain("1 of 2 checks did not pass");
    expect(report).toContain("| Build | ⚪ Not run |");
    expect(report).toContain("_No coverage results._");
    expect(report).toContain("_No Lighthouse results._");
    expect(report).toContain("_No dependency audit results._");
  });

  it("reads which lines a patch shows", () => {
    expect(visibleLines(patch).map((g) => [...g])).toEqual([[1, 2, 3, 4]]);
  });

  it("suggests a replacement over several lines", () => {
    const [comment] = suggest(diffOf("@@ -2,2 +2 @@\n-B\n-c\n+Bc"));
    expect(comment).toMatchObject({ path: "a.ts", start_line: 2, line: 3 });
    expect(comment.body).toContain("```suggestion\nBc\n```");
  });

  it("keeps the line above when a fix only adds lines", () => {
    const [comment] = suggest(diffOf("@@ -1,0 +2 @@\n+new"));
    expect(comment.line).toBe(1);
    expect(comment.body).toContain("```suggestion\na\nnew\n```");
  });

  it("keeps changed lines that look like diff headers", () => {
    const [comment] = suggest(diffOf("@@ -2 +2 @@\n--- a/x\n+++ y"));
    expect(comment.path).toBe("a.ts");
    expect(comment.body).toContain("```suggestion\n++ y\n```");
  });

  it("skips lines the PR does not show", () => {
    expect(suggest(diffOf("@@ -40 +40 @@\n-x\n+y"))).toEqual([]);
  });

  it("uses a longer fence when the code has one", () => {
    const [comment] = suggest(diffOf("@@ -2 +2 @@\n-B\n+```"));
    expect(comment.body).toContain("````suggestion\n```\n````");
  });
});
