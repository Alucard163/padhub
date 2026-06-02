import { type Training } from '../entities/training.entity';
import { type Studio } from '../entities/studio.entity';
import { type Room } from '../entities/room.entity';

export type DateRange = {
  from: Date;
  to: Date;
};

export type TrainingWithDetails = Training & {
  studio: Studio;
  room: Room;
};

export type AvailableDate = {
  date: string;
  trainingCount: number;
};
