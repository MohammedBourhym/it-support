import { Routes } from '@angular/router';
import { authGuard } from './features/auth/guard/auth.guard';
import { roleGuard } from './features/auth/guard/role.guard';

export const routes: Routes = [
  // Auth routes (no sidebar/header)
  {
    path: 'auth',
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/auth.component').then(m => m.AuthComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  // Main app routes (with sidebar/header) - Protected
  {
    path: '',
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'tickets',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.page').then(m => m.DashboardComponent)
      },
      {
        path: 'tickets',
        loadComponent: () =>
          import('./features/ticket/ticket.page').then(m => m.TicketComponent)
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./features/chat/chat.page').then(m => m.ChatComponent)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/user/user.page').then(m => m.UserComponent),
        canActivate: [roleGuard(['admin'])] // Only admin can access users
      },
      {
        path: 'users/:id',
        loadComponent: () =>
          import('./features/user/user-details/user-details.component').then(m => m.UserDetailsComponent),
        canActivate: [roleGuard(['admin'])]
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.page').then(m => m.SettingsComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
