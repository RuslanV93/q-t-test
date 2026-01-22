import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { ArticleInputDto } from '../dto/input/update-article.input-dto';
import { ArticleViewDto } from '../dto/view/article.view-dto';

export function CreateArticleSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new article.' }),
    ApiCookieAuth('accessToken'),
    ApiBody({ type: ArticleInputDto }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Article successfully created.',
      type: ArticleViewDto,
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid input data.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'User is not authenticated.',
    }),
  );
}
