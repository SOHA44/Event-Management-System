import { EnvironmentInjector, Injectable, runInInjectionContext } from '@angular/core';
import { Observable, from } from 'rxjs';
import {
  addDoc,
  collection,
  collectionData,
  Firestore,
  query,
  where,
} from '@angular/fire/firestore';
import { Message } from '../../Interface/message';

@Injectable({ providedIn: 'root' })
export class DiscussionService {
  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  getMessages(topic: string): Observable<Message[]> {
    return runInInjectionContext(this.injector, () => {
      const messagesCollection = collection(this.firestore, 'Messages');
      const topicQuery = query(messagesCollection, where('topic', '==', topic));
      return collectionData(topicQuery, { idField: 'id' }) as Observable<Message[]>;
    });
  }

  addMessage(message: Message): Observable<string> {
    return runInInjectionContext(this.injector, () => {
      const messagesCollection = collection(this.firestore, 'Messages');

      return from(
        addDoc(messagesCollection, {
          topic: message.topic,
          userId: message.userId,
          userName: message.userName,
          text: message.text,
          sentAt: message.sentAt,
          parentId: message.parentId ?? '',
        }).then((document) => document.id)
      );
    });
  }
}