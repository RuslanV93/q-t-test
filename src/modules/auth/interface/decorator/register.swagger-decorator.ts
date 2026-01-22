import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RegisterInputDto } from '../dto/input/register.input-dto';

export function RegistrationSwagger() {
  return applyDecorators(
    ApiOperation({ summary: 'User Registration.' }),
    ApiBody({
      type: RegisterInputDto,
      description: 'User email and password',
    }),

    ApiResponse({
      status: 201,
      description: 'Registration successful',
    }),
    ApiResponse({
      status: 400,
      description: 'Invalid input.',
    }),
    ApiResponse({
      status: 409,
      description: 'Conflict. User email already taken',
    }),
  );
}
