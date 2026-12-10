import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Event } from '../app/models/events.model';
import { baseURL } from '../app/core/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class EventService {

  private url = `${baseURL}/events`;
  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

  constructor(private http: HttpClient) {}

  createEvent(event: Event): Observable<{ name: string }> {
    return this.http.post<{ name: string }>(
      `${this.url}.json`,
      JSON.stringify({ ...event, createdAt: new Date().toISOString() }),
      this.httpOptions
    );
  }

  getEvents(): Observable<Event[]> {
    return this.http.get<{ [key: string]: Event } | null>(`${this.url}.json`).pipe(
      map((data) => {
        if (!data) {
          return [];
        }
        return Object.keys(data).map((id) => ({ ...data[id], id }));
      })
    );
  }

}