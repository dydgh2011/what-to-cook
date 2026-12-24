export interface RecipeLink {
  webName: string | null;
  title: string | null;
  link: string;
  thumbnail: string | null;
  favicon: string | null;
}

// Abstract classes double as Nest injection tokens.
export abstract class DishSuggester {
  /** Resolves to null when no dish fits the ingredients. */
  abstract suggest(ingredients: string): Promise<string | null>;
}

export abstract class RecipeFinder {
  abstract find(dish: string): Promise<RecipeLink[]>;
}

export type SearchResult =
  | { status: 'found'; dish: string; recipes: RecipeLink[] }
  | { status: 'no-recipes'; dish: string }
  | { status: 'recipes-unavailable'; dish: string }
  | { status: 'no-dish' }
  | { status: 'unavailable' };
