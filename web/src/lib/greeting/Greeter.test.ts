import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vite-plus/test";

import { BrowserBackend } from "../backend/browser.ts";
import Harness from "../testing/Harness.svelte";
import Greeter from "./Greeter.svelte";

beforeEach(() => {
  render(Harness, { component: Greeter, layer: BrowserBackend });
});

test("shows the greeting", async () => {
  await userEvent.type(screen.getByLabelText("Name"), "Ada{Enter}");
  expect((await screen.findByRole("status")).textContent).toBe("Hello, Ada!");
});

test("explains what is wrong with the name", async () => {
  await userEvent.click(screen.getByRole("button", { name: "Greet" }));
  expect((await screen.findByRole("alert")).textContent).toBe("Please enter a name.");
});
