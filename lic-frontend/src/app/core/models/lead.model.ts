// src/app/core/models/lead.model.ts
export type LeadStatus =
  | 'New' | 'Contacted' | 'Meeting Scheduled' | 'Met'
  | 'Interested' | 'Converted' | 'Not Interested';

export type MeetingStatus = 'Planned' | 'Met' | 'Postponed' | 'Cancelled' | 'No Show';

export const LEAD_STATUSES: LeadStatus[] = [
  'New', 'Contacted', 'Meeting Scheduled', 'Met', 'Interested', 'Converted', 'Not Interested',
];
export const MEETING_STATUSES: MeetingStatus[] = ['Planned', 'Met', 'Postponed', 'Cancelled', 'No Show'];

export interface LeadMeeting {
  id?: number;
  lead_id?: number;
  meet_date: string;
  status: MeetingStatus;
  remarks?: string | null;
}

export interface Lead {
  id?: number;
  customer_id?: number | null;
  customer_name?: string | null;
  name: string;
  mobile?: string | null;
  purpose?: string | null;
  status?: LeadStatus;
  commitment_date?: string | null;
  notes?: string | null;
  next_meet_date?: string | null;
  meetings?: LeadMeeting[];
}

export interface FollowUpItem {
  lead_id: number;
  meeting_id?: number;
  date: string;
  name: string;
  mobile?: string | null;
  purpose?: string | null;
  remarks?: string | null;
  kind: 'meeting' | 'commitment';
}

export interface FollowUps {
  overdue: FollowUpItem[];
  today: FollowUpItem[];
  week: FollowUpItem[];
  count: number;
}
