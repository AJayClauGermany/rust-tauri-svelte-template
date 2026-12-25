/// <reference path="../rules.d.ts" />

interface Proof {
  readonly file: string;
  readonly line: number;
  readonly name: string;
  readonly documentation: string;
  readonly body: string;
}

// The comments and attributes before a proof, its name, and everything up to the brace that closes it.
const PROOF =
  /((?:^[ \t]*(?:\/\/\/|#\[).*\n)*^[ \t]*#\[kani::proof(?:_for_contract\([^)]*\))?\][ \t]*\n(?:^[ \t]*(?:\/\/\/|#\[).*\n)*)^([ \t]*)(?:pub )?(?:async )?fn (\w+)([\s\S]*?\n\2\})/gmu;

const checkEachProof = (
  description: string,
  message: string,
  fix: string,
  isWrong: (proof: Proof) => boolean,
) => ({
  description,
  check: async (ctx: RuleContext) => {
    const proofs = await Promise.all(
      ctx.scopedFiles.map(async (file) => {
        const text = await ctx.readFile(file);
        return [...text.matchAll(PROOF)].map(
          ({ index, 1: before = "", 3: name = "", 4: body = "" }): Proof => ({
            file,
            line: `${text.slice(0, index)}${before}`.split("\n").length,
            name,
            documentation: before,
            body,
          }),
        );
      }),
    );
    for (const proof of proofs.flat().filter((each) => isWrong(each))) {
      ctx.report.violation({
        file: proof.file,
        line: proof.line,
        message: `${proof.name} ${message}`,
        fix,
      });
    }
  },
});

export default {
  rules: {
    "proofs-say-what-they-cover": checkEachProof(
      "A proof says which inputs it covers",
      "does not say which inputs it covers",
      'Add a comment such as "/// Covers lists of up to 8 numbers.", and test what it leaves out.',
      ({ documentation }) => !/^\s*\/\/\/ .*\bcovers\b/imu.test(documentation),
    ),
    "assumptions-are-possible": checkEachProof(
      "A proof with assumptions shows that they can be true",
      "would also pass if its assumptions were impossible",
      "Add `kani::cover!()` after them, and see that Kani calls it satisfied.",
      ({ body }) => body.includes("kani::assume(") && !body.includes("kani::cover!("),
    ),
  },
} satisfies RuleSet;
