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
      eyebrow="Default registration"
      title="Every signup starts as a customer account."
      subtitle="Workers do not register directly. They first become customers or apply through the dedicated partner onboarding flow."
    >
      <div auth-side class="story-points">
        <div class="story-point">
          <strong>Customer-first model</strong>
          <span>Any direct signup creates a user account for booking home services.</span>
        </div>
      </div>

      <div class="auth-panel">
        <div>
          <p class="eyebrow">Customer registration</p>
          <h2 class="page-title">Create your FixNow account</h2>
          <p class="page-subtitle">Book nearby experts, track jobs, and manage your service history.</p>
        </div>

        @if (message()) {
          <div class="message" [class.error]="message()?.type === 'error'">
            {{ message()?.text }}
          </div>
        }

        <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()">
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
            <span class="form-label">Location</span>
            <select class="field-select" formControlName="locationId">
              @for (location of locations(); track location.id) {
                <option [value]="location.id">{{ location.name }}</option>
              }
            </select>
          </label>

          <label class="form-field">
            <span class="form-label">Password</span>
            <input class="field-control" type="password" formControlName="password" />
          </label>

          <button type="submit" class="btn" [disabled]="form.invalid">Create account</button>
        </form>

        <div class="link-row">
          <a routerLink="/auth/login">Already have an account?</a>
          <a routerLink="/auth/partner">Become a Partner</a>
        </div>
      </div>
    </app-auth-shell>
  `,
  styles: [
    `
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

      .link-row {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
        color: var(--accent-strong);
        font-weight: 700;
      }
    `
  ]
})
export class RegisterPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly discovery = inject(DiscoveryService);

  readonly locations = computed(() => this.discovery.serviceableLocations());
  readonly message = signal<{ text: string; type: 'success' | 'error' } | null>(null);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(10)]],
    locationId: ['loc-meerut', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const result = this.auth.registerUser(this.form.getRawValue());
    this.message.set({
      text: result.message,
      type: result.success ? 'success' : 'error'
    });

    if (result.success && result.route) {
      void this.router.navigateByUrl(result.route);
    }
  }
}
