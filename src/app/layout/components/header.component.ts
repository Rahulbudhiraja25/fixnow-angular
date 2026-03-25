import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';

import { Role } from '../../core/models';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="header-shell card">
      <div class="brand-block">
        <div class="brand-mark">FN</div>
        <div>
          <p class="brand-name">FixNow</p>
          <p class="brand-tagline">Home Services at Your Door</p>
        </div>
      </div>

      <div class="title-block">
        <p class="eyebrow">{{ currentRoleLabel() }}</p>
        <h1>{{ title() }}</h1>
        <p>{{ subtitle() }}</p>
      </div>

      <div class="action-block">
        @if (availableRoles().length > 1) {
          <div class="role-switcher">
            @for (role of availableRoles(); track role) {
              <button
                type="button"
                class="role-pill"
                [class.active]="role === currentRole()"
                (click)="roleChanged.emit(role)"
              >
                {{ roleLabel(role) }}
              </button>
            }
          </div>
        }

        <div class="profile-block">
          <div>
            <p class="profile-label">Signed in as</p>
            <p class="profile-name">{{ userName() }}</p>
          </div>

          <button type="button" class="btn-ghost logout-btn" (click)="logout.emit()">
            Logout
          </button>
        </div>
      </div>
    </header>
  `,
  styles: `
    .header-shell {
      display: grid;
      gap: 1rem;
      padding: 1rem;
      margin-bottom: 1rem;
    }

    .brand-block,
    .profile-block {
      display: flex;
      align-items: center;
      gap: 0.9rem;
    }

    .brand-mark {
      width: 52px;
      height: 52px;
      display: grid;
      place-items: center;
      border-radius: 18px;
      background: linear-gradient(135deg, #f26b3a 0%, #ffb15c 100%);
      color: white;
      font-family: 'Sora', 'Segoe UI', sans-serif;
      font-weight: 800;
      letter-spacing: 0.08em;
      box-shadow: 0 14px 24px rgba(242, 107, 58, 0.28);
    }

    .brand-name,
    .profile-name {
      margin: 0;
      font-weight: 800;
      color: var(--text-strong);
    }

    .brand-tagline,
    .profile-label,
    .title-block p {
      margin: 0;
      color: var(--text-body);
    }

    .title-block h1 {
      margin: 0.35rem 0 0.25rem;
      font-family: 'Sora', 'Segoe UI', sans-serif;
      font-size: clamp(1.4rem, 4vw, 2.3rem);
      line-height: 1.05;
      letter-spacing: -0.04em;
    }

    .action-block {
      display: grid;
      gap: 0.9rem;
    }

    .role-switcher {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      padding: 0.35rem;
      border-radius: 999px;
      background: rgba(20, 33, 61, 0.06);
      width: fit-content;
    }

    .role-pill {
      min-height: 38px;
      padding: 0.55rem 0.95rem;
      border: none;
      border-radius: 999px;
      background: transparent;
      color: var(--text-body);
      font-weight: 800;
    }

    .role-pill.active {
      background: white;
      color: var(--accent-strong);
      box-shadow: var(--shadow-sm);
    }

    .logout-btn {
      min-width: 92px;
    }

    @media (min-width: 992px) {
      .header-shell {
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        padding: 1.2rem 1.35rem;
      }

      .action-block {
        justify-items: end;
      }
    }
  `
})
export class HeaderComponent {
  readonly title = input('FixNow');
  readonly subtitle = input('Your live operating panel for customers, workers, and admins.');
  readonly userName = input('Guest');
  readonly currentRole = input<Role>('user');
  readonly availableRoles = input<Role[]>([]);

  readonly logout = output<void>();
  readonly roleChanged = output<Role>();

  readonly currentRoleLabel = () => this.roleLabel(this.currentRole());

  roleLabel(role: Role): string {
    switch (role) {
      case 'admin':
        return 'Admin Console';
      case 'worker':
        return 'Partner Hub';
      default:
        return 'Customer App';
    }
  }
}
