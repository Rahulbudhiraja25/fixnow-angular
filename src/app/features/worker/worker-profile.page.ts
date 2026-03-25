import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { MockDataService } from '../../core/services/mock-data.service';
import { WorkerService } from '../../core/services/worker.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Profile management</span>
        <h2 class="page-title">Manage your partner profile</h2>
        <p class="page-subtitle">Keep your details current so customers see accurate availability and service coverage.</p>
      </div>

      @if (worker()) {
        <div class="profile-grid">
          <section class="card panel">
            <form class="form-grid" [formGroup]="form" (ngSubmit)="saveProfile()">
              <label class="form-field">
                <span class="form-label">Headline</span>
                <input class="field-control" type="text" formControlName="headline" />
              </label>

              <label class="form-field">
                <span class="form-label">Experience in years</span>
                <input class="field-control" type="number" min="1" formControlName="experienceYears" />
              </label>

              <label class="form-field">
                <span class="form-label">Profile details</span>
                <textarea class="field-textarea" formControlName="details"></textarea>
              </label>

              <label class="form-field">
                <span class="form-label">Current latitude</span>
                <input class="field-control" type="number" step="0.0001" formControlName="lat" />
              </label>

              <label class="form-field">
                <span class="form-label">Current longitude</span>
                <input class="field-control" type="number" step="0.0001" formControlName="lng" />
              </label>

              <div class="action-row">
                <button type="button" class="btn-ghost" (click)="refreshLocation()">Mock update location</button>
                <button type="submit" class="btn">Save profile</button>
              </div>
            </form>
          </section>

          <section class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">Visibility</h3>
                <p class="section-subtitle">You appear to customers only when approved and marked active.</p>
              </div>
              <span class="badge accepted">{{ worker()!.active ? 'active' : 'inactive' }}</span>
            </div>

            <div class="chip-row">
              @for (service of workerServices(); track service.id) {
                <span class="chip">{{ service.name }}</span>
              }
            </div>

            <p class="section-subtitle">
              Last updated {{ worker()!.updatedAt | date: 'medium' }}. Current location:
              {{ worker()!.currentLocation.lat }}, {{ worker()!.currentLocation.lng }}
            </p>
          </section>
        </div>
      } @else {
        <div class="empty-state">No partner profile is active for this account.</div>
      }
    </section>
  `,
  styles: `
    .profile-grid {
      display: grid;
      gap: 1rem;
    }

    @media (min-width: 960px) {
      .profile-grid {
        grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      }
    }
  `
})
export class WorkerProfilePage {
  private readonly fb = inject(FormBuilder);
  private readonly workerService = inject(WorkerService);
  private readonly mockData = inject(MockDataService);

  readonly worker = computed(() => this.workerService.currentWorker());
  readonly workerServices = computed(() =>
    this.mockData
      .services()
      .filter((service) => this.worker()?.serviceIds.includes(service.id))
  );
  readonly form = this.fb.nonNullable.group({
    headline: [this.worker()?.headline ?? '', [Validators.required, Validators.minLength(6)]],
    experienceYears: [this.worker()?.experienceYears ?? 1, [Validators.required, Validators.min(1)]],
    details: [this.worker()?.details ?? '', [Validators.required, Validators.minLength(20)]],
    lat: [this.worker()?.currentLocation.lat ?? 28.9845, [Validators.required]],
    lng: [this.worker()?.currentLocation.lng ?? 77.7064, [Validators.required]]
  });

  saveProfile(): void {
    if (this.form.invalid || !this.worker()) {
      this.form.markAllAsTouched();
      return;
    }

    const { headline, experienceYears, details, lat, lng } = this.form.getRawValue();

    this.workerService.updateDetails(this.worker()!.id, {
      headline,
      experienceYears,
      details
    });
    this.workerService.updateLocation(this.worker()!.id, { lat, lng });
  }

  refreshLocation(): void {
    if (!this.worker()) {
      return;
    }

    const current = this.worker()!.currentLocation;
    const lat = Number((current.lat + 0.0021).toFixed(4));
    const lng = Number((current.lng + 0.0017).toFixed(4));

    this.form.patchValue({ lat, lng });
    this.workerService.updateLocation(this.worker()!.id, { lat, lng });
  }
}
