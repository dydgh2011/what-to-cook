import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

describe('SearchController', () => {
  const search = jest.fn();
  const status = jest.fn();
  const res = { status } as unknown as Response;
  const controllerFor = (mode: string) =>
    new SearchController(
      { search } as unknown as SearchService,
      new ConfigService({ search: { mode } }),
    );

  beforeEach(() => {
    jest.resetAllMocks();
    search.mockResolvedValue({ status: 'no-dish' });
  });

  it.each([
    ['missing', undefined, 'empty'],
    ['blank', ' \r\n ', 'empty'],
    ['repeated', ['eggs', 'rice'], 'empty'],
    ['51 characters', 'a'.repeat(51), 'too-long'],
  ])('rejects %s input before searching', async (_, input, expected) => {
    const page = await controllerFor('live').search(input, res);
    expect(page.status).toBe(expected);
    expect(status).toHaveBeenCalledWith(400);
    expect(search).not.toHaveBeenCalled();
  });

  it('accepts 50 characters after trimming', async () => {
    await controllerFor('live').search(` ${'a'.repeat(50)} `, res);
    expect(search).toHaveBeenCalledWith('a'.repeat(50));
    expect(status).not.toHaveBeenCalled();
  });

  it('treats line breaks as spaces and keeps other languages', async () => {
    await controllerFor('live').search('œufs,\r\nriz', res);
    expect(search).toHaveBeenCalledWith('œufs, riz');
  });

  it('answers 503 when suggestions are unavailable', async () => {
    search.mockResolvedValue({ status: 'unavailable' });
    await controllerFor('live').search('eggs', res);
    expect(status).toHaveBeenCalledWith(503);
  });

  it('marks results as samples only in sample mode', async () => {
    const sample = await controllerFor('sample').search('eggs', res);
    const live = await controllerFor('live').search('eggs', res);
    expect(sample.sampleSearches).toContain('eggs, leftover rice, scallions');
    expect(live.sampleSearches).toBeNull();
  });
});
