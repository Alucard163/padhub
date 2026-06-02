import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TrainingStatus } from '../../../domain/enums/training-status.enum';
import type { TrainingWithDetails } from '../../../domain/types';

class TrainerResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() firstName!: string;
  @ApiProperty() lastName!: string;
  @ApiPropertyOptional() photoUrl!: string | null;
  @ApiPropertyOptional() gradeName!: string | null;
  @ApiPropertyOptional() bio!: string | null;
}

class StudioResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiPropertyOptional() address!: string | null;
  @ApiPropertyOptional() city!: string | null;
  @ApiPropertyOptional() mainPhotoUrl!: string | null;
}

class RoomResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}

export class TrainingResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() directionName!: string;
  @ApiPropertyOptional() directionDuration!: string | null;
  @ApiProperty() typeName!: string;
  @ApiPropertyOptional() typeColor!: string | null;
  @ApiProperty() timeFrom!: string;
  @ApiProperty() timeTo!: string;
  @ApiProperty() clientsCount!: number;
  @ApiProperty() maxClientsCount!: number;
  @ApiProperty({ enum: TrainingStatus }) status!: TrainingStatus;
  @ApiProperty() studio!: StudioResponseDto;
  @ApiProperty() room!: RoomResponseDto;
  @ApiProperty({ type: [TrainerResponseDto] }) trainers!: TrainerResponseDto[];
  @ApiPropertyOptional() cancellationDeadline!: string | null;
}

export function toTrainingResponse(training: TrainingWithDetails): TrainingResponseDto {
  return {
    id: training.id,
    directionName: training.directionName,
    directionDuration: training.directionDuration,
    typeName: training.typeName,
    typeColor: training.typeColor,
    timeFrom: training.timeFrom.toISOString(),
    timeTo: training.timeTo.toISOString(),
    clientsCount: training.clientsCount,
    maxClientsCount: training.maxClientsCount,
    status: training.getStatus(),
    studio: {
      id: training.studio.id,
      name: training.studio.name,
      address: training.studio.address,
      city: training.studio.city,
      mainPhotoUrl: training.studio.mainPhotoUrl,
    },
    room: {
      id: training.room.id,
      name: training.room.name,
    },
    trainers: training.trainers.map((t) => ({
      id: t.id,
      firstName: t.firstName,
      lastName: t.lastName,
      photoUrl: t.photoUrl,
      gradeName: t.gradeName,
      bio: t.bio,
    })),
    cancellationDeadline: training.cancellationDeadline?.toISOString() ?? null,
  };
}
