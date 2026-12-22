import { expect, test } from "@playwright/test";

// Uses the plain `test`: the browser logs the failed request that the contract makes on purpose.
test("the web platform fulfils the contract", async ({ page }) => {
  await page.goto("/dev/contract");
  const results = page.getByTestId("results").getByRole("listitem");
  await expect(results.first()).toBeVisible({ timeout: 20_000 });
  expect(await results.filter({ hasNotText: "ok:" }).allTextContents()).toEqual([]);
});
