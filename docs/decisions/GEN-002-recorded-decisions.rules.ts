/// <reference path="../rules.d.ts" />

const SECTIONS = ["Context", "Decision", "Instead of", "Consequences", "Enforced by"];

/** A note from the template, but not a mark for a tool, such as `<!-- #region`. */
const NOTE = /<!-- (?!#)/u;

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

const ARCHIVE = "openspec/changes/archive/";

/** What a link in a document at `file` leads to, from the root of the repository. */
const resolve = (file: string, link: string) => {
  const parts = file.split("/").slice(0, -1);
  for (const part of link.split("/")) {
    if (part === "..") {
      parts.pop();
    } else if (part !== "." && part !== "") {
      parts.push(part);
    }
  }
  return parts.join("/");
};

/** The parts of a document that can be linked to, named as GitHub does. */
const readAnchors = (markdown: string) =>
  [...markdown.matchAll(/^#+ (.+)$/gmu)].map(([, heading = ""]) =>
    heading
      .toLowerCase()
      .replaceAll(/[^\p{L}\p{N} _-]/gu, "")
      .replaceAll(" ", "-"),
  );

/** Links to files in the repository. Code is full of brackets that are none. */
const readLinks = (markdown: string) =>
  [
    ...markdown
      .replaceAll(/^ *```[\s\S]*?^ *```/gmu, "")
      .replaceAll(/`[^`\n]*`/gu, "")
      .matchAll(/\]\((?![a-z]+:)([^)#\s]*)(?:#([^)\s]*))?\)/gu),
  ].map(([, path = "", anchor]) => ({ path, anchor }));

const exists = async (ctx: RuleContext, path: string) => {
  const matches = await Promise.all([ctx.glob(path), ctx.glob(`${path}/**`)]);
  return matches.flat().length > 0;
};

/** What is wrong with the links of a document. */
const findProblems = async (ctx: RuleContext, file: string) => {
  const links = readLinks(await ctx.readFile(file));
  const problems = await Promise.all(
    links.map(async ({ path, anchor }) => {
      const target = path === "" ? file : resolve(file, path);
      if (!(await exists(ctx, target))) {
        return `${target} does not exist`;
      }
      if (anchor === undefined || !target.endsWith(".md")) {
        return undefined;
      }
      const isFound = readAnchors(await ctx.readFile(target)).includes(anchor);
      return isFound ? undefined : `${target} has no heading for #${anchor}`;
    }),
  );
  return problems.filter((problem) => problem !== undefined).map((problem) => ({ file, problem }));
};

export default {
  rules: {
    "complete-decisions": {
      description: "Decisions have every section of docs/decision-template.md",
      check: async (ctx) => {
        for (const { file, markdown } of await readDecisions(ctx, "docs/decisions/*.md")) {
          for (const heading of SECTIONS) {
            const text = readSection(markdown, heading);
            if (text === "" || NOTE.test(text)) {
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
    "working-links": {
      description: "Links in documents lead to files and headings that exist",
      check: async (ctx) => {
        const files = await ctx.glob("**/*.md");
        const current = files.filter(
          (file) => !file.startsWith(ARCHIVE) || ctx.changedFiles.includes(file),
        );
        const problems = await Promise.all(current.map((file) => findProblems(ctx, file)));
        for (const { file, problem } of problems.flat()) {
          ctx.report.violation({
            file,
            message: `A link is broken: ${problem}`,
            fix: "Links are relative to the document that they are in.",
          });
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
