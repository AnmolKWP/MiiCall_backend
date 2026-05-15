const db = require('../config/database');

db.all("SELECT id, name, email, password, created_at FROM users", (err, rows) => {
  if (err) {
    console.error("Error listing users:", err.message);
  } else {
    console.log("\n--- REGISTERED USERS ---");
    if (rows.length === 0) {
      console.log("No users found in database.");
    } else {
      console.table(rows);
    }
    console.log("-----------------------\n");
  }
  db.close();
});
