import { EnvironmentInjector, Injectable, runInInjectionContext } from '@angular/core';
import { Observable, from, map } from 'rxjs';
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
import { Campaign } from '../../Interface/campaign';
import { User } from '../../model/User';

@Injectable({ providedIn: 'root' })
export class CampaignService {
  constructor(private firestore: Firestore, private injector: EnvironmentInjector) {}

  // campaigns of one organizer
  getCampaignsByOrganizer(organizerId: string): Observable<Campaign[]> {
    return runInInjectionContext(this.injector, () => {
      const campaignsCollection = collection(this.firestore, 'Campaigns');
      const organizerQuery = query(campaignsCollection, where('organizerId', '==', organizerId));
      return collectionData(organizerQuery, { idField: 'id' }) as Observable<Campaign[]>;
    });
  }

  // attendees who picked this category as an interest
  getRecipients(category: string): Observable<User[]> {
    return runInInjectionContext(this.injector, () => {
      const usersCollection = collection(this.firestore, 'Users');
      return (collectionData(usersCollection) as Observable<User[]>).pipe(
        map((users) =>
          users.filter((u) => u.role === 'Attendee' && (u.interests || []).includes(category))
        )
      );
    });
  }

  addCampaign(campaign: Campaign): Observable<string> {
    return runInInjectionContext(this.injector, () => {
      const campaignsCollection = collection(this.firestore, 'Campaigns');

      return from(
        addDoc(campaignsCollection, {
          organizerId: campaign.organizerId,
          eventId: campaign.eventId,
          eventName: campaign.eventName,
          name: campaign.name,
          category: campaign.category,
          subject: campaign.subject,
          body: campaign.body,
          targetCount: campaign.targetCount,
          sentCount: campaign.sentCount,
          failedCount: campaign.failedCount,
          sentAt: campaign.sentAt,
        }).then((document) => document.id)
      );
    });
  }

  deleteCampaign(id: string): Observable<void> {
    return runInInjectionContext(this.injector, () => {
      const campaignDocument = doc(this.firestore, 'Campaigns', id);
      return from(deleteDoc(campaignDocument));
    });
  }
}