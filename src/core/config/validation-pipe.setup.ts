import { ValidationPipeOptions } from '@nestjs/common';

export function ValidationPipeConfig(): ValidationPipeOptions {
  return {
    transform: true,
    whitelist: true,
    stopAtFirstError: true,
  };
}
