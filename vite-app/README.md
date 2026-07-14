## Features

- ⚡️ [Vite 7](https://vitejs.dev/) - Next generation frontend tooling
- ⚛️ [React 19](https://react.dev/) - Latest version with improved performance
- 🦾 [TypeScript 5.9](https://www.typescriptlang.org/) - Strongly typed JavaScript
- 🎨 [Tailwind CSS v4](https://tailwindcss.com/) - Latest utility-first CSS framework with CSS-based config
- 👑 [Atomic Design organization](https://bradfrost.com/blog/post/atomic-web-design/) - Component architecture
- 🗂 [Path aliases](https://github.com/vitejs/vite/issues/88#issuecomment-762415200) - Clean imports
- 😃 [Hero Icons](https://heroicons.com/) - Beautiful hand-crafted SVG icons
- 🤖 **LLM-ready** - Comprehensive AI assistance docs ([CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md), [BUGBOT.md](BUGBOT.md))
- ☁️ Deploy on Netlify or Vercel, zero-config

### Code Quality

- [ESLint 9](https://eslint.org/) - Find and fix problems in JavaScript/TypeScript
- [Prettier 3](https://prettier.io/) - Opinionated code formatter
- [Commitlint](https://commitlint.js.org/) - Lint commit messages
- [lint-staged](https://github.com/okonet/lint-staged) - Run linters on git staged files

### Dev Tools

- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) - Official React plugin for Vite
- [PostCSS](https://postcss.org/) - Transform CSS with JavaScript
- [Netlify](https://www.netlify.com/) / [Vercel](https://vercel.com/) - Zero-config deployment

## Checklist

When you use this template, try follow the checklist to update your info properly

- [ ] Rename `name` and `author` fields in `package.json`
- [ ] Change the author name in `LICENSE`
- [ ] Change the title in `index.html`
- [ ] Change the favicon in `public`
- [ ] Modify the manifest in `public`
- [ ] Clean up the README's

And, enjoy :)

## Usage

### Development

Just run and visit http://127.0.0.1:3000/

```bash
pnpm dev
```

### Build

To build the App, run

```bash
pnpm build
```

And you will see the generated file in `dist` that ready to be served.

### Testing

Install the project dependencies and the Chromium browser used by Playwright:

```bash
pnpm install
pnpm exec playwright install chromium
```

Run all Playwright end-to-end tests:

```bash
pnpm test:e2e
```

Playwright automatically starts the Vite development server at
`http://127.0.0.1:4173`, runs every test in `e2e/`, and stops the server when
the test run finishes. A successful run reports all discovered tests as
`passed`.

Useful Playwright commands:

```bash
# Show the browser while the tests run
pnpm test:e2e -- --headed

# Open Playwright's interactive UI to watch the browser perform each test
pnpm exec playwright test --ui

# List all discovered Playwright tests
pnpm test:e2e -- --list

# Generate and open an HTML test report
pnpm test:e2e -- --reporter=html
pnpm exec playwright show-report
```

To verify the entire project, including unit tests and code quality checks, run:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

## Deployment

### Deploy on Netlify

Go to [Netlify](https://app.netlify.com/start) and select your repository, `OK` along the way, and your App will be live in a minute.

### Deploy on Vercel

Go to [Vercel](https://vercel.com/new) and select your repository, Vercel will detect Vite automatically and configure the build settings for you. Your App will be live in a minute.

**Note:** Both platforms automatically detect Vite projects and configure:

- **Build Command**: `pnpm build`
- **Output Directory**: `dist`
- **Install Command**: `pnpm install --frozen-lockfile`
