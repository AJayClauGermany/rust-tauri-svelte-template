# Report

## What is wrong

The example form shows the wrong thing in two situations, on every platform and since it exists:

- If the backend crashes, "Greet" stays disabled until the page is loaded again. Nothing says that something went wrong.
- After "Notifications are blocked.", greeting someone else keeps that message, although nobody asked for a notification yet.

The desktop app can also be made to crash that way. Half of an emoji, which JavaScript allows in text, does not reach Rust.

## Expected

Not specified. A crash should be reported, and the form should work again. A message should belong to the greeting above it. Text should reach Rust on the desktop as it does in browsers, which replace half an emoji with "�".

## Reproduce

These tests were written for it. Before the fix, two of them fail:

```bash
pnpm --filter web test Greeter
```

```text
× can be used again after a crash
× only shows what the last actions led to
```

For the desktop app, `mask e2e desktop` prints `FAILED: carries any text`.
