// src/app/core/models/payment.model.ts
export const PAYMENT_METHODS = ['Cash', 'Online', 'Cheque'] as const;

export interface Payment {
  id?: number;
  policy_id: number;
  date_paid: string;
  amount: number | string;
  receipt_number?: string | null;
  mode?: typeof PAYMENT_METHODS[number] | null;
  late_fee?: number | string | null;
  next_due_date?: string | null; // optional: advance the policy due date
}
