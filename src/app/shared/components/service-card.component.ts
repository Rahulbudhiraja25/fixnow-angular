import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';

import { ServiceItem } from '../../core/models';

@Component({
  selector: 'app-service-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="service-card card" [class.active]="active()">
      <div class="service-icon" [style.background]="service().accentColor">
        {{ service().icon }}
      </div>

      <div class="service-body">
        <div class="section-header">
          <div>
            <h3>{{ service().name }}</h3>
            <p>{{ service().description }}</p>
          </div>

          <div class="service-meta">
            <span class="chip">From Rs {{ service().startingPrice }}</span>
            @if (active()) {
              <span class="badge accepted">Selected</span>
            }
          </div>
        </div>

        <button type="button" class="btn-ghost" (click)="selected.emit(service())">
          {{ actionLabel() }}
        </button>
      </div>
    </article>
  `,
  styles: `
    .service-card {
      display: grid;
      gap: 1rem;
      padding: 1rem;
      transition:
        transform 180ms ease,
        box-shadow 180ms ease,
        border-color 180ms ease;
    }

    .service-card.active,
    .service-card:hover {
      transform: translateY(-2px);
      border-color: rgba(242, 107, 58, 0.26);
      box-shadow: var(--shadow-md);
    }

    .service-icon {
      width: 64px;
      height: 64px;
      display: grid;
      place-items: center;
      border-radius: 22px;
      color: white;
      font-family: 'Sora', 'Segoe UI', sans-serif;
      font-weight: 800;
      letter-spacing: 0.08em;
    }

    .service-body {
      display: grid;
      gap: 0.9rem;
    }

    .service-meta {
      display: grid;
      gap: 0.45rem;
      justify-items: end;
    }

    h3,
    p {
      margin: 0;
    }

    p {
      color: var(--text-body);
      line-height: 1.6;
    }
  `
})
export class ServiceCardComponent {
  readonly service = input.required<ServiceItem>();
  readonly active = input(false);
  readonly actionLabel = input('View workers');

  readonly selected = output<ServiceItem>();
}
