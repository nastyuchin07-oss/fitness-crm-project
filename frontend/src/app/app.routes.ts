import { Routes } from '@angular/router';
import { Login } from './page/auth/login/login';
import { Register } from './page/auth/register/register';
import { Dashboard } from './page/dashboard/dashboard';
import { Clients } from './page/clients/clients';
import { Error } from './page/error/error';
import { Profile } from './page/profile/profile';
import { authGuard } from './shared/services/auth.guard';
import { adminGuard } from './shared/services/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'clients',
    component: Clients,
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'profile',
    component: Profile,
    canActivate: [authGuard]
  },
  { path: '**', component: Error }
];
