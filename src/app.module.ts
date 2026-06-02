import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ClsModule } from 'nestjs-cls';
import { nanoid } from 'nanoid';
import type { Request } from 'express';
import { AppConfigModule } from './config/config.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { KyselyModule } from './shared/infrastructure/database/kysely.module';
import { PinoLoggerModule } from './shared/infrastructure/logger/pino-logger.module';
import { MetricsModule } from './shared/infrastructure/metrics/metrics.module';
import { ReadinessController } from './shared/infrastructure/health/readiness.controller';
import { LivenessController } from './shared/infrastructure/health/liveness.controller';
import { GlobalExceptionFilter } from './shared/infrastructure/http/filters/global-exception.filter';
import { LoggingInterceptor } from './shared/infrastructure/http/interceptors/logging.interceptor';

@Module({
  imports: [
    AppConfigModule,
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        generateId: true,
        idGenerator: (req: Request) => {
          const headerValue = req.headers['x-request-id'];
          const requestId = Array.isArray(headerValue) ? headerValue[0] : headerValue;

          return typeof requestId === 'string' && requestId.length > 0 ? requestId : nanoid();
        },
      },
    }),
    KyselyModule,
    PinoLoggerModule,
    MetricsModule,
    ScheduleModule,
  ],
  controllers: [ReadinessController, LivenessController],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    },
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
