import { configure } from "@testing-library/svelte";
import { vi } from "vite-plus/test";

// The first call to the backend also loads it, which takes longer on a busy computer.
configure({ asyncUtilTimeout: 10_000 });

// Vitest does not serve remote functions, so component tests call what is behind them. The
// end-to-end tests call the real ones.
vi.mock("../platform/web/greet.remote.ts", async () => {
  const { greet } = await import("../server/greeting.ts");
  const { toOutcome } = await import("../server/outcome.ts");
  return { greet: (name: string) => toOutcome(greet(name)) };
});
