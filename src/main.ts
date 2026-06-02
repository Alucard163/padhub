import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import type { ServerConfig } from './config';

const logger = new Logger('Bootstrap');

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const config = new DocumentBuilder()
    .setTitle('PadHub Schedule API')
    .setDescription('Trial training schedule in tournament format')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  app.enableShutdownHooks();
  app.enableCors();

  const serverConfig = app.get<ServerConfig>('SERVER_CONFIG');
  await app.listen(serverConfig.port);
  logger.log(`Application running on port ${serverConfig.port}`);
}

bootstrap().catch((err: unknown) => {
  logger.error('Failed to start application', err);
  process.exit(1);
});
