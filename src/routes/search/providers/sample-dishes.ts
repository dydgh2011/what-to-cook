import { RecipeLink } from '../search.types';

export interface SampleDish {
  dish: string;
  /** Shown to visitors as a suggested search. */
  example: string;
  /** Every pattern has to match the ingredients. */
  needs: RegExp[];
  recipes: Pick<RecipeLink, 'webName' | 'title' | 'link'>[];
}

// Curated by hand. Titles and links were checked on 24 December 2026.
export const SAMPLE_DISHES: SampleDish[] = [
  {
    dish: 'Egg fried rice',
    example: 'eggs, leftover rice, scallions',
    needs: [/\beggs?\b/i, /\brice\b/i],
    recipes: [
      {
        webName: 'thewoksoflife.com',
        title: 'Egg Fried Rice',
        link: 'https://thewoksoflife.com/egg-fried-rice/',
      },
      {
        webName: 'www.alphafoodie.com',
        title: 'The Best Egg Fried Rice Recipe',
        link: 'https://www.alphafoodie.com/easy-egg-fried-rice/',
      },
      {
        webName: 'en.wikibooks.org',
        title: 'Cookbook: Fried Rice',
        link: 'https://en.wikibooks.org/wiki/Cookbook:Fried_Rice',
      },
    ],
  },
  {
    dish: 'Spaghetti aglio e olio',
    example: 'spaghetti, garlic, olive oil',
    needs: [/\b(spaghetti|pasta)\b/i, /\bgarlic\b/i],
    recipes: [
      {
        webName: 'www.budgetbytes.com',
        title: 'Spaghetti Aglio e Olio',
        link: 'https://www.budgetbytes.com/spaghetti-aglio-e-olio/',
      },
      {
        webName: 'www.loveandlemons.com',
        title: 'Spaghetti Aglio e Olio Recipe',
        link: 'https://www.loveandlemons.com/spaghetti-aglio-e-olio/',
      },
      {
        webName: 'en.wikibooks.org',
        title: 'Cookbook: Spaghetti Aglio e Olio',
        link: 'https://en.wikibooks.org/wiki/Cookbook:Spaghetti_Aglio_e_Olio',
      },
    ],
  },
  {
    dish: 'Black bean quesadillas',
    example: 'tortillas, black beans, cheese',
    needs: [/\btortillas?\b/i, /\b(cheese|beans?)\b/i],
    recipes: [
      {
        webName: 'www.budgetbytes.com',
        title: 'Hearty Black Bean Quesadillas',
        link: 'https://www.budgetbytes.com/hearty-black-bean-quesadillas/',
      },
      {
        webName: 'www.loveandlemons.com',
        title: 'Quesadilla Recipe',
        link: 'https://www.loveandlemons.com/quesadilla/',
      },
      {
        webName: 'www.recipetineats.com',
        title: 'Quesadilla!!!',
        link: 'https://www.recipetineats.com/quesadilla/',
      },
    ],
  },
  {
    dish: 'Shakshuka',
    example: 'eggs, tomatoes, onion',
    needs: [/\beggs?\b/i, /\btomato(es)?\b/i],
    recipes: [
      {
        webName: 'www.loveandlemons.com',
        title: 'Best Shakshuka Recipe',
        link: 'https://www.loveandlemons.com/shakshuka-recipe/',
      },
      {
        webName: 'downshiftology.com',
        title: 'Best Shakshuka Recipe (Easy & Traditional)',
        link: 'https://downshiftology.com/recipes/shakshuka/',
      },
    ],
  },
];

export const SAMPLE_SEARCHES = SAMPLE_DISHES.map(({ example }) => example);
