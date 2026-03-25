import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Data, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { Role } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { BottomNavigationComponent } from './bottom-navigation.component';
import { HeaderComponent } from './header.component';
import { SidebarComponent } from './sidebar.component';
import { NavigationItem } from '../navigation.model';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, SidebarComponent, BottomNavigationComponent],
  template: `
    <div class="shell-layout">
      <app-sidebar [items]="navigationItems()" />

      <div class="shell-content">
        <app-header
          [title]="pageTitle()"
          [subtitle]="pageSubtitle()"
          [userName]="auth.session()?.name ?? 'Guest'"
          [currentRole]="(auth.currentRole() ?? 'user')"
          [availableRoles]="auth.availableRoles()"
          (logout)="logout()"
          (roleChanged)="switchRole($event)"
        />

        <div class="shell-router">
          <router-outlet />
        </div>
      </div>

      <app-bottom-navigation [items]="navigationItems()" />
    </div>
  `,
  styles: `
    .shell-layout {
      display: grid;
      gap: 1rem;
      min-height: 100vh;
      padding: 0.75rem;
    }

    .shell-content {
      min-width: 0;
    }

    .shell-router {
      min-width: 0;
    }

    @media (min-width: 992px) {
      .shell-layout {
        grid-template-columns: 290px minmax(0, 1fr);
        align-items: start;
        padding: 1rem;
      }
    }
  `
})
export class AppShellComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly routeData = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.resolveRouteData(this.router.routerState.root))
    ),
    { initialValue: {} as Data }
  );

  readonly navigationItems = computed(() => {
    const role = this.auth.currentRole();

    const userItems: NavigationItem[] = [
      { label: 'Home', route: '/app/user/home', icon: 'HM', exact: true },
      { label: 'Services', route: '/app/services', icon: 'SV' },
      { label: 'Map', route: '/app/map', icon: 'MP' },
      { label: 'Bookings', route: '/app/booking/history', icon: 'BK' }
    ];

    const workerItems: NavigationItem[] = [
      { label: 'Dashboard', route: '/app/worker/dashboard', icon: 'DB', exact: true },
      { label: 'Requests', route: '/app/worker/requests', icon: 'RQ' },
      { label: 'Profile', route: '/app/worker/profile', icon: 'PR' },
      { label: 'Bookings', route: '/app/booking/history', icon: 'BK' }
    ];

    const adminItems: NavigationItem[] = [
      { label: 'Dashboard', route: '/app/admin/dashboard', icon: 'DB', exact: true },
      { label: 'Users', route: '/app/admin/users', icon: 'US' },
      { label: 'Workers', route: '/app/admin/workers', icon: 'WK' },
      { label: 'Services', route: '/app/admin/services', icon: 'SV' },
      { label: 'Locations', route: '/app/admin/locations', icon: 'LC' },
      { label: 'Bookings', route: '/app/admin/bookings', icon: 'BK' }
    ];

    switch (role) {
      case 'admin':
        return adminItems;
      case 'worker':
        return workerItems;
      default:
        return userItems;
    }
  });

  readonly pageTitle = computed(() => (this.routeData()['title'] as string | undefined) ?? 'FixNow');
  readonly pageSubtitle = computed(
    () =>
      (this.routeData()['subtitle'] as string | undefined) ??
      'Manage customers, partners, and service operations from one place.'
  );

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/auth/login');
  }

  switchRole(role: Role): void {
    this.auth.switchRole(role);
    const route =
      role === 'admin'
        ? '/app/admin/dashboard'
        : role === 'worker'
          ? '/app/worker/dashboard'
          : '/app/user/home';

    void this.router.navigateByUrl(route);
  }

  private resolveRouteData(route: ActivatedRoute | null | undefined): Data {
    let current = route;

    while (current?.firstChild) {
      current = current.firstChild;
    }

    return current?.snapshot?.data ?? {};
  }
}
