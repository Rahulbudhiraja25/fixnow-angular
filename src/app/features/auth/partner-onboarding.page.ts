import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { DiscoveryService } from '../../core/services/discovery.service';
import { AuthShellComponent } from '../../layout/components/auth-shell.component';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell
      eyebrow="Partner onboarding"
      title="Become a FixNow Partner."
      subtitle="Workers are never activated instantly. Applications stay pending until the admin approves them."
    >
      <div auth-side class="story-points">
        <div class="story-point">
          <strong>Controlled partner entry</strong>
          <span>Select services, share your experience, and wait for admin approval before activation.</span>
        </div>
      </div>

      <div class="auth-panel">
        <div>
          <p class="eyebrow">Become a Partner</p>
          <h2 class="page-title">Partner application</h2>
          <p class="page-subtitle">
            {{ isLoggedInUser() ? 'You are applying with your existing FixNow account.' : 'Create a customer account and partner application together.' }}
          </p>
        </div>

        @if (message()) {
          <div class="message" [class.error]="message()?.type === 'error'">
            {{ message()?.text }}
          </div>
        }

        <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()">
          @if (!isLoggedInUser()) {
            <label class="form-field">
              <span class="form-label">Full name</span>
              <input class="field-control" type="text" formControlName="name" />
            </label>

            <label class="form-field">
              <span class="form-label">Email</span>
              <input class="field-control" type="email" formControlName="email" />
            </label>

            <label class="form-field">
              <span class="form-label">Phone</span>
              <input class="field-control" type="tel" formControlName="phone" />
            </label>

            <label class="form-field">
              <span class="form-label">Password</span>
              <input class="field-control" type="password" formControlName="password" />
            </label>
          }

          <label class="form-field">
            <span class="form-label">Primary service area</span>
            <select class="field-select" formControlName="locationId">
              @for (location of locations(); track location.id) {
                <option [value]="location.id">{{ location.name }}</option>
              }
            </select>
          </label>

          <div class="form-field">
            <span class="form-label">Services you offer</span>
            <div class="checkbox-grid">
              @for (service of services(); track service.id) {
                <label class="checkbox-card">
                  <input
                    type="checkbox"
                    [checked]="selectedServices().includes(service.id)"
                    (change)="toggleService(service.id, $event)"
                  />
                  <span class="checkbox-icon" [style.background]="service.accentColor">
                    {{ service.icon }}
                  </span>
                  <span>{{ service.name }}</span>
                </label>
              }
            </div>
          </div>

          <label class="form-field">
            <span class="form-label">Experience</span>
            <input class="field-control" type="number" min="1" formControlName="experienceYears" />
          </label>

          <label class="form-field">
            <span class="form-label">Professional details</span>
            <textarea class="field-textarea" formControlName="details"></textarea>
          </label>

          <button type="submit" class="btn" [disabled]="form.invalid || !selectedServices().length">
            Submit application
          </button>
        </form>

        <div class="link-row">
          <a routerLink="/auth/login">Back to login</a>
          @if (auth.isAuthenticated()) {
            <a routerLink="/app/user/home">Return to app</a>
          }
        </div>
      </div>
    </app-auth-shell>
  `,
  styles: `
    .auth-panel {
      display: grid;
      gap: 1.25rem;
    }

    .message {
      padding: 0.9rem 1rem;
      border-radius: 18px;
      background: rgba(31, 157, 103, 0.12);
      color: var(--success);
      font-weight: 700;
    }

    .message.error {
      background: rgba(209, 67, 67, 0.12);
      color: var(--danger);
    }

    .checkbox-grid {
      display: grid;
      gap: 0.75rem;
      grid-template-columns: minmax(0, 1fr);
    }

    .checkbox-card {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.85rem 0.95rem;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.84);
      border: 1px solid rgba(20, 33, 61, 0.08);
      min-height: 76px;
    }

    .checkbox-icon {
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      border-radius: 14px;
      color: white;
      font-weight: 800;
      letter-spacing: 0.08em;
    }

    .link-row {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
      flex-wrap: wrap;
      color: var(--accent-strong);
      font-weight: 700;
    }

    .btn {
      width: 100%;
    }

    @media (min-width: 720px) {
      .checkbox-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `
})
export class PartnerOnboardingPage {
  protected readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly discovery = inject(DiscoveryService);
  private readonly router = inject(Router);

  readonly isLoggedInUser = computed(() => this.auth.isAuthenticated() && this.auth.user() !== null);
  readonly locations = computed(() => this.discovery.serviceableLocations());
  readonly services = computed(() => this.discovery.serviceCatalog());
  readonly selectedServices = signal<string[]>([]);
  readonly message = signal<{ text: string; type: 'success' | 'error' } | null>(null);
  readonly form = this.fb.nonNullable.group({
    name: [this.auth.user()?.name ?? '', [Validators.required, Validators.minLength(3)]],
    email: [this.auth.user()?.email ?? '', [Validators.required, Validators.email]],
    phone: [this.auth.user()?.phone ?? '', [Validators.required, Validators.minLength(10)]],
    password: [this.auth.user()?.password ?? 'worker123', [Validators.required, Validators.minLength(6)]],
    locationId: [this.auth.user()?.locationId ?? 'loc-meerut', [Validators.required]],
    experienceYears: [2, [Validators.required, Validators.min(1)]],
    details: ['', [Validators.required, Validators.minLength(20)]]
  });

  toggleService(serviceId: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const next = checked
      ? [...this.selectedServices(), serviceId]
      : this.selectedServices().filter((item) => item !== serviceId);

    this.selectedServices.set(next);
  }

  submit(): void {
    if (this.form.invalid || !this.selectedServices().length) {
      this.form.markAllAsTouched();
      return;
    }

    const result = this.auth.submitPartnerApplication(
      {
        ...this.form.getRawValue(),
        serviceIds: this.selectedServices()
      },
      this.auth.user()?.id
    );

    this.message.set({
      text: result.message,
      type: result.success ? 'success' : 'error'
    });

    if (result.success && result.route) {
      void this.router.navigateByUrl(result.route);
    }
  }
}
