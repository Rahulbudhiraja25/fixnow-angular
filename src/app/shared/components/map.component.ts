import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';

import { GeoPoint } from '../../core/models';

export interface MapMarker {
  id: string;
  label: string;
  coordinates: GeoPoint;
  status?: string;
  meta?: string;
}

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="mock-map card">
      <div class="section-header">
        <div>
          <h3 class="section-title">Nearby coverage map</h3>
          <p class="section-subtitle">{{ centerLabel() }}</p>
        </div>

        <span class="chip">{{ markers().length }} pins</span>
      </div>

      <div class="map-canvas">
        <div class="map-center">You</div>

        @for (marker of markers(); track marker.id) {
          <div class="map-pin" [ngStyle]="markerStyle(marker)">
            <span>{{ marker.label }}</span>
          </div>
        }
      </div>

      @if (markers().length) {
        <div class="marker-list">
          @for (marker of markers(); track marker.id) {
            <div class="marker-row">
              <div>
                <p>{{ marker.label }}</p>
                <p class="muted">{{ marker.meta || 'Available near your location' }}</p>
              </div>

              @if (marker.status) {
                <span class="badge" [class]="marker.status">{{ marker.status }}</span>
              }
            </div>
          }
        </div>
      } @else {
        <div class="empty-state">No workers available for the selected service area.</div>
      }
    </section>
  `,
  styles: `
    .mock-map {
      display: grid;
      gap: 1rem;
      padding: 1rem;
    }

    .map-canvas {
      position: relative;
      min-height: 280px;
      overflow: hidden;
      border-radius: 24px;
      background:
        linear-gradient(135deg, rgba(15, 118, 110, 0.12), rgba(40, 75, 99, 0.1)),
        linear-gradient(0deg, rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0.26)),
        repeating-linear-gradient(
          90deg,
          rgba(20, 33, 61, 0.05) 0,
          rgba(20, 33, 61, 0.05) 1px,
          transparent 1px,
          transparent 46px
        ),
        repeating-linear-gradient(
          180deg,
          rgba(20, 33, 61, 0.05) 0,
          rgba(20, 33, 61, 0.05) 1px,
          transparent 1px,
          transparent 46px
        );
      border: 1px solid rgba(20, 33, 61, 0.08);
    }

    .map-center,
    .map-pin {
      position: absolute;
      display: grid;
      place-items: center;
      min-width: 52px;
      min-height: 52px;
      padding: 0.4rem 0.65rem;
      border-radius: 18px;
      font-size: 0.78rem;
      font-weight: 800;
      box-shadow: var(--shadow-sm);
    }

    .map-center {
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      background: linear-gradient(135deg, #f26b3a 0%, #ffb15c 100%);
      color: white;
    }

    .map-pin {
      background: white;
      color: var(--text-strong);
      border: 1px solid rgba(20, 33, 61, 0.08);
      transform: translate(-50%, -50%);
    }

    .marker-list {
      display: grid;
      gap: 0.75rem;
    }

    .marker-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      padding: 0.85rem 0.95rem;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.76);
      border: 1px solid rgba(20, 33, 61, 0.08);
    }

    .marker-row p {
      margin: 0;
    }
  `
})
export class MapComponent {
  readonly center = input.required<GeoPoint>();
  readonly centerLabel = input('Coverage around your selected address');
  readonly markers = input<MapMarker[]>([]);

  markerStyle(marker: MapMarker): Record<string, string> {
    const latOffset = (marker.coordinates.lat - this.center().lat) * -520;
    const lngOffset = (marker.coordinates.lng - this.center().lng) * 520;

    const top = 50 + Math.max(-34, Math.min(34, latOffset));
    const left = 50 + Math.max(-38, Math.min(38, lngOffset));

    return {
      top: `${top}%`,
      left: `${left}%`
    };
  }
}
