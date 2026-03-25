import { Injectable, computed } from '@angular/core';

import { ServiceItem, ServiceLocation } from '../models';
import { createId } from '../utils/id.utils';
import { BookingService } from './booking.service';
import { MockDataService } from './mock-data.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  readonly users = computed(() => this.mockData.users());
  readonly workers = computed(() => this.mockData.workers());
  readonly services = computed(() => this.mockData.services());
  readonly locations = computed(() => this.mockData.locations());
  readonly dashboardStats = computed(() => ({
    users: this.mockData.users().length,
    workers: this.mockData.workers().filter((item) => item.status === 'approved').length,
    pendingWorkers: this.mockData.workers().filter((item) => item.status === 'pending').length,
    activeJobs: this.bookingService.activeJobs().length,
    bookings: this.mockData.bookings().length
  }));

  constructor(
    private readonly mockData: MockDataService,
    private readonly bookingService: BookingService
  ) {}

  approveWorker(workerId: string): void {
    this.mockData.replaceWorkers(
      this.mockData.workers().map((worker) =>
        worker.id === workerId
          ? {
              ...worker,
              status: 'approved',
              active: true,
              updatedAt: new Date().toISOString()
            }
          : worker
      )
    );
  }

  rejectWorker(workerId: string): void {
    this.mockData.replaceWorkers(
      this.mockData.workers().map((worker) =>
        worker.id === workerId
          ? {
              ...worker,
              status: 'rejected',
              active: false,
              updatedAt: new Date().toISOString()
            }
          : worker
      )
    );
  }

  addService(payload: Pick<ServiceItem, 'name' | 'icon' | 'description'>): void {
    const service: ServiceItem = {
      id: createId('svc'),
      name: payload.name,
      icon: payload.icon,
      description: payload.description,
      accentColor: '#2449ff',
      startingPrice: 499
    };

    this.mockData.replaceServices([service, ...this.mockData.services()]);
  }

  addLocation(name: string): void {
    const location: ServiceLocation = {
      id: createId('loc'),
      name,
      state: 'Uttar Pradesh',
      serviceable: true,
      coordinates: {
        lat: 28.9845,
        lng: 77.7064
      },
      description: `Service zone for ${name}`
    };

    this.mockData.replaceLocations([location, ...this.mockData.locations()]);
  }

  removeLocation(locationId: string): void {
    this.mockData.replaceLocations(
      this.mockData.locations().filter((location) => location.id !== locationId)
    );
  }
}
