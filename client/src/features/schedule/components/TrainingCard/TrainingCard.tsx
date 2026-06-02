import type { TrainingCardProps } from '../../types/schedule.types';
import { Badge } from '../../../../components/ui/Badge/Badge';
import {
  formatDateBadge,
  formatTrainingDateLine,
  formatTrainingTimeRange,
} from '../../utils/date-format';
import styles from './TrainingCard.module.css';

function getInitials(firstName: string, lastName: string): string {
  return `${firstName[0]}${lastName[0]}`;
}

function getCapacityColor(current: number, max: number): string {
  if (current >= max) return 'var(--color-full)';
  if (current / max >= 0.75) return 'var(--color-warning)';
  return 'var(--color-success)';
}

function getRemainingText(current: number, max: number): string {
  const remaining = Math.max(max - current, 0);
  if (remaining === 0) return 'мест нет';
  if (remaining === 1) return 'осталось 1 место';
  if (remaining > 1 && remaining < 5) return `осталось ${remaining} места`;
  return `осталось ${remaining} мест`;
}

export function TrainingCard({ training, onClick }: TrainingCardProps) {
  const capacityPercent = Math.min(
    (training.clientsCount / training.maxClientsCount) * 100,
    100,
  );
  const capacityColor = getCapacityColor(training.clientsCount, training.maxClientsCount);
  const dateBadge = formatDateBadge(training.timeFrom);

  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.topRow}>
        <div className={styles.timeBlock}>
          <span className={styles.dateLine}>{formatTrainingDateLine(training.timeFrom)}</span>
          <span className={styles.time}>
            {formatTrainingTimeRange(training.timeFrom, training.timeTo)}
          </span>
          <span className={styles.direction}>{training.directionName}</span>
          <span className={styles.typeBadge}>{training.typeName}</span>
        </div>
        <div className={styles.sideMeta}>
          <Badge status={training.status} />
          <div className={styles.dateBadge} aria-label={formatTrainingDateLine(training.timeFrom)}>
            <span className={styles.dateBadgeDay}>{dateBadge.day}</span>
            <span className={styles.dateBadgeMonth}>{dateBadge.month}</span>
          </div>
        </div>
      </div>

      <div className={styles.details}>
        <div className={styles.detailRow}>
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          {training.studio.name}
        </div>
        <div className={styles.detailRow}>
          <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="9" y1="21" x2="9" y2="9" />
          </svg>
          {training.room.name}
        </div>
      </div>

      <div className={styles.bottomRow}>
        <div className={styles.trainers}>
          {training.trainers.map((t) =>
            t.photoUrl ? (
              <img
                key={t.id}
                className={styles.trainerAvatar}
                src={t.photoUrl}
                alt={`${t.firstName} ${t.lastName}`}
              />
            ) : (
              <div key={t.id} className={styles.trainerAvatarPlaceholder}>
                {getInitials(t.firstName, t.lastName)}
              </div>
            ),
          )}
          <span className={styles.trainerNames}>
            {training.trainers.map((t) => `${t.firstName} ${t.lastName}`).join(', ')}
          </span>
        </div>

        <div className={styles.capacityBlock}>
          <div className={styles.capacityMeta}>
            <span>{training.clientsCount}/{training.maxClientsCount} мест</span>
            <span>{getRemainingText(training.clientsCount, training.maxClientsCount)}</span>
          </div>
          <div className={styles.capacityBar}>
            <div
              className={styles.capacityFill}
              style={{ width: `${capacityPercent}%`, backgroundColor: capacityColor }}
            />
          </div>
        </div>

        <span className={styles.arrow}>›</span>
      </div>
    </div>
  );
}
