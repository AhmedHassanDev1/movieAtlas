import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger"
import { appName } from './shared/constants/app';
import compression from 'compression';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Behind Railway's proxy (and the client's /api proxy, e.g. Vercel => TRUST_PROXY_HOPS=2):
  // without this every client shares one IP, so the throttler would rate-limit all users together.
  app.getHttpAdapter().getInstance().set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 1));

  app.setGlobalPrefix('api');

  // Use cookie parser middleware to parse cookies in incoming requests
  app.use(cookieParser());

  app.use(helmet());

  // API docs map every endpoint: development only
  if (process.env.NODE_ENV !== 'production') {
    const swagger = new DocumentBuilder()
      .setTitle(`${appName} documentation`)
      .setVersion("1.0")
      .build()

    SwaggerModule.setup("swagger", app, SwaggerModule.createDocument(app, swagger))
  }
  // Enable CORS with specific origin and credentials support
  app.enableCors({
    origin: [
      process.env.CLIENT_URL,
      ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:3000']),
    ].filter(Boolean) as string[],
    credentials: true,
  });

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
  );



  // Global validation pipe configuration
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
    transformOptions: {
      enableImplicitConversion: false,
    },
  }))
  
  app.use(compression())



  // Start the application and listen on the specified port (default to 8000 if not set in environment variables)
  await app.listen(process.env.PORT ?? 8000);
}
void bootstrap();

