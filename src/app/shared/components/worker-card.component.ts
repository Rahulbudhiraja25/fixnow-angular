import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';

import { WorkerMatch } from '../../core/models';

@Component({
  selector: 'app-worker-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="worker-card card">
      <div class="worker-top">
        <div>
          <h3>{{ worker().name }}</h3>
          <p>{{ worker().headline }}</p>
        </div>

        <span class="badge accepted">{{ worker().distanceKm }} km away</span>
      </div>

      <div class="chip-row">
        <span class="chip">{{ worker().experienceYears }} yrs experience</span>
        <span class="chip">{{ worker().rating || 0 }} rating</span>
        <span class="chip">{{ worker().jobsCompleted }} jobs</span>
      </div>

      <p class="worker-details">{{ worker().details }}</p>

      <div class="action-row worker-actions">
        <button type="button" class="btn-secondary" (click)="selected.emit(worker())">
          {{ actionLabel() }}
        </button>
        <a class="btn-ghost" [href]="'mailto:' + worker().email">Contact</a>
      </div>
    </article>
  `,
  styles: `
    .worker-card {
      display: grid;
      gap: 1rem;
      padding: 1rem;
    }

    .worker-top {
      display: flex;
      align-items: start;
      justify-content: space-between;
      gap: 1rem;
    }

    h3,
    p {
      margin: 0;
    }

    .worker-top p,
    .worker-details {
      color: var(--text-body);
      line-height: 1.6;
    }

    .worker-actions {
      justify-content: space-between;
    }
  `
})
export class WorkerCardComponent {
  readonly worker = input.required<WorkerMatch>();
  readonly actionLabel = input('Book now');

  readonly selected = output<WorkerMatch>();
}
