-- db/schema.sql
-- LIC Agent Customer & Policy Management — MySQL schema (InnoDB, utf8mb4).
-- Idempotent: safe to re-run. Designed so an 'assistant' role and PIN unlock
-- can be added later without a rewrite.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ── users ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120)  NOT NULL,
  mobile        VARCHAR(15)   NOT NULL UNIQUE,
  email         VARCHAR(160)  UNIQUE,
  password_hash VARCHAR(100)  NOT NULL,
  role          ENUM('agent','assistant') NOT NULL DEFAULT 'agent',
  pin_hash      VARCHAR(100)  NULL,
  status        TINYINT       NOT NULL DEFAULT 1,   -- 1=active 0=disabled
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── password_resets ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS password_resets (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  email       VARCHAR(160) NOT NULL,
  token       VARCHAR(128) NOT NULL,
  expires_at  DATETIME     NOT NULL,
  used        TINYINT      NOT NULL DEFAULT 0,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pr_token (token),
  INDEX idx_pr_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── customers ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  owner_user_id INT           NOT NULL,
  full_name     VARCHAR(160)  NOT NULL,
  dob           DATE          NULL,
  gender        ENUM('male','female','other') NULL,
  aadhar        VARCHAR(20)   NULL,
  pan           VARCHAR(15)   NULL,
  mobile        VARCHAR(15)   NULL,
  alt_mobile    VARCHAR(15)   NULL,
  email         VARCHAR(160)  NULL,
  address       VARCHAR(400)  NULL,
  village_town  VARCHAR(120)  NULL,
  occupation    VARCHAR(120)  NULL,
  is_delete     TINYINT       NOT NULL DEFAULT 0,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cust_owner FOREIGN KEY (owner_user_id) REFERENCES users(id),
  INDEX idx_cust_name (full_name),
  INDEX idx_cust_mobile (mobile)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── policies ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS policies (
  id                   INT AUTO_INCREMENT PRIMARY KEY,
  customer_id          INT           NOT NULL,
  policy_number        VARCHAR(40)   NOT NULL,
  plan_name            VARCHAR(120)  NULL,
  sum_assured          DECIMAL(14,2) NULL,
  premium_amount       DECIMAL(12,2) NULL,
  payment_mode         ENUM('Monthly','Quarterly','Half-Yearly','Yearly','Single') NULL,
  start_date           DATE          NULL,
  policy_term          INT           NULL,   -- years
  premium_paying_term  INT           NULL,   -- years
  next_due_date        DATE          NULL,
  maturity_date        DATE          NULL,
  nominee_name         VARCHAR(160)  NULL,
  nominee_relationship VARCHAR(60)   NULL,
  nominee_dob          DATE          NULL,
  branch_code          VARCHAR(30)   NULL,
  agent_code           VARCHAR(30)   NULL,
  status               ENUM('Active','Due Soon','Overdue','Lapsed','Matured','Surrendered','Claim Settled')
                         NOT NULL DEFAULT 'Active',
  is_delete            TINYINT       NOT NULL DEFAULT 0,
  created_at           TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pol_cust FOREIGN KEY (customer_id) REFERENCES customers(id),
  INDEX idx_pol_number (policy_number),
  INDEX idx_pol_due (next_due_date),
  INDEX idx_pol_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── payments ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  policy_id      INT           NOT NULL,
  date_paid      DATE          NOT NULL,
  amount         DECIMAL(12,2) NOT NULL,
  receipt_number VARCHAR(60)   NULL,
  mode           ENUM('Cash','Online','Cheque') NULL,
  late_fee       DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_pol FOREIGN KEY (policy_id) REFERENCES policies(id),
  INDEX idx_pay_policy (policy_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── documents ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  customer_id   INT           NOT NULL,
  doc_type      VARCHAR(60)   NOT NULL,   -- aadhar, pan, photo, proposal, receipt, bond, medical, bank, nominee_id
  original_name VARCHAR(255)  NOT NULL,
  stored_path   VARCHAR(400)  NOT NULL,   -- path OUTSIDE web root
  mime_type     VARCHAR(100)  NOT NULL,
  size_bytes    INT           NOT NULL,
  uploaded_by   INT           NOT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_doc_cust FOREIGN KEY (customer_id) REFERENCES customers(id),
  CONSTRAINT fk_doc_user FOREIGN KEY (uploaded_by) REFERENCES users(id),
  INDEX idx_doc_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── audit_log ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_log (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT           NULL,
  action      VARCHAR(20)   NOT NULL,   -- create | update | delete
  entity_type VARCHAR(30)   NOT NULL,   -- customer | policy | payment | document
  entity_id   INT           NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_entity (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
