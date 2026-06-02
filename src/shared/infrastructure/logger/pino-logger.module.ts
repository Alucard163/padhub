import {
  Module,
  type MiddlewareConsumer,
  type NestModule,
  Injectable,
  type NestMiddleware,
  Inject,
} from '@nestjs/common';
import pino, { type Logger } from 'pino';
import pinoHttp from 'pino-http';
import { ClsService } from 'nestjs-cls';
import type { Request, Response } from 'express';
import type { ServerConfig } from '../../../config';

export const PINO_LOGGER = 'PINO_LOGGER';

function createPinoLogger(config: ServerConfig): Logger {
  const isDev = config.nodeEnv !== 'production';
  return pino({
    ...(isDev && {
      transport: { target: 'pino-pretty', options: { colorize: true } },
    }),
    level: isDev ? 'debug' : 'info',
  });
}

@Injectable()
class PinoHttpMiddleware implements NestMiddleware {
  constructor(
    @Inject(PINO_LOGGER) private readonly logger: Logger,
    private readonly cls: ClsService,
  ) {}

  use(req: Request, res: Response, next: () => void): void {
    const requestId = this.cls.getId();
    res.setHeader('x-request-id', requestId);
    pinoHttp({
      logger: this.logger,
      genReqId: () => requestId,
    })(req, res, next);
  }
}

@Module({
  providers: [
    {
      provide: PINO_LOGGER,
      useFactory: (config: ServerConfig) => createPinoLogger(config),
      inject: ['SERVER_CONFIG'],
    },
  ],
  exports: [PINO_LOGGER],
})
export class PinoLoggerModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(PinoHttpMiddleware).forRoutes('*');
  }
}
