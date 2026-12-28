import { expect, test } from "./test.ts";

test("arrives as a finished page", async ({ request }) => {
  const response = await request.get("/");
  expect(await response.text()).toContain("Greet");
});

test("greets through the server", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByLabel("Name").fill("Ada");
  await page.getByRole("button", { name: "Greet" }).click();
  await expect(page.getByRole("status")).toHaveText("Hello, Ada!");
});

test("has no development tools", async ({ page }) => {
  await page.goto("/?mock=greet-fails", { waitUntil: "networkidle" });
  await page.getByLabel("Name").fill("Ada");
  await page.getByRole("button", { name: "Greet" }).click();
  await expect(page.getByRole("status")).toHaveText("Hello, Ada!");
});
