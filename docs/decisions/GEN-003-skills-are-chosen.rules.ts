/// <reference path="../rules.d.ts" />

export default {
  rules: {
    "usable-skills": {
      description: "Skills in the library work once copied, are listed and name their source",
      check: async (ctx) => {
        const files = await ctx.glob("skill-library/*/SKILL.md");
        const listed = await ctx.grepFiles(/SKILL\.md\)/u, "skill-library/README.md");
        const skills = await Promise.all(
          files.map(async (file) => ({
            file,
            frontmatter: (await ctx.readYAML(file)).frontmatter,
          })),
        );
        for (const { file, frontmatter } of skills) {
          const folder = file.split("/").at(-2) ?? "";
          const problems = [
            frontmatter?.name !== folder && `Its name has to be "${folder}"`,
            typeof frontmatter?.description !== "string" && "It does not say when to use it",
            typeof frontmatter?.license !== "string" && "It does not name a license",
            !listed.some(({ content }) => content.includes(`(${folder}/SKILL.md)`)) &&
              "skill-library/README.md does not list it",
          ];
          for (const message of problems.filter((problem) => problem !== false)) {
            ctx.report.violation({ file, message });
          }
        }
      },
    },
  },
} satisfies RuleSet;
