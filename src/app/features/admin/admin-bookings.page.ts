import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';

import { BookingService } from '../../core/services/booking.service';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  standalone: true,
  imports: [CommonModule, CurrencyPipe],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Platform bookings</span>
        <h2 class="page-title">All bookings and active jobs</h2>
        <p class="page-subtitle">Review every request with customer, worker, service, and status details.</p>
      </div>

      <section class="grid">
        @for (booking of bookings(); track booking.id) {
          <article class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">{{ booking.serviceName }}</h3>
                <p class="section-subtitle">{{ booking.customerName }} with {{ booking.workerName }}</p>
              </div>
              <span class="badge" [class]="booking.status">{{ booking.status }}</span>
            </div>

            <div class="chip-row">
              <span class="chip">{{ booking.city }}</span>
              <span class="chip">{{ booking.price | currency: 'INR' : 'symbol' : '1.0-0' }}</span>
              <span class="chip">{{ booking.scheduleType }}</span>
            </div>

            <p class="section-subtitle">{{ booking.notes }}</p>
          </article>
        }
      </section>
    </section>
  `
})
export class AdminBookingsPage {
  private readonly bookingService = inject(BookingService);
  private readonly mockData = inject(MockDataService);

  readonly bookings = computed(() =>
    this.bookingService.bookings().map((booking) => {
      const service = this.mockData.services().find((item) => item.id === booking.serviceId);
      const worker = this.mockData.workers().find((item) => item.id === booking.workerId);
      const workerUser = worker
        ? this.mockData.users().find((item) => item.id === worker.userId)
        : null;
      const user = this.mockData.users().find((item) => item.id === booking.userId);

      return {
        ...booking,
        serviceName: service?.name ?? 'Service',
        customerName: user?.name ?? 'Customer',
        workerName: workerUser?.name ?? 'Worker'
      };
    })
  );
}
