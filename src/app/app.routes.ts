import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard, rolesGuard } from './core/guards/role.guard';
import { AppShellComponent } from './layout/components/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'auth/login'
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes)
  },
  {
    path: 'app',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'user/home'
      },
      {
        path: 'user',
        canActivate: [roleGuard('user')],
        loadChildren: () => import('./features/user/user.routes').then((m) => m.userRoutes)
      },
      {
        path: 'worker',
        canActivate: [roleGuard('worker')],
        loadChildren: () => import('./features/worker/worker.routes').then((m) => m.workerRoutes)
      },
      {
        path: 'admin',
        canActivate: [roleGuard('admin')],
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.adminRoutes)
      },
      {
        path: 'booking',
        canActivate: [rolesGuard(['user', 'worker'])],
        loadChildren: () => import('./features/booking/booking.routes').then((m) => m.bookingRoutes)
      },
      {
        path: 'services',
        canActivate: [roleGuard('user')],
        data: {
          title: 'Service catalog',
          subtitle: 'Browse dynamic service categories and jump straight into worker discovery.'
        },
        loadComponent: () => import('./features/services/services.page').then((m) => m.ServicesPage)
      },
      {
        path: 'map',
        canActivate: [roleGuard('user')],
        data: {
          title: 'Coverage map',
          subtitle: 'Preview active workers around your selected service location with a mock live map.'
        },
        loadComponent: () => import('./features/map/map.page').then((m) => m.MapPage)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];
