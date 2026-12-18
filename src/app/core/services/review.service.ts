import {
  EnvironmentInjector,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import {
  Firestore,
  Timestamp,
  collection,
  collectionData,
  doc,
  getDoc,
  query,
  setDoc,
  where,
} from '@angular/fire/firestore';
import { Observable, combineLatest, map, of } from 'rxjs';
import { Review } from '../../Interface/review';

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  // Attendee adds a review. One review per attendee per event
  // (the document id is eventId_attendeeId, so duplicates are impossible).
  addReview(
    eventId: string,
    eventName: string,
    attendeeId: string,
    attendeeName: string,
    rating: number,
    comment: string,
    suggestions: string
  ): Promise<void> {
    if (!eventId || !attendeeId) {
      return Promise.reject(new Error('Missing review information.'));
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return Promise.reject(new Error('Please select a rating from 1 to 5.'));
    }

    return runInInjectionContext(this.injector, async () => {
      const reviewRef = doc(
        this.firestore,
        'Reviews',
        `${eventId}_${attendeeId}`
      );

      const existing = await getDoc(reviewRef);
      if (existing.exists()) {
        throw new Error('You have already reviewed this event.');
      }

      const review: Review = {
        eventId,
        eventName,
        attendeeId,
        attendeeName,
        rating,
        comment: comment.trim(),
        suggestions: suggestions.trim(),
        createdAt: Timestamp.now(),
      };

      await setDoc(reviewRef, review);
    });
  }

  // Reviews written by one attendee (used in "My Events")
  getReviewsByAttendee(attendeeId: string): Observable<Review[]> {
    return runInInjectionContext(this.injector, () => {
      const q = query(
        collection(this.firestore, 'Reviews'),
        where('attendeeId', '==', attendeeId)
      );
      return collectionData(q, { idField: 'id' }) as Observable<Review[]>;
    });
  }

  // All reviews of one event (shown to attendees under each event)
  getReviewsByEvent(eventId: string): Observable<Review[]> {
    return runInInjectionContext(this.injector, () => {
      const q = query(
        collection(this.firestore, 'Reviews'),
        where('eventId', '==', eventId)
      );
      return (collectionData(q, { idField: 'id' }) as Observable<Review[]>).pipe(
        map((list) =>
          list.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
        )
      );
    });
  }

  // Reviews for a set of events (used in the organizer dashboard).
  // Firestore "in" queries accept at most 30 values, so we chunk.
  getReviewsByEvents(eventIds: string[]): Observable<Review[]> {
    if (eventIds.length === 0) {
      return of([]);
    }

    const chunks: string[][] = [];
    for (let i = 0; i < eventIds.length; i += 30) {
      chunks.push(eventIds.slice(i, i + 30));
    }

    return runInInjectionContext(this.injector, () => {
      const streams = chunks.map((ids) => {
        const q = query(
          collection(this.firestore, 'Reviews'),
          where('eventId', 'in', ids)
        );
        return collectionData(q, { idField: 'id' }) as Observable<Review[]>;
      });

      return combineLatest(streams).pipe(
        map((lists) =>
          lists
            .flat()
            .sort(
              (a, b) =>
                b.createdAt.toMillis() - a.createdAt.toMillis()
            )
        )
      );
    });
  }
}
