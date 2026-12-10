import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import {
  addDoc,
  collection,
  collectionData,
  docData,
  deleteDoc,
  doc,
  Firestore,
  Timestamp,
  updateDoc,
} from '@angular/fire/firestore';
import { Events, NewEvent } from '../../model/Event';
@Injectable({
  providedIn: 'root',
})
export class EventService {

  constructor(private firestore: Firestore) { }

  // CREATE EVENT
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
// GET ALL EVENTS
  getEvents(): Observable<Events[]> {
    const eventsCollection = collection(this.firestore, 'Events');
    return collectionData(eventsCollection, { idField: 'id' }) as Observable<Events[]>;
  }

  getEvent(id: string): Observable<Events | undefined> {
    const eventDocument = doc(this.firestore, 'Events', id);
    return docData(eventDocument, { idField: 'id' }) as Observable<Events | undefined>;
  }

    // UPDATE EVENT
  updateEvent(id: string, event: NewEvent): Promise<void> {

    const eventDocument = doc(this.firestore, 'Events', id);

    return updateDoc(eventDocument, {
      organizerId: event.organizerId,
      name: event.title,
      description: event.description,
      date: Timestamp.fromDate(new Date(`${event.date}T${event.time}`)),
      time: event.time,
      location: event.location,
      imageUrl: event.imageUrl,
      price: event.ticketPrice,
      category: event.category,
      ticketType: event.ticketType,
    });
  }

  // DELETE EVENT
  deleteEvent(id: string) {

    const eventDocument = doc(this.firestore, 'Events', id);

    return deleteDoc(eventDocument);
  }
}
