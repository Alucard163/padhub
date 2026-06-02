import { useState, useCallback } from 'react';
import { Header } from './components/layout/Header/Header';
import { Container } from './components/layout/Container/Container';
import { DateSelector } from './features/schedule/components/DateSelector/DateSelector';
import { StudioFilter } from './features/schedule/components/StudioFilter/StudioFilter';
import { ScheduleGrid } from './features/schedule/components/ScheduleGrid/ScheduleGrid';
import { TrainingModal } from './features/schedule/components/TrainingModal/TrainingModal';
import { Spinner } from './components/ui/Spinner/Spinner';
import { useSchedule } from './features/schedule/hooks/useSchedule';
import { useStudios } from './features/schedule/hooks/useStudios';
import { useAvailableDates } from './features/schedule/hooks/useAvailableDates';
import type { TrainingResponse } from './api/types';
import type { ScheduleQueryParams } from './api/api-params.types';

function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function App() {
  const { trainings, loading, error, refetch } = useSchedule();
  const { studios } = useStudios();
  const { dates } = useAvailableDates();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedStudioId, setSelectedStudioId] = useState<string | null>(null);
  const [selectedTraining, setSelectedTraining] = useState<TrainingResponse | null>(null);

  const handleDateSelect = useCallback(
    (date: string | null) => {
      setSelectedDate(date);
      const params: ScheduleQueryParams = {};
      if (date) {
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);
        params.from = date;
        params.to = toDateString(nextDay);
      }
      if (selectedStudioId) params.studioId = selectedStudioId;
      refetch(params);
    },
    [selectedStudioId, refetch],
  );

  const handleStudioSelect = useCallback(
    (studioId: string | null) => {
      setSelectedStudioId(studioId);
      const params: ScheduleQueryParams = {};
      if (selectedDate) {
        const nextDay = new Date(selectedDate);
        nextDay.setDate(nextDay.getDate() + 1);
        params.from = selectedDate;
        params.to = toDateString(nextDay);
      }
      if (studioId) params.studioId = studioId;
      refetch(params);
    },
    [selectedDate, refetch],
  );

  const handleTrainingClick = useCallback((id: string) => {
    const training = trainings.find((t) => t.id === id);
    if (training) setSelectedTraining(training);
  }, [trainings]);

  return (
    <>
      <Header />
      <Container>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px 0' }}>
          <DateSelector
            selectedDate={selectedDate}
            availableDates={dates}
            onSelectDate={handleDateSelect}
          />
          <StudioFilter
            studios={studios.map((s) => ({ id: s.id, name: s.name }))}
            selectedStudioId={selectedStudioId}
            onSelectStudio={handleStudioSelect}
          />
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
              <Spinner />
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', color: 'var(--color-danger)', padding: '40px' }}>
              {error}
            </div>
          ) : (
            <ScheduleGrid
              trainings={trainings}
              onTrainingClick={handleTrainingClick}
              groupByDate={selectedDate === null}
            />
          )}
        </div>
      </Container>
      <TrainingModal
        training={selectedTraining}
        open={selectedTraining !== null}
        onClose={() => setSelectedTraining(null)}
      />
    </>
  );
}
