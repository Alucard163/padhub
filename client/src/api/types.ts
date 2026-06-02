export interface TrainerResponse {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  gradeName: string | null;
  bio: string | null;
}

export interface StudioResponse {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  mainPhotoUrl: string | null;
}

export interface RoomResponse {
  id: string;
  name: string;
}

export type TrainingStatus = 'AVAILABLE' | 'FULL';

export interface TrainingResponse {
  id: string;
  directionName: string;
  directionDuration: string | null;
  typeName: string;
  typeColor: string | null;
  timeFrom: string;
  timeTo: string;
  clientsCount: number;
  maxClientsCount: number;
  status: TrainingStatus;
  studio: StudioResponse;
  room: RoomResponse;
  trainers: TrainerResponse[];
  cancellationDeadline: string | null;
}

export interface AvailableDateResponse {
  date: string;
  trainingCount: number;
}

export interface SyncResponse {
  synced: number;
}
