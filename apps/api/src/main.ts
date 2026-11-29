import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import type { Env } from './config/env';

async function bootstrap() {
  // rawBody keeps the exact bytes of each request for webhook signature checks.
  const app = await NestFactory.create(AppModule, { rawBody: true });
  configureApp(app);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SeatMutex API')
    .setDescription('Concurrency-safe ticket booking API')
    .setVersion('1.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  const config = app.get<ConfigService<Env, true>>(ConfigService);
  await app.listen(config.get('PORT', { infer: true }));
}
void bootstrap();
