import { useMemo } from 'react';
import type { DateSelectorProps, DateInfo } from '../../types/date-selector.types';
import type { DateItem } from '../../types/date-selector.types';
import styles from './DateSelector.module.css';

const DAYS_SHORT = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
const MONTHS_SHORT = ['ЯНВ', 'ФЕВ', 'МАР', 'АПР', 'МАЙ', 'ИЮН', 'ИЮЛ', 'АВГ', 'СЕН', 'ОКТ', 'НОЯ', 'ДЕК'];

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function generateDates(availableDates: DateItem[]): DateInfo[] {
  const countMap = new Map<string, number>();
  for (const d of availableDates) {
    countMap.set(d.date, d.trainingCount);
  }

  const result: DateInfo[] = [];
  const now = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const key = toDateStr(d);
    result.push({
      key,
      dayOfWeek: DAYS_SHORT[d.getDay()] ?? '',
      dayNum: d.getDate(),
      month: MONTHS_SHORT[d.getMonth()] ?? '',
      trainingCount: countMap.get(key) ?? 0,
    });
  }
  return result;
}

export function DateSelector({ selectedDate, availableDates, onSelectDate }: DateSelectorProps) {
  const dates = useMemo(() => generateDates(availableDates), [availableDates]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.label}>Дата</div>
      <div className={styles.scroll}>
        <button
          className={`${styles.allBtn} ${selectedDate === null ? styles.allActive : ''}`}
          onClick={() => onSelectDate(null)}
        >
          Все
        </button>
        {dates.map((d) => (
          <button
            key={d.key}
            className={`${styles.dateBtn} ${selectedDate === d.key ? styles.active : ''}`}
            onClick={() => onSelectDate(d.key)}
          >
            <span className={styles.dayOfWeek}>{d.dayOfWeek}</span>
            <span className={styles.dayNum}>{d.dayNum}</span>
            <span className={styles.month}>{d.month}</span>
            {d.trainingCount > 0 && (
              <span className={styles.countBadge}>{d.trainingCount}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
