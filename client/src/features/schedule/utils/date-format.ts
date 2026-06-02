const MOSCOW_TIME_ZONE = 'Europe/Moscow';

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: MOSCOW_TIME_ZONE,
});

const deadlineFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: MOSCOW_TIME_ZONE,
});

const dateLineFormatter = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  timeZone: MOSCOW_TIME_ZONE,
});

const dateBadgeFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  timeZone: MOSCOW_TIME_ZONE,
});

const dateKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: MOSCOW_TIME_ZONE,
});

const sectionDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: MOSCOW_TIME_ZONE,
});

export function formatTrainingTime(value: string): string {
  return timeFormatter.format(new Date(value));
}

export function formatTrainingTimeRange(timeFrom: string, timeTo: string): string {
  return `${formatTrainingTime(timeFrom)} – ${formatTrainingTime(timeTo)}`;
}

export function formatCancellationDeadline(value: string): string {
  return deadlineFormatter.format(new Date(value));
}

export function formatTrainingDateLine(value: string): string {
  const formatted = dateLineFormatter.format(new Date(value));
  const [weekday = '', date = ''] = formatted.replace('.', '').split(', ');
  return `${weekday.toUpperCase()}, ${date}`;
}

export function formatDateBadge(value: string): { day: string; month: string } {
  const parts = dateBadgeFormatter.formatToParts(new Date(value));
  const day = parts.find((part) => part.type === 'day')?.value ?? '';
  const month = parts.find((part) => part.type === 'month')?.value ?? '';

  return {
    day,
    month: month.replace('.', '').toUpperCase(),
  };
}

export function formatScheduleSectionDate(value: string): string {
  const formatted = sectionDateFormatter.format(new Date(value));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function getMoscowDateKey(value: string): string {
  return dateKeyFormatter.format(new Date(value));
}
