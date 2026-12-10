import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Events } from '../../model/Event';

import { collection, collectionData, Firestore } from '@angular/fire/firestore';
@Injectable({
  providedIn: 'root',
})
export class EventService {

  constructor(private firestore: Firestore) { }

  getEvents(): Observable<Events[]> {
    const eventsCollection = collection(this.firestore, 'Events');
    return collectionData(eventsCollection, { idField: 'id' }) as Observable<Events[]>;
  }
}
