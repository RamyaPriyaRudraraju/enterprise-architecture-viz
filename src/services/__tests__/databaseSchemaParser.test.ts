import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DatabaseSchemaParser } from '../databaseSchemaParser';

describe('DatabaseSchemaParser', () => {
  let parser: DatabaseSchemaParser;

  beforeEach(() => {
    parser = new DatabaseSchemaParser();
  });

  describe('PostgreSQL DDL Parsing', () => {
    it('parses CREATE TABLE statements correctly', async () => {
      const ddl = `
        CREATE TABLE public.users (
          id BIGINT PRIMARY KEY,
          username VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          is_active BOOLEAN DEFAULT true
        );
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('users');
      expect(result.entities[0].metadata?.customFields?.schema).toBe('public');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('TABLE');
      expect(result.entities[0].metadata?.properties?.fields).toHaveLength(5);
    });

    it('parses CREATE VIEW statements correctly', async () => {
      const ddl = `
        CREATE VIEW public.active_users AS
        SELECT id, username, email
        FROM public.users
        WHERE is_active = true;
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('active_users');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('VIEW');
    });

    it('parses CREATE PROCEDURE statements correctly', async () => {
      const ddl = `
        CREATE OR REPLACE PROCEDURE public.create_user(
          p_username VARCHAR(255),
          p_email VARCHAR(255)
        )
        LANGUAGE plpgsql
        AS $$
        BEGIN
          INSERT INTO users (username, email) VALUES (p_username, p_email);
        END;
        $$;
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('create_user');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('STORED_PROCEDURE');
    });

    it('parses foreign key constraints correctly', async () => {
      const ddl = `
        CREATE TABLE public.orders (
          id BIGINT PRIMARY KEY,
          user_id BIGINT NOT NULL,
          order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        ALTER TABLE public.orders
        ADD CONSTRAINT fk_orders_users
        FOREIGN KEY (user_id) REFERENCES public.users(id)
        ON DELETE CASCADE;
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(2); // users and orders
      expect(result.relationships).toHaveLength(1);
      expect(result.relationships[0].constraintName).toBe('fk_orders_users');
      expect(result.relationships[0].onDelete).toBe('CASCADE');
    });

    it('parses indexes correctly', async () => {
      const ddl = `
        CREATE TABLE public.products (
          id BIGINT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          category VARCHAR(100)
        );

        CREATE INDEX idx_products_category ON public.products(category);
        CREATE UNIQUE INDEX uk_products_name ON public.products(name);
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(1);
      const productEntity = result.entities[0];
      const nameField = productEntity.metadata?.properties?.fields?.find((f: any) => f.name === 'name');
      expect(nameField?.isIndexed).toBe(true);
    });
  });

  describe('MySQL DDL Parsing', () => {
    it('parses MySQL CREATE TABLE statements correctly', async () => {
      const ddl = `
        CREATE TABLE \`users\` (
          \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
          \`username\` VARCHAR(255) NOT NULL,
          \`email\` VARCHAR(255) UNIQUE,
          \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          \`is_active\` TINYINT(1) DEFAULT 1
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `;

      const result = await parser.parseDDLFile(ddl, 'mysql');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('users');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('TABLE');
    });

    it('parses MySQL foreign key constraints correctly', async () => {
      const ddl = `
        CREATE TABLE \`orders\` (
          \`id\` BIGINT AUTO_INCREMENT PRIMARY KEY,
          \`user_id\` BIGINT NOT NULL,
          \`order_date\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT \`fk_orders_users\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
        );
      `;

      const result = await parser.parseDDLFile(ddl, 'mysql');

      expect(result.entities).toHaveLength(1);
      expect(result.relationships).toHaveLength(1);
      expect(result.relationships[0].constraintName).toBe('fk_orders_users');
    });
  });

  describe('SQL Server DDL Parsing', () => {
    it('parses SQL Server CREATE TABLE statements correctly', async () => {
      const ddl = `
        CREATE TABLE [dbo].[Users] (
          [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
          [Username] NVARCHAR(255) NOT NULL,
          [Email] NVARCHAR(255) UNIQUE,
          [CreatedAt] DATETIME2 DEFAULT GETDATE(),
          [IsActive] BIT DEFAULT 1
        );
      `;

      const result = await parser.parseDDLFile(ddl, 'sqlserver');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('Users');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('TABLE');
    });

    it('parses SQL Server stored procedures correctly', async () => {
      const ddl = `
        CREATE PROCEDURE [dbo].[CreateUser]
          @Username NVARCHAR(255),
          @Email NVARCHAR(255)
        AS
        BEGIN
          INSERT INTO Users (Username, Email) VALUES (@Username, @Email);
        END;
      `;

      const result = await parser.parseDDLFile(ddl, 'sqlserver');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('CreateUser');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('STORED_PROCEDURE');
    });
  });

  describe('Oracle DDL Parsing', () => {
    it('parses Oracle CREATE TABLE statements correctly', async () => {
      const ddl = `
        CREATE TABLE "USERS" (
          "ID" NUMBER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
          "USERNAME" VARCHAR2(255) NOT NULL,
          "EMAIL" VARCHAR2(255) UNIQUE,
          "CREATED_AT" TIMESTAMP DEFAULT SYSTIMESTAMP,
          "IS_ACTIVE" NUMBER(1) DEFAULT 1
        );
      `;

      const result = await parser.parseDDLFile(ddl, 'oracle');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('USERS');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('TABLE');
    });

    it('parses Oracle functions correctly', async () => {
      const ddl = `
        CREATE OR REPLACE FUNCTION "GET_USER_COUNT"
        RETURN NUMBER
        AS
          v_count NUMBER;
        BEGIN
          SELECT COUNT(*) INTO v_count FROM "USERS";
          RETURN v_count;
        END;
      `;

      const result = await parser.parseDDLFile(ddl, 'oracle');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('GET_USER_COUNT');
      expect(result.entities[0].metadata?.customFields?.entityType).toBe('FUNCTION');
    });
  });

  describe('Data Type Normalization', () => {
    it('normalizes data types across vendors', async () => {
      const ddl = `
        CREATE TABLE test_types (
          id INT PRIMARY KEY,
          name VARCHAR(255),
          description TEXT,
          price DECIMAL(10,2),
          is_active BOOLEAN,
          created_at TIMESTAMP,
          data JSON
        );
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');
      const fields = result.entities[0].metadata?.properties?.fields || [];

      expect(fields.find((f: any) => f.name === 'id')?.dataType).toBe('INTEGER');
      expect(fields.find((f: any) => f.name === 'name')?.dataType).toBe('VARCHAR');
      expect(fields.find((f: any) => f.name === 'description')?.dataType).toBe('TEXT');
      expect(fields.find((f: any) => f.name === 'price')?.dataType).toBe('DECIMAL');
      expect(fields.find((f: any) => f.name === 'is_active')?.dataType).toBe('BOOLEAN');
      expect(fields.find((f: any) => f.name === 'created_at')?.dataType).toBe('TIMESTAMP');
      expect(fields.find((f: any) => f.name === 'data')?.dataType).toBe('JSON');
    });
  });

  describe('Schema and Domain Mapping', () => {
    it('maps schemas to domains correctly', async () => {
      const ddl = `
        CREATE TABLE auth.users (id BIGINT PRIMARY KEY);
        CREATE TABLE commerce.orders (id BIGINT PRIMARY KEY);
        CREATE TABLE payment.transactions (id BIGINT PRIMARY KEY);
        CREATE TABLE inventory.products (id BIGINT PRIMARY KEY);
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities.find(e => e.metadata?.customFields?.schema === 'auth')?.domain).toBe('USER_MANAGEMENT');
      expect(result.entities.find(e => e.metadata?.customFields?.schema === 'commerce')?.domain).toBe('ORDER_MANAGEMENT');
      expect(result.entities.find(e => e.metadata?.customFields?.schema === 'payment')?.domain).toBe('PAYMENT_PROCESSING');
      expect(result.entities.find(e => e.metadata?.customFields?.schema === 'inventory')?.domain).toBe('INVENTORY_MANAGEMENT');
    });

    it('determines layers correctly', async () => {
      const ddl = `
        CREATE TABLE users (id BIGINT PRIMARY KEY);
        CREATE VIEW active_users AS SELECT * FROM users WHERE is_active = true;
        CREATE PROCEDURE create_user(p_username VARCHAR) AS BEGIN INSERT INTO users(username) VALUES(p_username); END;
        CREATE TRIGGER user_audit AFTER INSERT ON users FOR EACH ROW BEGIN INSERT INTO audit_log VALUES(NEW.id); END;
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities.find(e => e.metadata?.customFields?.entityType === 'TABLE')?.layer).toBe('OPERATIONAL');
      expect(result.entities.find(e => e.metadata?.customFields?.entityType === 'VIEW')?.layer).toBe('STRATEGIC');
      expect(result.entities.find(e => e.metadata?.customFields?.entityType === 'STORED_PROCEDURE')?.layer).toBe('TACTICAL');
      expect(result.entities.find(e => e.metadata?.customFields?.entityType === 'TRIGGER')?.layer).toBe('TACTICAL');
    });
  });

  describe('Error Handling', () => {
    it('handles invalid DDL gracefully', async () => {
      const invalidDdl = `
        CREATE TABLE users (
          id BIGINT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          -- Invalid syntax
          email VARCHAR(255) INVALID_CONSTRAINT
        );
      `;

      const result = await parser.parseDDLFile(invalidDdl, 'postgresql');

      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.entities.length).toBeGreaterThan(0); // Should still parse what it can
    });

    it('handles empty DDL content', async () => {
      const result = await parser.parseDDLFile('', 'postgresql');

      expect(result.entities).toHaveLength(0);
      expect(result.relationships).toHaveLength(0);
      expect(result.errors).toHaveLength(0);
    });

    it('handles comments and whitespace', async () => {
      const ddl = `
        -- This is a comment
        CREATE TABLE users (
          id BIGINT PRIMARY KEY, -- Primary key
          name VARCHAR(255) NOT NULL, -- User name
          email VARCHAR(255) UNIQUE -- Email address
        );
        -- Another comment
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(1);
      expect(result.entities[0].name).toBe('users');
    });
  });

  describe('Complex DDL Scenarios', () => {
    it('parses complex table with multiple constraints', async () => {
      const ddl = `
        CREATE TABLE public.products (
          id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          price DECIMAL(10,2) NOT NULL CHECK (price > 0),
          category_id BIGINT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          is_active BOOLEAN DEFAULT true,
          CONSTRAINT uk_products_name UNIQUE (name),
          CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
        );

        CREATE INDEX idx_products_category ON public.products(category_id);
        CREATE INDEX idx_products_price ON public.products(price);
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(1);
      expect(result.relationships).toHaveLength(1);
      expect(result.relationships[0].constraintName).toBe('fk_products_category');
    });

    it('parses multiple entities with relationships', async () => {
      const ddl = `
        CREATE TABLE public.users (
          id BIGINT PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL
        );

        CREATE TABLE public.orders (
          id BIGINT PRIMARY KEY,
          user_id BIGINT NOT NULL,
          order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          status VARCHAR(50) DEFAULT 'pending'
        );

        CREATE TABLE public.order_items (
          id BIGINT PRIMARY KEY,
          order_id BIGINT NOT NULL,
          product_id BIGINT NOT NULL,
          quantity INTEGER NOT NULL,
          price DECIMAL(10,2) NOT NULL
        );

        ALTER TABLE public.orders ADD CONSTRAINT fk_orders_users FOREIGN KEY (user_id) REFERENCES users(id);
        ALTER TABLE public.order_items ADD CONSTRAINT fk_order_items_orders FOREIGN KEY (order_id) REFERENCES orders(id);
        ALTER TABLE public.order_items ADD CONSTRAINT fk_order_items_products FOREIGN KEY (product_id) REFERENCES products(id);
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(3);
      expect(result.relationships).toHaveLength(3);
    });
  });

  describe('Vendor-Specific Features', () => {
    it('handles PostgreSQL-specific features', async () => {
      const ddl = `
        CREATE TABLE public.users (
          id BIGSERIAL PRIMARY KEY,
          data JSONB,
          tags TEXT[]
        );
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.entities).toHaveLength(1);
      const fields = result.entities[0].metadata?.properties?.fields || [];
      expect(fields.find((f: any) => f.name === 'id')?.dataType).toBe('BIGINT');
      expect(fields.find((f: any) => f.name === 'data')?.dataType).toBe('JSON');
    });

    it('handles MySQL-specific features', async () => {
      const ddl = `
        CREATE TABLE users (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          data JSON,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `;

      const result = await parser.parseDDLFile(ddl, 'mysql');

      expect(result.entities).toHaveLength(1);
      const fields = result.entities[0].metadata?.properties?.fields || [];
      expect(fields.find((f: any) => f.name === 'id')?.dataType).toBe('BIGINT');
      expect(fields.find((f: any) => f.name === 'data')?.dataType).toBe('JSON');
    });

    it('handles SQL Server-specific features', async () => {
      const ddl = `
        CREATE TABLE [dbo].[Users] (
          [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
          [Data] NVARCHAR(MAX),
          [CreatedAt] DATETIME2 DEFAULT GETDATE()
        );
      `;

      const result = await parser.parseDDLFile(ddl, 'sqlserver');

      expect(result.entities).toHaveLength(1);
      const fields = result.entities[0].metadata?.properties?.fields || [];
      expect(fields.find((f: any) => f.name === 'Id')?.dataType).toBe('BIGINT');
    });
  });

  describe('Statistics Generation', () => {
    it('generates correct statistics', async () => {
      const ddl = `
        CREATE TABLE users (id BIGINT PRIMARY KEY);
        CREATE VIEW active_users AS SELECT * FROM users WHERE is_active = true;
        CREATE PROCEDURE create_user(p_username VARCHAR) AS BEGIN INSERT INTO users(username) VALUES(p_username); END;
        CREATE FUNCTION get_user_count() RETURNS INTEGER AS BEGIN RETURN (SELECT COUNT(*) FROM users); END;
        CREATE TRIGGER user_audit AFTER INSERT ON users FOR EACH ROW BEGIN INSERT INTO audit_log VALUES(NEW.id); END;
      `;

      const result = await parser.parseDDLFile(ddl, 'postgresql');

      expect(result.statistics.totalEntities).toBe(5);
      expect(result.statistics.tables).toBe(1);
      expect(result.statistics.views).toBe(1);
      expect(result.statistics.storedProcedures).toBe(1);
      expect(result.statistics.functions).toBe(1);
      expect(result.statistics.triggers).toBe(1);
    });
  });
}); 