import { applyDecorators, HttpStatus } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
} from '@nestjs/swagger';

export function DeleteArticleSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete an article.' }),
    ApiCookieAuth('accessToken'),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Article ID',
      example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'Article successfully deleted.',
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
      description: 'Version conflict.',
    }),
  );
}
