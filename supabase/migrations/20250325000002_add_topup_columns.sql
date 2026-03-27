-- Add columns for automatic top-up tracking
ALTER TABLE orders ADD COLUMN IF NOT EXISTS topup_transaction_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS topup_status TEXT DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS topup_error TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS webhook_received_at TIMESTAMP;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP;
