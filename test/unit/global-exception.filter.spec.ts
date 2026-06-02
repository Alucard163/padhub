import { ArgumentsHost } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ClsService } from 'nestjs-cls';
import { GlobalExceptionFilter } from '../../src/shared/infrastructure/http/filters/global-exception.filter';

interface JsonResponseBody {
  statusCode: number;
  message: string;
  error: string;
  requestId: string;
}

function createHost() {
  let statusCode = 0;
  let body: JsonResponseBody | undefined;
  const response = {
    status: vi.fn((code: number) => {
      statusCode = code;
      return response;
    }),
    json: vi.fn((value: JsonResponseBody) => {
      body = value;
      return response;
    }),
  };
  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
    }),
  } as ArgumentsHost;

  return {
    host,
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
  };
}

describe('GlobalExceptionFilter', () => {
  it('returns service unavailable when database connection is refused', () => {
    const cls = {
      getId: () => 'request-id',
    } as ClsService;
    const filter = new GlobalExceptionFilter(cls);
    const host = createHost();
    const connectionError = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5432'), {
      code: 'ECONNREFUSED',
    });
    const exception = new AggregateError([connectionError], '');

    filter.catch(exception, host.host);

    expect(host.statusCode).toBe(503);
    expect(host.body).toEqual({
      statusCode: 503,
      message: 'Database is unavailable',
      error: 'DATABASE_UNAVAILABLE',
      requestId: 'request-id',
    });
  });
});
