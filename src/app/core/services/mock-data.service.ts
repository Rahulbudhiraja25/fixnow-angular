import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, forkJoin } from 'rxjs';

import { AppUser, Booking, ServiceItem, ServiceLocation, WorkerProfile } from '../models';

interface AppCollections {
  users: AppUser[];
  workers: WorkerProfile[];
  services: ServiceItem[];
  bookings: Booking[];
  locations: ServiceLocation[];
}

type CollectionKey = keyof AppCollections;

@Injectable({ providedIn: 'root' })
export class MockDataService {
  private readonly storageVersion = '2026-03-25-v2';
  readonly users = signal<AppUser[]>([]);
  readonly workers = signal<WorkerProfile[]>([]);
  readonly services = signal<ServiceItem[]>([]);
  readonly bookings = signal<Booking[]>([]);
  readonly locations = signal<ServiceLocation[]>([]);

  private readonly storagePrefix = 'fixnow';
  private initialized = false;

  constructor(private readonly http: HttpClient) {}

  async load(): Promise<void> {
    if (this.initialized) {
      return;
    }

    const cached = this.isCurrentVersion() ? this.readCache() : null;

    if (cached) {
      this.hydrate(cached);
      this.initialized = true;
      return;
    }

    this.clearCache();

    const data = await firstValueFrom(
      forkJoin({
        users: this.http.get<AppUser[]>('/mock-data/users.json'),
        workers: this.http.get<WorkerProfile[]>('/mock-data/workers.json'),
        services: this.http.get<ServiceItem[]>('/mock-data/services.json'),
        bookings: this.http.get<Booking[]>('/mock-data/bookings.json'),
        locations: this.http.get<ServiceLocation[]>('/mock-data/locations.json')
      })
    );

    this.hydrate(data);
    this.persistAll();
    this.initialized = true;
  }

  replaceUsers(users: AppUser[]): void {
    this.users.set(users);
    this.persist('users', users);
  }

  replaceWorkers(workers: WorkerProfile[]): void {
    this.workers.set(workers);
    this.persist('workers', workers);
  }

  replaceServices(services: ServiceItem[]): void {
    this.services.set(services);
    this.persist('services', services);
  }

  replaceBookings(bookings: Booking[]): void {
    this.bookings.set(bookings);
    this.persist('bookings', bookings);
  }

  replaceLocations(locations: ServiceLocation[]): void {
    this.locations.set(locations);
    this.persist('locations', locations);
  }

  private hydrate(data: AppCollections): void {
    this.users.set(data.users);
    this.workers.set(data.workers);
    this.services.set(data.services);
    this.bookings.set(data.bookings);
    this.locations.set(data.locations);
  }

  private readCache(): AppCollections | null {
    const users = this.readCollection<AppUser>('users');
    const workers = this.readCollection<WorkerProfile>('workers');
    const services = this.readCollection<ServiceItem>('services');
    const bookings = this.readCollection<Booking>('bookings');
    const locations = this.readCollection<ServiceLocation>('locations');

    if (!users || !workers || !services || !bookings || !locations) {
      return null;
    }

    return { users, workers, services, bookings, locations };
  }

  private readCollection<T>(key: CollectionKey): T[] | null {
    const raw = localStorage.getItem(this.storageKey(key));

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as T[];
    } catch {
      return null;
    }
  }

  private persistAll(): void {
    localStorage.setItem(this.versionKey(), this.storageVersion);
    this.persist('users', this.users());
    this.persist('workers', this.workers());
    this.persist('services', this.services());
    this.persist('bookings', this.bookings());
    this.persist('locations', this.locations());
  }

  private persist<T>(key: CollectionKey, value: T): void {
    localStorage.setItem(this.storageKey(key), JSON.stringify(value));
  }

  private storageKey(key: CollectionKey): string {
    return `${this.storagePrefix}:${key}`;
  }

  private versionKey(): string {
    return `${this.storagePrefix}:version`;
  }

  private isCurrentVersion(): boolean {
    return localStorage.getItem(this.versionKey()) === this.storageVersion;
  }

  private clearCache(): void {
    localStorage.removeItem(this.versionKey());
    localStorage.removeItem(this.storageKey('users'));
    localStorage.removeItem(this.storageKey('workers'));
    localStorage.removeItem(this.storageKey('services'));
    localStorage.removeItem(this.storageKey('bookings'));
    localStorage.removeItem(this.storageKey('locations'));
  }
}
