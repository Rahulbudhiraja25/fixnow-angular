import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { AuthShellComponent } from '../../layout/components/auth-shell.component';
import { OtpInputComponent } from '../../shared/components/otp-input.component';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AuthShellComponent, OtpInputComponent],
  template: `
    <app-auth-shell
      eyebrow="OTP validation"
      title="Change your FixNow password."
      subtitle="This mock flow uses OTP 111111 so you can test recovery without integrating SMS or email."
    >
      <div class="auth-panel">
        <div>
          <p class="eyebrow">Change password</p>
          <h2 class="page-title">Reset with OTP</h2>
          <p class="page-subtitle">Enter the account email, OTP, and your new password.</p>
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

          <app-otp-input formControlName="otp" label="OTP"></app-otp-input>

          <label class="form-field">
            <span class="form-label">New password</span>
            <input class="field-control" type="password" formControlName="password" />
          </label>

          <button type="submit" class="btn" [disabled]="form.invalid">Update password</button>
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
export class ResetPasswordPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly message = signal<{ text: string; type: 'success' | 'error' } | null>(null);
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    otp: ['', [Validators.required, Validators.minLength(6)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, otp, password } = this.form.getRawValue();
    const result = this.auth.resetPassword(email, otp, password);

    this.message.set({
      text: result.message,
      type: result.success ? 'success' : 'error'
    });

    if (result.success && result.route) {
      void this.router.navigateByUrl(result.route);
    }
  }
}
