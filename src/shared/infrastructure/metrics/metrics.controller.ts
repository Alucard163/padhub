import { Controller, Get, Res } from '@nestjs/common';
import { Registry } from 'prom-client';
import type { Response } from 'express';

@Controller()
export class MetricsController {
  constructor(private readonly registry: Registry) {}

  @Get('metrics')
  async getMetrics(@Res() response: Response): Promise<void> {
    response.setHeader('Content-Type', this.registry.contentType);
    response.end(await this.registry.metrics());
  }
}
