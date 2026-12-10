import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import {
  addDoc,
  collection,
  collectionData,
  Firestore,
  Timestamp,
} from '@angular/fire/firestore';
import { Events, NewEvent } from '../../model/Event';
@Injectable({
  providedIn: 'root',
})
export class EventService {

  constructor(private firestore: Firestore) { }

  createEvent(event: NewEvent): Observable<string> {
    const eventsCollection = collection(this.firestore, 'Events');
    const date = new Date(`${event.date}T${event.time}`);

    return from(
      addDoc(eventsCollection, {
        organizerId: event.organizerId,
        name: event.title,
        description: event.description,
        date: Timestamp.fromDate(date),
        time: event.time,
        location: event.location,
        imageUrl: event.imageUrl,
        price: event.ticketPrice,
        availableTickets: 0,
        category: event.category,
        ticketType: event.ticketType,
        status: 'Pending',
      }).then((document) => document.id)
    );
  }

  getEvents(): Observable<Events[]> {
    const eventsCollection = collection(this.firestore, 'Events');
    return collectionData(eventsCollection, { idField: 'id' }) as Observable<Events[]>;
  }
}
