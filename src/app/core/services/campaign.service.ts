
import {
  EnvironmentInjector,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import { Observable, from } from 'rxjs';
import {
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  Firestore,
} from '@angular/fire/firestore';
import { Campaign } from '../../Interface/campaign';

@Injectable({ providedIn: 'root' })
export class CampaignService {
  constructor(
    private firestore: Firestore,
    private injector: EnvironmentInjector
  ) {}

  getCampaigns(): Observable<Campaign[]> {
    return runInInjectionContext(this.injector, () => {
      const campaignsCollection = collection(this.firestore, 'Campaigns');

      return collectionData(campaignsCollection, {
        idField: 'id',
      }) as Observable<Campaign[]>;
    });
  }

  addCampaign(campaign: Campaign): Observable<string> {
    return runInInjectionContext(this.injector, () => {
      const campaignsCollection = collection(this.firestore, 'Campaigns');

      return from(
        addDoc(campaignsCollection, {
          category: campaign.category,
          subject: campaign.subject,
          body: campaign.body,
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
