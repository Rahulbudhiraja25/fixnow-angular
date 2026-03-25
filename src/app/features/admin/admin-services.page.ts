import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AdminService } from '../../core/services/admin.service';
import { ServiceCardComponent } from '../../shared/components/service-card.component';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ServiceCardComponent],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Catalog controls</span>
        <h2 class="page-title">Manage services</h2>
        <p class="page-subtitle">Add new service categories with names and logo text for the user catalog.</p>
      </div>

      <section class="card panel">
        <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()">
          <label class="form-field">
            <span class="form-label">Service name</span>
            <input class="field-control" type="text" formControlName="name" />
          </label>

          <label class="form-field">
            <span class="form-label">Icon text</span>
            <input class="field-control" type="text" formControlName="icon" maxlength="2" />
          </label>

          <label class="form-field">
            <span class="form-label">Description</span>
            <textarea class="field-textarea" formControlName="description"></textarea>
          </label>

          <button type="submit" class="btn" [disabled]="form.invalid">Add service</button>
        </form>
      </section>

      <section class="cards-grid" style="margin-top: 1rem;">
        @for (service of admin.services(); track service.id) {
          <app-service-card [service]="service" actionLabel="Catalog item"></app-service-card>
        }
      </section>
    </section>
  `
})
export class AdminServicesPage {
  protected readonly admin = inject(AdminService);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    icon: ['', [Validators.required, Validators.minLength(2)]],
    description: ['', [Validators.required, Validators.minLength(12)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.admin.addService(this.form.getRawValue());
    this.form.reset({
      name: '',
      icon: '',
      description: ''
    });
  }
}
