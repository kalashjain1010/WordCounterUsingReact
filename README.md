# Word Counter

A private, no-sign-up writing tool that counts words and characters as you type, and also checks length limits, reading time, readability and repeated words. Your text never leaves your browser.

**Live demo:** https://regal-profiterole-d32bda.netlify.app/

![Word Counter, light theme](docs/screenshots/after-desktop-light.png)

<p>
  <img src="docs/screenshots/after-desktop-dark.png" alt="Dark theme" width="66%">
  <img src="docs/screenshots/after-mobile-light.png" alt="Mobile layout" width="30%">
</p>

## Features

- **Live stats:**
  - words and characters (with and without spaces; an emoji counts as one character);
  - sentences, paragraphs and average sentence length;
  - reading and speaking time.
- **Limit targets:** X post (280), meta title (60), meta description (160), Instagram caption (2,200), LinkedIn post (3,000), or a custom word or character limit. A progress bar turns amber near the limit and red when you go over.
- **Writing assist:**
  - Flesch reading-ease score with a plain-English label.
  - Sentences over 25 words are flagged; click one to select it in the editor.
  - In Chrome, a **Summarize** button uses the browser's built-in on-device AI (the [Summarizer API](https://developer.chrome.com/docs/ai/summarizer-api)). It's free, needs no key, and the text stays on your machine. The button is hidden in browsers without the API.
- **Top keywords:** your most repeated words, with counts and density. Stop words are ignored.
- **Text tools:** UPPERCASE, lowercase, Title Case, Sentence case, tidy spaces, and join lines. Every tool, including Clear, can be undone.
- **Copy, or download as `.txt`.**
- **Autosave** to `localStorage`, with a "Saved on this device" indicator.
- **Light, dark or system theme.** The choice is saved and applied before first paint, so the page doesn't flash.
- **Accessible:**
  - labelled controls and visible focus rings;
  - live regions for the stats;
  - reduced-motion support;
  - mobile-first layout with no horizontal scrolling.

## Tech stack

- [React 19](https://react.dev/) and [Vite 8](https://vite.dev/)
- Hand-written CSS on custom-property design tokens (`light-dark()` for theming); no UI framework
- Self-hosted [Inter](https://rsms.me/inter/) and [Literata](https://fonts.google.com/specimen/Literata) via Fontsource
- [Vitest](https://vitest.dev/) unit tests for every text helper, and ESLint flat config with the React Hooks rules
- GitHub Actions CI: lint, test and build on every pull request

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/kalashjain1010/WordCounterUsingReact.git
cd WordCounterUsingReact
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests |
| `npm run lint` | Lint with ESLint |

### Project structure

```
src/
  App.jsx                 # layout, tools, copy/download, toasts
  components/             # Editor, Sidebar cards, Summarize, ThemeSwitch, Toast, Icon
  hooks/useDraft.js       # text + undo history + autosave
  hooks/useTheme.js       # light / dark / system theme
  lib/text.js             # counting, readability, keywords and case tools (tested)
  lib/limits.js           # limit presets (tested)
  styles.css              # design tokens and component styles
```

## Deployment

The site is hosted on Netlify. `netlify.toml` sets the build command (`npm run build`) and the publish directory (`dist`).
