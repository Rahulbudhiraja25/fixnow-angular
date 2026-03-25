import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';

import { AuthService } from '../../core/services/auth.service';
import { BookingService } from '../../core/services/booking.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { BookingCardComponent, BookingCardView } from '../../shared/components/booking-card.component';

@Component({
  standalone: true,
  imports: [CommonModule, BookingCardComponent],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Booking status</span>
        <h2 class="page-title">{{ auth.currentRole() === 'worker' ? 'Assigned jobs' : 'Your bookings' }}</h2>
        <p class="page-subtitle">
          {{ auth.currentRole() === 'worker'
            ? 'Track request progress from pending acceptance to completion.'
            : 'Monitor ongoing work and revisit your completed service history.' }}
        </p>
      </div>

      <section class="grid">
        @if (liveBookings().length) {
          <div class="section-header">
            <div>
              <h3 class="section-title">Live jobs</h3>
              <p class="section-subtitle">Current bookings still moving through the job flow.</p>
            </div>
          </div>

          @for (booking of liveBookings(); track booking.id) {
            <app-booking-card [booking]="booking" [counterpartLabel]="counterpartLabel()"></app-booking-card>
          }
        }

        <div class="section-header">
          <div>
            <h3 class="section-title">All history</h3>
            <p class="section-subtitle">A full view of completed, rejected, and active bookings.</p>
          </div>
        </div>

        @if (allBookings().length) {
          @for (booking of allBookings(); track booking.id) {
            <app-booking-card [booking]="booking" [counterpartLabel]="counterpartLabel()"></app-booking-card>
          }
        } @else {
          <div class="empty-state">No bookings yet. Once you confirm a request, it will appear here.</div>
        }
      </section>
    </section>
  `
})
export class BookingHistoryPage {
  protected readonly auth = inject(AuthService);
  private readonly bookingService = inject(BookingService);
  private readonly mockData = inject(MockDataService);

  readonly counterpartLabel = computed(() =>
    this.auth.currentRole() === 'worker' ? 'Customer:' : 'Worker:'
  );
  readonly allBookings = computed(() => this.mapBookings(this.bookingService.myBookings()));
  readonly liveBookings = computed(() =>
    this.mapBookings(
      this.bookingService.myBookings().filter((booking) => !['completed', 'rejected'].includes(booking.status))
    )
  );

  private mapBookings(source: ReturnType<BookingService['myBookings']>): BookingCardView[] {
    return source.map((booking) => {
      const service = this.mockData.services().find((item) => item.id === booking.serviceId);
      const worker = this.mockData.workers().find((item) => item.id === booking.workerId);
      const workerUser = worker
        ? this.mockData.users().find((item) => item.id === worker.userId)
        : null;
      const user = this.mockData.users().find((item) => item.id === booking.userId);

      return {
        id: booking.id,
        status: booking.status,
        serviceName: service?.name ?? 'Service',
        counterpartName:
          this.auth.currentRole() === 'worker'
            ? user?.name ?? 'Customer'
            : workerUser?.name ?? 'Worker',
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
