import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home';
import { LoginPageComponent } from './pages/login';
import { MenuPageComponent } from './pages/menu';
import { AdminPageComponent } from './pages/admin';
import { ItemsPageComponent } from './pages/items';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'login', component: LoginPageComponent },
  { path: 'menu', component: MenuPageComponent },
  { path: 'items', component: ItemsPageComponent },
  { path: 'admin', component: AdminPageComponent },
  { path: '**', redirectTo: '' },
];
