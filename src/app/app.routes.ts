import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.page').then((module) => module.HomePage),
    title: 'Explore Cambodia | Cambodia Trip Booking',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/pages/not-found.page').then((module) => module.NotFoundPage),
    title: 'Page not found | Cambodia Trip Booking',
  },
];