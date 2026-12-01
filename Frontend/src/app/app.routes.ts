import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Explore a Fórmula 1 através dos dados | ApexMetrics',
    loadComponent: () => import('./features/landing/landing').then((module) => module.Landing),
  },
  {
    path: 'dashboard',
    title: 'Painel | ApexMetrics',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'constructors',
    title: 'Equipes | ApexMetrics',
    loadComponent: () => import('./features/constructors/constructors').then((m) => m.Constructors),
  },
  {
    path: 'drivers',
    title: 'Pilotos | ApexMetrics',
    loadComponent: () => import('./features/drivers/drivers').then((m) => m.Drivers),
  },
  {
    path: 'races',
    title: 'Corridas | ApexMetrics',
    loadComponent: () => import('./features/races/races').then((m) => m.Races),
  },
  {
    path: 'statistics',
    title: 'Estatísticas | ApexMetrics',
    loadComponent: () => import('./features/statistics/statistics').then((m) => m.Statistics),
  },
  {
    path: 'settings',
    title: 'Configurações | ApexMetrics',
    loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
  },
  { path: '**', redirectTo: 'dashboard' },
];
