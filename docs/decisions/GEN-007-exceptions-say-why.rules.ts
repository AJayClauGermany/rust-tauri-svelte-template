/// <reference path="../rules.d.ts" />

/** Comments that switch off a rule, up to the names of the rules. */
const DIRECTIVE =
  /(?:\/\/|\/\*|<!--|#)\s*(?:(?:oxlint|eslint|stylelint)-disable(?:-next-line|-line)?|(?:svelte|fallow)-ignore(?:-next-line|-file)?|@ts-(?:expect-error|ignore|nocheck)|shellcheck disable=)/u;
const REASON = /\s--+\s+(?!>)\S|\(.*\w.*\)|@ts-\S+\s*:?\s+\w|disable=\S+\s+#\s*\w/u;
/** An advisory that cargo-deny ignores. */
const ADVISORY = /^\s*(?:ignore\b.*)?["{].*RUSTSEC-\d/u;

const COMMENT = /^\s*(?:\/\/|\/\*|\*|<!--|#(?!!))\s*\S/u;
// The second is how wasm-bindgen marks its files.
const GENERATED = /@generated|generated (?:by|from)|do not edit|tslint:disable/iu;

const isUnexplained = (line: string, above: string) => {
  const isExplainedAbove = COMMENT.test(above) && !DIRECTIVE.test(above);
  return (
    !isExplainedAbove &&
    ((DIRECTIVE.test(line) && !REASON.test(line)) ||
      (ADVISORY.test(line) && !/\breason\s*=|#\s*\w/u.test(line)))
  );
};

export default {
  rules: {
    "reasons-for-exceptions": {
      description: "A comment that switches off a rule says why",
      check: async (ctx) => {
        const sources = await Promise.all(
          ctx.scopedFiles.map(async (file) => ({ file, text: await ctx.readFile(file) })),
        );
        for (const { file, text } of sources) {
          const lines = GENERATED.test(text.slice(0, 300)) ? [] : text.split("\n");
          for (const [index, line] of lines.entries()) {
            if (isUnexplained(line, lines[index - 1] ?? "")) {
              ctx.report.violation({
                file,
                line: index + 1,
                message: "This switches off a rule without saying why",
                fix: 'Fix what it finds, or add the reason after "--" or in a comment above.',
              });
            }
          }
        }
      },
    },
  },
} satisfies RuleSet;
