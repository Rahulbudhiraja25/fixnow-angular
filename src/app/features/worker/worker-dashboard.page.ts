import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { BookingService } from '../../core/services/booking.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { WorkerService } from '../../core/services/worker.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Partner operations</span>
        <h2 class="page-title">Welcome back, {{ auth.user()?.name }}</h2>
        <p class="page-subtitle">
          Keep your availability live, monitor bookings, and deliver a smooth customer experience.
        </p>
      </div>

      @if (worker()) {
        <section class="stats-grid">
          <article class="stat-card">
            <p class="stat-label">Availability</p>
            <p class="stat-value">{{ worker()!.active ? 'Active' : 'Inactive' }}</p>
          </article>

          <article class="stat-card">
            <p class="stat-label">Pending requests</p>
            <p class="stat-value">{{ pendingCount() }}</p>
          </article>

          <article class="stat-card">
            <p class="stat-label">Live jobs</p>
            <p class="stat-value">{{ activeJobsCount() }}</p>
          </article>

          <article class="stat-card">
            <p class="stat-label">Completed jobs</p>
            <p class="stat-value">{{ worker()!.jobsCompleted }}</p>
          </article>
        </section>

        <section class="dashboard-grid">
          <article class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">Availability controls</h3>
                <p class="section-subtitle">Only active approved workers appear to customers.</p>
              </div>

              <button type="button" class="btn-secondary" (click)="toggleAvailability()">
                Turn {{ worker()!.active ? 'off' : 'on' }}
              </button>
            </div>

            <div class="chip-row">
              @for (service of workerServices(); track service.id) {
                <span class="chip">{{ service.name }}</span>
              }
            </div>

            <p class="section-subtitle">{{ worker()!.details }}</p>
            <p class="section-subtitle">
              Last location refresh: {{ worker()!.updatedAt | date: 'medium' }}
            </p>
          </article>

          <article class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">Next actions</h3>
                <p class="section-subtitle">Move quickly on fresh requests and OTP checkpoints.</p>
              </div>
            </div>

            <div class="action-stack">
              <a class="btn" routerLink="/app/worker/requests">Open requests queue</a>
              <a class="btn-ghost" routerLink="/app/worker/profile">Update partner profile</a>
            </div>
          </article>

          <article class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">Queue snapshot</h3>
                <p class="section-subtitle">Recent jobs waiting for action or already in motion.</p>
              </div>
            </div>

            @if (recentJobs().length) {
              <div class="table-like">
                @for (job of recentJobs(); track job.id) {
                  <div class="table-row">
                    <div>
                      <p class="section-title">{{ job.serviceName }}</p>
                      <p class="section-subtitle">{{ job.customerName }} • {{ job.city }}</p>
                    </div>
                    <span class="badge" [class]="job.status">{{ job.status }}</span>
                    <a class="btn-ghost" routerLink="/app/worker/requests">Open</a>
                  </div>
                }
              </div>
            } @else {
              <div class="empty-state">No partner-side jobs yet. New customer bookings will appear here.</div>
            }
          </article>

          <article class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">Coverage and visibility</h3>
                <p class="section-subtitle">Where you are visible and what customers see.</p>
              </div>
            </div>

            <div class="chip-row">
              @for (area of serviceAreas(); track area) {
                <span class="chip">{{ area }}</span>
              }
            </div>

            <p class="section-subtitle">
              Current coordinates: {{ worker()!.currentLocation.lat }}, {{ worker()!.currentLocation.lng }}
            </p>
            <p class="section-subtitle">
              Rating {{ worker()!.rating }} with {{ worker()!.jobsCompleted }} completed jobs.
            </p>
          </article>
        </section>
      } @else {
        <div class="empty-state">No approved worker profile found for this account.</div>
      }
    </section>
  `,
  styles: `
    .dashboard-grid {
      display: grid;
      gap: 1rem;
      margin-top: 1rem;
    }

    .action-stack {
      display: grid;
      gap: 0.75rem;
    }

    @media (min-width: 960px) {
      .dashboard-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `
})
export class WorkerDashboardPage {
  protected readonly auth = inject(AuthService);
  private readonly workerService = inject(WorkerService);
  private readonly bookingService = inject(BookingService);
  private readonly mockData = inject(MockDataService);

  readonly worker = computed(() => this.workerService.currentWorker());
  readonly workerServices = computed(() =>
    this.mockData
      .services()
      .filter((service) => this.worker()?.serviceIds.includes(service.id))
  );
  readonly pendingCount = computed(
    () => this.bookingService.myBookings().filter((booking) => booking.status === 'pending').length
  );
  readonly activeJobsCount = computed(
    () =>
      this.bookingService
        .myBookings()
        .filter((booking) => !['pending', 'completed', 'rejected'].includes(booking.status)).length
  );
  readonly recentJobs = computed(() =>
    this.bookingService
      .myBookings()
      .slice(0, 3)
      .map((booking) => {
        const customer = this.mockData.users().find((user) => user.id === booking.userId);
        const service = this.mockData.services().find((item) => item.id === booking.serviceId);

        return {
          id: booking.id,
          status: booking.status,
          city: booking.city,
          customerName: customer?.name ?? 'Customer',
          serviceName: service?.name ?? 'Service'
        };
      })
  );
  readonly serviceAreas = computed(() =>
    this.mockData
      .locations()
      .filter((location) => this.worker()?.serviceAreaIds.includes(location.id))
      .map((location) => location.name)
  );

  toggleAvailability(): void {
    if (!this.worker()) {
      return;
    }

    this.workerService.toggleAvailability(this.worker()!.id, !this.worker()!.active);
  }
}
