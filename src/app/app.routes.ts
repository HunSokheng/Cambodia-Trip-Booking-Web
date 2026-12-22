import type { Routes } from '@angular/router';
import { roleGuard } from './core/auth/role.guard';
import { PublicLayoutComponent } from './features/public/public-layout.component';

// prettier-ignore
export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'destinations',
        data: { catalogType: 'destinations' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicCatalogPage),
      },
      {
        path: 'destinations/:slug',
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.DestinationDetailPage),
      },
      {
        path: 'tour-packages',
        data: { catalogType: 'packages' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicCatalogPage),
      },
      {
        path: 'trips/:slug',
        loadComponent: () => import('./features/public/public-pages').then((m) => m.TripDetailPage),
      },
      {
        path: 'search',
        data: { catalogType: 'all' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicCatalogPage),
      },
      {
        path: 'about',
        data: { pageKey: 'about' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
      },
      {
        path: 'contact',
        data: { pageKey: 'contact' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
      },
      {
        path: 'faq',
        data: { pageKey: 'faq' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
      },
      {
        path: 'terms',
        data: { pageKey: 'terms' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
      },
      {
        path: 'privacy',
        data: { pageKey: 'privacy' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
      },
    ],
  },
  {
    path: 'auth/sign-in',
    loadComponent: () => import('./features/auth/sign-in.page').then((m) => m.SignInPage),
  },
  {
    path: 'auth/reset-password',
    loadComponent: () =>
      import('./features/auth/password-reset.page').then((m) => m.PasswordResetPage),
  },
  {
    path: 'auth/register',
    data: { authPage: 'register' },
    loadComponent: () =>
      import('./features/auth/customer-auth.page').then((m) => m.CustomerAuthPage),
  },
  {
    path: 'auth/forgot-password',
    data: { authPage: 'forgot' },
    loadComponent: () =>
      import('./features/auth/customer-auth.page').then((m) => m.CustomerAuthPage),
  },
  {
    path: 'account',
    canActivate: [roleGuard],
    data: { roles: ['customer'] },
    loadComponent: () =>
      import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalShell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        data: { pageKey: 'dashboard' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'profile',
        data: { pageKey: 'profile' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'saved',
        data: { pageKey: 'saved' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'bookings',
        data: { pageKey: 'bookings' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'bookings/cancellation',
        data: { pageKey: 'cancellation' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'bookings/:id',
        data: { pageKey: 'bookingDetail' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'payments',
        data: { pageKey: 'payments' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'notifications',
        data: { pageKey: 'notifications' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
      {
        path: 'support',
        data: { pageKey: 'support' },
        loadComponent: () =>
          import('./features/customer/customer-portal-data.page').then((m) => m.CustomerPortalDataPage),
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [roleGuard],
    data: { roles: ['admin', 'super_admin'] },
    loadComponent: () =>
      import('./features/admin/admin-portal.page').then((m) => m.AdminPortalShell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        data: { pageKey: 'dashboard' },
        loadComponent: () =>
          import('./features/admin/admin-portal-data.page').then((m) => m.AdminPortalDataPage),
      },
      ...[
        'destinations',
        'packages',
        'schedules',
        'availability',
        'bookings',
        'customers',
        'support',
        'payments',
        'refunds',
        'users',
        'roles',
        'reports',
        'audit-logs',
        'settings',
      ].map((path) => ({
        path,
        data: { pageKey: path === 'audit-logs' ? 'audit' : path },
        loadComponent: () =>
          import('./features/admin/admin-portal-data.page').then((m) => m.AdminPortalDataPage),
      })),
    ],
  },
  {
    path: 'operator/support',
    canActivate: [roleGuard],
    data: { roles: ['operator'], pageKey: 'support' },
    loadComponent: () =>
      import('./features/admin/admin-portal-data.page').then((m) => m.AdminPortalDataPage),
  },
  {
    path: 'forbidden',
    loadComponent: () => import('./shared/pages/forbidden.page').then((m) => m.ForbiddenPage),
  },
  {
    path: '**',
    loadComponent: () => import('./shared/pages/not-found.page').then((m) => m.NotFoundPage),
  },
];
