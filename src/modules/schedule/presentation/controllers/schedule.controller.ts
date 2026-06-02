import { Controller, Get, Query, Param, ParseUUIDPipe } from '@nestjs/common';
import { ScheduleQueryRequestDto } from '../dto/request/schedule-query.request.dto';
import { AvailableDatesRequestDto } from '../dto/request/available-dates.request.dto';
import {
  type TrainingResponseDto,
  toTrainingResponse,
} from '../dto/response/training.response.dto';
import { type AvailableDateResponseDto } from '../dto/response/available-date.response.dto';
import {
  SwaggerGetSchedule,
  SwaggerGetTrainingDetails,
  SwaggerGetAvailableDates,
} from '../swagger/schedule.swagger';
import { GetScheduleUseCase } from '../../application/use-cases/get-schedule.use-case';
import { GetTrainingDetailsUseCase } from '../../application/use-cases/get-training-details.use-case';
import { GetAvailableDatesUseCase } from '../../application/use-cases/get-available-dates.use-case';

@Controller('api/trainings')
export class ScheduleController {
  constructor(
    private readonly getScheduleUseCase: GetScheduleUseCase,
    private readonly getTrainingDetailsUseCase: GetTrainingDetailsUseCase,
    private readonly getAvailableDatesUseCase: GetAvailableDatesUseCase,
  ) {}

  @Get()
  @SwaggerGetSchedule()
  async getSchedule(@Query() query: ScheduleQueryRequestDto): Promise<TrainingResponseDto[]> {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    const trainings = await this.getScheduleUseCase.execute({ from, to, studioId: query.studioId });
    return trainings.map(toTrainingResponse);
  }

  @Get('dates')
  @SwaggerGetAvailableDates()
  async getAvailableDates(
    @Query() query: AvailableDatesRequestDto,
  ): Promise<AvailableDateResponseDto[]> {
    const now = new Date();
    const from = query.from ? new Date(query.from) : now;
    const to = query.to ? new Date(query.to) : new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    return this.getAvailableDatesUseCase.execute(from, to);
  }

  @Get(':id')
  @SwaggerGetTrainingDetails()
  async getTraining(@Param('id', ParseUUIDPipe) id: string): Promise<TrainingResponseDto> {
    const training = await this.getTrainingDetailsUseCase.execute(id);
    return toTrainingResponse(training);
  }
}
