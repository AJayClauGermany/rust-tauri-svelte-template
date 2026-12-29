import { expect, test } from "./test.ts";

test("arrives as a finished page", async ({ request }) => {
  const response = await request.get("/");
  expect(await response.text()).toContain("<h1");
});

test("reaches the server", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/^Version \d/u)).toBeVisible();
});

// During development, the name of a mock that does not exist is an error.
test("has no development tools", async ({ page }) => {
  await page.goto("/?mock=unknown");
  await expect(page.getByText(/^Version \d/u)).toBeVisible();
});
