const db = require('../config/database');

db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
  if (err) {
    console.error('Error checking tables:', err);
    process.exit(1);
  }
  console.log('Tables in database:', tables.map(t => t.name));
  process.exit(0);
});
