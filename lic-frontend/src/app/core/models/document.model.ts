// src/app/core/models/document.model.ts
export interface DocRecord {
  id: number;
  customer_id: number;
  doc_type: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

// Known document types (free-text also allowed on the backend).
export const DOC_TYPES = [
  'aadhar', 'pan', 'photo', 'proposal', 'first_receipt',
  'policy_bond', 'medical', 'bank_passbook', 'nominee_id', 'other',
] as const;
