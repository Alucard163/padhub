import type { TrainingResponse } from '../../../api/types';

export interface TrainingCardProps {
  training: TrainingResponse;
  onClick: () => void;
}

export interface TrainingModalProps {
  training: TrainingResponse | null;
  open: boolean;
  onClose: () => void;
}

export interface ScheduleGridProps {
  trainings: TrainingResponse[];
  onTrainingClick: (id: string) => void;
  groupByDate?: boolean;
}
