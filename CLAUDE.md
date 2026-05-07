# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development

No build step — this is a static HTML/CSS/JS site. Open any `.html` file directly in a browser or use VS Code's Live Server extension. The site deploys to Netlify (see `_redirects`).

To preview locally with a simple server:
```bash
python3 -m http.server 8080
# or
npx serve .
```

## Architecture

The project is a pre-launch marketing/waitlist landing page for **Turmak.uz** — a barbershop booking and CRM platform targeting Uzbekistan. There is no framework, bundler, or package manager.

### Pages
- `index.html` — main landing page (primary entry point)
- `men.html` / `women.html` — gender-specific audience landing pages sharing the same `style.css`
- `survey.html` — user feedback survey
- `_redirects` — Netlify rewrite rule for `/invitation/:name`

### JS split across two files
- **`script.js`** — loaded by all pages. Contains: i18n translations (uz/ru/en), theme toggle (dark/light persisted to `localStorage`), navbar scroll behavior, counter animations, scroll-triggered animations via `IntersectionObserver`, interactive booking widget, custom cursor, mobile menu, waitlist form submit (sends to Telegram Bot API), confetti burst on waitlist success.
- **`waitlist.js`** — a self-contained IIFE used by older/alternate waitlist form variants (`#waitlistForm`). Handles phone formatting (+998 UZ format), type toggle (client/barber/shop), validation, `localStorage` persistence of submission, and share button. The submit is currently a **stub** (setTimeout mock) — see the TODO comment at line 107 for the real API call pattern.

### i18n pattern
All user-visible strings are in the `translations` object at the top of `script.js` (uz/ru/en). HTML elements use `data-i18n="key"` for innerHTML and `data-i18n-ph="key"` for placeholders. `setLanguage(lang)` iterates these on every language switch. Default language is `uz`.

### CSS theming
`style.css` uses CSS custom properties for all colors. Two themes are defined via `[data-theme="dark"]` and `[data-theme="light"]` selectors on `<html>`. Gold (`--primary: #d2a84e`) is the brand accent.

### Animation system
Scroll animations use `data-anim` attributes (`fade-up`, `stagger-up`, `stagger-scale`). `IntersectionObserver` in `script.js` adds the `animated` class when elements enter the viewport. Staggered children get a `--i` CSS variable for delay calculations.

### Waitlist submission
The active form in `index.html` (`#wlSubmitBtn`, `submitWaitlist()` in `script.js`) POSTs directly to the Telegram Bot API to notify the team. The bot token and chat ID are hardcoded in `script.js:658`. The older `waitlist.js` IIFE targets a separate `#waitlistForm` element and is a mock stub pending a real API.
