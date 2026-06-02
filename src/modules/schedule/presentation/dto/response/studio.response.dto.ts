import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { Studio } from '../../../domain/entities/studio.entity';

export class StudioResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional() address!: string | null;
  @ApiPropertyOptional() city!: string | null;
  @ApiPropertyOptional() mainPhotoUrl!: string | null;
}

export function toStudioResponse(studio: Studio): StudioResponseDto {
  return {
    id: studio.id,
    name: studio.name,
    address: studio.address,
    city: studio.city,
    mainPhotoUrl: studio.mainPhotoUrl,
  };
}
