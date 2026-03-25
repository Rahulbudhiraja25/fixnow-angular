import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { startWith } from 'rxjs';

import { DiscoveryService } from '../../core/services/discovery.service';
import { MapComponent, MapMarker } from '../../shared/components/map.component';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MapComponent],
  template: `
    <section class="app-shell-page">
      <div class="page-hero">
        <span class="eyebrow">Coverage view</span>
        <h2 class="page-title">Map the active workforce</h2>
        <p class="page-subtitle">
          Use the mock map to preview which approved workers are visible to customers in a selected area.
        </p>
      </div>

      <section class="card panel">
        <form class="filters-grid" [formGroup]="form">
          <label class="form-field">
            <span class="form-label">Location</span>
            <select class="field-select" formControlName="locationId">
              @for (location of locations(); track location.id) {
                <option [value]="location.id">{{ location.name }}</option>
              }
            </select>
          </label>

          <label class="form-field">
            <span class="form-label">Service</span>
            <select class="field-select" formControlName="serviceId">
              @for (service of services(); track service.id) {
                <option [value]="service.id">{{ service.name }}</option>
              }
            </select>
          </label>
        </form>
      </section>

      @if (selectedLocation() && selectedServiceId()) {
        <app-map
          [center]="selectedLocation()!.coordinates"
          [centerLabel]="selectedLocation()!.name + ' live worker view'"
          [markers]="mapMarkers()"
        />
      }
    </section>
  `,
  styles: `
    .filters-grid {
      display: grid;
      gap: 1rem;
    }

    @media (min-width: 768px) {
      .filters-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `
})
export class MapPage {
  private readonly fb = inject(FormBuilder);
  private readonly discovery = inject(DiscoveryService);

  readonly locations = computed(() => this.discovery.serviceableLocations());
  readonly services = computed(() => this.discovery.serviceCatalog());
  readonly form = this.fb.nonNullable.group({
    locationId: ['loc-meerut'],
    serviceId: ['svc-electrician']
  });

  private readonly locationId = toSignal(
    this.form.controls.locationId.valueChanges.pipe(startWith(this.form.controls.locationId.getRawValue())),
    { initialValue: this.form.controls.locationId.getRawValue() }
  );
  protected readonly selectedServiceId = toSignal(
    this.form.controls.serviceId.valueChanges.pipe(startWith(this.form.controls.serviceId.getRawValue())),
    { initialValue: this.form.controls.serviceId.getRawValue() }
  );

  readonly selectedLocation = computed(
    () => this.locations().find((location) => location.id === this.locationId()) ?? null
  );
  readonly mapMarkers = computed<MapMarker[]>(() => {
    if (!this.selectedLocation() || !this.selectedServiceId()) {
      return [];
    }

    return this.discovery
      .findNearbyWorkers(this.selectedServiceId(), this.selectedLocation()!.coordinates)
      .map((worker) => ({
        id: worker.id,
        label: worker.name.split(' ')[0],
        coordinates: worker.currentLocation,
        status: 'accepted',
        meta: `${worker.distanceKm} km from center`
      }));
  });
}
