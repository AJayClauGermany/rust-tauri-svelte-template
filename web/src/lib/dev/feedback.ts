import { Exit, Layer, Logger, Schema, Tracer } from "effect";

import type { PlatformLayer } from "../platform/platform.ts";

/** How long one operation took. Never what it was called with, which may be private. */
export const Timing = Schema.Struct({
  name: Schema.String,
  ms: Schema.Finite,
  ok: Schema.Boolean,
});

/** Tells the development server how long it took, see `scripts/timings.ts`. */
class TimedSpan extends Tracer.NativeSpan {
  override end(endTime: bigint, exit: Exit.Exit<unknown, unknown>) {
    super.end(endTime, exit);
    const host = this.attributes.get("server.address");
    const timing: typeof Timing.Type = {
      name: typeof host === "string" ? `${this.name} ${host}` : this.name,
      ms: Number(endTime - this.status.startTime) / 1e6,
      ok: Exit.isSuccess(exit),
    };
    import.meta.hot?.send("app:timing", timing);
  }
}

const Timings = Layer.succeed(
  Tracer.Tracer,
  Tracer.make({ span: (options) => new TimedSpan(options) }),
);

/**
 * Effect logs everything with `console.log`, but the development server only passes warnings and
 * errors on to the terminal. This gives each message the level it was logged with.
 */
const Levels = Logger.layer([Logger.withLeveledConsole(Logger.formatLogFmt), Logger.tracerLogger]);

/** Makes what happens in the app visible outside of it, during development. */
export const withFeedback = (platform: PlatformLayer): PlatformLayer =>
  platform.pipe(Layer.provideMerge(Layer.merge(Timings, Levels)));
