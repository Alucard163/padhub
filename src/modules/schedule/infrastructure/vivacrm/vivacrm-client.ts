import { Injectable } from '@nestjs/common';
import type { SyncConfig } from '../../../../config';
import type { VivacrmExercise, VivacrmPaginatedResponse, VivacrmStudio } from './vivacrm.types';

const EXERCISES_PATH = '/end-user/api/v1';
const STUDIOS_PATH = '/end-user/api/v1';

@Injectable()
export class VivacrmClient {
  constructor(private readonly config: SyncConfig) {}

  async fetchStudios(): Promise<VivacrmStudio[]> {
    const url = `${this.config.vivacrmBaseUrl}${STUDIOS_PATH}/${this.config.tenantKey}/studios`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`VivaCRM studios request failed: ${response.status}`);
    }
    const data: { content: VivacrmStudio[] } = await response.json();
    return data.content;
  }

  async fetchExercises(
    from: string,
    to: string,
    page: number,
    size: number,
  ): Promise<VivacrmPaginatedResponse<VivacrmExercise>> {
    const params = new URLSearchParams({
      from,
      to,
      typeId: this.config.typeId.toString(),
      size: size.toString(),
      page: page.toString(),
    });
    const url = `${this.config.vivacrmBaseUrl}${EXERCISES_PATH}/${this.config.tenantKey}/exercises/period?${params}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`VivaCRM exercises request failed: ${response.status}`);
    }
    return response.json() as Promise<VivacrmPaginatedResponse<VivacrmExercise>>;
  }

  async fetchAllExercises(from: Date, to: Date): Promise<VivacrmExercise[]> {
    const fromStr = from.toISOString().split('T')[0];
    const toStr = to.toISOString().split('T')[0];
    const allExercises: VivacrmExercise[] = [];
    let page = 0;
    const pageSize = 100;
    let isLast = false;

    while (!isLast) {
      const result = await this.fetchExercises(fromStr, toStr, page, pageSize);
      allExercises.push(...result.content);
      isLast = result.last;
      page++;
    }

    return allExercises;
  }
}
