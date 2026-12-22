import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vite-plus/test";

import { withScenarios } from "../mocks/index.ts";
import { WebPlatform } from "../platform/web/index.ts";
import Harness from "../testing/Harness.svelte";
import Greeter from "./Greeter.svelte";

const renderGreeter = (...mocks: string[]) =>
  render(Harness, { component: Greeter, platform: withScenarios(WebPlatform, mocks) });

beforeEach(() => {
  localStorage.clear();
});

test("shows the greeting and remembers the name", async () => {
  const { unmount } = renderGreeter();
  await userEvent.type(screen.getByLabelText("Name"), "Ada{Enter}");
  expect((await screen.findByRole("status")).textContent).toBe("Hello, Ada!");

  unmount();
  renderGreeter();
  expect(await screen.findByDisplayValue("Ada")).toBeTruthy();
});

test("explains what is wrong with the name", async () => {
  renderGreeter("greet-fails");
  await userEvent.click(screen.getByRole("button", { name: "Greet" }));
  expect((await screen.findByRole("alert")).textContent).toBe(
    "Names can be at most 3 characters long.",
  );
});

test("cannot be submitted twice", async () => {
  renderGreeter("greet-pending");
  const button = screen.getByRole("button", { name: "Greet" });
  await userEvent.click(button);
  expect(button).toHaveProperty("disabled", true);
});

test("says when notifications are blocked", async () => {
  renderGreeter("notifications-blocked");
  await userEvent.type(screen.getByLabelText("Name"), "Ada{Enter}");
  await userEvent.click(await screen.findByRole("button", { name: "Notify me" }));
  expect((await screen.findByRole("alert")).textContent).toBe("Notifications are blocked.");
});
