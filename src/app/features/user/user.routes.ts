import { Routes } from '@angular/router';

export const userRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home'
  },
  {
    path: 'home',
    data: {
      title: 'Customer dashboard',
      subtitle: 'Choose a location, discover services, and book active workers within a 10 km radius.'
    },
    loadComponent: () => import('./user-home.page').then((m) => m.UserHomePage)
  }
];
