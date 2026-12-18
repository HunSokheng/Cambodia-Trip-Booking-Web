import type { Routes } from '@angular/router';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./features/home/home.page').then((module) => module.HomePage),
    title: 'Explore Cambodia | Cambodia Trip Booking',
  },
  {
    path: 'auth/sign-in',
    loadComponent: () => import('./features/auth/sign-in.page').then((module) => module.SignInPage),
    title: 'Sign in | Cambodia Trip Booking',
  },
  {
    path: 'forbidden',
    loadComponent: () =>
      import('./shared/pages/forbidden.page').then((module) => module.ForbiddenPage),
    title: 'Access restricted | Cambodia Trip Booking',
  },
  {
    path: 'admin',
    canActivate: [roleGuard],
    data: { roles: ['admin', 'super_admin'] },
    loadComponent: () =>
      import('./features/admin/admin-dashboard.page').then((module) => module.AdminDashboardPage),
    title: 'Administration | Cambodia Trip Booking',
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/pages/not-found.page').then((module) => module.NotFoundPage),
    title: 'Page not found | Cambodia Trip Booking',
  },
];
