import {
  EnvironmentInjector,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import {
  Firestore,
  Timestamp,
  doc,
  getDoc,
  setDoc,
} from '@angular/fire/firestore';
import { EmailService } from './email.service';
import { Event } from '../../model/Event';

export type ReminderResult = 'sent' | 'already' | 'failed';

@Injectable({
  providedIn: 'root',
})
export class ReminderService {
  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector,
    private emailService: EmailService
  ) {}

  // Emails the attendee a reminder for one event, only once.
  // A document in the "Reminders" collection (eventId_attendeeId) remembers it.
  async sendIfNeeded(
    event: Event,
    attendeeId: string,
    attendeeName: string,
    attendeeEmail: string,
    whenText: string // e.g. "starts tomorrow"
  ): Promise<ReminderResult> {
    try {
      const ref = runInInjectionContext(this.injector, () =>
        doc(this.firestore, 'Reminders', `${event.id}_${attendeeId}`)
      );

      const existing = await runInInjectionContext(this.injector, () =>
        getDoc(ref)
      );
      if (existing.exists()) {
        return 'already';
      }

      const date = event.date.toDate().toDateString();

      await this.emailService.sendEmail({
        to_email: attendeeEmail,
        to_name: attendeeName,
        from_name: 'Eventify',
        subject: `Reminder: ${event.name} ${whenText}`,
        message:
          `Hi ${attendeeName}, this is a reminder that "${event.name}" ${whenText}.\n` +
          `Date: ${date}${event.time ? ' at ' + event.time : ''}\n` +
          `Location: ${event.location}\n` +
          `See you there!`,
        event_name: event.name,
      });

      await runInInjectionContext(this.injector, () =>
        setDoc(ref, {
          eventId: event.id,
          attendeeId,
          email: attendeeEmail,
          sentAt: Timestamp.now(),
        })
      );

      return 'sent';
    } catch (error) {
      console.error('Reminder email failed:', error);
      return 'failed';
    }
  }
}
