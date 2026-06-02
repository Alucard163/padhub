import { ApiProperty } from '@nestjs/swagger';

export class SyncResponseDto {
  @ApiProperty() synced!: number;
}
