# Word Counter

A small React app that counts the words and characters in a block of text as you type.

**Live demo:** https://regal-profiterole-d32bda.netlify.app/

## Features

- Live word and character count. Words are split on any whitespace (spaces, tabs, newlines), so extra spacing doesn't skew the count.
- Convert text to uppercase or lowercase
- Clear the text box in one click
- Dark mode toggle that is remembered between visits
- Responsive layout that works on mobile

## Tech stack

- [React 18](https://react.dev/)
- [Vite](https://vite.dev/) for the dev server and production build
- [Bootstrap 5](https://getbootstrap.com/) (CSS only) for styling and the dark theme
- [Vitest](https://vitest.dev/) for unit tests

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

## Deployment

The site is hosted on Netlify. `netlify.toml` sets the build command (`npm run build`) and the publish directory (`dist`).
