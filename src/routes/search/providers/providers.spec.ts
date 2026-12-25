import axios from 'axios';
import OpenAI from 'openai';
import { readSearchConfig } from 'src/config/search.config';
import { GoogleRecipeFinder } from './google-recipe-finder';
import { OpenAIDishSuggester } from './openai-dish-suggester';
import { SAMPLE_DISHES } from './sample-dishes';
import { SampleDishSuggester, SampleRecipeFinder } from './sample-providers';

describe('sample providers', () => {
  it.each(SAMPLE_DISHES)('answers "$example" with $dish', async (sample) => {
    const dish = await new SampleDishSuggester().suggest(sample.example);
    expect(dish).toBe(sample.dish);
    expect(sample.example.length).toBeLessThanOrEqual(50);

    const recipes = await new SampleRecipeFinder().find(dish);
    expect(recipes.length).toBeGreaterThan(1);
    expect(new Set(recipes.map(({ link }) => link)).size).toBe(recipes.length);
  });

  it('has no answer for other ingredients', async () => {
    await expect(
      new SampleDishSuggester().suggest('onion'),
    ).resolves.toBeNull();
  });
});

describe('OpenAIDishSuggester', () => {
  const create = jest.fn();
  const suggester = new OpenAIDishSuggester({
    chat: { completions: { create } },
  } as unknown as OpenAI);
  const reply = (content: string | null) =>
    create.mockResolvedValue({ choices: [{ message: { content } }] });

  it.each([
    ['"Egg fried rice."', 'Egg fried rice'],
    ['Bacon, egg and cheese sandwich', 'Bacon, egg and cheese sandwich'],
    ['ERROR', null],
    [null, null],
  ])('reads %p as %p', async (content, expected) => {
    reply(content);
    await expect(suggester.suggest('eggs')).resolves.toBe(expected);
  });

  it('asks for English names and sends ingredients as the last message', async () => {
    reply('Fried eggs');
    await suggester.suggest('œufs');
    const { messages } = create.mock.lastCall[0];
    expect(messages[0].content).toContain('Always name the dish in English');
    expect(messages.at(-1)).toEqual({ role: 'user', content: 'œufs' });
  });
});

describe('GoogleRecipeFinder', () => {
  const finder = new GoogleRecipeFinder('key', 'engine');
  const get = jest.spyOn(axios, 'get');

  it('searches in English and keeps partial results', async () => {
    get.mockResolvedValue({
      data: {
        items: [
          { link: 'https://www.example.co.uk/rice', title: 'Rice' },
          { title: 'No link' },
          { link: 'javascript:alert(1)', title: 'Unsafe link' },
        ],
      },
    });
    await expect(finder.find('Egg fried rice')).resolves.toEqual([
      {
        webName: null,
        title: 'Rice',
        link: 'https://www.example.co.uk/rice',
        thumbnail: null,
        favicon:
          'https://www.google.com/s2/favicons?domain=www.example.co.uk&sz=256',
      },
    ]);
    expect(get.mock.lastCall[1].params).toMatchObject({
      q: 'Egg fried rice recipe',
      hl: 'en',
      lr: 'lang_en',
      gl: 'us',
    });
  });

  it('returns nothing when Google has no items', async () => {
    get.mockResolvedValue({ data: {} });
    await expect(finder.find('Egg fried rice')).resolves.toEqual([]);
  });
});

describe('search settings', () => {
  const keys = {
    OPENAI_API_KEY: 'a',
    GOOGLE_SEARCH_API_KEY: 'b',
    GOOGLE_SEARCH_ENGINE_ID: 'c',
  };

  it('uses samples unless live search is requested', () => {
    expect(readSearchConfig({}).mode).toBe('sample');
    expect(readSearchConfig(keys).mode).toBe('sample');
    expect(readSearchConfig({ ...keys, SEARCH_MODE: 'live' }).mode).toBe(
      'live',
    );
  });

  it('refuses unknown modes and live search without keys', () => {
    expect(() => readSearchConfig({ SEARCH_MODE: 'demo' })).toThrow(
      'SEARCH_MODE',
    );
    expect(() =>
      readSearchConfig({
        ...keys,
        SEARCH_MODE: 'live',
        OPENAI_API_KEY: 'unconfigured',
      }),
    ).toThrow('OPENAI_API_KEY');
  });
});
