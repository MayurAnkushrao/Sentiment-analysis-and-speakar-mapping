import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { WatchComponent } from './pages/watch/watch.component';
import { UploadComponent } from './components/upload/upload.component';
import { LandingComponent } from './pages/landing/landing.component';
import { AuthComponent } from './pages/auth/auth.component';

export const routes: Routes = [
  { path: '', component: LandingComponent }, // Default / Home
  { path: 'home', component: HomeComponent }, // Home alias
  { path: 'watch/:videoId', component: WatchComponent }, // Watch Page with ID
  { path: 'upload', component: UploadComponent }, // Upload Studio
  { path: 'land', component: LandingComponent }, // Landing/Title Page
  { path: 'login', component: AuthComponent }, // Moctale-style Auth Page
  { path: '**', redirectTo: '' }, // WILDCARD MUST BE LAST!
];
