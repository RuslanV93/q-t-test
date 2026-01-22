import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';
import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ArticleInputDto } from '../dto/input/update-article.input-dto';
import { ArticleViewDto } from '../dto/view/article.view-dto';

export function UpdateArticleSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Update an existing article.' }),
    ApiCookieAuth('accessToken'),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Article ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiBody({ type: ArticleInputDto }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Article successfully updated.',
      type: ArticleViewDto,
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid input data.',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Article not found.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'User is not authenticated.',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'You are not the author of this article.',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'Title is already taken conflict.',
    }),
  );
}
