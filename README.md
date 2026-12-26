# coffee-pos-vue

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Customize configuration

See [Vite Configuration Reference](https://vitejs.dev/config/).

## Project Setup

```sh
npm install
```

### Connect to the back end

Inventory and orders are stored by [coffee-pos](https://github.com/Eggisgood69/coffee-pos). Start it on `http://localhost:8081` first; `npm run dev` proxies `/api` to it. Log in with its `POS_API_USERNAME` and `POS_API_PASSWORD`.

When the back end is on another domain (for example a Vercel deployment):

1. Set `VITE_API_BASE_URL` to its HTTPS URL when building the front end.
2. Set `POS_CORS_ALLOWED_ORIGINS` on the back end to the origin of the front end.

Every `VITE_` variable ends up in files that anyone can read in the browser. Never put the password there.

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

The tests place real orders, so run them against a back end with a disposable database. Pass its password as `POS_API_PASSWORD`.

```sh
# Install browsers for the first run
npx playwright install

# When testing on CI, must build the project first
npm run build

# Runs the end-to-end tests
npm run test:e2e
# Runs the tests only on Chromium
npm run test:e2e -- --project=chromium
# Runs the tests of a specific file
npm run test:e2e -- tests/example.spec.ts
# Runs the tests in debug mode
npm run test:e2e -- --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
