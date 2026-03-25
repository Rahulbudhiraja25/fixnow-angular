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
      eyebrow="Password recovery"
      title="Reset passwords with the demo OTP flow."
      subtitle="The OTP is mocked for now so the full change-password journey can be tested without a backend."
    >
      <div class="auth-panel">
        <div>
          <p class="eyebrow">Forgot password</p>
          <h2 class="page-title">Send OTP</h2>
          <p class="page-subtitle">Use your registered email and continue with OTP 111111.</p>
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

          <button type="submit" class="btn" [disabled]="form.invalid">Send OTP</button>
        </form>

        <div class="link-row">
          <a routerLink="/auth/login">Back to login</a>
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

    .link-row {
      color: var(--accent-strong);
      font-weight: 700;
    }
  `
})
export class ForgotPasswordPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly message = signal<{ text: string; type: 'success' | 'error' } | null>(null);
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const result = this.auth.requestPasswordReset(this.form.getRawValue().email);
    this.message.set({
      text: result.message,
      type: result.success ? 'success' : 'error'
    });

    if (result.success && result.route) {
      void this.router.navigateByUrl(result.route);
    }
  }
}
