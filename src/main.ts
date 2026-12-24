import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  DocumentBuilder,
  SwaggerCustomOptions,
  SwaggerModule,
} from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { ValidationPipe } from '@nestjs/common';
import * as basicAuth from 'express-basic-auth';
import * as cookieParser from 'cookie-parser';
import * as session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const { API_DOCS_USER, API_DOCS_PASSWORD, SESSION_SECRET } = process.env;
  if (!SESSION_SECRET) throw new Error('SESSION_SECRET is required');

  app.use(cookieParser());
  app.use(
    session({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
    }),
  );
  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');
  app.useGlobalPipes(
    new ValidationPipe({
      transform: false,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  if (
    process.env.NODE_ENV === 'development' &&
    API_DOCS_USER &&
    API_DOCS_PASSWORD
  ) {
    app.use(
      '/api*',
      basicAuth({
        challenge: true,
        users: {
          [API_DOCS_USER]: API_DOCS_PASSWORD,
        },
      }),
    );

    const config = new DocumentBuilder()
      .setTitle('What To Cook API')
      .setDescription('API description for What To Cook application.')
      .setVersion('2.0')
      .addBearerAuth()
      .addOAuth2()
      .build();

    const customOptions: SwaggerCustomOptions = {
      swaggerOptions: {
        persistAuthorization: false,
      },
    };

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, customOptions);
  }

  await app.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || '127.0.0.1',
  );
}
bootstrap();
