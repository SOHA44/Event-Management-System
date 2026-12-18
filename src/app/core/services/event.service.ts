import { EnvironmentInjector, Injectable, runInInjectionContext } from '@angular/core';
import { Observable, from } from 'rxjs';
import {
  addDoc,
  collection,
  collectionData,
  docData,
  deleteDoc,
  doc,
  Firestore,
  updateDoc,
  Timestamp,
} from '@angular/fire/firestore';
import { Event } from '../../model/Event';
@Injectable({
  providedIn: 'root',
})
export class EventService {

  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) { }

  // CREATE EVENT
  createEvent(event: Event): Observable<string> {
    return this.inInjectionContext(() => {
      const eventsCollection = collection(this.firestore, 'Events');
      return from(
        addDoc(eventsCollection, {
          organizerId: event.organizerId,
          name: event.name,
          description: event.description,
          date: event.date,
          time: event.time,
          location: event.location,
          imageUrl: event.imageUrl,
          price: event.price,
          availableTickets: event.availableTickets,
          category: event.category,
          ticketType: event.ticketType,
          status: event.status,
        }).then((document) => document.id)
      );
    });
  }
// GET ALL EVENTS
  getEvents(): Observable<Event[]> {
    return this.inInjectionContext(() => {
      const eventsCollection = collection(this.firestore, 'Events');
      return collectionData(eventsCollection, { idField: 'id' }) as Observable<Event[]>;
    });
  }

  // get specific event by ID
  getEvent(id: string): Observable<Event | undefined> {
    return this.inInjectionContext(() => {
      const eventDocument = doc(this.firestore, 'Events', id);
      return docData(eventDocument, { idField: 'id' }) as Observable<Event | undefined>;
    });
  }

    // UPDATE EVENT
  updateEvent(id: string, event: Event): Promise<void> {
    return this.inInjectionContext(() => {
      const eventDocument = doc(this.firestore, 'Events', id);
      return updateDoc(eventDocument, {
        organizerId: event.organizerId,
        name: event.name,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
        imageUrl: event.imageUrl,
        price: event.price,
        availableTickets: event.availableTickets,
        category: event.category,
        ticketType: event.ticketType,
        status: event.status,
        updatedAt: Timestamp.now(),
      });
    });
  }

  // Changes only the status (does not touch updatedAt)
updateEventStatus(id: string, status: string): Promise<void> {
  return this.inInjectionContext(() => {
    const eventDocument = doc(this.firestore, 'Events', id);
    return updateDoc(eventDocument, { status });
  });
}

  // DELETE EVENT
  deleteEvent(id: string) {
    return this.inInjectionContext(() => {
      const eventDocument = doc(this.firestore, 'Events', id);
      return deleteDoc(eventDocument);
    });
  }

  private inInjectionContext<T>(operation: () => T): T {
    return runInInjectionContext(this.injector, operation);
  }
}
