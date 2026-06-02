import type { ScheduleGridProps } from '../../types/schedule.types';
import { TrainingCard } from '../TrainingCard/TrainingCard';
import { groupTrainingsByDate } from '../../utils/schedule-grouping';
import styles from './ScheduleGrid.module.css';

export function ScheduleGrid({ trainings, onTrainingClick, groupByDate = false }: ScheduleGridProps) {
  if (trainings.length === 0) {
    return (
      <div className={styles.grid}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🏓</div>
          <div className={styles.emptyTitle}>Нет тренировок</div>
          <div className={styles.emptySubtitle}>Попробуйте выбрать другую дату</div>
        </div>
      </div>
    );
  }

  if (groupByDate) {
    const groups = groupTrainingsByDate(trainings);

    return (
      <div className={styles.groups}>
        {groups.map((group) => (
          <section key={group.key} className={styles.group}>
            <div className={styles.groupHeader}>
              <h2 className={styles.groupTitle}>{group.title}</h2>
              <span className={styles.groupCount}>{group.trainings.length}</span>
            </div>
            <div className={styles.grid}>
              {group.trainings.map((training) => (
                <TrainingCard
                  key={training.id}
                  training={training}
                  onClick={() => onTrainingClick(training.id)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {trainings.map((t) => (
        <TrainingCard key={t.id} training={t} onClick={() => onTrainingClick(t.id)} />
      ))}
    </div>
  );
}
