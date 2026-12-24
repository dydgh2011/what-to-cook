import { DishSuggester, RecipeFinder, RecipeLink } from '../search.types';
import { SAMPLE_DISHES } from './sample-dishes';

export class SampleDishSuggester extends DishSuggester {
  async suggest(ingredients: string): Promise<string | null> {
    const match = SAMPLE_DISHES.find(({ needs }) =>
      needs.every((need) => need.test(ingredients)),
    );
    return match?.dish ?? null;
  }
}

export class SampleRecipeFinder extends RecipeFinder {
  async find(dish: string): Promise<RecipeLink[]> {
    const match = SAMPLE_DISHES.find((sample) => sample.dish === dish);
    return (match?.recipes ?? []).map((recipe) => ({
      ...recipe,
      thumbnail: null,
      favicon: null,
    }));
  }
}
