import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AdminService } from '../../core/services/admin.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Coverage management</span>
        <h2 class="page-title">Manage locations</h2>
        <p class="page-subtitle">Default serviceable areas can be extended or trimmed here.</p>
      </div>

      <section class="card panel">
        <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()">
          <label class="form-field">
            <span class="form-label">New location name</span>
            <input class="field-control" type="text" formControlName="name" />
          </label>

          <button type="submit" class="btn" [disabled]="form.invalid">Add location</button>
        </form>
      </section>

      <section class="grid" style="margin-top: 1rem;">
        @for (location of admin.locations(); track location.id) {
          <article class="card panel">
            <div class="section-header">
              <div>
                <h3 class="section-title">{{ location.name }}</h3>
                <p class="section-subtitle">{{ location.state }} • {{ location.description }}</p>
              </div>
              <button type="button" class="btn-danger" (click)="remove(location.id)">Remove</button>
            </div>
          </article>
        }
      </section>
    </section>
  `
})
export class AdminLocationsPage {
  protected readonly admin = inject(AdminService);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.admin.addLocation(this.form.getRawValue().name);
    this.form.reset({ name: '' });
  }

  remove(locationId: string): void {
    this.admin.removeLocation(locationId);
  }
}
