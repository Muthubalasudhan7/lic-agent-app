-- db/migrations/002_leads.sql
-- Leads (business targeting) + per-lead meeting history.
-- Idempotent: safe to re-run.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS leads (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  owner_user_id  INT           NOT NULL,
  customer_id    INT           NULL,            -- set when the lead is an existing customer
  name           VARCHAR(160)  NOT NULL,        -- prospect name (or mirror of customer name)
  mobile         VARCHAR(15)   NULL,
  purpose        VARCHAR(200)  NULL,            -- product / interest
  status         ENUM('New','Contacted','Meeting Scheduled','Met','Interested','Converted','Not Interested')
                   NOT NULL DEFAULT 'New',
  commitment_date DATE         NULL,            -- date the customer committed to decide/pay
  notes          VARCHAR(600)  NULL,
  is_delete      TINYINT       NOT NULL DEFAULT 0,
  created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_lead_owner FOREIGN KEY (owner_user_id) REFERENCES users(id),
  CONSTRAINT fk_lead_cust  FOREIGN KEY (customer_id)   REFERENCES customers(id),
  INDEX idx_lead_owner (owner_user_id),
  INDEX idx_lead_status (status),
  INDEX idx_lead_commit (commitment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS lead_meetings (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  lead_id     INT           NOT NULL,
  meet_date   DATE          NOT NULL,
  status      ENUM('Planned','Met','Postponed','Cancelled','No Show') NOT NULL DEFAULT 'Planned',
  remarks     VARCHAR(600)  NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_meet_lead FOREIGN KEY (lead_id) REFERENCES leads(id),
  INDEX idx_meet_lead (lead_id),
  INDEX idx_meet_date (meet_date),
  INDEX idx_meet_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
