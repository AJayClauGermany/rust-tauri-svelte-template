import { expect, it } from "@effect/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { Effect, Schema } from "effect";
import { beforeEach } from "vite-plus/test";

import { withScenarios } from "../mocks/index.ts";
import { WebPlatform } from "../platform/web/index.ts";
import Root from "../Root.svelte";
import Greeter from "./Greeter.svelte";

const renderGreeter = (...mocks: string[]) =>
  render(Root, { component: Greeter, platform: withScenarios(WebPlatform, mocks) });

const click = async (name: string) => {
  await userEvent.click(await screen.findByRole("button", { name }));
};

beforeEach(() => {
  localStorage.clear();
});

// What people see, or hear from a screen reader, in each state. After an intended change, run
// `pnpm --filter web test -u` and review the difference.

it("shows the greeting and remembers the name", async () => {
  const { container, unmount } = renderGreeter();
  await userEvent.type(screen.getByLabelText("Name"), "Ada{Enter}");
  await screen.findByRole("status");
  expect(container).toMatchAriaInlineSnapshot(`
    - text: Name
    - textbox "Name": Ada
    - button "Greet"
    - status: Hello, Ada!
    - button "Notify me"
  `);

  unmount();
  renderGreeter();
  expect(await screen.findByDisplayValue("Ada")).toBeTruthy();
});

it("cannot be submitted twice", async () => {
  const { container } = renderGreeter("greet-pending");
  await click("Greet");
  expect(container).toMatchAriaInlineSnapshot(`
    - text: Name
    - textbox "Name"
    - button "Greet" [disabled]
  `);
});

it("explains what is wrong with the name", async () => {
  const { container } = renderGreeter("greet-fails");
  await click("Greet");
  await screen.findByRole("alert");
  expect(container).toMatchAriaInlineSnapshot(`
    - text: Name
    - textbox "Name"
    - button "Greet"
    - alert: Names can be at most 3 characters long.
  `);
});

it("can be used again after a crash", async () => {
  const { container } = renderGreeter("greet-crashes");
  await click("Greet");
  await screen.findByRole("alert");
  expect(container).toMatchAriaInlineSnapshot(`
    - text: Name
    - textbox "Name"
    - button "Greet"
    - alert: Something went wrong. Please try again.
  `);
});

it("says when notifications are blocked", async () => {
  const { container } = renderGreeter("notifications-blocked");
  await userEvent.type(screen.getByLabelText("Name"), "Ada{Enter}");
  await click("Notify me");
  await screen.findByRole("alert");
  expect(container).toMatchAriaInlineSnapshot(`
    - text: Name
    - textbox "Name": Ada
    - button "Greet"
    - status: Hello, Ada!
    - button "Notify me"
    - alert: Notifications are blocked.
  `);
});

const Action = Schema.Literals(["type", "clear", "greet", "notify"]);

/** What should be on the page after an action, given what was there before. */
const next = (action: typeof Action.Type, name: string, shown: readonly string[]) => {
  switch (action) {
    case "greet": {
      return name === "" ? ["Please enter a name."] : [`Hello, ${name}!`];
    }
    case "notify": {
      return [...shown.slice(0, 1), "Notifications are blocked."];
    }
    case "type":
    case "clear": {
      return shown;
    }
  }
};

// "Notifications are blocked." used to stay when someone else was greeted. It takes several actions
// in the right order to see that, so short lists rarely find such a mistake.
it.live.prop(
  "only shows what the last actions led to",
  [Schema.Array(Action).check(Schema.isMinLength(12), Schema.isMaxLength(12))],
  ([actions]) =>
    Effect.promise(async () => {
      cleanup();
      localStorage.clear();
      renderGreeter("notifications-blocked");
      const input = screen.getByLabelText<HTMLInputElement>("Name");
      const perform = {
        type: () => userEvent.type(input, "a"),
        clear: () => userEvent.clear(input),
        greet: () => click("Greet"),
        notify: () => click("Notify me"),
      };
      let shown: readonly string[] = [];
      for (const action of actions) {
        if (action === "notify" && screen.queryByRole("status") === null) {
          continue;
        }
        // oxlint-disable-next-line no-await-in-loop -- people do one thing after the other
        await perform[action]();
        shown = next(action, input.value, shown);
        const expected = shown;
        // oxlint-disable-next-line no-await-in-loop -- as above
        await waitFor(
          () => {
            const messages = [
              ...screen.queryAllByRole("status"),
              ...screen.queryAllByRole("alert"),
            ];
            expect(messages.map(({ textContent }) => textContent)).toEqual(expected);
          },
          { timeout: 1000 },
        );
      }
    }),
  { arbitrary: { runs: 50 }, timeout: 60_000 },
);
