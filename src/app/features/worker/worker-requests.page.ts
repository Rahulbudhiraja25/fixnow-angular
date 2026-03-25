import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';

import { BookingService } from '../../core/services/booking.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { BookingCardComponent, BookingCardView } from '../../shared/components/booking-card.component';
import { OtpInputComponent } from '../../shared/components/otp-input.component';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BookingCardComponent, OtpInputComponent],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Job workflow</span>
        <h2 class="page-title">Booking requests and live jobs</h2>
        <p class="page-subtitle">
          Move requests from pending to completion using the built-in OTP checkpoints.
        </p>
      </div>

      @if (requests().length) {
        <section class="grid">
          @for (booking of requests(); track booking.id) {
            <app-booking-card [booking]="booking" counterpartLabel="Customer:">
              <ng-container [ngSwitch]="booking.status">
                <div *ngSwitchCase="'pending'" class="action-row">
                  <button type="button" class="btn-secondary" (click)="accept(booking.id)">Accept</button>
                  <button type="button" class="btn-danger" (click)="reject(booking.id)">Reject</button>
                </div>

                <button *ngSwitchCase="'accepted'" type="button" class="btn-secondary" (click)="markOnTheWay(booking.id)">
                  Mark on the way
                </button>

                <button *ngSwitchCase="'on-the-way'" type="button" class="btn-secondary" (click)="requestStartOtp(booking.id)">
                  Request start OTP
                </button>

                <div *ngSwitchCase="'start-otp'" class="otp-row">
                  <app-otp-input [formControl]="otpControl(booking.id)" label="Start OTP"></app-otp-input>
                  <button type="button" class="btn-secondary" (click)="verifyStart(booking.id)">Verify and start</button>
                </div>

                <button *ngSwitchCase="'in-progress'" type="button" class="btn-secondary" (click)="requestCompletionOtp(booking.id)">
                  Request completion OTP
                </button>

                <div *ngSwitchCase="'completion-otp'" class="otp-row">
                  <app-otp-input [formControl]="otpControl(booking.id)" label="Completion OTP"></app-otp-input>
                  <button type="button" class="btn-secondary" (click)="verifyCompletion(booking.id)">
                    Verify and complete
                  </button>
                </div>
              </ng-container>
            </app-booking-card>
          }
        </section>
      } @else {
        <div class="empty-state">No requests yet. New bookings will appear here instantly.</div>
      }
    </section>
  `,
  styles: `
    .otp-row {
      display: grid;
      gap: 0.75rem;
      width: 100%;
    }

    @media (min-width: 768px) {
      .otp-row {
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: end;
      }
    }
  `
})
export class WorkerRequestsPage {
  private readonly bookingService = inject(BookingService);
  private readonly mockData = inject(MockDataService);

  readonly otpForm = new FormRecord<FormControl<string>>({});
  readonly requests = computed(() => this.mapBookings(this.bookingService.myBookings()));

  accept(bookingId: string): void {
    this.bookingService.acceptBooking(bookingId);
  }

  reject(bookingId: string): void {
    this.bookingService.rejectBooking(bookingId);
  }

  markOnTheWay(bookingId: string): void {
    this.bookingService.markOnTheWay(bookingId);
  }

  requestStartOtp(bookingId: string): void {
    this.bookingService.requestStartOtp(bookingId);
  }

  verifyStart(bookingId: string): void {
    this.bookingService.verifyStartOtp(bookingId, this.otpControl(bookingId).getRawValue());
    this.otpControl(bookingId).reset('');
  }

  requestCompletionOtp(bookingId: string): void {
    this.bookingService.requestCompletionOtp(bookingId);
  }

  verifyCompletion(bookingId: string): void {
    this.bookingService.verifyCompletionOtp(bookingId, this.otpControl(bookingId).getRawValue());
    this.otpControl(bookingId).reset('');
  }

  otpControl(bookingId: string): FormControl<string> {
    const existing = this.otpForm.controls[bookingId];

    if (existing) {
      return existing;
    }

    const control = new FormControl('', { nonNullable: true });
    this.otpForm.addControl(bookingId, control);
    return control;
  }

  private mapBookings(source: ReturnType<BookingService['myBookings']>): BookingCardView[] {
    return source.map((booking) => {
      const user = this.mockData.users().find((item) => item.id === booking.userId);
      const service = this.mockData.services().find((item) => item.id === booking.serviceId);

      return {
        id: booking.id,
        status: booking.status,
        serviceName: service?.name ?? 'Service',
        counterpartName: user?.name ?? 'Customer',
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
