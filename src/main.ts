import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { FormatResponseInterceptor } from './common/interceptors/format-response.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { AppLogger } from './common/logger/app-logger.service';
import { DataSource } from 'typeorm';
import { seedAuth } from './auth/seed/seed-auth';
import { seedActeur, seedAssure } from './acteurs/seed/seed-acteur';
import { seedReferentiel } from './referentiel/seed/seed-refentiel';
import { ClsService } from 'nestjs-cls';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { seedFluxFinancier } from './flux-financier/seed/seed-flux-financier';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

    // ✅ CORS : un seul appel, AVANT les guards globaux
  const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://cresus.local',
  ];
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // curl, Postman, same-origin
      if (allowedOrigins.includes(origin)) return callback(null, true);
      console.warn(`⛔ CORS refusé pour l'origine: ${origin}`);
      return callback(new Error('Not allowed by CORS'), false);
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
    // credentials: true, // ⚠️ seulement si vous utilisez des cookies
    maxAge: 86400,
  });

  app.useLogger(app.get(AppLogger));

  app.useGlobalInterceptors(new FormatResponseInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

 
  const reflector = app.get(Reflector);


  app.useGlobalGuards(new JwtAuthGuard(reflector, app.get(ClsService)));

  const config = new DocumentBuilder()
    .setTitle('Crésuq Back API')
    .setDescription(
      "API de gestion de la réassurance : référentiel, acteurs, polices, quittances d'acceptation/cession, flux financiers et sinistres.",
    )
    .setVersion('0.1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  if (process.env.NODE_ENV !== 'production') {
    const dataSource = app.get(DataSource);
    await seedAuth(dataSource);
    await seedReferentiel(dataSource);
    await seedAssure(dataSource);
    await seedActeur(dataSource);
    await seedFluxFinancier(dataSource)
   // await seedAcceptationPoliceQuittance(dataSource)
   // await seedPoliceRetroCessionQuittance(dataSource)
  }

  const port = process.env.PORT || 3000;
  // ✅ APRÈS — bind explicite sur toutes les interfaces IPv4
  await app.listen(port , '0.0.0.0');

  console.log(`cresus-back démarré sur http://cresus.local:${port} (docs: /docs)`);
  console.log(`🚀 Application running on port ${port}`);
  console.log(`🔐 Toutes les routes sont protégées sauf celles marquées @Public()`);
}
bootstrap();