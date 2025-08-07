-- Sample Database Schema for Enterprise Architecture Visualizer
-- This file demonstrates the DatabaseSchemaParser capabilities

-- Users and Authentication Schema
CREATE TABLE auth.users (
  id BIGSERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE auth.user_roles (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  role_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE INDEX idx_users_username ON auth.users(username);
CREATE INDEX idx_users_email ON auth.users(email);

-- Commerce and Order Management Schema
CREATE TABLE commerce.products (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL CHECK (price > 0),
  category_id BIGINT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE commerce.categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  parent_id BIGINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_categories_parent FOREIGN KEY (parent_id) REFERENCES commerce.categories(id) ON DELETE SET NULL
);

CREATE TABLE commerce.orders (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  total_amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE RESTRICT
);

CREATE TABLE commerce.order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES commerce.orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES commerce.products(id) ON DELETE RESTRICT
);

-- Payment Processing Schema
CREATE TABLE payment.transactions (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL,
  transaction_id VARCHAR(255) UNIQUE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(50) DEFAULT 'pending',
  payment_method VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_order FOREIGN KEY (order_id) REFERENCES commerce.orders(id) ON DELETE CASCADE
);

CREATE TABLE payment.payment_methods (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  method_type VARCHAR(50) NOT NULL,
  card_last_four VARCHAR(4),
  expiry_date DATE,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_methods_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Inventory Management Schema
CREATE TABLE inventory.stock_items (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL,
  warehouse_id BIGINT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  reserved_quantity INTEGER NOT NULL DEFAULT 0,
  min_stock_level INTEGER DEFAULT 10,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_items_product FOREIGN KEY (product_id) REFERENCES commerce.products(id) ON DELETE CASCADE
);

CREATE TABLE inventory.warehouses (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  contact_person VARCHAR(255),
  contact_email VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Views for Analytics
CREATE VIEW commerce.product_sales_summary AS
SELECT 
  p.id,
  p.name,
  p.price,
  COUNT(oi.id) as total_orders,
  SUM(oi.quantity) as total_quantity,
  SUM(oi.total_price) as total_revenue
FROM commerce.products p
LEFT JOIN commerce.order_items oi ON p.id = oi.product_id
LEFT JOIN commerce.orders o ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY p.id, p.name, p.price;

CREATE VIEW auth.active_users_summary AS
SELECT 
  COUNT(*) as total_users,
  COUNT(CASE WHEN is_active = true THEN 1 END) as active_users,
  COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_users_30_days
FROM auth.users;

-- Stored Procedures
CREATE OR REPLACE PROCEDURE commerce.create_order(
  p_user_id BIGINT,
  p_order_number VARCHAR(50),
  p_total_amount DECIMAL(10,2)
)
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO commerce.orders (user_id, order_number, total_amount)
  VALUES (p_user_id, p_order_number, p_total_amount);
  
  COMMIT;
END;
$$;

CREATE OR REPLACE FUNCTION commerce.calculate_order_total(p_order_id BIGINT)
RETURNS DECIMAL(10,2)
LANGUAGE plpgsql
AS $$
DECLARE
  v_total DECIMAL(10,2);
BEGIN
  SELECT SUM(total_price) INTO v_total
  FROM commerce.order_items
  WHERE order_id = p_order_id;
  
  RETURN COALESCE(v_total, 0);
END;
$$;

-- Triggers
CREATE OR REPLACE FUNCTION commerce.update_order_total()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE commerce.orders
  SET total_amount = commerce.calculate_order_total(NEW.order_id),
      updated_at = CURRENT_TIMESTAMP
  WHERE id = NEW.order_id;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_order_total
  AFTER INSERT OR UPDATE OR DELETE ON commerce.order_items
  FOR EACH ROW
  EXECUTE FUNCTION commerce.update_order_total();

-- Indexes for Performance
CREATE INDEX idx_orders_user_id ON commerce.orders(user_id);
CREATE INDEX idx_orders_status ON commerce.orders(status);
CREATE INDEX idx_orders_created_at ON commerce.orders(created_at);
CREATE INDEX idx_order_items_order_id ON commerce.order_items(order_id);
CREATE INDEX idx_order_items_product_id ON commerce.order_items(product_id);
CREATE INDEX idx_transactions_order_id ON payment.transactions(order_id);
CREATE INDEX idx_transactions_status ON payment.transactions(status);
CREATE INDEX idx_stock_items_product_id ON inventory.stock_items(product_id);
CREATE INDEX idx_stock_items_warehouse_id ON inventory.stock_items(warehouse_id); 