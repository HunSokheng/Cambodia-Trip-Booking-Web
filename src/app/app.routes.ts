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
        loadComponent: () => import('./features/home/home.page').then((module) => module.HomePage),
        title: 'Explore Cambodia | Cambodia Trip Booking',
      },
      {
        path: 'destinations',
        data: { catalogType: 'destinations' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicCatalogPage),
        title: 'Destinations | Cambodia Trip Booking',
      },
      {
        path: 'destinations/:slug',
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.DestinationDetailPage),
        title: 'Destination details | Cambodia Trip Booking',
      },
      {
        path: 'tour-packages',
        data: { catalogType: 'packages' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicCatalogPage),
        title: 'Tour packages | Cambodia Trip Booking',
      },
      {
        path: 'trips/:slug',
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.TripDetailPage),
        title: 'Trip details | Cambodia Trip Booking',
      },
      {
        path: 'search',
        data: { catalogType: 'all' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicCatalogPage),
        title: 'Search | Cambodia Trip Booking',
      },
      {
        path: 'about',
        data: { pageKey: 'about' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicContentPage),
        title: 'About us | Cambodia Trip Booking',
      },
      {
        path: 'contact',
        data: { pageKey: 'contact' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicContentPage),
        title: 'Contact us | Cambodia Trip Booking',
      },
      {
        path: 'faq',
        data: { pageKey: 'faq' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicContentPage),
        title: 'Frequently asked questions | Cambodia Trip Booking',
      },
      {
        path: 'terms',
        data: { pageKey: 'terms' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicContentPage),
        title: 'Terms and conditions | Cambodia Trip Booking',
      },
      {
        path: 'privacy',
        data: { pageKey: 'privacy' },
        loadComponent: () =>
          import('./features/public/public-pages').then((module) => module.PublicContentPage),
        title: 'Privacy policy | Cambodia Trip Booking',
      },
    ],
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
