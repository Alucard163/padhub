import { Controller, Get } from '@nestjs/common';

@Controller()
export class LivenessController {
  @Get('liveness')
  check(): { status: string } {
    return { status: 'ok' };
  }
}
