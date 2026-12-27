-- ============================================================
-- Sistemi për Menaxhimin e Porosive Online
-- Skema e databazës (MySQL / MariaDB), Raporti Teknik 2
-- ============================================================

-- ------------------------------------------------------------
-- users: klientët dhe administratorët
-- ------------------------------------------------------------
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- addresses: një përdorues ka shumë adresa (1-N)
-- ------------------------------------------------------------
CREATE TABLE addresses (
  id       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id  INT UNSIGNED NOT NULL,
  street   VARCHAR(150) NOT NULL,
  city     VARCHAR(80)  NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  phone    VARCHAR(30)  NOT NULL,
  PRIMARY KEY (id),
  KEY idx_addresses_user (user_id),
  CONSTRAINT fk_addresses_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- categories: një kategori ka shumë produkte (1-N)
-- ------------------------------------------------------------
CREATE TABLE categories (
  id    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name  VARCHAR(80) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- products
-- ------------------------------------------------------------
CREATE TABLE products (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id  INT UNSIGNED NOT NULL,
  name         VARCHAR(150) NOT NULL,
  description  TEXT NULL,
  image_url    VARCHAR(500) NULL,
  price        DECIMAL(10,2) NOT NULL,
  discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0,
  stock        INT UNSIGNED NOT NULL DEFAULT 0,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_products_category (category_id),
  CONSTRAINT chk_products_price CHECK (price >= 0),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- cart_items: shporta e përdoruesit
-- Një produkt shfaqet vetëm një herë në shportën e një përdoruesi
-- ------------------------------------------------------------
CREATE TABLE cart_items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  quantity    INT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cart_user_product (user_id, product_id),
  CONSTRAINT chk_cart_quantity CHECK (quantity > 0),
  CONSTRAINT fk_cart_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_cart_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- orders
-- ------------------------------------------------------------
CREATE TABLE orders (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  address_id  INT UNSIGNED NOT NULL,
  status      ENUM('pending','confirmed','shipped','delivered','cancelled')
              NOT NULL DEFAULT 'pending',
  total       DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_orders_user (user_id),
  KEY idx_orders_address (address_id),
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_orders_address
    FOREIGN KEY (address_id) REFERENCES addresses(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- order_items: lidh porosinë me produktet (zbërthen N-M)
-- unit_price ruan çmimin në momentin e porosisë
-- ------------------------------------------------------------
CREATE TABLE order_items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id    INT UNSIGNED NOT NULL,
  product_id  INT UNSIGNED NOT NULL,
  quantity    INT UNSIGNED NOT NULL,
  unit_price  DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  KEY idx_order_items_product (product_id),
  CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- payments: një porosi ka një pagesë (1-1)
-- ------------------------------------------------------------
CREATE TABLE payments (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id  INT UNSIGNED NOT NULL,
  method    ENUM('cash_on_delivery','card') NOT NULL DEFAULT 'cash_on_delivery',
  status    ENUM('pending','paid') NOT NULL DEFAULT 'pending',
  PRIMARY KEY (id),
  UNIQUE KEY uq_payments_order (order_id),
  CONSTRAINT fk_payments_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tentativat e dështuara të kyçjes, të kufizuara sipas emailit dhe IP-së.
CREATE TABLE login_attempts (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_key  CHAR(64) NOT NULL,
  attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_login_attempts_key_time (attempt_key, attempted_at)
) ENGINE=InnoDB;

CREATE TABLE favorites (
  user_id    INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_favorites_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_favorites_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Llogaritë dhe porositë testuese nuk vendosen në databazën e projektit.

INSERT INTO categories (name) VALUES
('Elektronikë'), ('Veshje'), ('Shtëpi');

INSERT INTO products (category_id, name, description, price, stock) VALUES
(1, 'Kufje me tel',        'Kufje stereo me mikrofon.',       12.50, 40),
(1, 'Powerbank 10000 mAh', 'Karikues portativ me dy dalje.',  24.90, 25),
(2, 'Bluzë pambuku',       'Bluzë unisex, madhësi M.',        15.00, 60),
(2, 'Xhaketë dimri',       'Xhaketë e ngrohtë me kapuç.',     59.00, 15),
(3, 'Llambë tavoline',     'Llambë LED me ndriçim të rregullueshëm.', 18.75, 30),
(3, 'Set filxhanësh',      'Set me 6 filxhanë qeramike.',     21.00, 20);

UPDATE products SET image_url = 'assets/kufje me tel.png' WHERE name = 'Kufje me tel';
UPDATE products SET image_url = 'assets/Powerbank.png' WHERE name = 'Powerbank 10000 mAh';
UPDATE products SET image_url = 'assets/Bluze.png', discount_percent = 15 WHERE name = 'Bluzë pambuku';
UPDATE products SET image_url = 'assets/Xhakete dimri.png', discount_percent = 15 WHERE name = 'Xhaketë dimri';
UPDATE products SET image_url = 'assets/Llambe tavoline.png' WHERE name = 'Llambë tavoline';
UPDATE products SET image_url = 'assets/Set Filxhanesh.png' WHERE name = 'Set filxhanësh';
