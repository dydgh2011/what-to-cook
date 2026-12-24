import { Injectable, Logger } from '@nestjs/common';
import { DishSuggester, RecipeFinder, SearchResult } from './search.types';

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    private readonly dishSuggester: DishSuggester,
    private readonly recipeFinder: RecipeFinder,
  ) {}

  async search(ingredients: string): Promise<SearchResult> {
    let dish: string | null;
    try {
      dish = await this.dishSuggester.suggest(ingredients);
    } catch {
      // Provider errors may include credentials and the original search query.
      this.logger.error('Dish suggestions unavailable');
      return { status: 'unavailable' };
    }
    if (!dish) return { status: 'no-dish' };

    try {
      const recipes = await this.recipeFinder.find(dish);
      return recipes.length
        ? { status: 'found', dish, recipes }
        : { status: 'no-recipes', dish };
    } catch {
      this.logger.error('Recipe search unavailable');
      return { status: 'recipes-unavailable', dish };
    }
  }
}
