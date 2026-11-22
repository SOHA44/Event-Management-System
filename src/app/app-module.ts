import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { RegisterComponent } from './auth/register/register.component';
import { SignpageComponent } from './auth/signpage/signpage.component';
import { EventListComponent } from './events/event-list/event-list.component';
import { EventDetailsComponent } from './events/event-details/event-details.component';
import { MyEventsComponent } from './attendee/my-events/my-events.component';
import { DashboardComponent } from './organizer/dashboard/dashboard.component';
import { EventFormComponent } from './organizer/event-form/event-form.component';
import { CampaignsComponent } from './organizer/campaigns/campaigns.component';
import { CommunityComponent } from './community/community.component';
import { ProfileComponent } from './profile/profile.component';
import { HomeComponent } from './events/home/home.component';

@NgModule({
  declarations: [
    App,
    NavbarComponent,
    RegisterComponent,
    EventListComponent,
    EventDetailsComponent,
    MyEventsComponent,
    DashboardComponent,
    EventFormComponent,
    CampaignsComponent,
    CommunityComponent,
    ProfileComponent,
    SignpageComponent,
    HomeComponent,
  ],
  imports: [BrowserModule, AppRoutingModule, FormsModule, ReactiveFormsModule, HttpClientModule],
  providers: [provideBrowserGlobalErrorListeners(), provideClientHydration(withEventReplay())],
  bootstrap: [App],
})
export class AppModule {}
