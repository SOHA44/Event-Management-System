import { EnvironmentInjector, Injectable, runInInjectionContext } from '@angular/core';
import { Observable, from } from 'rxjs';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  Firestore,
  query,
  where,
} from '@angular/fire/firestore';
import { Connection } from '../../Interface/connection';
import { User } from '../../model/User';

@Injectable({ providedIn: 'root' })
export class ConnectionService {
  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}


  getPeople(): Observable<User[]> {
    return runInInjectionContext(this.injector, () => {
      const usersCollection = collection(this.firestore, 'Users');
      return collectionData(usersCollection) as Observable<User[]>;
    });
  }


  getConnections(userId: string): Observable<Connection[]> {
    return runInInjectionContext(this.injector, () => {
      const connectionsCollection = collection(this.firestore, 'Connections');
      const myConnections = query(connectionsCollection, where('fromId', '==', userId));
      return collectionData(myConnections, { idField: 'id' }) as Observable<Connection[]>;
    });
  }


  getIncomingConnections(userId: string): Observable<Connection[]> {
    return runInInjectionContext(this.injector, () => {
      const connectionsCollection = collection(this.firestore, 'Connections');
      const incoming = query(connectionsCollection, where('toId', '==', userId));
      return collectionData(incoming, { idField: 'id' }) as Observable<Connection[]>;
    });
  }

  connect(fromId: string, toId: string): Observable<string> {
    return runInInjectionContext(this.injector, () => {
      const connectionsCollection = collection(this.firestore, 'Connections');

      return from(
        addDoc(connectionsCollection, {
          fromId: fromId,
          toId: toId,
          createdAt: new Date().toISOString(),
        }).then((document) => document.id)
      );
    });
  }

  disconnect(id: string): Observable<void> {
    return runInInjectionContext(this.injector, () => {
      const connectionDocument = doc(this.firestore, 'Connections', id);
      return from(deleteDoc(connectionDocument));
    });
  }
}