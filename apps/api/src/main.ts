import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module';
async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useBodyParser('json', { limit: '5mb' });
  app.useBodyParser('urlencoded', { extended: true, limit: '5mb' });
  app.enableShutdownHooks();
  app.set('trust proxy', 'loopback');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-origin' } }));
  const express = app.getHttpAdapter().getInstance();
  express.use(
    '/v1',
    (
      req: { path?: string },
      res: { setHeader(k: string, v: string): void },
      next: () => void,
    ) => {
      if (!req.path?.startsWith('/media/')) {
        res.setHeader('Cache-Control', 'no-store');
      }
      next();
    },
  );
  await app.listen(process.env.PORT ?? 3001, '127.0.0.1');
}
void bootstrap();
