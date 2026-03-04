# GEMINI.md

This file provides a comprehensive overview of the `kadoya-checkin-line-notification` project, designed to assist Gemini in understanding the project's structure, purpose, and development conventions.

## Project Overview

This is a Cloudflare Worker project developed in TypeScript. The primary goal of this project appears to be sending LINE notifications when a form on Tally.so is submitted. It would handle the webhook from tally and send a new message as a bot via LINE. The main application logic is located in `src/index.ts`.

The project is configured to be deployed on Cloudflare's serverless platform, as indicated by the `wrangler.jsonc` configuration file. It uses `bun` for package management.

For example webhook payload, check `src/example-payload.json` which has the shape of the JSON that we will receive on webhook.

How the flow works is [wbhook received] => [check the signature] => [parse JSON and formulate a message] => [Send request to LINE API to send a message]

### Key Technologies

- **Runtime:** Cloudflare Workers
- **Language:** TypeScript
- **Package Manager:** bun
- **Testing:** Vitest with `@cloudflare/vitest-pool-workers` for integration testing.
- **Deployment:** Cloudflare Wrangler

## Building and Running

The following scripts are defined in `package.json` for managing the application:

- **Development:** To start the local development server, run:
  ```bash
  bun run dev
  ```
  or
  ```bash
  bun start
  ```
- **Testing:** To run the test suite, use:
  ```bash
  bun test
  ```
- **Deployment:** To deploy the worker to Cloudflare, use:
  ```bash
  bun run deploy
  ```

## Development Conventions

### Source Code

- The main application source code is located in `src/index.ts`.
- The application's entry point is defined in `wrangler.jsonc` as `src/index.ts`.
- TypeScript is configured with strict type checking (`"strict": true` in `tsconfig.json`).

### Testing

- Tests are located in the `test/` directory.
- The project uses `vitest` for both unit and integration tests.
- The test configuration `vitest.config.mts` is set up to use Cloudflare Workers for a realistic test environment.
- Tests include both unit-style tests (mocking requests) and integration-style tests (using `SELF.fetch`).

### Dependencies

- Project dependencies are managed in `package.json`.
- `wrangler` is the primary tool for developing and deploying the Cloudflare Worker.
- There are some unusual dependencies like `node-addon-api` and `node-gyp`, which might be worth investigating if they are actually needed.
