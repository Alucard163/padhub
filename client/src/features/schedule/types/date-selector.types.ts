export interface DateItem {
  date: string;
  trainingCount: number;
}

export interface DateSelectorProps {
  selectedDate: string | null;
  availableDates: DateItem[];
  onSelectDate: (date: string | null) => void;
}

export interface DateInfo {
  key: string;
  dayOfWeek: string;
  dayNum: number;
  month: string;
  trainingCount: number;
}
