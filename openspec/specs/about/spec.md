# about Specification

## Purpose

Says which version of the app someone is using, for example to report a problem. It is also the smallest thing that goes through every part of the app.

## Requirements

### Requirement: Show the version

The app SHALL say its version, the same way everywhere it runs.

#### Scenario: In a window or a browser

- **WHEN** someone opens version 0.1.0 of the app
- **THEN** it shows "Version 0.1.0"

#### Scenario: On the command line

- **WHEN** someone runs the `about` command of version 0.1.0
- **THEN** it prints "0.1.0"
