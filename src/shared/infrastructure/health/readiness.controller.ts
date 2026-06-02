import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { type Kysely, sql } from 'kysely';
import { KYSQLY_DB } from '../database/kysely.module';
import type { Database } from '../database/kysely-factory';

@Controller()
export class ReadinessController {
  constructor(@Inject(KYSQLY_DB) private readonly db: Kysely<Database>) {}

  @Get('readiness')
  async check(): Promise<{ status: string }> {
    try {
      await sql`SELECT 1`.execute(this.db);
      return { status: 'ok' };
    } catch {
      throw new ServiceUnavailableException({ status: 'error' });
    }
  }
}
