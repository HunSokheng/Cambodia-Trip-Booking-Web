import type { Routes } from '@angular/router';
import { roleGuard } from './core/auth/role.guard';
import { PublicLayoutComponent } from './features/public/public-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
        title: 'Explore Cambodia | Cambodia Trip Booking',
      },
      {
        path: 'destinations',
        data: { catalogType: 'destinations' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicCatalogPage),
        title: 'Destinations | Cambodia Trip Booking',
      },
      {
        path: 'destinations/:slug',
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.DestinationDetailPage),
        title: 'Destination details | Cambodia Trip Booking',
      },
      {
        path: 'tour-packages',
        data: { catalogType: 'packages' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicCatalogPage),
        title: 'Tour packages | Cambodia Trip Booking',
      },
      {
        path: 'trips/:slug',
        loadComponent: () => import('./features/public/public-pages').then((m) => m.TripDetailPage),
        title: 'Trip details | Cambodia Trip Booking',
      },
      {
        path: 'search',
        data: { catalogType: 'all' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicCatalogPage),
        title: 'Search | Cambodia Trip Booking',
      },
      {
        path: 'about',
        data: { pageKey: 'about' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
        title: 'About us | Cambodia Trip Booking',
      },
      {
        path: 'contact',
        data: { pageKey: 'contact' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
        title: 'Contact us | Cambodia Trip Booking',
      },
      {
        path: 'faq',
        data: { pageKey: 'faq' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
        title: 'Frequently asked questions | Cambodia Trip Booking',
      },
      {
        path: 'terms',
        data: { pageKey: 'terms' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
        title: 'Terms and conditions | Cambodia Trip Booking',
      },
      {
        path: 'privacy',
        data: { pageKey: 'privacy' },
        loadComponent: () =>
          import('./features/public/public-pages').then((m) => m.PublicContentPage),
        title: 'Privacy policy | Cambodia Trip Booking',
      },
    ],
  },
  {
    path: 'auth/sign-in',
    loadComponent: () => import('./features/auth/sign-in.page').then((m) => m.SignInPage),
    title: 'Sign in | Cambodia Trip Booking',
  },
  {
    path: 'auth/register',
    data: { authPage: 'register' },
    loadComponent: () =>
      import('./features/customer/customer-portal.page').then((m) => m.CustomerAuthPage),
    title: 'Create account | Cambodia Trip Booking',
  },
  {
    path: 'auth/forgot-password',
    data: { authPage: 'forgot' },
    loadComponent: () =>
      import('./features/customer/customer-portal.page').then((m) => m.CustomerAuthPage),
    title: 'Reset password | Cambodia Trip Booking',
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
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'profile',
        data: { pageKey: 'profile' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'saved',
        data: { pageKey: 'saved' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'bookings',
        data: { pageKey: 'bookings' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'bookings/cancellation',
        data: { pageKey: 'cancellation' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'bookings/:id',
        data: { pageKey: 'bookingDetail' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'payments',
        data: { pageKey: 'payments' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'notifications',
        data: { pageKey: 'notifications' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
      },
      {
        path: 'support',
        data: { pageKey: 'support' },
        loadComponent: () =>
          import('./features/customer/customer-portal.page').then((m) => m.CustomerPortalPage),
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
          import('./features/admin/admin-portal.page').then((m) => m.AdminPortalPage),
      },
      ...[
        'destinations',
        'packages',
        'schedules',
        'availability',
        'bookings',
        'customers',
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
          import('./features/admin/admin-portal.page').then((m) => m.AdminPortalPage),
      })),
    ],
  },
  {
    path: 'forbidden',
    loadComponent: () => import('./shared/pages/forbidden.page').then((m) => m.ForbiddenPage),
    title: 'Access restricted | Cambodia Trip Booking',
  },
  {
    path: '**',
    loadComponent: () => import('./shared/pages/not-found.page').then((m) => m.NotFoundPage),
    title: 'Page not found | Cambodia Trip Booking',
  },
];
