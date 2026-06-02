import { Injectable } from '@nestjs/common';
import type { Database } from './database';
import type { StudioRepositoryPort } from '../../../application/ports/studio.repository.port';
import { Studio } from '../../../domain/entities/studio.entity';

@Injectable()
export class StudioRepository implements StudioRepositoryPort {
  constructor(private readonly db: Database) {}

  async findAll(): Promise<Studio[]> {
    const rows = await this.db.selectFrom('studios').selectAll().orderBy('name', 'asc').execute();

    return rows.map(
      (r) => new Studio(r.id, r.externalId, r.name, r.address, r.city, r.mainPhotoUrl),
    );
  }
}
