export interface VivacrmStudio {
  id: string;
  name: string;
  country: string;
  city: string;
  address: string;
  mainPhoto: string | null;
  rooms: VivacrmRoom[];
}

export interface VivacrmRoom {
  id: string;
  name: string;
}

export interface VivacrmDirection {
  id: number;
  name: string;
  description: string;
  duration: string | null;
}

export interface VivacrmType {
  id: number;
  name: string;
  color: string;
  format: string;
}

export interface VivacrmTrainerGrade {
  id: string;
  name: string;
}

export interface VivacrmTrainer {
  id: string;
  firstName: string;
  lastName: string;
  photo: string | null;
  grade: VivacrmTrainerGrade | null;
  bio: string | null;
}

export interface VivacrmExercise {
  id: string;
  direction: VivacrmDirection;
  type: VivacrmType;
  timeFrom: string;
  timeTo: string;
  clientsCount: number;
  maxClientsCount: number;
  studio: { id: string; name: string; address: string };
  room: { id: string; name: string };
  trainers: VivacrmTrainer[];
  cancellationDeadline: string | null;
}

export interface VivacrmPaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  last: boolean;
}
