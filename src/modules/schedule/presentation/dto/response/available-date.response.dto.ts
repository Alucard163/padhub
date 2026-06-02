import { ApiProperty } from '@nestjs/swagger';

export class AvailableDateResponseDto {
  @ApiProperty() date!: string;
  @ApiProperty() trainingCount!: number;
}
