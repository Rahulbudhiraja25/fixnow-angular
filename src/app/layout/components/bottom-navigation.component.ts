import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { NavigationItem } from '../navigation.model';

@Component({
  selector: 'app-bottom-navigation',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="bottom-nav card">
      @for (item of items(); track item.route) {
        <a
          class="bottom-link"
          [routerLink]="item.route"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
        >
          <span class="bottom-icon">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </a>
      }
    </nav>
  `,
  styles: `
    .bottom-nav {
      position: fixed;
      inset: auto 0 0;
      z-index: 30;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.4rem;
      margin: 0.75rem;
      padding: 0.6rem;
      border-radius: 26px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(18px);
      box-shadow: var(--shadow-lg);
    }

    .bottom-link {
      display: grid;
      gap: 0.2rem;
      justify-items: center;
      padding: 0.55rem 0.4rem;
      border-radius: 18px;
      color: var(--text-soft);
      font-size: 0.76rem;
      font-weight: 800;
      text-align: center;
    }

    .bottom-icon {
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: rgba(20, 33, 61, 0.06);
      font-size: 0.82rem;
    }

    .bottom-link.active {
      background: rgba(242, 107, 58, 0.12);
      color: var(--accent-strong);
    }

    @media (min-width: 992px) {
      .bottom-nav {
        display: none;
      }
    }
  `
})
export class BottomNavigationComponent {
  readonly items = input<NavigationItem[]>([]);
}
