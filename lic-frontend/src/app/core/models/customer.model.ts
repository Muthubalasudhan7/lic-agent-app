// src/app/core/models/customer.model.ts
import { Policy } from './policy.model';

export interface Customer {
  id?: number;
  full_name: string;
  dob?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  aadhar?: string | null;
  pan?: string | null;
  mobile?: string | null;
  alt_mobile?: string | null;
  email?: string | null;
  address?: string | null;
  village_town?: string | null;
  occupation?: string | null;
  policies?: Policy[];
}

export interface CustomerListItem {
  id: number;
  full_name: string;
  mobile: string | null;
  village_town: string | null;
  occupation: string | null;
  policy_count: number;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
