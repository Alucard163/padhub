import type { StudioFilterProps } from '../../types/studio-filter.types';
import styles from './StudioFilter.module.css';

export function StudioFilter({ studios, selectedStudioId, onSelectStudio }: StudioFilterProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.label}>Студия</div>
      <select
        className={styles.select}
        value={selectedStudioId ?? ''}
        onChange={(e) => onSelectStudio(e.target.value || null)}
      >
        <option value="">Все студии</option>
        {studios.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}
