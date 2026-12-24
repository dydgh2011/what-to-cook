import axios from 'axios';
import * as urlParse from 'url-parse';
import { RecipeFinder, RecipeLink } from '../search.types';

const SEARCH_URL = 'https://customsearch.googleapis.com/customsearch/v1';

export class GoogleRecipeFinder extends RecipeFinder {
  constructor(
    private readonly key: string,
    private readonly engineId: string,
  ) {
    super();
  }

  async find(dish: string): Promise<RecipeLink[]> {
    const response = await axios.get(SEARCH_URL, {
      params: {
        key: this.key,
        cx: this.engineId,
        q: `${dish} recipe`,
        hl: 'en', // interface language
        lr: 'lang_en', // language of the recipe pages
        gl: 'us', // searcher's country, a separate setting from language
      },
    });
    const items: any[] = response.data?.items ?? [];
    return items
      .filter((item) => /^https?:\/\//i.test(item.link ?? ''))
      .map((item) => ({
        webName: item.displayLink || null,
        title: item.title || null,
        link: item.link,
        thumbnail: item.pagemap?.cse_thumbnail?.[0]?.src || null,
        favicon: `https://www.google.com/s2/favicons?domain=${urlParse(item.link).hostname}&sz=256`,
      }));
  }
}
