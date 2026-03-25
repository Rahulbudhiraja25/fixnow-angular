import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { startWith } from 'rxjs';

import { DiscoveryService } from '../../core/services/discovery.service';
import { ServiceCardComponent } from '../../shared/components/service-card.component';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ServiceCardComponent],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Service catalog</span>
        <h2 class="page-title">Explore every FixNow category</h2>
        <p class="page-subtitle">
          Admin-managed categories appear here automatically, so customers always browse the current catalog.
        </p>
      </div>

      <section class="card panel">
        <form class="form-grid" [formGroup]="form">
          <label class="form-field">
            <span class="form-label">Search catalog</span>
            <input class="field-control" type="text" formControlName="search" placeholder="Search services..." />
          </label>
        </form>
      </section>

      <section class="cards-grid catalog-grid">
        @for (service of filteredServices(); track service.id) {
          <app-service-card
            [service]="service"
            actionLabel="Find workers"
            (selected)="openService(service.id)"
          />
        }
      </section>
    </section>
  `,
  styles: `
    .catalog-grid {
      margin-top: 1rem;
    }
  `
})
export class ServicesPage {
  private readonly fb = inject(FormBuilder);
  private readonly discovery = inject(DiscoveryService);
  private readonly router = inject(Router);

  readonly form = this.fb.nonNullable.group({
    search: ['']
  });

  private readonly searchValue = toSignal(
    this.form.controls.search.valueChanges.pipe(startWith(this.form.controls.search.getRawValue())),
    { initialValue: '' }
  );

  readonly filteredServices = computed(() => {
    const query = this.searchValue().trim().toLowerCase();

    return this.discovery.serviceCatalog().filter((service) =>
      query ? `${service.name} ${service.description}`.toLowerCase().includes(query) : true
    );
  });

  openService(serviceId: string): void {
    void this.router.navigate(['/app/user/home'], { queryParams: { serviceId } });
  }
}
