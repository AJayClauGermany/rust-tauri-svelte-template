/// <reference path="../rules.d.ts" />

interface Declaration {
  readonly name: string;
  readonly line: number;
  /** Lines before it that belong to it, such as `#[derive(…)]`. */
  readonly attributes: string;
  /** What is directly inside of it, without what is nested deeper. */
  readonly body: string;
}

interface Source {
  readonly file: string;
  readonly text: string;
  readonly declarations: readonly Declaration[];
}

const GENERATED = /@generated|generated (?:by|from)|do not edit/iu;

/** Words for how far something is. Only one of them is true at a time. */
const PROGRESS = new Set(
  `idle pending waiting loading loaded initializing initialized starting started running paused
  stopped finished done completed failed error succeeded success cancelled canceled connecting
  connected disconnected opening closing closed submitting submitted saving saved`.split(/\s+/u),
);

const STATE = String.raw`(?:started|initiali[sz]ed|connected|opened|closed|running|finished|stopped|completed|paused|submitted)`;

// `struct A {`, `struct A(`, `interface A {`, `type A = {` and `class A {`. Not unions, which are the solution.
const DECLARATION =
  /^[ \t]*(?:export |default |declare |abstract |pub(?:\([^)]*\))? )*(?:struct|interface|class|type) (\w+)[^;{}()]*[{(]/gmu;
const FLAG =
  /^\s*(?:(?:pub(?:\([^)]*\))?|public|private|protected|readonly|let) )*#?(\w+)\??\s*(?::\s*bool(?:ean)?\b|=\s*(?:\$state(?:<boolean>)?\()?(?:true|false)\b)/gmu;
const SVELTE_FLAG = /^\s*let (\w+)(?:: boolean)? = \$state(?:<boolean>)?\((?:true|false)\)/gmu;
const STATUS = /^\s*(?:(?:pub(?:\([^)]*\))?|readonly) )*(?:status|state|phase|stage)\s*:/mu;
const OPTIONAL =
  /^\s*(?:(?:pub(?:\([^)]*\))?|readonly) )*\w+(?:\?\s*:|\s*:\s*(?:Option<|[^\n]*\| (?:null|undefined)\b))/gmu;

const COMMENT = /^\s*(?:\/\/|\/?\*|<!--)/u;
const ORDER_IN_COMMENT =
  /\b(?:must|may|can|should) (?:only |not |never )?be called (?:only )?(?:before|after|first|once|twice)\b|\b(?:only|do not|don't|never) call (?:this|it) (?:before|after|once|twice)\b|\bcall `?[\w:.]+(?:\(\))?`? (?:first|before (?:this|calling|using))\b/iu;
// An error case of its own, as `NotStarted,` in an enum or "NotStarted" in a tag.
const WRONG_STATE_CASE = new RegExp(
  String.raw`^\s*(?:Not|Already)(?:Yet)?${STATE}\s*(?:[,{(]|$)|["'](?:Not|Already)(?:Yet)?${STATE}["']|\b(?:Invalid|Illegal|Wrong)State(?:Error)?\b\s*(?:[,{(]|["'])`,
  "iu",
);
const WRONG_STATE_MESSAGE = new RegExp(
  String.raw`(?:Error|panic!|expect|bail!|anyhow!|#\[error)\(.*["'\x60][^"'\x60]*\b(?:not|already) (?:yet |been )?${STATE}\b`,
  "iu",
);

const OPENING = new Set("{([");
const CLOSING = new Set("})]");

/** What is between the bracket at `start` and the one that closes it, without nested brackets. */
const readBody = (text: string, start: number) => {
  let depth = 0;
  let body = "";
  for (const character of text.slice(start)) {
    if (CLOSING.has(character)) {
      depth -= 1;
    }
    if (depth === 0 && body !== "") {
      break;
    }
    if (depth === 1 || character === "\n") {
      body += character;
    }
    if (OPENING.has(character)) {
      depth += 1;
    }
  }
  return body;
};

const readDeclarations = (text: string) =>
  [...text.matchAll(DECLARATION)].map((match): Declaration => {
    const before = text.slice(0, match.index).split("\n").slice(0, -1);
    const own = before.findLastIndex((line) => !/^\s*(?:#\[|\/\/|\)\]|[\w:, ]+,$)/u.test(line));
    return {
      name: match[1] ?? "",
      line: before.length + 1,
      attributes: before.slice(own + 1).join("\n"),
      body: readBody(text, match.index + match[0].length - 1),
    };
  });

const readSources = async (ctx: RuleContext): Promise<readonly Source[]> => {
  const texts = await Promise.all(
    ctx.scopedFiles.map(async (file) => ({ file, text: await ctx.readFile(file) })),
  );
  return texts
    .filter(({ text }) => !GENERATED.test(text.slice(0, 300)))
    .map(({ file, text }) => ({ file, text, declarations: readDeclarations(text) }));
};

/** Whether `isLoading` or `has_failed` names a progress. */
const isProgress = (name: string) =>
  PROGRESS.has(
    name
      .replaceAll(/([a-z])([A-Z])/gu, "$1_$2")
      .toLowerCase()
      .replace(/^(?:is|has|was|did)_/u, ""),
  );

const readFlags = (text: string, pattern: RegExp) =>
  [...text.matchAll(pattern)].map(([, name = ""]) => name).filter((name) => isProgress(name));

export default {
  rules: {
    "one-state-at-a-time": {
      description: "Flags that exclude each other are one enum or tagged union",
      check: async (ctx) => {
        for (const { file, text, declarations } of await readSources(ctx)) {
          const places = declarations.map(({ line, body }) => ({
            line,
            flags: readFlags(body, FLAG),
          }));
          if (file.endsWith(".svelte")) {
            const first = text
              .split("\n")
              .findIndex((line) => /\$state.*(?:true|false)/u.test(line));
            places.push({ line: first + 1, flags: readFlags(text, SVELTE_FLAG) });
          }
          for (const { line, flags } of places.filter((place) => place.flags.length > 1)) {
            ctx.report.violation({
              file,
              line,
              message: `${flags.join(" and ")} can contradict each other`,
              fix: "Use one enum or tagged union with a case for each state.",
            });
          }
        }
      },
    },
    "states-own-their-data": {
      description: "Data that only one state has belongs to that state",
      check: async (ctx) => {
        for (const { file, declarations } of await readSources(ctx)) {
          for (const { name, line, body } of declarations) {
            const optional = [...body.matchAll(OPTIONAL)].length;
            if (STATUS.test(body) && optional > 1) {
              ctx.report.violation({
                file,
                line,
                message: `${name} has a state next to ${optional} optional fields`,
                fix: "Move each field into the case of an enum or tagged union that has it.",
              });
            }
          }
        }
      },
    },
    "order-in-types": {
      description: "Types say what may be called when, instead of comments and errors",
      check: async (ctx) => {
        for (const { file, text } of await readSources(ctx)) {
          for (const [index, content] of text.split("\n").entries()) {
            const isComment = COMMENT.test(content);
            const isFound = isComment
              ? ORDER_IN_COMMENT.test(content)
              : WRONG_STATE_CASE.test(content) || WRONG_STATE_MESSAGE.test(content);
            if (isFound) {
              ctx.report.violation({
                file,
                line: index + 1,
                message: isComment
                  ? "Only a comment says in which order to call this"
                  : "This error exists because something can be called in the wrong state",
                fix: "Give each state its own type, with only the methods that it allows.",
              });
            }
          }
        }
      },
    },
    "parsing-cannot-be-skipped": {
      description: "A Rust type that parses its input has no other way in",
      check: async (ctx) => {
        for (const { file, text, declarations } of await readSources(ctx)) {
          const parsed = new Set(
            [...text.matchAll(/^impl(?:<[^>]*>)? (?:FromStr|TryFrom<.+>) for (\w+)/gmu)].map(
              ([, name]) => name,
            ),
          );
          for (const { name, line, attributes, body } of declarations) {
            const derives = [...attributes.matchAll(/derive\(([^)]*)\)/gu)].join(" ");
            const isGuarded = /serde\([^)]*(?:try_from|from) ?=/u.test(attributes);
            const ways = [
              /\bpub\b/u.test(body) && "a public field",
              /\bDefault\b/u.test(derives) && "Default",
              /\bDeserialize\b/u.test(derives) && !isGuarded && "Deserialize",
            ].filter((way) => way !== false);
            if (file.endsWith(".rs") && parsed.has(name) && ways.length > 0) {
              ctx.report.violation({
                file,
                line,
                message: `${ways.join(" and ")} can create ${name} without parsing`,
                fix: 'Keep fields private, and add #[serde(try_from = "String")] to Deserialize.',
              });
            }
          }
        }
      },
    },
  },
} satisfies RuleSet;
