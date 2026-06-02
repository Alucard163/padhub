import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { StudioResponseDto } from '../dto/response/studio.response.dto';

export function SwaggerGetStudios() {
  return function (target: object, key: string | symbol, descriptor: PropertyDescriptor) {
    ApiOperation({
      summary: 'Get all studios',
      description: 'Returns a list of all padel studios',
    })(target, key, descriptor);
    ApiResponse({ status: 200, description: 'List of studios', type: [StudioResponseDto] })(
      target,
      key,
      descriptor,
    );
  };
}
