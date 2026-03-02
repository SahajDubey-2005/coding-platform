-- Migration: Add Email OTP verification columns to users table
-- Run once on existing databases. New installs use updated schema.sql.

USE cp_platform;

ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN otp VARCHAR(6) NULL;
ALTER TABLE users ADD COLUMN otp_expiry DATETIME NULL;
