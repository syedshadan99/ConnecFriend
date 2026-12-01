import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { LifecycleValidationPipe } from './common/lifecycle-validation.pipe.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new LifecycleValidationPipe());

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
