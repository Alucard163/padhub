import type { TrainingModalProps } from '../../types/schedule.types';
import { Modal } from '../../../../components/ui/Modal/Modal';
import { Badge } from '../../../../components/ui/Badge/Badge';
import {
  formatCancellationDeadline,
  formatTrainingTimeRange,
} from '../../utils/date-format';
import styles from './TrainingModal.module.css';

function getInitials(firstName: string, lastName: string): string {
  return `${firstName[0]}${lastName[0]}`;
}

function getCapacityColor(current: number, max: number): string {
  if (current >= max) return 'var(--color-full)';
  if (current / max >= 0.75) return 'var(--color-warning)';
  return 'var(--color-success)';
}

export function TrainingModal({ training, open, onClose }: TrainingModalProps) {
  if (!training) return null;

  const capacityPercent = Math.min(
    (training.clientsCount / training.maxClientsCount) * 100,
    100,
  );
  const capacityColor = getCapacityColor(training.clientsCount, training.maxClientsCount);

  return (
    <Modal open={open} onClose={onClose}>
      <div className={styles.header}>
        <div className={styles.time}>
          {formatTrainingTimeRange(training.timeFrom, training.timeTo)}
        </div>
        <div className={styles.direction}>{training.directionName}</div>
        <Badge status={training.status} />
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Информация</div>
        <div className={styles.infoRow}>
          <svg className={styles.infoIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>{training.studio.name}{training.studio.address ? ` — ${training.studio.address}` : ''}</span>
        </div>
        <div className={styles.infoRow}>
          <svg className={styles.infoIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="9" y1="21" x2="9" y2="9" />
          </svg>
          <span>{training.room.name}</span>
        </div>
        <div className={styles.infoRow}>
          <svg className={styles.infoIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>Продолжительность: {training.directionDuration ?? '—'}</span>
        </div>
      </div>

      {training.trainers.length > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Тренер{training.trainers.length > 1 ? 'ы' : ''}</div>
          {training.trainers.map((t) => (
            <div key={t.id} className={styles.trainerCard}>
              {t.photoUrl ? (
                <img
                  className={styles.trainerPhoto}
                  src={t.photoUrl}
                  alt={`${t.firstName} ${t.lastName}`}
                />
              ) : (
                <div className={styles.trainerPhotoPlaceholder}>
                  {getInitials(t.firstName, t.lastName)}
                </div>
              )}
              <div className={styles.trainerInfo}>
                <span className={styles.trainerName}>{t.firstName} {t.lastName}</span>
                {t.gradeName && <span className={styles.trainerGrade}>{t.gradeName}</span>}
                {t.bio && <span className={styles.trainerBio}>{t.bio}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Вместимость</div>
        <div className={styles.capacityBlock}>
          <div className={styles.capacityBar}>
            <div
              className={styles.capacityFill}
              style={{ width: `${capacityPercent}%`, backgroundColor: capacityColor }}
            />
          </div>
          <span className={styles.capacityText}>
            {training.clientsCount}/{training.maxClientsCount}
          </span>
        </div>
      </div>

      {training.cancellationDeadline && (
        <div className={styles.deadline}>
          Отмена до: {formatCancellationDeadline(training.cancellationDeadline)}
        </div>
      )}
    </Modal>
  );
}
