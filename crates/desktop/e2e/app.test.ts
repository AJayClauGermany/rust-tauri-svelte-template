import process from "node:process";

import { beforeAll, describe, expect, test } from "vite-plus/test";

import { setUp, unavailable, withApp } from "./driver.ts";

// CI has to run these, so there a missing requirement is a failure.
if (unavailable !== undefined && process.env["CI"] !== undefined) {
  throw new Error(`Cannot run the desktop tests: ${unavailable}`);
}

describe.skipIf(unavailable !== undefined)(`desktop app (${unavailable ?? "available"})`, () => {
  beforeAll(setUp);

  test("fulfils the platform contract", async () => {
    const results = await withApp(async ({ open, evaluate }) => {
      await open("/dev/contract");
      return evaluate(`
        const items = document.querySelectorAll("[data-testid=results] li");
        return items.length > 0 ? [...items].map((item) => item.textContent.trim()) : null;
      `);
    });
    expect(results).not.toEqual([]);
    expect(results).toEqual((results as string[]).filter((result) => result.startsWith("ok:")));
  });

  // #region example
  test("keeps data after a restart", async () => {
    await withApp(async ({ evaluate }) => {
      await evaluate(`
        const input = document.querySelector("input");
        if (!input) return null;
        input.value = "Ada";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        document.querySelector("form").requestSubmit();
        return true;
      `);
      expect(await evaluate(`return document.querySelector("[role=status]")?.textContent`)).toBe(
        "Hello, Ada!",
      );
    });
    await withApp(async ({ evaluate }) => {
      expect(await evaluate(`return document.querySelector("input")?.value || null`)).toBe("Ada");
    });
  });
  // #endregion example
});
