const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'app.db');

let db = null;

function save() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

function run(sql, params = []) {
  db.run(sql, params);
  const result = db.exec('SELECT last_insert_rowid() as id');
  const lastInsertRowid = result[0]?.values[0]?.[0] || 0;
  return { lastInsertRowid };
}

async function seedDatabase() {
  console.log('🌱 Starting database seeding...');

  fs.mkdirSync(dataDir, { recursive: true });
  const SQL = await initSqlJs();

  // Load existing DB or create new
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
    console.log('📦 Loaded existing database');
  } else {
    db = new SQL.Database();
    console.log('✨ Created new database');
  }

  // Ensure 'role' column exists on users table for older DBs
  try {
    const pragma = db.exec("PRAGMA table_info('users')");
    const cols = (pragma && pragma[0] && pragma[0].values) ? pragma[0].values.map(r => r[1]) : [];
    if (cols.length && !cols.includes('role')) {
      console.log("🔧 Adding missing 'role' column to users table");
      try {
        db.run("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'");
      } catch (alterErr) {
        console.warn('Could not alter users table to add role column:', alterErr.message || alterErr);
      }
    }
  } catch (e) {
    // If pragma fails (table doesn't exist yet), that's fine — creation follows below
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS user_activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      service_type TEXT NOT NULL,
      scan_result TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);

  console.log('📋 Tables created');

  // Clear existing data (for re-seeding)
  try {
    db.run('DELETE FROM user_activities;');
    db.run('DELETE FROM users;');
    console.log('🗑️  Cleared existing data');
  } catch (e) {
    // Ignore if tables are empty
  }

  // Seed admin user
  const adminPassword = bcrypt.hashSync('Admin123!', 10);
  run(
    `INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, ?)`,
    ['admin@augmont.com', adminPassword, 'Admin User', 'admin']
  );
  console.log('👑 Admin user created: admin@augmont.com / Admin123!');

  // Seed 50 dummy users
  const firstNames = [
    'Rajesh', 'Priya', 'Arjun', 'Neha', 'Rohan', 'Divya', 'Aditya', 'Ananya', 'Karan', 'Pooja',
    'Amit', 'Shruti', 'Vikram', 'Anjali', 'Sanjay', 'Nisha', 'Abhishek', 'Isha', 'Ravi', 'Deepa',
    'Nikhil', 'Siya', 'Varun', 'Priyanka', 'Ashok', 'Meera', 'Aman', 'Ritika', 'Suresh', 'Kavya',
    'Harish', 'Sneha', 'Manish', 'Ria', 'Dev', 'Tina', 'Rishi', 'Vidya', 'Bhavesh', 'Nina'
  ];

  const lastNames = [
    'Sharma', 'Patel', 'Kumar', 'Singh', 'Gupta', 'Verma', 'Reddy', 'Nair', 'Iyer', 'Bhat',
    'Desai', 'Rao', 'Malhotra', 'Chopra', 'Saxena', 'Bhatt', 'Kapoor', 'Dixit', 'Joshi', 'Agarwal'
  ];

  const userIds = [];
  for (let i = 1; i <= 50; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const fullName = `${firstName} ${lastName}`;
    const email = `user${i}@augmont.com`;
    const passwordHash = bcrypt.hashSync('User123!', 10);

    const result = run(
      `INSERT INTO users (email, password_hash, full_name, role) VALUES (?, ?, ?, ?)`,
      [email, passwordHash, fullName, 'user']
    );
    userIds.push(result.lastInsertRowid);
  }
  console.log('👥 50 dummy users created');

  // Seed activities
  const services = ['Digital Gold', 'Digital Silver', 'Gold Loans', 'Sell Old Gold', 'AI Scans'];
  const scanResults = ['Success', 'Fraud Flagged', 'Inconsistent'];

  let activityCount = 0;
  for (const userId of userIds) {
    // Each user gets 4-5 activities
    const activityCount_per_user = Math.floor(Math.random() * 2) + 4;
    for (let j = 0; j < activityCount_per_user; j++) {
      const service = services[Math.floor(Math.random() * services.length)];
      const scanResult = service === 'AI Scans' ? scanResults[Math.floor(Math.random() * scanResults.length)] : null;

      // Random date in last 30 days
      const daysAgo = Math.floor(Math.random() * 30);
      const hoursAgo = Math.floor(Math.random() * 24);
      const minutesAgo = Math.floor(Math.random() * 60);
      const createdAt = new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000 - minutesAgo * 60000).toISOString();

      run(
        `INSERT INTO user_activities (user_id, service_type, scan_result, created_at) VALUES (?, ?, ?, ?)`,
        [userId, service, scanResult, createdAt]
      );
      activityCount++;
    }
  }
  console.log(`📊 ${activityCount} activities created`);

  // Admin user also gets activities
  const adminId = 1;
  for (let j = 0; j < 15; j++) {
    const service = services[Math.floor(Math.random() * services.length)];
    const scanResult = service === 'AI Scans' ? scanResults[Math.floor(Math.random() * scanResults.length)] : null;
    const daysAgo = Math.floor(Math.random() * 30);
    const createdAt = new Date(Date.now() - daysAgo * 86400000).toISOString();

    run(
      `INSERT INTO user_activities (user_id, service_type, scan_result, created_at) VALUES (?, ?, ?, ?)`,
      [adminId, service, scanResult, createdAt]
    );
  }

  save();
  console.log('✅ Database seeding complete!');
  console.log('');
  console.log('📖 Login credentials:');
  console.log('   Admin: admin@augmont.com / Admin123!');
  console.log('   User: user1@augmont.com / User123!');
  console.log('');
  console.log(`📈 Stats:`);
  console.log(`   - 1 Admin user`);
  console.log(`   - 50 Regular users`);
  console.log(`   - ${activityCount + 15} Activity records`);
}

seedDatabase().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
