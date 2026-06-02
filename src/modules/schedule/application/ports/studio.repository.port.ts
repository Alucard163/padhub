import type { Studio } from '../../domain/entities/studio.entity';

export const STUDIO_REPOSITORY_PORT = Symbol('STUDIO_REPOSITORY_PORT');

export interface StudioRepositoryPort {
  findAll(): Promise<Studio[]>;
}
