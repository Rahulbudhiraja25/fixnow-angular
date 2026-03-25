import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { AuthShellComponent } from '../../layout/components/auth-shell.component';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell
      eyebrow="Sign in to continue"
      title="FixNow keeps every home service flow in motion."
      subtitle="Customers discover workers nearby, partners manage jobs, and admins approve the network."
    >
      <div auth-side class="story-points">
        <div class="story-point demo-panel">
          <strong>Demo credentials</strong>
          <span>Admin: admin&#64;fixnow.com / Admin&#64;123</span>
          <span>Customer: aarav&#64;fixnow.com / user123</span>
          <span>Partner: kavita&#64;fixnow.com / worker123</span>
        </div>
      </div>

      <div class="auth-panel">
        <div class="section-header auth-head">
          <div>
            <p class="eyebrow">Account access</p>
            <h2 class="page-title">Log in</h2>
            <p class="page-subtitle">
              Use a customer account, an approved partner account, or the predefined admin login.
            </p>
          </div>
        </div>

        @if (message()) {
          <div class="message" [class.error]="message()?.type === 'error'">
            {{ message()?.text }}
          </div>
        }

        <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()">
          <label class="form-field">
            <span class="form-label">Email</span>
            <input class="field-control" type="email" formControlName="email" />
          </label>

          <label class="form-field">
            <span class="form-label">Password</span>
            <input class="field-control" type="password" formControlName="password" />
          </label>

          <button type="submit" class="btn" [disabled]="form.invalid">Sign in</button>
        </form>

        <div class="link-row">
          <a routerLink="/auth/forgot-password">Forgot password?</a>
          <a routerLink="/auth/register">Create account</a>
        </div>

        <div class="partner-cta">
          <div>
            <p class="section-title">Become a Partner</p>
            <p class="section-subtitle">
              Join FixNow as a verified worker. Applications stay pending until admin approval.
            </p>
          </div>

          <a class="btn-secondary cta-link" routerLink="/auth/partner">Start onboarding</a>
        </div>
      </div>
    </app-auth-shell>
  `,
  styles: `
    .auth-panel {
      display: grid;
      gap: 1.25rem;
    }

    .auth-head h2 {
      margin-bottom: 0.5rem;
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

    .partner-cta {
      display: grid;
      gap: 1rem;
      padding: 1rem;
      border-radius: 24px;
      background: linear-gradient(135deg, rgba(20, 69, 82, 0.08), rgba(242, 107, 58, 0.08));
      border: 1px solid rgba(20, 33, 61, 0.08);
    }

    .cta-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .demo-panel span {
      display: block;
      color: rgba(255, 255, 255, 0.84);
      margin-top: 0.35rem;
    }
  `
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly message = signal<{ text: string; type: 'success' | 'error' } | null>(null);
  readonly form = this.fb.nonNullable.group({
    email: ['aarav@fixnow.com', [Validators.required, Validators.email]],
    password: ['user123', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const result = this.auth.login(this.form.getRawValue().email, this.form.getRawValue().password);
    this.message.set({
      text: result.message,
      type: result.success ? 'success' : 'error'
    });

    if (result.success && result.route) {
      void this.router.navigateByUrl(result.route);
    }
  }
}
