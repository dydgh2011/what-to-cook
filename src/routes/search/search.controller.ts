import {
  Controller,
  Get,
  HttpStatus,
  Query,
  Render,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { IsPage } from 'src/decorators/page.decorator';
import { Public } from 'src/decorators/public.decorator';
import { SAMPLE_SEARCHES } from './providers/sample-dishes';
import { SearchService } from './search.service';

const MAX_LENGTH = 50;

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly configService: ConfigService,
  ) {}

  @ApiOperation({
    summary: 'Search for recipes by ingredients',
    description:
      'Renders one suggested dish and recipe links for the provided ingredients.',
  })
  @ApiQuery({
    name: 'search',
    description: 'Ingredients to search for recipes, max 50 characters',
    required: true,
  })
  @ApiResponse({ status: 200, description: 'The rendered search results' })
  @ApiResponse({ status: 400, description: 'Missing or too long ingredients' })
  @ApiResponse({ status: 503, description: 'Dish suggestions unavailable' })
  @Public()
  @IsPage()
  @Get('')
  @Render('pages/result')
  async search(
    @Query('search') search: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const page = {
      sampleSearches:
        this.configService.get('search.mode') === 'sample'
          ? SAMPLE_SEARCHES
          : null,
    };

    // Browsers submit a textarea line break as two characters.
    const ingredients =
      typeof search === 'string' ? search.trim().replace(/\s+/g, ' ') : '';
    if (!ingredients || ingredients.length > MAX_LENGTH) {
      res.status(HttpStatus.BAD_REQUEST);
      return { ...page, status: ingredients ? 'too-long' : 'empty' };
    }

    const result = await this.searchService.search(ingredients);
    if (result.status === 'unavailable') {
      res.status(HttpStatus.SERVICE_UNAVAILABLE);
    }
    return { ...page, ...result };
  }
}
