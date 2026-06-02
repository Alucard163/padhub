export interface StudioItem {
  id: string;
  name: string;
}

export interface StudioFilterProps {
  studios: StudioItem[];
  selectedStudioId: string | null;
  onSelectStudio: (id: string | null) => void;
}
