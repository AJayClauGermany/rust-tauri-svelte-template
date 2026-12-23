/// <reference path="../rules.d.ts" />

const SECTIONS = ["Context", "Decision", "Instead of", "Consequences", "Enforced by"];

const readSection = (markdown: string, heading: string) =>
  markdown
    .split(/^## /mu)
    .find((section) => section.startsWith(`${heading}\n`))
    ?.slice(heading.length)
    .trim() ?? "";

const readDecisions = async (ctx: RuleContext, pattern: string) => {
  const files = await ctx.glob(pattern);
  return Promise.all(
    files.map(async (file) => {
      const { frontmatter } = await ctx.readYAML(file);
      return {
        file,
        id: frontmatter?.id,
        supersedes: frontmatter?.supersedes,
        markdown: await ctx.readFile(file),
      };
    }),
  );
};

export default {
  rules: {
    "complete-decisions": {
      description: "Decisions have every section of docs/decision-template.md",
      check: async (ctx) => {
        for (const { file, markdown } of await readDecisions(ctx, "docs/decisions/*.md")) {
          for (const heading of SECTIONS) {
            const text = readSection(markdown, heading);
            if (text === "" || text.includes("<!--")) {
              ctx.report.violation({
                file,
                message: `"## ${heading}" is missing, empty or still a note`,
                fix: "docs/decision-template.md says what belongs there.",
              });
            }
          }
        }
      },
    },
    "existing-enforcement": {
      description: "The files that enforce a decision exist",
      check: async (ctx) => {
        const decisions = await readDecisions(ctx, "docs/decisions/*.md");
        const references = decisions.flatMap(({ file, markdown }) =>
          // Each line starts with a file. What follows may be anything.
          [...readSection(markdown, "Enforced by").matchAll(/^- `([^`]+)`/gmu)].map(
            async ([, path = ""]) => ({ file, path, matches: await ctx.glob(path) }),
          ),
        );
        for (const { file, path, matches } of await Promise.all(references)) {
          if (matches.length === 0) {
            ctx.report.violation({
              file,
              message: `${path} does not exist`,
              fix: "Name what enforces this now, or supersede the decision if nothing should.",
            });
          }
        }
      },
    },
    "unique-ids": {
      description: "An ID is used once, and superseded decisions are out of the way",
      check: async (ctx) => {
        const decisions = await readDecisions(ctx, "docs/decisions/**/*.md");
        for (const { file, id, supersedes } of decisions) {
          const isTaken = decisions.some((other) => other.id === id && other.file !== file);
          if (isTaken) {
            ctx.report.violation({ file, message: "Another decision has the same ID" });
          }
          const isMoved = decisions.some(
            (other) => other.id === supersedes && other.file.includes("/superseded/"),
          );
          if (supersedes !== undefined && !isMoved) {
            ctx.report.violation({
              file,
              message: "What it supersedes is not in docs/decisions/superseded",
              fix: "Move the old decision there, together with its rules.",
            });
          }
        }
      },
    },
  },
} satisfies RuleSet;
