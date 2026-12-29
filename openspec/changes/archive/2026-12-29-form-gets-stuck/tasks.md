# Tasks

## 1. Reproduce

- [x] 1.1 Add a scenario where the backend crashes, and a test that the form can be used again. It fails: the button stays disabled.
- [x] 1.2 Test the form with random actions. It fails after 8 lists of them: the message about notifications stays.
- [x] 1.3 Send random text through the platform contract, to Rust and to storage. It passes in the browser and fails in the desktop app: `unexpected end of hex escape`.

## 2. Fix

- [x] 2.1 Show and log a crash, and let the form be used again. The test from 1.1 passes.
- [x] 2.2 Make "blocked" part of the greeting it belongs to. The test from 1.2 passes.
- [x] 2.3 Replace half an emoji before it goes to Rust. The check from 1.3 passes in the desktop app.

## 3. Verify

- [x] 3.1 The commands from the report pass, and so do all checks and tests
