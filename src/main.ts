import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { AppSetup } from './core/config/app.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const logger = new Logger();

  const port = config.getOrThrow<number>('HTTP_PORT');
  const host = config.getOrThrow<string>('HTTP_HOST');

  AppSetup(app, config);
  await app.listen(port ?? 3003);

  logger.log(`App started on: ${host}`);
  logger.log(`Swagger: ${host}/docs`);
}

bootstrap();
