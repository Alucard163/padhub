import { Injectable, Inject } from '@nestjs/common';
import type { StudioRepositoryPort } from '../ports/studio.repository.port';
import { STUDIO_REPOSITORY_PORT } from '../ports/studio.repository.port';

@Injectable()
export class GetStudiosUseCase {
  constructor(
    @Inject(STUDIO_REPOSITORY_PORT)
    private readonly studioRepo: StudioRepositoryPort,
  ) {}

  execute() {
    return this.studioRepo.findAll();
  }
}
