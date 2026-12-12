import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';


import { HomeComponent } from './events/home/home.component';
import { SignpageComponent } from './auth/signpage/signpage.component';
import { RegisterComponent } from './auth/register/register.component';
import { EventListComponent } from './events/event-list/event-list.component';
import { EventDetailsComponent } from './events/event-details/event-details.component';
import { MyEventsComponent } from './attendee/my-events/my-events.component';
import { DashboardComponent } from './organizer/dashboard/dashboard.component';
import { EventFormComponent } from './organizer/event-form/event-form.component';
import { EditEventsComponent } from './organizer/event-form/edit-events.component';
import { CampaignsComponent } from './organizer/campaigns/campaigns.component';
import { CommunityComponent } from './community/community.component';
import { ProfileComponent } from './profile/profile.component';
import { EditProfileComponent } from './profile/edit-profile/edit-profile';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password';

const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'signpage', component: SignpageComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'events', component: EventListComponent },
  { path: 'events/:id', component: EventDetailsComponent },
  { path: 'my-events', component: MyEventsComponent },
  { path: 'organizer', component: DashboardComponent },
  { path: 'organizer/newevent', component: EventFormComponent },
  { path: 'organizer/edit/:id', component: EditEventsComponent },
  { path: 'organizer/campaigns', component: CampaignsComponent },
  { path: 'community', component: CommunityComponent },
  { path: 'profile', component: ProfileComponent },
  {path: 'profile/edit', component: EditProfileComponent},
  {path: 'forgot-password', component: ForgotPasswordComponent},
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
