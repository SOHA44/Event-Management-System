import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription, of, switchMap } from 'rxjs';
import { MessageService } from 'primeng/api';
import { Campaign } from '../../Interface/campaign';
import { Events } from '../../model/Event';
import { User } from '../../model/User';
import { categories } from '../../core/categories';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { EventService } from '../../core/services/event.service';
import { CampaignService } from '../../core/services/campaign.service';

@Component({
  selector: 'app-campaigns',
  standalone: false,
  templateUrl: './campaigns.component.html',
  styleUrl: './campaigns.component.css',
})
export class CampaignsComponent implements OnInit, OnDestroy {
  campaignForm: FormGroup;
  categoryOptions: string[] = categories;
  currentUser: User | null = null;
  checkedUser: boolean = false;
  myEvents: Events[] = [];
  recipients: User[] = [];
  campaigns: Campaign[] = [];
  sending: boolean = false;

  private authSubscription?: Subscription;
  private eventsSubscription?: Subscription;
  private recipientsSubscription?: Subscription;
  private campaignsSubscription?: Subscription;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private eventService: EventService,
    private campaignService: CampaignService,
    private messageService: MessageService
  ) {
    this.campaignForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      eventId: ['', [Validators.required]],
      category: ['', [Validators.required]],
      subject: ['', [Validators.required, Validators.minLength(3)]],
      body: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  ngOnInit() {
    // who is logged in
    this.authSubscription = this.authService.currentUser$.subscribe((firebaseUser) => {
      if (!firebaseUser) {
        this.currentUser = null;
        this.checkedUser = true;
        return;
      }

      this.userService.getUserProfile(firebaseUser.uid).then((profile) => {
        this.currentUser = profile;
        this.checkedUser = true;
        this.loadOrganizerData();
      });
    });

    // the target audience follows the selected category
    this.recipientsSubscription = this.campaignForm
      .get('category')!
      .valueChanges.pipe(
        switchMap((category) =>
          category ? this.campaignService.getRecipients(category) : of([] as User[])
        )
      )
      .subscribe((value) => {
        this.recipients = value;
      });
  }

  ngOnDestroy() {
    this.authSubscription?.unsubscribe();
    this.eventsSubscription?.unsubscribe();
    this.recipientsSubscription?.unsubscribe();
    this.campaignsSubscription?.unsubscribe();
  }

  loadOrganizerData() {
    if (!this.currentUser || this.currentUser.role !== 'Organizer') {
      return;
    }

    const uid = this.currentUser.uid;

    this.eventsSubscription?.unsubscribe();
    this.eventsSubscription = this.eventService.getEvents().subscribe((value) => {
      //##############################################################################
      // TODO: after the event form saves organizerId, keep only e.organizerId === uid
      //##############################################################################
      this.myEvents = value.filter((e) => e.organizerId === uid || !e.organizerId);

      // event categories are added to the list too
      const eventCategories = this.myEvents.map((e) => e.category);
      this.categoryOptions = [...new Set([...categories, ...eventCategories])];
    });

    this.campaignsSubscription?.unsubscribe();
    this.campaignsSubscription = this.campaignService
      .getCampaignsByOrganizer(uid)
      .subscribe((value) => {
        // newest first
        this.campaigns = [...value].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
      });
  }

  // choosing an event fills its category
  onEventSelected(eventId: string) {
    const selectedEvent = this.myEvents.find((e) => e.id === eventId);

    if (selectedEvent) {
      this.campaignForm.patchValue({ category: selectedEvent.category });
    }
  }

  hasValidEmail(user: User): boolean {
    return !!user.email && user.email.includes('@');
  }

  onSend() {
    if (!this.currentUser) {
      return;
    }

    const selectedEvent = this.myEvents.find((e) => e.id === this.campaignForm.value.eventId);

    // sending is simulated: users with a valid email count as sent, the others as failed
    const targetCount = this.recipients.length;
    const sentCount = this.recipients.filter((r) => this.hasValidEmail(r)).length;

    const campaign: Campaign = {
      organizerId: this.currentUser.uid,
      eventId: this.campaignForm.value.eventId,
      eventName: selectedEvent ? selectedEvent.name : '',
      name: this.campaignForm.value.name,
      category: this.campaignForm.value.category,
      subject: this.campaignForm.value.subject,
      body: this.campaignForm.value.body,
      targetCount: targetCount,
      sentCount: sentCount,
      failedCount: targetCount - sentCount,
      sentAt: new Date().toISOString(),
    };

    this.sending = true;
    this.campaignService.addCampaign(campaign).subscribe({
      next: () => {
        this.sending = false;
        this.campaignForm.reset();
        this.messageService.add({
          severity: 'success',
          summary: 'Campaign sent',
          detail: 'Sent to ' + sentCount + ' of ' + targetCount + ' users.',
        });
      },
      error: () => {
        this.sending = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Could not send',
          detail: 'Something went wrong, please try again.',
        });
      },
    });
  }

  onDelete(campaign: Campaign) {
    this.campaignService.deleteCampaign(campaign.id!).subscribe();
  }
}