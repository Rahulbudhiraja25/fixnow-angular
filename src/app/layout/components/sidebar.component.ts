import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { NavigationItem } from '../navigation.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar card">
      <p class="sidebar-label">Workspace</p>

      <nav class="sidebar-nav">
        @for (item of items(); track item.route) {
          <a
            class="nav-link"
            [routerLink]="item.route"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
          >
            <span class="nav-icon">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>
    </aside>
  `,
  styles: `
    .sidebar {
      position: sticky;
      top: 1.5rem;
      display: none;
      padding: 1rem;
      border-radius: 28px;
      min-height: calc(100vh - 3rem);
      align-self: start;
    }

    .sidebar-label {
      margin: 0 0 1rem;
      color: var(--text-soft);
      font-size: 0.82rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .sidebar-nav {
      display: grid;
      gap: 0.55rem;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      min-height: 52px;
      padding: 0.85rem 0.95rem;
      border-radius: 18px;
      color: var(--text-body);
      font-weight: 700;
      transition:
        background-color 180ms ease,
        transform 180ms ease;
    }

    .nav-link:hover,
    .nav-link.active {
      background: rgba(242, 107, 58, 0.12);
      color: var(--accent-strong);
      transform: translateX(2px);
    }

    .nav-icon {
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: rgba(20, 33, 61, 0.06);
      font-weight: 800;
    }

    @media (min-width: 992px) {
      .sidebar {
        display: block;
      }
    }
  `
})
export class SidebarComponent {
  readonly items = input<NavigationItem[]>([]);
}
