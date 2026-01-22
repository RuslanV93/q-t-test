import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import {
  ArticleViewDto,
  PaginationViewDto,
} from '../dto/view/article.view-dto';
import { QueryArticlesDto } from '../dto/input/article-pagination.input-dto';

export function GetArticleSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get a single article by ID.' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Article ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Returns the article.',
      type: ArticleViewDto,
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Article not found.',
    }),
  );
}

export function GetManyArticlesSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get a paginated list of articles.' }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Returns paginated list of articles.',
      type: PaginationViewDto,
    }),
  );
}
