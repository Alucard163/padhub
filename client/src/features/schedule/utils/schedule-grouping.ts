import type { TrainingResponse } from '../../../api/types';
import { formatScheduleSectionDate, getMoscowDateKey } from './date-format';

export interface TrainingDateGroup {
  key: string;
  title: string;
  trainings: TrainingResponse[];
}

export function groupTrainingsByDate(trainings: TrainingResponse[]): TrainingDateGroup[] {
  const sortedTrainings = [...trainings].sort(
    (a, b) => new Date(a.timeFrom).getTime() - new Date(b.timeFrom).getTime(),
  );
  const groups = new Map<string, TrainingDateGroup>();

  for (const training of sortedTrainings) {
    const key = getMoscowDateKey(training.timeFrom);
    const existingGroup = groups.get(key);

    if (existingGroup) {
      existingGroup.trainings.push(training);
      continue;
    }

    groups.set(key, {
      key,
      title: formatScheduleSectionDate(training.timeFrom),
      trainings: [training],
    });
  }

  return [...groups.values()];
}
