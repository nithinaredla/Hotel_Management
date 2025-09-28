// create_admin.js
require('dotenv').config();
const pool = require('./db');
const bcrypt = require('bcrypt');

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.ADMIN_PASS || 'password123';
  const name = process.env.ADMIN_NAME || 'Admin';

  const hash = await bcrypt.hash(password, 10);
  const sql = 'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash)';
  const conn = await pool.getConnection();
  try {
    await conn.query(sql, [email, hash, name, 'admin']);
    console.log(`Admin created/updated: ${email} (password: ${password})`);
  } catch (err) {
    console.error(err);
  } finally {
    conn.release();
    process.exit(0);
  }
}

createAdmin();
