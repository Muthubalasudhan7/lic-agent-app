// src/app/core/services/lead.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Lead, LeadMeeting, FollowUps } from '../models/lead.model';

@Injectable({ providedIn: 'root' })
export class LeadService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/leads`;

  list(opts: { q?: string; status?: string } = {}): Observable<Lead[]> {
    let params = new HttpParams();
    if (opts.q)      params = params.set('q', opts.q);
    if (opts.status) params = params.set('status', opts.status);
    return this.http.get<{ data: { leads: Lead[] } }>(this.base, { params }).pipe(map(r => r.data.leads));
  }

  get(id: number): Observable<Lead> {
    return this.http.get<{ data: { lead: Lead } }>(`${this.base}/${id}`).pipe(map(r => r.data.lead));
  }

  create(dto: Lead): Observable<Lead> {
    return this.http.post<{ data: { lead: Lead } }>(this.base, dto).pipe(map(r => r.data.lead));
  }

  update(id: number, dto: Partial<Lead>): Observable<Lead> {
    return this.http.put<{ data: { lead: Lead } }>(`${this.base}/${id}`, dto).pipe(map(r => r.data.lead));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }

  addMeeting(leadId: number, dto: LeadMeeting): Observable<LeadMeeting> {
    return this.http.post<{ data: { meeting: LeadMeeting } }>(`${this.base}/${leadId}/meetings`, dto).pipe(map(r => r.data.meeting));
  }

  updateMeeting(meetingId: number, dto: Partial<LeadMeeting>): Observable<LeadMeeting> {
    return this.http.put<{ data: { meeting: LeadMeeting } }>(`${this.base}/meetings/${meetingId}`, dto).pipe(map(r => r.data.meeting));
  }

  removeMeeting(meetingId: number): Observable<unknown> {
    return this.http.delete(`${this.base}/meetings/${meetingId}`);
  }

  followUps(days = 7): Observable<FollowUps> {
    const params = new HttpParams().set('days', days);
    return this.http.get<{ data: FollowUps }>(`${this.base}/follow-ups`, { params }).pipe(map(r => r.data));
  }
}
