# What to Cook

Enter the ingredients you have, get one dish idea, and choose a recipe from the original publishers.

<p align="center">
  <img src="docs/images/screenshot-home.png" width="640" alt="What to Cook home screen with eggs, leftover rice, and scallions entered above the Find a dish button">
</p>

## Run locally

The demo uses hand-picked recipes and needs **no API keys**. Install [Node.js 22](https://nodejs.org/en/download) and [Docker with Compose](https://docs.docker.com/compose/install/), then start Docker and run these commands.

```sh
git clone https://github.com/dydgh2011/what-to-cook.git
cd what-to-cook
node scripts/init-local.cjs
docker compose --env-file .development.env -f docker-compose.dev.yml up --build --wait
```

Open **[localhost:3000](http://localhost:3000/)** and click **eggs, leftover rice, scallions** under **Demo**. You’ll get **Egg fried rice** with three recipes. Open any title for the cooking instructions.

<details>
<summary>Preview the recipe results and community</summary>

![Egg fried rice recipes from The Woks of Life, Alphafoodie, and Wikibooks](docs/images/screenshot-results.png)

Community members can share what they cooked. The posts below are examples.

![Community feed with eight illustrated recipe posts](docs/images/screenshot-community.png)

</details>

<details>
<summary>Stop the app</summary>

Run this from the project folder. Your database and uploads stay in Docker volumes.

```sh
docker compose --env-file .development.env -f docker-compose.dev.yml down
```

</details>

[Live search requirements](docs/development.md#live-search) · [Development guide](docs/development.md) · [MIT license](LICENSE) © Yongho Nam
