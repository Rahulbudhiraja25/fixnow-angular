import { Injectable, computed } from '@angular/core';

import { GeoPoint, WorkerProfile } from '../models';
import { AuthService } from './auth.service';
import { MockDataService } from './mock-data.service';

@Injectable({ providedIn: 'root' })
export class WorkerService {
  readonly workers = computed(() => this.mockData.workers());
  readonly currentWorker = computed(() => {
    const workerId = this.auth.session()?.workerId;
    return workerId ? this.mockData.workers().find((item) => item.id === workerId) ?? null : null;
  });

  constructor(
    private readonly mockData: MockDataService,
    private readonly auth: AuthService
  ) {}

  toggleAvailability(workerId: string, active: boolean): void {
    this.updateWorker(workerId, (worker) => ({ ...worker, active }));
  }

  updateDetails(workerId: string, payload: Partial<WorkerProfile>): void {
    this.updateWorker(workerId, (worker) => ({
      ...worker,
      ...payload
    }));
  }

  updateLocation(workerId: string, currentLocation: GeoPoint): void {
    this.updateWorker(workerId, (worker) => ({
      ...worker,
      currentLocation
    }));
  }

  private updateWorker(
    workerId: string,
    updater: (worker: WorkerProfile) => WorkerProfile
  ): void {
    this.mockData.replaceWorkers(
      this.mockData.workers().map((worker) =>
        worker.id === workerId
          ? {
              ...updater(worker),
              updatedAt: new Date().toISOString()
            }
          : worker
      )
    );
  }
}
