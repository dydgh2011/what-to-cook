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
> The app runs locally. Its interface and dish suggestions are currently in Korean. You can explore the home, about, and sign-in pages without API keys. Live recipe search requires access to both providers listed [below](#configuration).

## Quickstart

Install [Node.js 22](https://nodejs.org/en/download) and [Docker with Compose](https://docs.docker.com/compose/install/). Start Docker, then run the following from a terminal.

```sh
git clone https://github.com/dydgh2011/what-to-cook.git
cd what-to-cook
node scripts/init-local.cjs
docker compose --env-file .development.env -f docker-compose.dev.yml up --build --wait
```

Open **[localhost:3000](http://localhost:3000/)**. The setup script creates a local database password and signing secrets in `.development.env`. It leaves an existing file untouched.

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

```mermaid
flowchart LR
    A[Ingredients] --> B[OpenAI]
    B --> C[One dish name]
    C --> D[Google Custom Search]
    D --> E[Recipe links]
```

1. The [search form](views/pages/index.ejs) accepts up to 50 characters and sends a public `GET /search` request.
2. The [search service](src/routes/search/search.service.ts) asks GPT-4 for one Korean dish name. If the model returns `ERROR`, the service skips the web search.
3. Google Custom Search looks up recipes for that dish. Each [result card](views/components/recipe-container.ejs) links to its source and shows the page title, publisher domain, and a thumbnail when available.

The two steps keep recipe links traceable to their publishers. Suggested dishes can use a subset of the ingredients, and individual recipes may call for extras.

## Configuration

Edit `.development.env` using [the example file](.development.env.example) as a reference. Rerun the Compose startup command after changing settings. Keep real credentials out of Git.

| Feature | Settings |
| --- | --- |
| Dish suggestions | `OPENAI_API_KEY` with access to the configured model |
| Recipe links | `GOOGLE_SEARCH_API_KEY` and `GOOGLE_SEARCH_ENGINE_ID` |
| Email verification and password reset | `MAIL_USER`, `MAIL_PASS`, and `SUPPORT_EMAIL` for the Gmail SMTP integration |
| Social sign-in | Provider credentials for Google, Facebook, or Twitter |
| Local API documentation | Set both `API_DOCS_USER` and `API_DOCS_PASSWORD`, then open [Swagger UI](http://localhost:3000/api) |

> [Google Custom Search JSON API](https://developers.google.com/custom-search/v1/overview) is closed to new customers. Google lists January 1, 2027 as the transition deadline for existing customers. This limits live search for new installations.

## Code guide

NestJS serves the EJS views and JSON endpoints from one application. TypeORM maps users, posts, comments, and notifications to PostgreSQL. The Compose stack stores uploaded images in a separate volume.

| Area | Where to start |
| --- | --- |
| Search | [Controller](src/routes/search/search.controller.ts) · [Provider calls](src/routes/search/search.service.ts) · [Results page](views/pages/result.ejs) |
| Accounts | [Passport strategies and JWTs](src/auth) · [Email flows](src/mail) |
| Community | [Posts, comments, and likes](src/routes/board) · [Profiles](src/routes/user) · [Notifications](src/routes/notification) |
| Persistence | [TypeORM entities](src/entities) · [Database configuration](src/app.module.ts) |
| Runtime | [Multi-stage Dockerfile](Dockerfile) · [Development services](docker-compose.dev.yml) |

## Testing

With the app running on the default port, run

```sh
node --test test/pages.smoke.cjs
```

The checks request `/`, `/about`, and `/sign` and verify the rendered HTML. If you changed ports, set `PORT` in the test shell as well.

[GitHub Actions](.github/workflows/ci.yml) builds the image, starts both services, and checks the pages, database schema, and container isolation. It runs without external API keys and does not deploy the app. The legacy Jest suite is separate and currently fails.

## License

[MIT](LICENSE) © Yongho Nam.
