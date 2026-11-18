import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SignpageComponent } from './signpage/signpage';
import { HomeRoute } from './home-route';
import { RegisterComponent } from './register/register';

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
