import type { TrainingStatus } from '../../../api/types';
import type { BadgeProps } from './Badge.types';
import styles from './Badge.module.css';

function getStatusConfig(status: TrainingStatus) {
  switch (status) {
    case 'AVAILABLE':
      return { label: 'Доступно', cls: styles.available, dotCls: styles.dotAvailable };
    case 'FULL':
      return { label: 'Заполнено', cls: styles.full, dotCls: styles.dotFull };
  }
}

export function Badge({ status }: BadgeProps) {
  const config = getStatusConfig(status);
  return (
    <span className={`${styles.badge} ${config.cls}`}>
      <span className={`${styles.dot} ${config.dotCls}`} />
      {config.label}
    </span>
  );
}
