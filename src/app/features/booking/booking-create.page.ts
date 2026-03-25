import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { BookingService } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { MockDataService } from '../../core/services/mock-data.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CurrencyPipe],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Booking flow</span>
        <h2 class="page-title">Confirm your service request</h2>
        <p class="page-subtitle">Review the worker, set your visit timing, and place the booking.</p>
      </div>

      @if (selectedService() && selectedWorker()) {
        <div class="booking-layout">
          <section class="card panel summary-panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">{{ selectedService()!.name }}</h3>
                <p class="section-subtitle">{{ selectedWorker()!.name }} will receive this request.</p>
              </div>

              <span class="badge accepted">Within {{ selectedWorker()!.distanceLabel }}</span>
            </div>

            <div class="chip-row">
              <span class="chip">{{ selectedWorker()!.experienceYears }} yrs exp</span>
              <span class="chip">{{ selectedWorker()!.rating }} rating</span>
              <span class="chip">Starts {{ selectedService()!.startingPrice | currency: 'INR' : 'symbol' : '1.0-0' }}</span>
            </div>

            <p class="section-subtitle">{{ selectedWorker()!.details }}</p>
          </section>

          <section class="card panel">
            <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()">
              <label class="form-field">
                <span class="form-label">Booking type</span>
                <select class="field-select" formControlName="scheduleType">
                  <option value="now">Now</option>
                  <option value="schedule">Schedule</option>
                </select>
              </label>

              @if (form.controls.scheduleType.getRawValue() === 'schedule') {
                <label class="form-field">
                  <span class="form-label">Scheduled date and time</span>
                  <input class="field-control" type="datetime-local" formControlName="scheduledAt" />
                </label>
              }

              <label class="form-field">
                <span class="form-label">Address</span>
                <input class="field-control" type="text" formControlName="address" />
              </label>

              <label class="form-field">
                <span class="form-label">City</span>
                <input class="field-control" type="text" formControlName="city" />
              </label>

              <label class="form-field">
                <span class="form-label">Notes</span>
                <textarea class="field-textarea" formControlName="notes"></textarea>
              </label>

              <div class="action-row">
                <button type="button" class="btn-ghost" (click)="goBack()">Back</button>
                <button type="submit" class="btn" [disabled]="form.invalid">Confirm booking</button>
              </div>
            </form>
          </section>
        </div>
      } @else {
        <div class="empty-state">Select a service and worker from the customer dashboard first.</div>
      }
    </section>
  `,
  styles: `
    .booking-layout {
      display: grid;
      gap: 1rem;
    }

    .summary-panel {
      align-self: start;
    }

    @media (min-width: 960px) {
      .booking-layout {
        grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
      }
    }
  `
})
export class BookingCreatePage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly mockData = inject(MockDataService);
  private readonly bookingService = inject(BookingService);

  readonly serviceId = this.route.snapshot.queryParamMap.get('serviceId');
  readonly workerId = this.route.snapshot.queryParamMap.get('workerId');

  readonly selectedService = computed(
    () => this.mockData.services().find((service) => service.id === this.serviceId) ?? null
  );
  readonly selectedWorker = computed(() => {
    const worker = this.mockData.workers().find((item) => item.id === this.workerId);
    const user = worker ? this.mockData.users().find((item) => item.id === worker.userId) : null;

    if (!worker || !user) {
      return null;
    }

    return {
      ...worker,
      name: user.name,
      rating: worker.rating || 4.7,
      distanceLabel: '10 km',
      details: worker.details
    };
  });

  readonly form = this.fb.nonNullable.group({
    scheduleType: ['now' as 'now' | 'schedule', [Validators.required]],
    scheduledAt: [''],
    address: ['74 Civil Lines', [Validators.required, Validators.minLength(8)]],
    city: ['Meerut', [Validators.required]],
    notes: ['Need quick inspection before repair.', [Validators.required, Validators.minLength(10)]]
  });

  submit(): void {
    if (this.form.invalid || !this.auth.user() || !this.selectedService() || !this.workerId) {
      this.form.markAllAsTouched();
      return;
    }

    this.bookingService.createBooking({
      userId: this.auth.user()!.id,
      workerId: this.workerId,
      serviceId: this.selectedService()!.id,
      scheduleType: this.form.getRawValue().scheduleType,
      scheduledAt:
        this.form.getRawValue().scheduleType === 'schedule'
          ? this.form.getRawValue().scheduledAt
          : undefined,
      address: this.form.getRawValue().address,
      city: this.form.getRawValue().city,
      notes: this.form.getRawValue().notes,
      price: this.selectedService()!.startingPrice
    });

    void this.router.navigateByUrl('/app/booking/history');
  }

  goBack(): void {
    void this.router.navigateByUrl('/app/user/home');
  }
}
