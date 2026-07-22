// src/app/core/models/policy.model.ts
export type PolicyStatus =
  | 'Active' | 'Due Soon' | 'Overdue' | 'Lapsed'
  | 'Matured' | 'Surrendered' | 'Claim Settled';

export const PAYMENT_MODES = ['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly', 'Single'] as const;

export const PLAN_NAMES = [
  'Endowment', 'Money Back', 'Term', 'ULIP', 'Pension',
  'Jeevan Anand', 'Jeevan Labh',
] as const;

export interface Policy {
  id?: number;
  customer_id: number;
  policy_number: string;
  plan_name?: string | null;
  sum_assured?: number | string | null;
  premium_amount?: number | string | null;
  payment_mode?: typeof PAYMENT_MODES[number] | null;
  start_date?: string | null;
  policy_term?: number | null;
  premium_paying_term?: number | null;
  next_due_date?: string | null;
  maturity_date?: string | null;
  nominee_name?: string | null;
  nominee_relationship?: string | null;
  nominee_dob?: string | null;
  branch_code?: string | null;
  agent_code?: string | null;
  status?: PolicyStatus;
}
