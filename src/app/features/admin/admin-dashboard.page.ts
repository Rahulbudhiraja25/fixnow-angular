import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdminService } from '../../core/services/admin.service';
import { BookingService } from '../../core/services/booking.service';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Operations control</span>
        <h2 class="page-title">FixNow admin console</h2>
        <p class="page-subtitle">
          Approvals, service growth, booking volume, and coverage health all live here.
        </p>
      </div>

      <section class="stats-grid">
        <article class="stat-card">
          <p class="stat-label">Customers</p>
          <p class="stat-value">{{ stats().users }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Approved workers</p>
          <p class="stat-value">{{ stats().workers }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Pending approvals</p>
          <p class="stat-value">{{ stats().pendingWorkers }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Active jobs</p>
          <p class="stat-value">{{ stats().activeJobs }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Service categories</p>
          <p class="stat-value">{{ serviceCount() }}</p>
        </article>
        <article class="stat-card">
          <p class="stat-label">Service areas</p>
          <p class="stat-value">{{ locationCount() }}</p>
        </article>
      </section>

      <section class="dashboard-grid">
        <section class="card panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">Quick admin actions</h3>
              <p class="section-subtitle">Jump into the parts of the platform that need attention most often.</p>
            </div>
          </div>

          <div class="quick-grid">
            <a class="btn" routerLink="/app/admin/workers">Review approvals</a>
            <a class="btn-ghost" routerLink="/app/admin/services">Manage services</a>
            <a class="btn-ghost" routerLink="/app/admin/locations">Manage locations</a>
            <a class="btn-secondary" routerLink="/app/admin/users">Open user list</a>
          </div>
        </section>

        <section class="card panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">Recent customers</h3>
              <p class="section-subtitle">Latest signups across active serviceable locations.</p>
            </div>
          </div>

          <div class="table-like">
            @for (user of recentUsers(); track user.id) {
              <div class="table-row">
                <div>
                  <p class="section-title">{{ user.name }}</p>
                  <p class="section-subtitle">{{ user.email }}</p>
                </div>
                <span class="chip">{{ user.location }}</span>
                <a class="btn-ghost" routerLink="/app/admin/users">View</a>
              </div>
            }
          </div>
        </section>
      </section>

      <div class="dashboard-grid">
        <section class="card panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">Pending worker applications</h3>
              <p class="section-subtitle">Approve the right partners before they go live.</p>
            </div>
            <a class="btn-ghost" routerLink="/app/admin/workers">Open worker queue</a>
          </div>

          @if (pendingWorkers().length) {
            <div class="table-like">
              @for (worker of pendingWorkers(); track worker.id) {
                <div class="table-row">
                  <div>
                    <p class="section-title">{{ worker.name }}</p>
                    <p class="section-subtitle">{{ worker.details }}</p>
                  </div>
                  <div class="chip-row">
                    @for (service of worker.services; track service) {
                      <span class="chip">{{ service }}</span>
                    }
                  </div>
                  <div class="action-row">
                    <button type="button" class="btn-secondary" (click)="approve(worker.id)">Approve</button>
                    <button type="button" class="btn-danger" (click)="reject(worker.id)">Reject</button>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">No pending worker applications right now.</div>
          }
        </section>

        <section class="card panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">Active jobs</h3>
              <p class="section-subtitle">Bookings still in motion across the platform.</p>
            </div>
            <a class="btn-ghost" routerLink="/app/admin/bookings">View all bookings</a>
          </div>

          @if (activeJobs().length) {
            <div class="table-like">
              @for (job of activeJobs(); track job.id) {
                <div class="table-row">
                  <div>
                    <p class="section-title">{{ job.serviceName }}</p>
                    <p class="section-subtitle">{{ job.customerName }} with {{ job.workerName }}</p>
                  </div>
                  <span class="badge" [class]="job.status">{{ job.status }}</span>
                  <p class="muted">{{ job.city }}</p>
                </div>
              }
            </div>
          } @else {
            <div class="empty-state">No active jobs at the moment.</div>
          }
        </section>

        <section class="card panel">
          <div class="section-header">
            <div>
              <h3 class="section-title">Coverage and catalog health</h3>
              <p class="section-subtitle">A quick scan of active locations and customer-facing categories.</p>
            </div>
          </div>

          <div class="chip-row">
            @for (location of locations(); track location.id) {
              <span class="chip">{{ location.name }}</span>
            }
          </div>

          <div class="chip-row">
            @for (service of services(); track service.id) {
              <span class="chip">{{ service.name }}</span>
            }
          </div>
        </section>
      </div>
    </section>
  `,
  styles: `
    .dashboard-grid {
      display: grid;
      gap: 1rem;
      margin-top: 1rem;
    }

    .quick-grid {
      display: grid;
      gap: 0.75rem;
    }

    @media (min-width: 1100px) {
      .dashboard-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `
})
export class AdminDashboardPage {
  private readonly admin = inject(AdminService);
  private readonly bookingService = inject(BookingService);
  private readonly mockData = inject(MockDataService);

  readonly stats = computed(() => this.admin.dashboardStats());
  readonly serviceCount = computed(() => this.admin.services().length);
  readonly locationCount = computed(() => this.admin.locations().length);
  readonly pendingWorkers = computed(() =>
    this.mockData
      .workers()
      .filter((worker) => worker.status === 'pending')
      .map((worker) => ({
        ...worker,
        name: this.mockData.users().find((user) => user.id === worker.userId)?.name ?? 'Worker',
        services: this.mockData
          .services()
          .filter((service) => worker.serviceIds.includes(service.id))
          .map((service) => service.name)
      }))
  );
  readonly activeJobs = computed(() =>
    this.bookingService.activeJobs().map((booking) => {
      const worker = this.mockData.workers().find((item) => item.id === booking.workerId);
      const workerUser = worker
        ? this.mockData.users().find((item) => item.id === worker.userId)
        : null;
      const user = this.mockData.users().find((item) => item.id === booking.userId);
      const service = this.mockData.services().find((item) => item.id === booking.serviceId);

      return {
        id: booking.id,
        status: booking.status,
        city: booking.city,
        serviceName: service?.name ?? 'Service',
        customerName: user?.name ?? 'Customer',
        workerName: workerUser?.name ?? 'Worker'
      };
    })
  );
  readonly recentUsers = computed(() =>
    [...this.admin.users()]
      .sort((left, right) => right.joinedAt.localeCompare(left.joinedAt))
      .slice(0, 4)
      .map((user) => ({
        ...user,
        location:
          this.mockData.locations().find((location) => location.id === user.locationId)?.name ??
          'Unknown'
      }))
  );
  readonly locations = computed(() => this.admin.locations());
  readonly services = computed(() => this.admin.services());

  approve(workerId: string): void {
    this.admin.approveWorker(workerId);
  }

  reject(workerId: string): void {
    this.admin.rejectWorker(workerId);
  }
}
