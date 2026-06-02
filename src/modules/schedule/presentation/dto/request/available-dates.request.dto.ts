import { IsDateString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class AvailableDatesRequestDto {
  @ApiPropertyOptional({ description: 'Start date (ISO 8601)', example: '2026-06-01' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'End date (ISO 8601)', example: '2026-06-30' })
  @IsOptional()
  @IsDateString()
  to?: string;
}
