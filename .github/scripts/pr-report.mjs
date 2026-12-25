/**
 * Posts the quality report and the suggested changes on a pull request.
 * Run by the `report` job in ci-cd.yml, which has write access to PRs: it only
 * reads files the other jobs left in `reports/` and uses no dependencies.
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

const REPORT_MARK = "<!-- quality-report -->";
const SUGGESTION_MARK = "<!-- auto-suggestion -->";
const MAX_SUGGESTIONS = 20;

const icon = (outcome) =>
  ({ success: "✅ Pass", failure: "❌ Fail" })[outcome] ?? "⚪ Not run";
const light = (value, good, fair) =>
  value >= good ? "🟢" : value >= fair ? "🟠" : "🔴";
const table = (head, rows) =>
  [head, head.map(() => "---"), ...rows]
    .map((cells) => `| ${cells.join(" | ")} |`)
    .join("\n");

/** Builds the comment. Any missing piece is shown as such, never as a pass. */
export const buildReport = ({
  outcomes = {},
  tests,
  coverage,
  audit,
  lighthouse,
  suggestions = 0,
  sha = "",
  runUrl = "",
}) => {
  const failed = Object.values(outcomes).filter((o) => o !== "success").length;
  const parts = [
    REPORT_MARK,
    `## ${failed ? "❌" : "✅"} Quality report`,
    failed
      ? `**${failed} of ${Object.keys(outcomes).length} checks did not pass.**`
      : "**All checks passed.**",
    "### Checks",
    table(
      ["Check", "Result"],
      Object.entries(outcomes).map(([name, o]) => [name, icon(o)]),
    ),
    "### Tests and coverage",
    tests
      ? `${tests.numPassedTests} of ${tests.numTotalTests} tests passed` +
        (tests.numFailedTests ? `, **${tests.numFailedTests} failed**.` : ".")
      : "_No test results._",
  ];

  if (coverage) {
    const names = ["statements", "branches", "functions", "lines"];
    parts.push(
      table(
        ["Coverage", "Now", "Covered"],
        names.map((name) => {
          const { pct, covered, total } = coverage.total[name];
          return [
            name[0].toUpperCase() + name.slice(1),
            `${light(pct, 90, 75)} ${pct}%`,
            `${covered}/${total}`,
          ];
        }),
      ),
    );
    const gaps = Object.entries(coverage)
      .filter(([file, c]) => file !== "total" && c.lines.pct < 90)
      .sort(([, a], [, b]) => a.lines.pct - b.lines.pct)
      .slice(0, 8);
    if (gaps.length)
      parts.push(
        "<details><summary>Least covered files</summary>\n",
        table(
          ["File", "Lines"],
          gaps.map(([file, c]) => [`\`${file}\``, `${c.lines.pct}%`]),
        ),
        "\n</details>",
      );
  } else parts.push("_No coverage results._");

  parts.push("### Lighthouse");
  if (lighthouse) {
    const labels = {
      performance: "Performance",
      accessibility: "Accessibility",
      "best-practices": "Best practices",
      seo: "SEO",
    };
    const { categories, audits } = lighthouse;
    parts.push(
      table(
        ["Category", "Score"],
        Object.entries(labels).map(([id, label]) => {
          const score = Math.round((categories[id]?.score ?? 0) * 100);
          return [label, `${light(score, 90, 50)} ${score}`];
        }),
      ),
      table(
        ["Loading (LCP)", "Layout shift (CLS)", "Blocking (TBT)", "Page size"],
        [
          [
            audits["largest-contentful-paint"]?.displayValue ?? "–",
            audits["cumulative-layout-shift"]?.displayValue ?? "–",
            audits["total-blocking-time"]?.displayValue ?? "–",
            (audits["total-byte-weight"]?.displayValue ?? "–").replace(
              "Total size was ",
              "",
            ),
          ],
        ],
      ),
    );
  } else parts.push("_No Lighthouse results._");

  parts.push("### Security");
  const found = audit?.metadata?.vulnerabilities;
  if (found) {
    const { critical = 0, high = 0, moderate = 0, low = 0 } = found;
    parts.push(
      critical + high + moderate + low
        ? `${critical + high ? "🔴" : "🟠"} Production dependencies: ${critical} critical, ${high} high, ${moderate} moderate, ${low} low.`
        : "🟢 No known vulnerabilities in production dependencies.",
    );
  } else parts.push("_No dependency audit results._");
  parts.push("CodeQL reports in its own check.");

  if (suggestions)
    parts.push(
      `💡 **${suggestions} automatic fix${suggestions === 1 ? "" : "es"}** suggested on the changed lines.`,
    );
  parts.push(`<sub>Commit ${sha.slice(0, 7)} · [Full run](${runUrl})</sub>`);
  return parts.join("\n\n");
};

/** Hunks of a `git diff -U0`: which old lines go, and what replaces them. */
export const parseFixes = (diff) => {
  const fixes = [];
  let path = null;
  let fix = null;
  for (const line of diff.split("\n")) {
    const hunk = /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@/.exec(line);
    if (line.startsWith("diff --git ")) {
      path = null;
      fix = null;
    } else if (!fix && line.startsWith("--- a/")) path = line.slice(6);
    else if (hunk && path) {
      const count = Number(hunk[2] ?? 1);
      fix = { path, start: Number(hunk[1]), count, lines: [] };
      fixes.push(fix);
    } else if (fix && line.startsWith("+")) fix.lines.push(line.slice(1));
  }
  return fixes;
};

/** New-file line numbers shown in a PR patch, one group per hunk. */
export const visibleLines = (patch = "") => {
  const groups = [];
  let next = 0;
  for (const line of patch.split("\n")) {
    const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(line);
    if (hunk) {
      next = Number(hunk[1]);
      groups.push(new Set());
    } else if (groups.length && /^[ +]/.test(line)) groups.at(-1).add(next++);
  }
  return groups;
};

/** Turns fixes into review comments, dropping lines the PR does not show. */
export const buildSuggestions = (fixes, files, readLine) =>
  fixes.flatMap(({ path, start, count, lines }) => {
    let from = start;
    let to = start + count - 1;
    let text = lines;
    if (count === 0) {
      // Only adds lines: a suggestion must replace something, so keep the
      // line above and add them after it.
      if (start === 0) return [];
      to = start;
      text = [readLine(path, start), ...lines];
    }
    const groups = visibleLines(files.find((f) => f.filename === path)?.patch);
    if (!groups.some((lines) => lines.has(from) && lines.has(to))) return [];
    const longest = Math.max(
      2,
      ...text.flatMap((l) => (l.match(/`+/g) ?? []).map((m) => m.length)),
    );
    const fence = "`".repeat(longest + 1);
    const body = [
      SUGGESTION_MARK,
      "Automatic fix from ESLint and Prettier:",
      "",
      `${fence}suggestion`,
      ...text,
      fence,
    ].join("\n");
    return [
      {
        path,
        body,
        line: to,
        side: "RIGHT",
        ...(from < to && { start_line: from, start_side: "RIGHT" }),
      },
    ];
  });

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return undefined;
  }
};

const readLighthouse = (dir) => {
  const run = readJson(join(dir, "manifest.json"))?.find(
    (r) => r.isRepresentativeRun,
  );
  return run && readJson(join(dir, basename(run.jsonPath)));
};

const readCoverage = (file, root) => {
  const data = readJson(file);
  return (
    data &&
    Object.fromEntries(
      Object.entries(data).map(([k, v]) => [k.replace(root, ""), v]),
    )
  );
};

const main = async () => {
  const env = process.env;
  const dir = env.REPORTS_DIR ?? "reports";
  const api = `https://api.github.com/repos/${env.GITHUB_REPOSITORY}`;
  const call = async (path, method = "GET", body) => {
    const response = await fetch(`${api}${path}`, {
      method,
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        "x-github-api-version": "2022-11-28",
      },
      body: body && JSON.stringify(body),
    });
    if (!response.ok)
      throw new Error(
        `${method} ${path}: ${response.status} ${await response.text()}`,
      );
    return response.json();
  };
  const all = async (path) => {
    const items = [];
    for (let page = 1; ; page++) {
      const batch = await call(`${path}?per_page=100&page=${page}`);
      items.push(...batch);
      if (batch.length < 100) return items;
    }
  };

  const pr = Number(env.PR_NUMBER);
  const fixesFile = join(dir, "fixes", "fixes.diff");
  const fixes = existsSync(fixesFile)
    ? parseFixes(readFileSync(fixesFile, "utf8"))
    : [];
  const suggestions = fixes.length
    ? buildSuggestions(
        fixes,
        await all(`/pulls/${pr}/files`),
        (path, line) => readFileSync(path, "utf8").split("\n")[line - 1],
      ).slice(0, MAX_SUGGESTIONS)
    : [];

  const report = buildReport({
    outcomes: JSON.parse(env.OUTCOMES),
    tests: readJson(join(dir, "quality", "tests.json")),
    coverage: readCoverage(
      join(dir, "quality", "coverage-summary.json"),
      `${env.GITHUB_WORKSPACE}/`,
    ),
    audit: readJson(join(dir, "quality", "audit.json")),
    lighthouse: readLighthouse(join(dir, "lighthouse")),
    suggestions: suggestions.length,
    sha: env.HEAD_SHA,
    runUrl: env.RUN_URL,
  });
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, report);
  if (env.DRY_RUN) {
    console.log(report);
    console.log(JSON.stringify(suggestions, null, 2));
    return;
  }

  const mine = (comment, mark) =>
    comment.user?.login === "github-actions[bot]" &&
    comment.body.startsWith(mark);
  const previous = (await all(`/issues/${pr}/comments`)).find((c) =>
    mine(c, REPORT_MARK),
  );
  if (previous)
    await call(`/issues/comments/${previous.id}`, "PATCH", { body: report });
  else await call(`/issues/${pr}/comments`, "POST", { body: report });

  // A push must not repeat the suggestions that are still open.
  const key = (c) => `${c.path}:${c.line}:${c.body}`;
  const open = new Set(
    (await all(`/pulls/${pr}/comments`))
      .filter((c) => mine(c, SUGGESTION_MARK))
      .map(key),
  );
  const fresh = suggestions.filter((s) => !open.has(key(s)));
  if (fresh.length)
    await call(`/pulls/${pr}/reviews`, "POST", {
      commit_id: env.HEAD_SHA,
      event: "COMMENT",
      comments: fresh,
    });
  console.log(`Report posted, ${fresh.length} new suggestions.`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
