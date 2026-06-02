export interface StudiosTable {
  id: string;
  externalId: string;
  name: string;
  address: string | null;
  city: string | null;
  mainPhotoUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoomsTable {
  id: string;
  externalId: string;
  studioId: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrainersTable {
  id: string;
  externalId: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  gradeName: string | null;
  bio: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrainingsTable {
  id: string;
  externalId: string;
  directionId: number;
  directionName: string;
  directionDuration: string | null;
  typeId: number;
  typeName: string;
  typeColor: string | null;
  typeFormat: string | null;
  timeFrom: Date;
  timeTo: Date;
  clientsCount: number;
  maxClientsCount: number;
  studioId: string;
  roomId: string;
  cancellationDeadline: Date | null;
  syncedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrainingTrainersTable {
  trainingId: string;
  trainerId: string;
}

export interface DatabaseTables {
  studios: StudiosTable;
  rooms: RoomsTable;
  trainers: TrainersTable;
  trainings: TrainingsTable;
  training_trainers: TrainingTrainersTable;
}
