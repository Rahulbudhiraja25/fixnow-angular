import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { startWith } from 'rxjs';

import { DiscoveryService } from '../../core/services/discovery.service';
import { AuthService } from '../../core/services/auth.service';
import { BookingService } from '../../core/services/booking.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { calculateDistanceKm } from '../../core/utils/geo.utils';
import { BookingCardComponent, BookingCardView } from '../../shared/components/booking-card.component';
import { MapComponent, MapMarker } from '../../shared/components/map.component';
import { ServiceCardComponent } from '../../shared/components/service-card.component';
import { WorkerCardComponent } from '../../shared/components/worker-card.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    ServiceCardComponent,
    WorkerCardComponent,
    MapComponent,
    BookingCardComponent
  ],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Book trusted help</span>
        <h2 class="page-title">What do you need fixed today?</h2>
        <p class="page-subtitle">
          Pick a service, browse nearby approved workers, and confirm your booking in minutes.
        </p>
      </div>

      @if (auth.session()?.applicationStatus === 'pending') {
        <div class="pending-banner card panel">
          <div>
            <p class="section-title">Partner application pending</p>
            <p class="section-subtitle">
              Your worker profile is waiting for admin approval. Until then, you can keep booking services as a customer.
            </p>
          </div>
        </div>
      }

      <section class="stats-grid">
        <article class="stat-card">
          <p class="stat-label">Current area</p>
          <p class="stat-value">{{ selectedLocation()?.name ?? 'Meerut' }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Live bookings</p>
          <p class="stat-value">{{ liveBookings().length }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Completed jobs</p>
          <p class="stat-value">{{ completedBookingsCount() }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Approved pros nearby</p>
          <p class="stat-value">{{ availableProsAround() }}</p>
        </article>
      </section>

      <section class="hero-grid">
        <article class="card panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">Quick actions</h3>
              <p class="section-subtitle">Jump straight into the most-used FixNow flows.</p>
            </div>
          </div>

          <div class="action-grid">
            <a class="btn" routerLink="/app/booking/history">Track bookings</a>
            <a class="btn-ghost" routerLink="/app/services">Browse all services</a>
            <a class="btn-ghost" routerLink="/app/map">Open coverage map</a>
            <a class="btn-secondary" routerLink="/auth/partner">Become a Partner</a>
          </div>
        </article>

        <article class="card panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">Live booking snapshot</h3>
              <p class="section-subtitle">Your active jobs and latest customer-side activity.</p>
            </div>
          </div>

          @if (liveBookings().length) {
            <div class="grid">
              @for (booking of liveBookings(); track booking.id) {
                <app-booking-card [booking]="booking" counterpartLabel="Worker:"></app-booking-card>
              }
            </div>
          } @else {
            <div class="empty-state">
              No live bookings yet. Select a service below and send your first request.
            </div>
          }
        </article>
      </section>

      <section class="card panel filter-panel">
        <div class="section-header">
          <div>
            <h3 class="section-title">Discover services</h3>
            <p class="section-subtitle">Search the live service catalog managed by admin.</p>
          </div>

          @if (selectedService()) {
            <button type="button" class="btn-ghost" (click)="form.controls.serviceId.setValue('')">
              Clear selection
            </button>
          }
        </div>

        <form class="filters-grid" [formGroup]="form">
          <label class="form-field">
            <span class="form-label">Location</span>
            <select class="field-select" formControlName="locationId">
              @for (location of locations(); track location.id) {
                <option [value]="location.id">{{ location.name }}</option>
              }
            </select>
          </label>

          <label class="form-field">
            <span class="form-label">Search services</span>
            <input class="field-control" type="text" formControlName="search" placeholder="Plumbing, salon, cleaning..." />
          </label>
        </form>
      </section>

      <section class="cards-grid">
        @for (service of filteredServices(); track service.id) {
          <app-service-card
            [service]="service"
            [active]="selectedService()?.id === service.id"
            actionLabel="See nearby workers"
            (selected)="selectService(service.id)"
          />
        }
      </section>

      @if (selectedService() && selectedLocation()) {
        <section class="results-grid">
          <app-map
            [center]="selectedLocation()!.coordinates"
            [centerLabel]="'Workers near ' + selectedLocation()!.name"
            [markers]="mapMarkers()"
          />

          <section class="grid">
            <div class="section-header">
              <div>
                <h3 class="section-title">Nearby workers</h3>
                <p class="section-subtitle">
                  Showing active partners for {{ selectedService()!.name }} within 10 km.
                </p>
              </div>
              <span class="chip">{{ nearbyWorkers().length }} results</span>
            </div>

            @if (nearbyWorkers().length) {
              @for (worker of nearbyWorkers(); track worker.id) {
                <app-worker-card
                  [worker]="worker"
                  actionLabel="Book this worker"
                  (selected)="bookWorker(worker.id)"
                />
              }
            } @else {
              <div class="empty-state">
                No workers available for {{ selectedService()!.name }} in {{ selectedLocation()!.name }}.
              </div>
            }
          </section>
        </section>
      }
    </section>
  `,
  styles: `
    .pending-banner {
      margin-bottom: 1rem;
      background: linear-gradient(135deg, rgba(217, 119, 6, 0.12), rgba(242, 107, 58, 0.08));
    }

    .filter-panel {
      margin-bottom: 1rem;
    }

    .hero-grid,
    .filters-grid,
    .results-grid {
      display: grid;
      gap: 1rem;
    }

    .action-grid {
      display: grid;
      gap: 0.75rem;
    }

    @media (min-width: 960px) {
      .hero-grid,
      .filters-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .results-grid {
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        align-items: start;
      }
    }
  `
})
export class UserHomePage {
  protected readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly discovery = inject(DiscoveryService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly bookingService = inject(BookingService);
  private readonly mockData = inject(MockDataService);

  readonly form = this.fb.nonNullable.group({
    locationId: [this.auth.user()?.locationId ?? 'loc-meerut'],
    search: [''],
    serviceId: [this.route.snapshot.queryParamMap.get('serviceId') ?? '']
  });

  private readonly searchValue = toSignal(
    this.form.controls.search.valueChanges.pipe(startWith(this.form.controls.search.getRawValue())),
    { initialValue: '' }
  );
  private readonly locationId = toSignal(
    this.form.controls.locationId.valueChanges.pipe(startWith(this.form.controls.locationId.getRawValue())),
    { initialValue: this.form.controls.locationId.getRawValue() }
  );
  private readonly serviceId = toSignal(
    this.form.controls.serviceId.valueChanges.pipe(startWith(this.form.controls.serviceId.getRawValue())),
    { initialValue: this.form.controls.serviceId.getRawValue() }
  );

  readonly locations = computed(() => this.discovery.serviceableLocations());
  readonly selectedLocation = computed(
    () => this.locations().find((item) => item.id === this.locationId()) ?? null
  );
  readonly selectedService = computed(() => this.discovery.getService(this.serviceId()) ?? null);
  readonly filteredServices = computed(() => {
    const query = this.searchValue().trim().toLowerCase();

    return this.discovery.serviceCatalog().filter((service) =>
      query
        ? `${service.name} ${service.description}`.toLowerCase().includes(query)
        : true
    );
  });
  readonly nearbyWorkers = computed(() => {
    if (!this.selectedService() || !this.selectedLocation()) {
      return [];
    }

    return this.discovery.findNearbyWorkers(
      this.selectedService()!.id,
      this.selectedLocation()!.coordinates
    );
  });
  readonly mapMarkers = computed<MapMarker[]>(() =>
    this.nearbyWorkers().map((worker) => ({
      id: worker.id,
      label: worker.name.split(' ')[0],
      coordinates: worker.currentLocation,
      status: 'accepted',
      meta: `${worker.distanceKm} km away`
    }))
  );
  readonly liveBookings = computed(() =>
    this.mapBookings(
      this.bookingService
        .myBookings()
        .filter((booking) => !['completed', 'rejected'].includes(booking.status))
        .slice(0, 2)
    )
  );
  readonly completedBookingsCount = computed(
    () => this.bookingService.myBookings().filter((booking) => booking.status === 'completed').length
  );
  readonly availableProsAround = computed(() => {
    if (!this.selectedLocation()) {
      return 0;
    }

    return this.mockData
      .workers()
      .filter((worker) => worker.status === 'approved' && worker.active)
      .filter(
        (worker) => calculateDistanceKm(this.selectedLocation()!.coordinates, worker.currentLocation) <= 10
      ).length;
  });

  selectService(serviceId: string): void {
    this.form.controls.serviceId.setValue(serviceId);
  }

  bookWorker(workerId: string): void {
    if (!this.selectedService()) {
      return;
    }

    void this.router.navigate(['/app/booking/new'], {
      queryParams: {
        workerId,
        serviceId: this.selectedService()!.id,
        locationId: this.selectedLocation()?.id
      }
    });
  }

  private mapBookings(source: ReturnType<BookingService['myBookings']>): BookingCardView[] {
    return source.map((booking) => {
      const service = this.mockData.services().find((item) => item.id === booking.serviceId);
      const worker = this.mockData.workers().find((item) => item.id === booking.workerId);
      const workerUser = worker
        ? this.mockData.users().find((item) => item.id === worker.userId)
        : null;

      return {
        id: booking.id,
        status: booking.status,
        serviceName: service?.name ?? 'Service',
        counterpartName: workerUser?.name ?? 'Worker',
        address: booking.address,
        city: booking.city,
        createdAt: booking.createdAt,
        scheduledAt: booking.scheduledAt,
        scheduleType: booking.scheduleType,
        price: booking.price,
        notes: booking.notes
      };
    });
  }
}
