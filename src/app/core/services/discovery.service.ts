import { Injectable, computed } from '@angular/core';

import { GeoPoint, ServiceItem, WorkerMatch } from '../models';
import { calculateDistanceKm } from '../utils/geo.utils';
import { MockDataService } from './mock-data.service';

@Injectable({ providedIn: 'root' })
export class DiscoveryService {
  readonly serviceCatalog = computed(() => this.mockData.services());
  readonly serviceableLocations = computed(() =>
    this.mockData.locations().filter((item) => item.serviceable)
  );

  constructor(private readonly mockData: MockDataService) {}

  getService(serviceId: string | null): ServiceItem | undefined {
    if (!serviceId) {
      return undefined;
    }

    return this.mockData.services().find((item) => item.id === serviceId);
  }

  findNearbyWorkers(serviceId: string, origin: GeoPoint, radiusKm = 10): WorkerMatch[] {
    return this.mockData
      .workers()
      .filter(
        (worker) =>
          worker.status === 'approved' && worker.active && worker.serviceIds.includes(serviceId)
      )
      .map((worker) => {
        const user = this.mockData.users().find((item) => item.id === worker.userId);
        const distanceKm = calculateDistanceKm(origin, worker.currentLocation);

        if (!user) {
          return null;
        }

        return {
          ...worker,
          name: user.name,
          email: user.email,
          phone: user.phone,
          distanceKm
        } satisfies WorkerMatch;
      })
      .filter((worker): worker is WorkerMatch => worker !== null && worker.distanceKm <= radiusKm)
      .sort((left, right) => left.distanceKm - right.distanceKm);
  }
}
