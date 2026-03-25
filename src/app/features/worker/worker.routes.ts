import { Routes } from '@angular/router';

export const workerRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'dashboard',
    data: {
      title: 'Partner dashboard',
      subtitle: 'Stay available, review your queue, and monitor live job performance.'
    },
    loadComponent: () => import('./worker-dashboard.page').then((m) => m.WorkerDashboardPage)
  },
  {
    path: 'requests',
    data: {
      title: 'Booking requests',
      subtitle: 'Accept jobs, enter OTPs, and move each task through the service workflow.'
    },
    loadComponent: () => import('./worker-requests.page').then((m) => m.WorkerRequestsPage)
  },
  {
    path: 'profile',
    data: {
      title: 'Partner profile',
      subtitle: 'Manage availability, keep your location fresh, and refine your public worker details.'
    },
    loadComponent: () => import('./worker-profile.page').then((m) => m.WorkerProfilePage)
  }
];
