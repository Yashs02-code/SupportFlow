import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'database.sqlite');

let db = null;

// Initialize Database connection
export async function getDb() {
  if (db) return db;

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.run('PRAGMA foreign_keys = ON');

  // Create tables if they don't exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT CHECK(status IN ('Open', 'In Progress', 'Closed')) DEFAULT 'Open',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id TEXT NOT NULL,
      note_text TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (ticket_id) REFERENCES tickets(ticket_id) ON DELETE CASCADE
    );
  `);

  // Seed data if empty
  const count = await db.get('SELECT COUNT(*) as count FROM tickets');
  if (count.count === 0) {
    console.log('Seeding initial mock data...');
    
    // Seed tickets
    await db.run(`
      INSERT INTO tickets (ticket_id, customer_name, customer_email, subject, description, status, created_at, updated_at)
      VALUES 
      ('TKT-1001', 'Alice Vance', 'alice@example.com', 'Cannot log in to portal', 'I keep getting a 403 error when trying to access my dashboard. I have tried clearing my cache.', 'Open', datetime('now', '-2 hours'), datetime('now', '-2 hours')),
      ('TKT-1002', 'Bob Smith', 'bob@example.com', 'Payment pending for order #543', 'My credit card was charged but the order status is still showing as pending. Please verify my payment.', 'In Progress', datetime('now', '-1 days'), datetime('now', '-4 hours')),
      ('TKT-1003', 'Charlie Brown', 'charlie@example.com', 'API integration support', 'We need help setting up the webhook notifications. Is there an endpoint we can test with?', 'Closed', datetime('now', '-3 days'), datetime('now', '-2 days'))
    `);

    // Seed notes
    await db.run(`
      INSERT INTO notes (ticket_id, note_text, created_at)
      VALUES
      ('TKT-1002', 'Checked with billing gateway, transaction was approved but webhook timed out.', datetime('now', '-3 hours')),
      ('TKT-1002', 'Contacted Bob to confirm we are processing it manually.', datetime('now', '-2 hours')),
      ('TKT-1003', 'Shared webhook documentation and testing sandbox URL.', datetime('now', '-2 days')),
      ('TKT-1003', 'Customer confirmed everything is working, closing the issue.', datetime('now', '-2 days'))
    `);
  }

  return db;
}
