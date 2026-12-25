// Says how long each operation of the running app took, with the most time spent first.
import { existsSync, readFileSync } from "node:fs";

import { Schema } from "effect";

import { Timing } from "../src/lib/dev/feedback.ts";
import { TIMINGS_FILE } from "./timings.ts";

const parse = Schema.decodeUnknownSync(Schema.fromJsonString(Timing));

const timings = existsSync(TIMINGS_FILE)
  ? readFileSync(TIMINGS_FILE, "utf8")
      .trim()
      .split("\n")
      .map((line) => parse(line))
  : [];

const round = (ms: number) => Math.round(ms * 10) / 10;

const rows = Object.entries(Object.groupBy(timings, ({ name }) => name))
  .map(([name, group = []]) => {
    const ms = group.map((timing) => timing.ms).toSorted((a, b) => a - b);
    return {
      name,
      calls: group.length,
      failed: group.filter(({ ok }) => !ok).length,
      "typical ms": round(ms[Math.floor(ms.length / 2)] ?? 0),
      "slowest ms": round(ms.at(-1) ?? 0),
      "total ms": round(ms.reduce((total, each) => total + each, 0)),
    };
  })
  .toSorted((a, b) => b["total ms"] - a["total ms"]);

if (rows.length === 0) {
  console.log("Nothing was timed yet. Use the app during `mask dev`, or run `mask look`.");
} else {
  console.table(Object.fromEntries(rows.map(({ name, ...row }) => [name, row])));
}
