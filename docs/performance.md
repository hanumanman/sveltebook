# Performance checks

Blackbook uses Lighthouse CI to track Core Web Vitals on the key reader routes.

## What runs in CI

The workflow file is stored at `docs/lighthouse-workflow.yml`.
Move it to `.github/workflows/lighthouse.yml` to run it on GitHub Actions.
The push token for this change lacked the `workflow` scope, so GitHub rejected the active path.
The configuration is in `lighthouserc.cjs`.

The audit collects three runs per route with mobile emulation.
The default routes are:

- `/`: catalog and client-side search
- `/1`: novel detail page
- `/1/1`: chapter reader

Each route has these warning-level budgets:

| Metric or category              | Budget  |
| ------------------------------- | ------- |
| Performance score               | 80      |
| Accessibility score             | 90      |
| Best practices score            | 90      |
| SEO score                       | 90      |
| Largest Contentful Paint        | 2500 ms |
| Cumulative Layout Shift         | 0.1     |
| Total Blocking Time (INP proxy) | 200 ms  |

All assertions use `warn` severity. Warnings appear in the job log but do not fail the pull request.
Lighthouse reports are saved as the `lighthouse-reports` workflow artifact for 14 days.

## Required secrets

Set these repository secrets for local preview audits:

- `DATABASE_URL`
- `DATABASE_AUTH_TOKEN`

If either secret is missing, the workflow skips the audit and writes a notice.
Fork pull requests do not receive repository secrets, so they skip the audit.
Optional secrets `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` override the CI placeholders.
Do not commit secrets to the repository.

The sample routes `/1` and `/1/1` assume that the database contains novel `1` and chapter `1`.
If your data uses other IDs, change the routes input on manual dispatch or set `LHCI_ROUTES`.

## Run against a deployed URL

1. Open the repository **Actions** tab.
2. Select **Lighthouse CI** and click **Run workflow**.
3. Set the `url` input to the deployment base URL, for example `https://blackbook.example.com`.
4. Optionally set the `routes` input to a comma-separated list of route paths.
5. Click **Run workflow**.

The workflow does not build the app when you set the `url` input. It audits the deployed URL directly.

## Run locally

Build the app and start the local preview audit:

```sh
bun run build
bun run perf:ci
```

This command starts `bun run preview --port 4173 --host 127.0.0.1` automatically.
The preview server uses the variables in your local `.env` file.

To audit an already running server, set `LHCI_BASE_URL`:

```sh
bun run dev
LHCI_BASE_URL=http://localhost:5173 bun run perf:ci
```

To audit a different route set, set `LHCI_ROUTES`:

```sh
LHCI_BASE_URL=http://localhost:5173 LHCI_ROUTES="/,/1,/1/1" bun run perf:ci
```

Lighthouse CI writes generated files to `.lighthouseci/`.
Delete this folder after local runs before you run `bun run lint` or commit changes.

## Manual profiling with Chrome DevTools

For deeper investigation, use Chrome DevTools or the Chrome DevTools MCP server:

1. Open the route in Chrome with mobile emulation enabled.
2. Open the **Lighthouse** panel and select Performance, Accessibility, Best Practices, and SEO.
3. Run the audit and inspect the LCP element, layout shifts, and long main-thread tasks.
4. Use the **Performance** panel to record interactions and check INP for search, navigation, and settings controls.
5. Compare results with the CI budgets in the table above.
