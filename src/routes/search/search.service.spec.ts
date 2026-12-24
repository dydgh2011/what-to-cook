import { Logger } from '@nestjs/common';
import { SearchService } from './search.service';
import { RecipeLink } from './search.types';

const recipe: RecipeLink = {
  webName: 'example.com',
  title: 'Egg fried rice',
  link: 'https://example.com/egg-fried-rice',
  thumbnail: null,
  favicon: null,
};

describe('SearchService', () => {
  const suggest = jest.fn();
  const find = jest.fn();
  const service = new SearchService({ suggest }, { find });

  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  it('looks up recipes for the suggested dish', async () => {
    suggest.mockResolvedValue('Egg fried rice');
    find.mockResolvedValue([recipe]);
    await expect(service.search('eggs, rice')).resolves.toEqual({
      status: 'found',
      dish: 'Egg fried rice',
      recipes: [recipe],
    });
    expect(suggest).toHaveBeenCalledWith('eggs, rice');
    expect(find).toHaveBeenCalledWith('Egg fried rice');
  });

  it('skips the recipe lookup when no dish fits', async () => {
    suggest.mockResolvedValue(null);
    await expect(service.search('phone')).resolves.toEqual({
      status: 'no-dish',
    });
    expect(find).not.toHaveBeenCalled();
  });

  it('keeps the dish when there are no recipes', async () => {
    suggest.mockResolvedValue('Egg fried rice');
    find.mockResolvedValue([]);
    await expect(service.search('eggs, rice')).resolves.toEqual({
      status: 'no-recipes',
      dish: 'Egg fried rice',
    });
  });

  it('keeps the dish when the recipe lookup fails', async () => {
    suggest.mockResolvedValue('Egg fried rice');
    find.mockRejectedValue(new Error('key=secret'));
    await expect(service.search('eggs, rice')).resolves.toEqual({
      status: 'recipes-unavailable',
      dish: 'Egg fried rice',
    });
  });

  it('reports failed suggestions without logging provider details', async () => {
    suggest.mockRejectedValue(new Error('key=secret'));
    await expect(service.search('eggs, rice')).resolves.toEqual({
      status: 'unavailable',
    });
    const logged = JSON.stringify(jest.mocked(Logger.prototype.error).mock);
    expect(logged).not.toContain('secret');
  });
});
