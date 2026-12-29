-- Script Library self checkout: a link (and poster QR code) students use to check scripts out
-- themselves, with no account. NULL when a manager has it turned off.
ALTER TABLE sl_libs ADD COLUMN kiosk TEXT;
CREATE UNIQUE INDEX sl_libs_kiosk ON sl_libs (kiosk);
