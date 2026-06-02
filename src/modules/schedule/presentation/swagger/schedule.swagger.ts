import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TrainingResponseDto } from '../dto/response/training.response.dto';
import { AvailableDateResponseDto } from '../dto/response/available-date.response.dto';
import { SyncResponseDto } from '../dto/response/sync.response.dto';

export function SwaggerGetSchedule() {
  return function (target: object, key: string | symbol, descriptor: PropertyDescriptor) {
    ApiOperation({
      summary: 'Get training schedule',
      description: 'Returns a list of trial trainings filtered by date range and studio',
    })(target, key, descriptor);
    ApiResponse({ status: 200, description: 'List of trainings', type: [TrainingResponseDto] })(
      target,
      key,
      descriptor,
    );
  };
}

export function SwaggerGetTrainingDetails() {
  return function (target: object, key: string | symbol, descriptor: PropertyDescriptor) {
    ApiOperation({
      summary: 'Get training details',
      description: 'Returns detailed information about a specific training',
    })(target, key, descriptor);
    ApiResponse({ status: 200, description: 'Training details', type: TrainingResponseDto })(
      target,
      key,
      descriptor,
    );
    ApiResponse({ status: 404, description: 'Training not found' })(target, key, descriptor);
  };
}

export function SwaggerGetAvailableDates() {
  return function (target: object, key: string | symbol, descriptor: PropertyDescriptor) {
    ApiOperation({
      summary: 'Get available dates',
      description: 'Returns dates that have scheduled trainings',
    })(target, key, descriptor);
    ApiResponse({ status: 200, description: 'Available dates', type: [AvailableDateResponseDto] })(
      target,
      key,
      descriptor,
    );
  };
}

export function SwaggerSyncTrainings() {
  return function (target: object, key: string | symbol, descriptor: PropertyDescriptor) {
    ApiOperation({
      summary: 'Sync trainings from VivaCRM',
      description: 'Triggers manual sync of trial trainings from VivaCRM API',
    })(target, key, descriptor);
    ApiResponse({ status: 200, description: 'Sync result', type: SyncResponseDto })(
      target,
      key,
      descriptor,
    );
    ApiResponse({ status: 409, description: 'Sync already in progress' })(target, key, descriptor);
    ApiResponse({ status: 502, description: 'External API error' })(target, key, descriptor);
  };
}
