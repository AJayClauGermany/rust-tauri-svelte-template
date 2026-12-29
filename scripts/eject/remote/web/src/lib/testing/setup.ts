import { configure } from "@testing-library/svelte";
import { vi } from "vite-plus/test";

// The first call to the backend also loads it, which takes longer on a busy computer.
configure({ asyncUtilTimeout: 10_000 });

// Vitest does not serve remote functions, so component tests call what is behind them. The
// end-to-end tests call the real ones.
vi.mock("../platform/web/backend.remote.ts", async () => {
  const { about } = await import("../server/about.ts");
  const { greet } = await import("../server/greeting.ts"); // #example
  const { toOutcome } = await import("../server/outcome.ts"); // #example
  return {
    about: () => Promise.resolve(about()),
    greet: (name: string) => toOutcome(greet(name)), // #example
  };
});
