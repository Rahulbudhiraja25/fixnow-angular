import { Routes } from '@angular/router';

import { roleGuard } from '../../core/guards/role.guard';

export const bookingRoutes: Routes = [
  {
    path: 'new',
    canActivate: [roleGuard('user')],
    data: {
      title: 'Confirm booking',
      subtitle: 'Choose now or schedule later, then send the request to the selected worker.'
    },
    loadComponent: () => import('./booking-create.page').then((m) => m.BookingCreatePage)
  },
  {
    path: 'history',
    data: {
      title: 'Booking history',
      subtitle: 'Track all bookings, follow job status, and review completed work.'
    },
    loadComponent: () => import('./booking-history.page').then((m) => m.BookingHistoryPage)
  }
];
