<p align="center">
  <img src="docs/images/what-to-cook.png" alt="What to Cook" width="100%">
</p>

<p align="center">
  <strong>Start with the ingredients you have. Find a dish and recipes to make it.</strong>
</p>

<p align="center">
  <a href="https://github.com/dydgh2011/what-to-cook/actions/workflows/ci.yml"><img src="https://github.com/dydgh2011/what-to-cook/actions/workflows/ci.yml/badge.svg?branch=main" alt="Container checks on main"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-347352" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#quickstart">Quickstart</a> ·
  <a href="#how-search-works">How search works</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#code-guide">Code guide</a> ·
  <a href="#testing">Testing</a>
</p>

**What to Cook** is a recipe discovery app built with TypeScript and NestJS. Enter a short list of ingredients and the app suggests one dish, then finds published recipes for it. You can compare sources, open the original instructions, and share what you cooked in the community.

For example, `eggs, leftover rice, scallions` might lead to **egg fried rice**. The model picks the dish. The recipe authors provide the cooking instructions.

> [!NOTE]
> The app runs locally and starts in demo mode, which needs no API keys. Demo results are a few hand-picked samples and are labeled as samples on the page. [Live search](#live-search) requires access to both providers.

<table>
  <tr>
    <td width="50%"><img src="docs/images/screenshot-home.png" alt="Home page with eggs, leftover rice and scallions typed in"></td>
    <td width="50%"><img src="docs/images/screenshot-results.png" alt="Results page suggesting egg fried rice, with links to three recipe sites"></td>
  </tr>
  <tr>
    <td align="center">Type in what you have</td>
    <td align="center">Get one dish and recipes for it (demo mode sample)</td>
  </tr>
</table>

<p align="center">
  <img src="docs/images/screenshot-community.png" alt="Community page with eight illustrated recipe posts" width="100%">
  <br>
  Share what you cooked (example accounts and posts)
</p>

## Quickstart

Install [Node.js 22](https://nodejs.org/en/download) and [Docker with Compose](https://docs.docker.com/compose/install/). Start Docker, then run the following from a terminal.

```sh
git clone https://github.com/dydgh2011/what-to-cook.git
cd what-to-cook
node scripts/init-local.cjs
docker compose --env-file .development.env -f docker-compose.dev.yml up --build --wait
```

Open **[localhost:3000](http://localhost:3000/)** and search for `eggs, leftover rice, scallions`. The setup script creates a local database password and signing secrets in `.development.env`. It leaves an existing file untouched.

The web server listens on the host's loopback interface. PostgreSQL 16 stays on the Compose network. The development stack synchronizes the schema on startup, so use a dedicated development database.

<details>
<summary>Change the port or stop the app</summary>

If port 3000 is busy, change both `PORT` and `BASE_URL` in `.development.env`, for example to `3100` and `http://localhost:3100/`. Keep the trailing slash. Run the Compose startup command again.

To stop the app and keep the database and uploads in their named volumes, run

```sh
docker compose --env-file .development.env -f docker-compose.dev.yml down
```

</details>

## How search works

This is the live search path. Demo mode uses the same steps with [sample dishes](src/routes/search/providers/sample-dishes.ts) in place of both providers.

```mermaid
flowchart LR
    A[Ingredients] --> B[OpenAI]
    B --> C[One dish name]
    C --> D[Google Custom Search]
    D --> E[Recipe links]
```

1. The [search form](views/pages/index.ejs) accepts up to 50 characters, in any language, and sends a public `GET /search` request.
2. The [search service](src/routes/search/search.service.ts) asks GPT-4 for one English dish name. If nothing fits the ingredients, the service skips the web search.
3. Google Custom Search looks up English-language recipes for that dish. Each [result card](views/components/recipe-container.ejs) links to its source and shows the page title, publisher domain, and a thumbnail when available.

If a live provider fails, the page says so. It never swaps in samples.

The two steps keep recipe links traceable to their publishers. Suggested dishes can use a subset of the ingredients, and individual recipes may call for extras.

## Configuration

Edit `.development.env` using [the example file](.development.env.example) as a reference. Rerun the Compose startup command after changing settings. Keep real credentials out of Git.

| Feature | Settings |
| --- | --- |
| Search mode | `SEARCH_MODE` is `sample` by default. Set it to `live` to use the providers in the next two rows |
| Dish suggestions | `OPENAI_API_KEY` with access to the configured model |
| Recipe links | `GOOGLE_SEARCH_API_KEY` and `GOOGLE_SEARCH_ENGINE_ID` |
| Email verification and password reset | `MAIL_USER`, `MAIL_PASS`, and `SUPPORT_EMAIL` for the Gmail SMTP integration |
| Social sign-in | Provider credentials for Google, Facebook, or Twitter |
| Local API documentation | Set both `API_DOCS_USER` and `API_DOCS_PASSWORD`, then open [Swagger UI](http://localhost:3000/api) |

### Live search

Set `SEARCH_MODE=live` together with the OpenAI and Google settings above. The app stops at startup with a clear message if one of them is missing. The provider code is covered by tests with mocked responses. It has not been verified against the live services since the switch to English.

> [Google Custom Search JSON API](https://developers.google.com/custom-search/v1/overview) is closed to new customers. Google lists January 1, 2027 as the transition deadline for existing customers. This limits live search for new installations.

## Code guide

NestJS serves the EJS views and JSON endpoints from one application. TypeORM maps users, posts, comments, and notifications to PostgreSQL. The Compose stack stores uploaded images in a separate volume.

| Area | Where to start |
| --- | --- |
| Search | [Controller](src/routes/search/search.controller.ts) · [Providers](src/routes/search/providers) · [Results page](views/pages/result.ejs) |
| Accounts | [Passport strategies and JWTs](src/auth) · [Email flows](src/mail) |
| Community | [Posts, comments, and likes](src/routes/board) · [Profiles](src/routes/user) · [Notifications](src/routes/notification) |
| Persistence | [TypeORM entities](src/entities) · [Database configuration](src/app.module.ts) |
| Runtime | [Multi-stage Dockerfile](Dockerfile) · [Development services](docker-compose.dev.yml) |

## Testing

With the app running on the default port, run

```sh
node --test test/pages.smoke.cjs
```

The checks verify that the public pages render in English, that invalid searches are rejected, that account pages report success only when the request succeeded, and that a demo search returns labeled samples. The demo search is skipped when the server uses live search. If you changed ports, set `PORT` in the test shell as well.

The search, account-privacy, password-reset and file-access unit tests use mocked dependencies. After `yarn install`, run

```sh
yarn test src/routes/search src/routes/common src/routes/user/test/get-user src/auth/password-reset
```

[GitHub Actions](.github/workflows/ci.yml) builds the image, starts both services, and checks the pages, database schema, and container isolation. It runs without external API keys and does not deploy the app. It does not run Jest. The other Jest suites are older and currently fail.

## License

[MIT](LICENSE) © Yongho Nam.
