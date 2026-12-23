# greeting Specification

## Purpose

Greets a person by name, the same way on every platform. This is the example feature of the template: replace it together with its code.

## Requirements

### Requirement: Greet by name

The app SHALL greet a person by the name they enter, without the spaces around it.

#### Scenario: A name

- **WHEN** someone asks to greet "Ada"
- **THEN** the greeting is "Hello, Ada!"

#### Scenario: Spaces around a name

- **WHEN** someone asks to greet " Ada "
- **THEN** the greeting is "Hello, Ada!"

### Requirement: Explain rejected names

The app SHALL reject a name that is blank or longer than 50 characters, and say which of the two it is.

#### Scenario: Nothing but spaces

- **WHEN** someone asks to greet " "
- **THEN** the app says that the name must not be empty

#### Scenario: Characters, not bytes

- **WHEN** someone asks to greet a name of 50 times "é"
- **THEN** the app greets it

#### Scenario: Too long

- **WHEN** someone asks to greet a name of 51 characters
- **THEN** the app says that the name must be at most 50 characters
