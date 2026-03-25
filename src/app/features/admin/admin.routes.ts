import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'dashboard',
    data: {
      title: 'Admin dashboard',
      subtitle: 'Monitor users, partner approvals, active jobs, and booking volume from a single control center.'
    },
    loadComponent: () => import('./admin-dashboard.page').then((m) => m.AdminDashboardPage)
  },
  {
    path: 'users',
    data: {
      title: 'Manage users',
      subtitle: 'Review registered customer accounts and the areas they belong to.'
    },
    loadComponent: () => import('./admin-users.page').then((m) => m.AdminUsersPage)
  },
  {
    path: 'workers',
    data: {
      title: 'Manage workers',
      subtitle: 'Approve or reject partner applications before they become visible to customers.'
    },
    loadComponent: () => import('./admin-workers.page').then((m) => m.AdminWorkersPage)
  },
  {
    path: 'services',
    data: {
      title: 'Manage services',
      subtitle: 'Add or review the service categories available across the app.'
    },
    loadComponent: () => import('./admin-services.page').then((m) => m.AdminServicesPage)
  },
  {
    path: 'locations',
    data: {
      title: 'Manage locations',
      subtitle: 'Adjust serviceable areas and keep coverage current.'
    },
    loadComponent: () => import('./admin-locations.page').then((m) => m.AdminLocationsPage)
  },
  {
    path: 'bookings',
    data: {
      title: 'Bookings overview',
      subtitle: 'Track active jobs and review the full booking ledger.'
    },
    loadComponent: () => import('./admin-bookings.page').then((m) => m.AdminBookingsPage)
  }
];
