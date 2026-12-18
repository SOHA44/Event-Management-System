import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription, combineLatest, of, switchMap } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { EventService } from '../../core/services/event.service';
import { ReviewService } from '../../core/services/review.service';
import { ReminderService } from '../../core/services/reminder.service';
import { TicketService } from '../../core/services/ticket.service';
import { Review } from '../../Interface/review';
import { Ticket } from '../../Interface/ticket';
import { Event } from '../../model/Event';

export interface MyEventItem {
  event: Event;
  bookings: Ticket[];
  tickets: number;
  totalPaid: number;
  isPast: boolean;
  daysUntil: number;      // negative when the event is over
  wasUpdated: boolean;    // organizer changed the event after booking
  isCancelled: boolean;
  review?: Review;
}

@Component({
  selector: 'app-my-events',
  standalone: false,
  templateUrl: './my-events.component.html',
  styleUrl: './my-events.component.css',
})
export class MyEventsComponent implements OnInit, OnDestroy {
  items: MyEventItem[] = [];
  reminders: MyEventItem[] = [];
  updates: MyEventItem[] = [];

  loading = true;
  errorMessage = '';
  loggedIn = true;
  filter: 'all' | 'upcoming' | 'past' = 'all';

  // Digital ticket modal
  ticketItem: MyEventItem | null = null;

  // Review form state (one form open at a time)
  reviewingEventId: string | null = null;
  rating = 0;
  comment = '';
  suggestions = '';
  submitting = false;
  formError = '';

  // Reviews of all attendees, per event (opened on click)
  expandedReviews: Record<string, boolean> = {};
  eventReviews: Record<string, Review[]> = {};
  private reviewSubs = new Map<string, Subscription>();

  // Reminder emails
  emailedEvents = new Set<string>();
  userEmail = '';
  private reminderChecked = new Set<string>();

  private userId = '';
  private userName = '';
  private subscription?: Subscription;

  constructor(
    private authService: AuthService,
    private ticketService: TicketService,
    private eventService: EventService,
    private reviewService: ReviewService,
    private reminderService: ReminderService
  ) {}

  ngOnInit(): void {
    this.subscription = this.authService.currentUser$
      .pipe(
        switchMap((user) => {
          if (!user) {
            this.loggedIn = false;
            return of(null);
          }

          this.loggedIn = true;
          this.userId = user.uid;
          this.userName = user.displayName || user.email || '';
          this.userEmail = user.email || '';

          return combineLatest([
            this.ticketService.getBookingsByAttendee(user.uid),
            this.eventService.getEvents(),
            this.reviewService.getReviewsByAttendee(user.uid),
          ]);
        })
      )
      .subscribe({
        next: (data) => {
          if (data) {
            const [bookings, events, reviews] = data;
            this.items = this.buildItems(bookings, events, reviews);
          } else {
            this.items = [];
          }

          // Reminders: upcoming events within the next 7 days
          this.reminders = this.items
            .filter((i) => !i.isPast && !i.isCancelled && i.daysUntil <= 7)
            .sort((a, b) => a.daysUntil - b.daysUntil);

          // Updates: changed or cancelled upcoming events
          this.updates = this.items.filter(
            (i) => !i.isPast && (i.wasUpdated || i.isCancelled)
          );

          this.sendReminderEmails();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading my events:', error);
          this.errorMessage = 'Unable to load your events. Please try again.';
          this.loading = false;
        },
      });
  }

  // Sends one reminder email per event that is 7 days (or less) away.
  // A record in Firestore makes sure the same reminder is never sent twice.
  private async sendReminderEmails(): Promise<void> {
    if (!this.userEmail) return;

    for (const item of this.reminders) {
      const eventId = item.event.id;
      if (this.reminderChecked.has(eventId)) continue;
      this.reminderChecked.add(eventId);

      const result = await this.reminderService.sendIfNeeded(
        item.event,
        this.userId,
        this.userName,
        this.userEmail,
        this.reminderText(item)
      );

      if (result === 'sent' || result === 'already') {
        this.emailedEvents.add(eventId);
      }
    }
  }

  // ---------- Reviews of all attendees ----------

  toggleReviews(eventId: string): void {
    this.expandedReviews[eventId] = !this.expandedReviews[eventId];

    if (this.expandedReviews[eventId] && !this.reviewSubs.has(eventId)) {
      this.reviewSubs.set(
        eventId,
        this.reviewService.getReviewsByEvent(eventId).subscribe({
          next: (list) => (this.eventReviews[eventId] = list),
          error: (e) => console.error('Error loading event reviews:', e),
        })
      );
    }
  }

  averageOf(reviews: Review[] | undefined): number {
    if (!reviews || reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }

  get filteredItems(): MyEventItem[] {
    if (this.filter === 'upcoming') return this.items.filter((i) => !i.isPast);
    if (this.filter === 'past') return this.items.filter((i) => i.isPast);
    return this.items;
  }

  private buildItems(
    bookings: Ticket[],
    events: Event[],
    reviews: Review[]
  ): MyEventItem[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Merge several bookings of the same event into one card
    const grouped = new Map<string, Ticket[]>();
    for (const booking of bookings) {
      if (booking.status !== 'confirmed') continue;
      const list = grouped.get(booking.eventId) ?? [];
      list.push(booking);
      grouped.set(booking.eventId, list);
    }

    const result: MyEventItem[] = [];
    grouped.forEach((list, eventId) => {
      const event = events.find((e) => e.id === eventId);
      if (!event) return; // event was deleted by the organizer

      const eventDate = event.date.toDate();
      eventDate.setHours(0, 0, 0, 0);

      const daysUntil = Math.round(
        (eventDate.getTime() - today.getTime()) / 86400000
      );

      const lastBooking = Math.max(...list.map((b) => b.bookingDate.toMillis()));
      const wasUpdated =
        !!event.updatedAt && event.updatedAt.toMillis() > lastBooking;

      result.push({
        event,
        bookings: list,
        tickets: list.reduce((sum, b) => sum + b.quantity, 0),
        totalPaid: list.reduce((sum, b) => sum + b.totalPrice, 0),
        isPast: daysUntil < 0,
        daysUntil,
        wasUpdated,
        isCancelled: (event.status || '').toLowerCase() === 'cancelled',
        review: reviews.find((r) => r.eventId === eventId),
      });
    });

    return result.sort(
      (a, b) => b.event.date.toMillis() - a.event.date.toMillis()
    );
  }

  reminderText(item: MyEventItem): string {
    if (item.daysUntil === 0) return 'starts today';
    if (item.daysUntil === 1) return 'starts tomorrow';
    return `starts in ${item.daysUntil} days`;
  }

  // ---------- Digital ticket ----------

  openTicket(item: MyEventItem): void {
    this.ticketItem = item;
  }

  closeTicket(): void {
    this.ticketItem = null;
  }

  printTicket(): void {
    const item = this.ticketItem;
    if (!item) return;

    const date = item.event.date.toDate().toDateString();
    const tickets = item.bookings
      .map(
        (b) =>
          `<div class="t"><b>Ticket code:</b> ${b.id}<br>` +
          `<b>Type:</b> ${b.ticketType} × ${b.quantity}<br>` +
          `<b>Paid:</b> ${b.totalPrice} EGP</div>`
      )
      .join('');

    const win = window.open('', '_blank', 'width=600,height=700');
    if (!win) return;
    win.document.write(`<html><head><title>Ticket</title>
      <style>
        body{font-family:Arial,sans-serif;padding:30px}
        .box{border:2px dashed #7559d9;border-radius:14px;padding:24px;max-width:480px}
        h2{margin:0 0 10px;color:#24324a} .t{margin-top:14px;font-size:14px}
      </style></head><body><div class="box">
        <h2>${item.event.name}</h2>
        <div>📅 ${date}${item.event.time ? ' · ' + item.event.time : ''}</div>
        <div>📍 ${item.event.location}</div>
        <div style="margin-top:8px"><b>Attendee:</b> ${this.userName}</div>
        ${tickets}
      </div></body></html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  // ---------- Reviews ----------

  openReviewForm(eventId: string): void {
    this.reviewingEventId = eventId;
    this.rating = 0;
    this.comment = '';
    this.suggestions = '';
    this.formError = '';
  }

  cancelReview(): void {
    this.reviewingEventId = null;
    this.formError = '';
  }

  async submitReview(item: MyEventItem): Promise<void> {
    this.formError = '';

    if (this.rating < 1) {
      this.formError = 'Please rate your overall experience.';
      return;
    }

    this.submitting = true;

    try {
      await this.reviewService.addReview(
        item.event.id,
        item.event.name,
        this.userId,
        this.userName,
        this.rating,
        this.comment,
        this.suggestions
      );
      this.reviewingEventId = null;
    } catch (error: any) {
      this.formError = error.message || 'Could not submit your review.';
    } finally {
      this.submitting = false;
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.reviewSubs.forEach((sub) => sub.unsubscribe());
  }
}
