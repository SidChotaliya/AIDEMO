const db = require('./database');

function findByEmail(email) {
  const row = db.queryOne(
    'SELECT id, email, password_hash, full_name, role, created_at FROM users WHERE email = ?',
    [email]
  );
  return row || null;
}

function findById(id) {
  const row = db.queryOne(
    'SELECT id, email, full_name, role, created_at FROM users WHERE id = ?',
    [id]
  );
  return row || null;
}

function create({ email, passwordHash, fullName }) {
  db.run(
    'INSERT INTO users (email, password_hash, full_name) VALUES (?, ?, ?)',
    [email, passwordHash, fullName]
  );
  const result = db.queryOne('SELECT last_insert_rowid() as id');
  const id = result ? result.id : 0;
  return { id, email, full_name: fullName, role: 'user' };
}

module.exports = { findByEmail, findById, create };
