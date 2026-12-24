import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { GoogleRecipeFinder } from './providers/google-recipe-finder';
import { OpenAIDishSuggester } from './providers/openai-dish-suggester';
import {
  SampleDishSuggester,
  SampleRecipeFinder,
} from './providers/sample-providers';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { DishSuggester, RecipeFinder } from './search.types';

// SEARCH_MODE picks both providers at startup. A live failure is reported to
// the visitor and never falls back to samples.
@Module({
  controllers: [SearchController],
  providers: [
    SearchService,
    {
      provide: DishSuggester,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        config.get('search.mode') === 'live'
          ? new OpenAIDishSuggester(
              new OpenAI({ apiKey: config.get('search.openAIKey') }),
            )
          : new SampleDishSuggester(),
    },
    {
      provide: RecipeFinder,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        config.get('search.mode') === 'live'
          ? new GoogleRecipeFinder(
              config.get('search.googleKey'),
              config.get('search.googleEngineId'),
            )
          : new SampleRecipeFinder(),
    },
  ],
})
export class SearchModule {}
