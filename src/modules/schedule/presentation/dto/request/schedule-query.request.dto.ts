import { IsOptional, IsDateString, IsUUID } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ScheduleQueryRequestDto {
  @ApiPropertyOptional({ description: 'Start date filter (ISO 8601)', example: '2026-06-01' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'End date filter (ISO 8601)', example: '2026-06-15' })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({ description: 'Filter by studio ID' })
  @IsOptional()
  @IsUUID()
  studioId?: string;
}
