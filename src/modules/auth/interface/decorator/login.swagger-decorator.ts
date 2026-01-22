import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LoginInputDto } from '../dto/input/login.input-dto';

export function LoginSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'User login' }),
    ApiBody({
      type: LoginInputDto,
      description: 'Username or email and password',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description:
        'Login successful. The access token is returned in the the HttpOnly cookie.',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Login failed. Invalid credentials.',
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid credentials format.',
    }),
  );
}
