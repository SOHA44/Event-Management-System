import {
  NgModule,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { BrowserModule, provideClientHydration, withEventReplay } from '@angular/platform-browser';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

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
import { EditEventsComponent } from './organizer/event-form/edit-events.component';
import { CampaignsComponent } from './organizer/campaigns/campaigns.component';
import { CommunityComponent } from './community/community.component';
import { ProfileComponent } from './profile/profile.component';
import { HomeComponent } from './events/home/home.component';

// PrimeNG imports
import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';
import { EventifyPreset } from './primeng.theme';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { RatingModule } from 'primeng/rating';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { EditProfileComponent } from './profile/edit-profile/edit-profile';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password';@NgModule({
  declarations: [
    App,
    NavbarComponent,
    RegisterComponent,
    EventListComponent,
    EventDetailsComponent,
    MyEventsComponent,
    DashboardComponent,
    EventFormComponent,
    EditEventsComponent,
    CampaignsComponent,
    CommunityComponent,
    ProfileComponent,
    SignpageComponent,
    HomeComponent,
    EditProfileComponent,
    ForgotPasswordComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    TextareaModule,
    SelectModule,
    DatePickerModule,
    RatingModule,
    TableModule,
    DialogModule,
    ToastModule,
    TagModule,
    CardModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withEventReplay()),
    provideHttpClient(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    MessageService,
    providePrimeNG({
      theme: {
        preset: EventifyPreset,
        options: {
          // never match: keeps the site light even if the visitor's OS is in dark mode
          darkModeSelector: '.app-dark',
        },
      },
    }),
    provideFirebaseApp(() =>
      initializeApp({
        apiKey: 'AIzaSyCGkkNQgYtxjRvPefjCOwKDKa4zUc0AzdI',
        authDomain: 'event-management-system-1d1e8.firebaseapp.com',
        projectId: 'event-management-system-1d1e8',
        storageBucket: 'event-management-system-1d1e8.firebasestorage.app',
        messagingSenderId: '473442689840',
        appId: '1:473442689840:web:bb324ead4e01bea3315ef5',
        measurementId: 'G-X5ZN6HLCBF',
      }),
    ),
    provideFirestore(() => getFirestore()),
    provideAuth(() => getAuth()),
  ],
  bootstrap: [App],
})
export class AppModule {}
