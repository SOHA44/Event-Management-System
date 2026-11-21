import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SignpageComponent } from './auth/signpage/signpage.component';
import { HomeRoute } from './home-route';
import { RegisterComponent } from './auth/register/register.component';

const routes: Routes = [
  { path: '', component: HomeRoute, pathMatch: 'full' },
  { path: 'signpage', component: SignpageComponent },
  { path: 'register', component: RegisterComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
