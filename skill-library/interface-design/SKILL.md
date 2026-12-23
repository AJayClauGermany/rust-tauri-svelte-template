---
name: interface-design
description: Gives an interface a look that belongs to its subject. Use when designing a new page or component, or when an existing one looks generic.
license: Apache-2.0
metadata:
  adapted-from: https://github.com/anthropics/skills (frontend-design), shortened and changed for this repository
---

# Interface design

Generated interfaces look alike because every choice is the usual one. Choose on purpose.

## Plan

1. Name the subject, who uses it and the one thing this page is for. If the user has not said, propose it. Their own words about the look always win.
2. Write a short plan before any code:
   - **Colour**: four to six values. Put them in `web/src/app.css` as tokens, for light and dark, and use only the tokens.
   - **Type**: one or two typefaces, and a scale with clear steps.
   - **Layout**: a sketch in text. What is seen first, and what is aligned with what?
   - **One idea**: the single thing that people will remember. Everything else stays quiet.
3. Compare the plan with what you would have made for any other app. Change what is the same.

Signs of a default instead of a choice: everything in identical rounded cards with a soft shadow, a small label in capitals above each heading, gradients as decoration, numbers on things that are not steps, everything fading in on scroll, and one word of a headline in another colour.

## Build

- Structure carries information. A line, a box or a number has to mean something.
- Move something only to answer an action or to direct attention once. Respect `prefers-reduced-motion`.
- Words are part of the design. A button says what happens: "Save changes", and then "Changes saved". An error says what went wrong and what to do. An empty page invites the first action.
- It works on a phone and with only a keyboard, focus is visible, and contrast is sufficient.

## Check

Run `mask look "/path"` and look at every screenshot: desktop and phone, light and dark. Use `?mock=` for errors and empty states. Try long names, and no data. Then remove one decoration.
