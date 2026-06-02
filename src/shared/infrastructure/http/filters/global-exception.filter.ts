import { Catch, HttpException, HttpStatus, Logger, NotFoundException } from '@nestjs/common';
import { type ExceptionFilter, type ArgumentsHost } from '@nestjs/common';
import type { Response } from 'express';
import { ClsService } from 'nestjs-cls';
import { AppError } from '../../../domain/exceptions/base.exception';

const DATABASE_CONNECTION_ERROR_CODES = new Set(['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND']);

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(private readonly cls: ClsService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error = 'Internal Server Error';

    let requestId: string | undefined;
    try {
      requestId = this.cls.getId();
    } catch {
      // CLS context not available
    }

    if (isDatabaseConnectionError(exception)) {
      statusCode = HttpStatus.SERVICE_UNAVAILABLE;
      message = 'Database is unavailable';
      error = 'DATABASE_UNAVAILABLE';
    } else if (exception instanceof NotFoundException) {
      statusCode = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const obj = res as Record<string, unknown>;
        message = typeof obj.message === 'string' ? obj.message : exception.message;
      } else {
        message = exception.message;
      }
      error = 'Not Found';
    } else if (exception instanceof AppError) {
      statusCode = exception.statusCode;
      message = exception.message;
      error = exception.code;
    } else if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const obj = res as Record<string, unknown>;
        message = typeof obj.message === 'string' ? obj.message : exception.message;
        error = typeof obj.error === 'string' ? obj.error : 'Error';
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    this.logger.error(
      `[${requestId ?? 'no-request-id'}] ${statusCode} - ${message}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    response.status(statusCode).json({
      statusCode,
      message,
      error,
      requestId: requestId ?? 'unknown',
    });
  }
}

function isDatabaseConnectionError(exception: unknown): boolean {
  if (hasKnownDatabaseErrorCode(exception)) {
    return true;
  }

  if (exception instanceof AggregateError) {
    const errors = exception.errors as unknown[];
    return errors.some(hasKnownDatabaseErrorCode);
  }

  return false;
}

function hasKnownDatabaseErrorCode(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return false;
  }

  const code = (error as { code: unknown }).code;
  return typeof code === 'string' && DATABASE_CONNECTION_ERROR_CODES.has(code);
}
