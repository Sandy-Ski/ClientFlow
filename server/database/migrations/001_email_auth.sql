
-- ============================================================
-- ClientFlow: Email Verification + Password Reset Migration
-- Migration: 001_email_auth.sql
-- ============================================================

-- 1. Add email verification fields to existing users.
ALTER TABLE users
ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0
    AFTER password_hash,
ADD COLUMN email_verified_at DATETIME DEFAULT NULL
    AFTER email_verified;

-- 2. Preserve access for all existing accounts.
-- New registrations must explicitly set email_verified = 0.
UPDATE users
SET
    email_verified = 1,
    email_verified_at = COALESCE(created_at, CURRENT_TIMESTAMP)
WHERE email_verified = 0;

-- 3. Email verification tokens.
CREATE TABLE email_verification_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME DEFAULT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_email_verification_token_hash (token_hash),
    KEY idx_email_verification_user_id (user_id),
    KEY idx_email_verification_expires_at (expires_at),

    CONSTRAINT fk_email_verification_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- 4. Password reset tokens.
CREATE TABLE password_reset_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME DEFAULT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_password_reset_token_hash (token_hash),
    KEY idx_password_reset_user_id (user_id),
    KEY idx_password_reset_expires_at (expires_at),

    CONSTRAINT fk_password_reset_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;
