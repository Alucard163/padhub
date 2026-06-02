import { Controller, Get } from '@nestjs/common';
import { type StudioResponseDto, toStudioResponse } from '../dto/response/studio.response.dto';
import { SwaggerGetStudios } from '../swagger/studio.swagger';
import { GetStudiosUseCase } from '../../application/use-cases/get-studios.use-case';

@Controller('api/studios')
export class StudioController {
  constructor(private readonly getStudios: GetStudiosUseCase) {}

  @Get()
  @SwaggerGetStudios()
  async getAll(): Promise<StudioResponseDto[]> {
    const studios = await this.getStudios.execute();
    return studios.map(toStudioResponse);
  }
}
