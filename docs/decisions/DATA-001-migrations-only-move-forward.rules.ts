/// <reference path="../rules.d.ts" />

export default {
  rules: {
    "merged-migrations": {
      description: "A migration that is on the main branch stays as it is",
      check: async (ctx) => {
        // Includes files that were removed, which no pattern finds.
        const files = ctx.changedFiles.filter((file) => /(?:^|\/)migrations\//u.test(file));
        const migrations = await Promise.all(
          files.map(async (file) => {
            const exists = (await ctx.glob(file)).length > 0;
            const others = await ctx.glob(file.replace(/[^/]+$/u, "*"));
            return {
              file,
              // Without any migrations left, the database itself was removed.
              isDatabaseGone: others.length === 0,
              merged: await ctx.fileAtBase(file),
              current: exists ? await ctx.readFile(file) : undefined,
            };
          }),
        );
        for (const { file, isDatabaseGone, merged, current } of migrations) {
          if (!isDatabaseGone && merged !== null && merged !== current) {
            ctx.report.violation({
              file,
              message:
                current === undefined
                  ? "This migration was removed, but may have run already"
                  : "This migration was changed, but may have run already",
              fix: `Restore it with \`git checkout origin/main -- ${file}\`, and add a new one.`,
            });
          }
        }
      },
    },
  },
} satisfies RuleSet;
