import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { AppValidationPipe } from './common/pipes/app-validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(json({ limit: '6mb' }));
  app.use(urlencoded({ extended: true, limit: '6mb' }));
  app.set('trust proxy', 1);

  // Enable CORS (allowlist from env + local LAN for mobile testing)
  const configuredOrigins = (
    process.env.CORS_ORIGINS || 'http://localhost:3000'
  )
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const aiClientOrigins = new Set([
    'https://chatgpt.com',
    'https://chat.openai.com',
    'https://claude.ai',
  ]);

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, Postman)
      if (!origin) return callback(null, true);

      // Check explicit config and AI MCP clients
      if (
        configuredOrigins.includes(origin) ||
        configuredOrigins.includes('*') ||
        aiClientOrigins.has(origin)
      ) {
        return callback(null, true);
      }

      // Allow localhost, 127.0.0.1 and LAN IPs (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
      const isLocalOrLan =
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(
          origin,
        );
      if (isLocalOrLan) {
        return callback(null, true);
      }

      // In development mode, allow origin to prevent mobile testing blockers
      if (process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }

      callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'X-Requested-With',
    ],
  });

  // Global Validation (strict across API, safe whitelist stripping on OAuth 2.1 protocol DTOs)
  app.useGlobalPipes(new AppValidationPipe());

  // Global API prefix (exclude RFC 8414 /.well-known/* discovery endpoints)
  app.setGlobalPrefix('api', {
    exclude: ['.well-known/(.*)'],
  });

  // Swagger Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('MinnaUz 2.0 API')
    .setDescription('Yapon tili taʼlim platformasi backend API hujjatlari')
    .setVersion('2.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 3001;
  await app.listen(port, '0.0.0.0');
  console.log(
    `🚀 MinnaUz 2.0 API ishga tushdi: http://localhost:${port}/api (0.0.0.0:${port})`,
  );
  console.log(`📚 Swagger hujjatlari: http://localhost:${port}/api/docs`);
}
bootstrap();
