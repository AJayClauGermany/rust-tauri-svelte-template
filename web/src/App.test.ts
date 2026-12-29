import { expect, it } from "@effect/vitest";
import { render, screen } from "@testing-library/svelte";

import { WebPlatform } from "#lib/platform/web/index.ts";
import Root from "#lib/Root.svelte";

import App from "./App.svelte";

it("shows its version", async () => {
  render(Root, { component: App, platform: WebPlatform });
  const version = await screen.findByText(/^Version/u);
  expect(version.textContent).toMatch(/^Version \d+\.\d+\.\d+$/u);
});
