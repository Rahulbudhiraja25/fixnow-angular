import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';

export interface BookingCardView {
  id: string;
  status: string;
  serviceName: string;
  counterpartName: string;
  address: string;
  city: string;
  createdAt: string;
  scheduledAt?: string;
  scheduleType: 'now' | 'schedule';
  price: number;
  notes: string;
}

@Component({
  selector: 'app-booking-card',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe],
  template: `
    <article class="booking-card card">
      <div class="booking-head">
        <div>
          <p class="muted">#{{ booking().id }}</p>
          <h3>{{ booking().serviceName }}</h3>
          <p>{{ counterpartLabel() }} {{ booking().counterpartName }}</p>
        </div>

        <span class="badge" [class]="booking().status">{{ booking().status }}</span>
      </div>

      <div class="booking-meta">
        <div>
          <p class="meta-label">Address</p>
          <p>{{ booking().address }}, {{ booking().city }}</p>
        </div>

        <div>
          <p class="meta-label">Visit</p>
          <p>
            {{
              booking().scheduleType === 'schedule'
                ? (booking().scheduledAt | date: 'medium')
                : 'Immediate request'
            }}
          </p>
        </div>

        <div>
          <p class="meta-label">Amount</p>
          <p>{{ booking().price | currency: 'INR' : 'symbol' : '1.0-0' }}</p>
        </div>
      </div>

      <p class="booking-notes">{{ booking().notes }}</p>

      <div class="action-slot">
        <ng-content />
      </div>
    </article>
  `,
  styles: `
    .booking-card {
      display: grid;
      gap: 1rem;
      padding: 1rem;
    }

    .booking-head {
      display: flex;
      align-items: start;
      justify-content: space-between;
      gap: 1rem;
    }

    .booking-meta {
      display: grid;
      gap: 0.85rem;
    }

    .meta-label {
      margin: 0 0 0.25rem;
      color: var(--text-soft);
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    h3,
    p {
      margin: 0;
    }

    .booking-head p,
    .booking-meta p,
    .booking-notes {
      color: var(--text-body);
      line-height: 1.6;
    }

    .action-slot {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    @media (min-width: 768px) {
      .booking-meta {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  `
})
export class BookingCardComponent {
  readonly booking = input.required<BookingCardView>();
  readonly counterpartLabel = input('Assigned to');
}
