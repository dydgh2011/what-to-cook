# What to Cook · 오늘 뭐 해 먹지?

Enter ingredients you have at home to get a Korean dish suggestion and links to recipes. You can also share posts and comments with other cooks.

The original AWS deployment has been retired. This repository runs locally. GitHub Actions builds a container and runs smoke tests without deploying or publishing an image.

## Run locally

Install Node.js 22 and Docker with Compose v2 or later. From the project root, run

```sh
node scripts/init-local.cjs
docker compose --env-file .development.env -f docker-compose.dev.yml up --build --wait
```

Open [the home page](http://localhost:3000/). The script generates a database password and signing secrets in an ignored file. It preserves existing settings. If port 3000 is in use, change both `PORT` and `BASE_URL` in that file. Keep the trailing slash in `BASE_URL`.

Compose binds the web server to loopback and keeps PostgreSQL on its internal network. It synchronizes the schema on startup in the dedicated development database. Use disposable development data. Keep production credentials out of this setup.

Run the page checks and stop the stack with

```sh
node --test test/pages.smoke.cjs
docker compose --env-file .development.env -f docker-compose.dev.yml down
```

The smoke tests use port 3000 unless the shell sets `PORT`. The legacy Jest suite is separate and still requires repairs.

## Integrations

- The home, about and sign-in pages can be viewed without third-party keys.
- Search uses OpenAI to suggest a dish and Google Custom Search to find recipes. It requires credentials for both providers. [Google has closed registration for new Custom Search JSON API customers](https://developers.google.com/custom-search/v1/overview).
- Social sign-in and verification email require separate provider settings. See [.development.env.example](.development.env.example) for the variable names. Swagger is enabled in development only when both documentation credentials are set.

## Stack

NestJS, TypeScript, TypeORM, PostgreSQL, EJS, Bootstrap and Docker Compose.
