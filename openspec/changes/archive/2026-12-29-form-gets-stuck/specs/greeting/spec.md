## ADDED Requirements

### Requirement: Survive a crash

The app SHALL say so when greeting someone fails because of a bug, and SHALL let people try again.

#### Scenario: The backend crashes

- **WHEN** someone asks to greet "Ada" and the backend crashes
- **THEN** the app says "Something went wrong. Please try again."
- **AND** the button to greet can be used again

#### Scenario: Half an emoji

- **WHEN** someone asks to greet "Ada" followed by half an emoji, on any platform
- **THEN** the app greets them, with "�" in its place

### Requirement: Say when notifications are blocked

The app SHALL say that notifications are blocked only below the greeting that someone asked to be notified about.

#### Scenario: Blocked

- **WHEN** someone asks for a notification about "Hello, Ada!" and notifications are blocked
- **THEN** the app says "Notifications are blocked."

#### Scenario: Someone else

- **WHEN** they then greet "Grace"
- **THEN** the app shows "Hello, Grace!" and nothing about notifications
