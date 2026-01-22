import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ValidationPipeConfig } from './validation-pipe.setup';
import { SwaggerSetup } from './swagger.setup';
import { ResultInterceptor } from '../interceptors/result-interceptor';

export function AppSetup(app: INestApplication, config: ConfigService) {
  app.useGlobalPipes(new ValidationPipe(ValidationPipeConfig()));

  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true,
  });

  app.useGlobalInterceptors(new ResultInterceptor());

  app.setGlobalPrefix('api', {});

  SwaggerSetup(app);
}
