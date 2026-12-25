<h1 align="center">
  <img src="docs/images/what-to-cook.svg" width="100%" alt="What to Cook">
</h1>

<p align="center">
  <strong>What to Cook suggests one dish from the ingredients you have.</strong><br>
  Compare recipes from different kitchens, then share your own take.
</p>

<p align="center">
  <a href="README.ko.md">한국어</a> ·
  <a href="#whats-for-dinner">Walkthrough</a> ·
  <a href="#community">Community</a> ·
  <a href="#run-locally">Quick start</a> ·
  <a href="#under-the-hood">Under the hood</a>
</p>

## What's for dinner?

There’s a bowl of rice left from yesterday, two eggs and a few scallions. What can you make without a trip to the store?

1. Enter `eggs, leftover rice, scallions` and select **Find a dish**.
2. The demo suggests **Egg fried rice**. Compare recipes from The Woks of Life, Alphafoodie and Wikibooks.
3. Open a recipe to check which seasonings it calls for and follow the author’s instructions.

<p align="center">
  <img src="docs/images/screenshot-home.png" width="49%" alt="Search form with eggs, leftover rice and scallions">
  <img src="docs/images/screenshot-results.png" width="49%" alt="Egg fried rice with three links to published recipes"><br>
  <sub>From ingredients to recipe links in the local demo.</sub>
</p>

## Community

How did yours turn out? Share a photo and the change you’d make next time. Browse other cooks’ posts, leave a comment or like a dish you want to try.

<p align="center">
  <img src="docs/images/screenshot-community.png" width="80%" alt="Community posts including kimchi fried rice and crispy scallion pancakes"><br>
  <sub>Sample posts and accounts showing the community feed.</sub>
</p>

## Run locally

Install [Node.js 22](https://nodejs.org/en/download) and [Docker with Compose](https://docs.docker.com/compose/install/), then start Docker. The demo needs **no API keys**.

```sh
git clone https://github.com/dydgh2011/what-to-cook.git
cd what-to-cook
node scripts/init-local.cjs
docker compose --env-file .development.env -f docker-compose.dev.yml up --build --wait
```

Open **[localhost:3000](http://localhost:3000/)**. Select any ingredient list under **Demo** to try one of four hand-picked dishes.

| Ingredients | Demo suggestion |
| --- | --- |
| Eggs, leftover rice, scallions | Egg fried rice |
| Spaghetti, garlic, olive oil | Spaghetti aglio e olio |
| Tortillas, black beans, cheese | Black bean quesadillas |
| Eggs, tomatoes, onion | Shakshuka |

[Change the port or stop the app](docs/development.md#local-setup)

## Under the hood

The TypeScript app serves pages and API routes from one NestJS server. In live mode, OpenAI suggests a dish name and Google Custom Search finds published recipes. **Live search requires existing Google Custom Search JSON API access.** See [provider requirements and limitations](docs/development.md#live-search).

| Area | How it works | Explore |
| --- | --- | --- |
| Search | The same search form works with sample data or live providers. | [Search service](src/routes/search/search.service.ts) · [Providers](src/routes/search/providers) |
| Recipe links | EJS renders the title, source domain and available thumbnail for each recipe. | [Recipe card](views/components/recipe-container.ejs) |
| Community | TypeORM stores posts, comments and likes in PostgreSQL. Docker keeps uploads in a separate volume. | [Community routes](src/routes/board) · [Entities](src/entities) |

## Project history

I wrote the original app by hand between March and May 2024. In December 2026 I used AI tools to translate it into English and update its structure.

The original version deployed to AWS automatically through GitHub Actions. That workflow was removed from this public repository for security.

[Configuration](docs/development.md#configuration) · [Tests](docs/development.md#testing) · [MIT license](LICENSE) © Yongho Nam
