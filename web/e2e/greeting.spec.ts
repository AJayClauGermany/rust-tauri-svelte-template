import { expect, test } from "./test.ts";

test("greets and remembers the name", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Name").fill("Ada");
  await page.getByRole("button", { name: "Greet" }).click();
  await expect(page.getByRole("status")).toHaveText("Hello, Ada!");

  await page.reload();
  await expect(page.getByLabel("Name")).toHaveValue("Ada");
});

test("mocks one part of the platform and keeps the rest", async ({ page }) => {
  await page.goto("/?mock=notifications-blocked");
  await page.getByLabel("Name").fill("Ada");
  await page.getByRole("button", { name: "Greet" }).click();
  await expect(page.getByRole("status")).toHaveText("Hello, Ada!");

  await page.getByRole("button", { name: "Notify me" }).click();
  await expect(page.getByRole("alert")).toHaveText("Notifications are blocked.");
});
