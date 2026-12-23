/// <reference path="../rules.d.ts" />

interface Document {
  readonly id: string;
  readonly file: string;
  /** The headings that its template asks for. */
  readonly headings: readonly string[];
}

interface Change {
  readonly path: string;
  readonly level: string;
  readonly isArchived: boolean;
  /** Whether to compare it with the templates. Older ones may follow an older template. */
  readonly isCurrent: boolean;
  /** What its level consists of, except for specs. Empty if there is no such level. */
  readonly documents: readonly Document[];
  /** The Markdown files that exist, by their path within the change. */
  readonly texts: ReadonlyMap<string, string>;
}

const OPEN_TASK = /^\s*(?:[-*+]|\d+[.)]) \[ *\]/mu;
const NOTE = "<!--";

/** The value of a key, if this is a mapping that has it. */
const get = (value: YamlValue | undefined, key: string): YamlValue | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? value[key] : undefined;

const getText = (value: YamlValue | undefined, key: string) => {
  const text = get(value, key);
  return typeof text === "string" ? text : "";
};

/** The text below each `##` heading, without the numbers in "## 1. Reproduce". */
const readSections = (markdown: string) =>
  new Map(
    markdown
      .split(/^## /mu)
      .slice(1)
      .map((section) => {
        const [heading = "", ...lines] = section.split("\n");
        return [heading.replace(/^\d+\. /u, "").trim(), lines.join("\n").trim()] as const;
      }),
  );

/** The text of a section, or `undefined` if the document does not exist. */
const readSection = ({ texts }: Change, file: string, heading: string) => {
  const markdown = texts.get(file);
  return markdown === undefined ? undefined : (readSections(markdown).get(heading) ?? "");
};

const hasOpenTasks = ({ texts }: Change) => OPEN_TASK.test(texts.get("tasks.md") ?? "");

const readDocuments = async (ctx: RuleContext, level: string): Promise<readonly Document[]> => {
  const [schema] = await ctx.glob(`openspec/schemas/${level}/schema.yaml`);
  if (schema === undefined) {
    return [];
  }
  const { content } = await ctx.readYAML(schema);
  const artifacts = get(content, "artifacts");
  return Promise.all(
    (Array.isArray(artifacts) ? artifacts : [])
      // OpenSpec checks specs, which a change may leave out on purpose.
      .filter((artifact) => getText(artifact, "id") !== "specs")
      .map(async (artifact) => {
        const template = getText(artifact, "template");
        const markdown = await ctx.readFile(`openspec/schemas/${level}/templates/${template}`);
        return {
          id: getText(artifact, "id"),
          file: getText(artifact, "generates"),
          // A heading that is itself a note may be called anything.
          headings: [...readSections(markdown).keys()].filter((name) => !name.startsWith(NOTE)),
        };
      }),
  );
};

const readChange = async (ctx: RuleContext, metadata: string): Promise<Change> => {
  const path = metadata.replace("/.openspec.yaml", "");
  const { content } = await ctx.readYAML(metadata);
  const level = getText(content, "schema");
  const isArchived = path.startsWith("openspec/changes/archive/");
  const files = await ctx.glob(`${path}/**/*.md`);
  return {
    path,
    level,
    isArchived,
    isCurrent: !isArchived || ctx.changedFiles.some((file) => file.startsWith(`${path}/`)),
    documents: await readDocuments(ctx, level),
    texts: new Map(
      await Promise.all(
        files.map(async (file) => [file.slice(path.length + 1), await ctx.readFile(file)] as const),
      ),
    ),
  };
};

type Report = (file: string, message: string, fix?: string) => void;

const checkEachChange = (description: string, check: (change: Change, report: Report) => void) => ({
  description,
  check: async (ctx: RuleContext) => {
    const files = await ctx.glob("openspec/changes/**/.openspec.yaml");
    for (const change of await Promise.all(files.map((file) => readChange(ctx, file)))) {
      check(change, (file, message, fix) => {
        ctx.report.violation({ file: `${change.path}/${file}`, message, fix });
      });
    }
  },
});

export default {
  rules: {
    "known-level": checkEachChange(
      "A change has one of the levels in openspec/schemas",
      ({ level, documents }, report) => {
        if (documents.length === 0) {
          report(
            ".openspec.yaml",
            `There is no level "${level}"`,
            "Use prototype, feature or repair. docs/README.md says when.",
          );
        }
      },
    ),
    "complete-documents": checkEachChange(
      "Documents answer everything that their template asks",
      ({ isCurrent, documents, texts }, report) => {
        for (const { id, file, headings } of isCurrent ? documents : []) {
          const markdown = texts.get(file);
          const sections = readSections(markdown ?? "");
          for (const heading of markdown === undefined ? [] : headings) {
            if ((sections.get(heading) ?? "") === "") {
              report(file, `"## ${heading}" is missing or empty`, `See the instructions of ${id}.`);
            }
          }
        }
      },
    ),
    "no-notes": checkEachChange(
      "Notes from the template are replaced by what they ask for",
      ({ isCurrent, texts }, report) => {
        for (const [file, markdown] of isCurrent ? texts : []) {
          if (markdown.includes(NOTE)) {
            report(file, "This still contains a note from the template (<!-- … -->)");
          }
        }
      },
    ),
    "settled-before-tasks": checkEachChange(
      "A design has no open questions once there are tasks",
      (change, report) => {
        const questions = readSection(change, "design.md", "Open questions");
        if (change.texts.has("tasks.md") && !/^none\b/iu.test(questions ?? "none")) {
          report(
            "design.md",
            "There are tasks, but the design still has open questions",
            'Settle them, update the design, then write "None".',
          );
        }
      },
    ),
    "fix-before-retrospective": checkEachChange(
      "A retrospective is written after everything is fixed",
      (change, report) => {
        if (change.texts.has("retrospective.md") && hasOpenTasks(change)) {
          report(
            "retrospective.md",
            "This was written before the fix was finished",
            "Finish the tasks, then check that what it says is still true.",
          );
        }
      },
    ),
    "retrospective-outcome": checkEachChange(
      "A retrospective says what happens to the specs, and that has happened",
      (change, report) => {
        const outcome = readSection(change, "retrospective.md", "Specs and decisions");
        if (outcome === undefined) {
          return;
        }
        const hasSpecs = [...change.texts.keys()].some((file) => file.startsWith("specs/"));
        if (!/^(?:unchanged|corrected|to discuss)\b/iu.test(outcome)) {
          report(
            "retrospective.md",
            '"Specs and decisions" has to start with Unchanged, Corrected or To discuss',
          );
        } else if (/^corrected\b/iu.test(outcome) !== hasSpecs) {
          report(
            "retrospective.md",
            hasSpecs
              ? 'This changes specs, so "Specs and decisions" has to start with Corrected'
              : '"Corrected" needs the correction, as specs/<capability>/spec.md',
          );
        }
      },
    ),
    "prototype-result": checkEachChange(
      "A prototype whose tasks are done says whether it was kept",
      (change, report) => {
        const isDone = change.isArchived || (change.texts.has("tasks.md") && !hasOpenTasks(change));
        const result = readSection(change, "proposal.md", "Result") ?? "";
        if (change.level === "prototype" && isDone && !/^(?:kept|dropped)\b/iu.test(result)) {
          report("proposal.md", 'It needs "## Result", starting with Kept or Dropped');
        }
      },
    ),
    "finished-changes": checkEachChange(
      "A finished change has all documents of its level",
      ({ isArchived, documents, texts }, report) => {
        for (const { file } of isArchived ? documents : []) {
          if (!texts.has(file)) {
            report(
              ".openspec.yaml",
              `Finished without ${file}`,
              "Move the change back to openspec/changes and write it.",
            );
          }
        }
      },
    ),
  },
} satisfies RuleSet;
