import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Campaign } from '../../Interface/campaign';
import { baseURL } from '../firebase.config';

@Injectable({
  providedIn: 'root',
})
export class CampaignService {

  private url = baseURL + '/campaigns';

  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };

  constructor(private http: HttpClient) {}

  getCampaigns(): Observable<Campaign[]> {
    return this.http.get<{ [key: string]: Campaign } | null>(this.url + '.json').pipe(
      map((data) => {
        if (!data) {
          return [];
        }
        return Object.keys(data).map((id) => ({ ...data[id], id }));
      })
    );
  }


  addCampaign(campaign: Campaign): Observable<{ name: string }> {
    return this.http.post<{ name: string }>(
      this.url + '.json',
      JSON.stringify(campaign),
      this.httpOptions
    );
  }

  
  deleteCampaign(id: string): Observable<null> {
    return this.http.delete<null>(this.url + '/' + id + '.json');
  }
}
