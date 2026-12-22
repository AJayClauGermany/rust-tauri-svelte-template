//! Terminal interface to `app-core`. [`App`] holds the state, [`App::handle`] changes it and
//! [`App::draw`] shows it, so tests need no terminal.

use std::io::{self, IsTerminal as _};

use anyhow::ensure;
use app_core::{GreetError, Greeting};
use ratatui::{
    Frame,
    crossterm::event::{self, Event, KeyCode, KeyModifiers},
    layout::{Constraint, Layout, Position, Rect},
    style::Stylize as _,
    text::Line,
    widgets::{Block, Paragraph, Wrap},
};
use tui_input::{Input, backend::crossterm::EventHandler as _};

/// Shows the interface until the user quits.
pub(crate) fn run() -> anyhow::Result<()> {
    ensure!(
        io::stdout().is_terminal(),
        "the terminal interface needs a terminal"
    );
    ratatui::run(|terminal| {
        let mut app = App::default();
        while !app.should_quit {
            terminal.draw(|frame| app.draw(frame))?;
            app.handle(&event::read()?);
        }
        Ok(())
    })
}

#[derive(Debug, Default)]
struct App {
    name: Input,
    outcome: Option<Result<Greeting, GreetError>>,
    should_quit: bool,
}

impl App {
    fn handle(&mut self, event: &Event) {
        // Windows also reports when a key is released.
        if let Some(key) = event.as_key_press_event() {
            match (key.code, key.modifiers) {
                (KeyCode::Esc, _) | (KeyCode::Char('c'), KeyModifiers::CONTROL) => {
                    self.should_quit = true;
                    return;
                }
                (KeyCode::Enter, _) => {
                    self.outcome =
                        Some(self.name.value().parse().map(|name| app_core::greet(&name)));
                    return;
                }
                _ => {}
            }
        }
        self.name.handle_event(event);
    }

    fn draw(&self, frame: &mut Frame<'_>) {
        let [title, name, outcome, help] = Layout::vertical([
            Constraint::Length(2),
            Constraint::Length(3),
            Constraint::Fill(1),
            Constraint::Length(1),
        ])
        .areas(frame.area());

        frame.render_widget(Line::from("App").bold(), title);
        self.draw_name(frame, name);
        let text = match &self.outcome {
            None => Line::default(),
            Some(Ok(greeting)) => Line::from(greeting.message.as_str()),
            Some(Err(error)) => Line::from(error.to_string()).red(),
        };
        frame.render_widget(Paragraph::new(text).wrap(Wrap { trim: true }), outcome);
        frame.render_widget(Line::from("Enter greet  Esc quit").dim(), help);
    }

    fn draw_name(&self, frame: &mut Frame<'_>, area: Rect) {
        let block = Block::bordered().title("Name");
        let inner = block.inner(area);
        // Long names scroll sideways, leaving a column for the cursor behind the last character.
        let scroll = self
            .name
            .visual_scroll(inner.width.saturating_sub(1).into());
        let column = self.name.visual_cursor().saturating_sub(scroll);

        let text = Paragraph::new(self.name.value())
            .scroll((0, u16::try_from(scroll).unwrap_or(u16::MAX)))
            .block(block);
        frame.render_widget(text, area);
        frame.set_cursor_position(Position {
            x: inner.x.saturating_add(u16::try_from(column).unwrap_or(0)),
            y: inner.y,
        });
    }
}

#[cfg(test)]
mod tests {
    use insta::assert_snapshot;
    use ratatui::{Terminal, backend::TestBackend, crossterm::event::KeyEvent};

    use super::*;

    fn press(app: &mut App, code: KeyCode) {
        app.handle(&Event::Key(KeyEvent::new(code, KeyModifiers::NONE)));
    }

    fn enter(name: &str) -> App {
        let mut app = App::default();
        for character in name.chars() {
            press(&mut app, KeyCode::Char(character));
        }
        press(&mut app, KeyCode::Enter);
        app
    }

    fn screen(app: &App) -> TestBackend {
        let mut terminal = Terminal::new(TestBackend::new(40, 9)).unwrap();
        terminal.draw(|frame| app.draw(frame)).unwrap();
        terminal.backend().clone()
    }

    #[test]
    fn starts_empty() {
        assert_snapshot!(screen(&App::default()));
    }

    #[test]
    fn greets() {
        assert_snapshot!(screen(&enter("Ada")));
    }

    #[test]
    fn explains_what_is_wrong() {
        assert_snapshot!(screen(&enter("")));
    }

    #[test]
    fn keeps_the_end_of_a_long_name_visible() {
        let mut screen = screen(&enter("Pippilotta Viktualia Rullgardina Långstrump"));
        assert_snapshot!(screen);
        // The last column inside the border.
        screen.assert_cursor_position((38, 3));
    }

    #[test]
    fn quits() {
        let mut app = App::default();
        press(&mut app, KeyCode::Char('q'));
        assert!(!app.should_quit);
        press(&mut app, KeyCode::Esc);
        assert!(app.should_quit);
    }
}
