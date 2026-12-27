-- Ekzekutoje një herë në databazën ekzistuese para publikimit të versionit të ri.
DELETE ci FROM cart_items ci JOIN users u ON u.id = ci.user_id WHERE u.email IN ('admin@test.com', 'klient@test.com');
DELETE o FROM orders o JOIN users u ON u.id = o.user_id WHERE u.email IN ('admin@test.com', 'klient@test.com');
DELETE FROM users WHERE email IN ('admin@test.com', 'klient@test.com');

ALTER TABLE payments MODIFY method ENUM('cash_on_delivery','card') NOT NULL DEFAULT 'cash_on_delivery';

CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_key CHAR(64) NOT NULL,
  attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_login_attempts_key_time (attempt_key, attempted_at)
) ENGINE=InnoDB;

ALTER TABLE products
  ADD COLUMN image_url VARCHAR(500) NULL,
  ADD COLUMN discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0;

ALTER TABLE addresses ADD COLUMN postal_code VARCHAR(20) NULL;
UPDATE addresses SET postal_code = '' WHERE postal_code IS NULL;
ALTER TABLE addresses MODIFY postal_code VARCHAR(20) NOT NULL;

CREATE TABLE IF NOT EXISTS favorites (
  user_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_favorites_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_favorites_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Fotot ekzistuese lidhen një herë me rreshtat e produkteve; kodi nuk varet nga ID-të.
UPDATE products SET image_url = 'assets/kufje me tel.png' WHERE name = 'Kufje me tel';
UPDATE products SET image_url = 'assets/Powerbank.png' WHERE name = 'Powerbank 10000 mAh';
UPDATE products SET image_url = 'assets/Bluze.png' WHERE name = 'Bluzë pambuku';
UPDATE products SET image_url = 'assets/Xhakete dimri.png' WHERE name = 'Xhaketë dimri';
UPDATE products SET image_url = 'assets/Llambe tavoline.png' WHERE name = 'Llambë tavoline';
UPDATE products SET image_url = 'assets/Set Filxhanesh.png' WHERE name = 'Set filxhanësh';

-- Ruaj zbritjen ekzistuese si të dhënë produkti, që përllogaritja të jetë e njëjtë kudo.
UPDATE products p JOIN categories c ON c.id = p.category_id
SET p.discount_percent = 15 WHERE c.name = 'Veshje';
