import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MeViewDto } from '../dto/view/me.view-dto';

export function MeSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'Get current user information.' }),
    ApiCookieAuth('accessToken'),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Returns the current user information.',
      type: MeViewDto,
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'User not found.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'User is not authenticated.',
    }),
  );
}
