const User = require('../models/user.model');

exports.getDashboard = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>MiiCall Admin Dashboard</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; background-color: #f4f7f6; }
          h1 { color: #2c3e50; text-align: center; }
          .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #8d471b; color: white; }
          tr:hover { background-color: #f1f1f1; }
          .badge { padding: 5px 10px; border-radius: 20px; font-size: 12px; background: #e0e0e0; }
          .password-cell { font-family: monospace; color: #666; font-size: 11px; word-break: break-all; max-width: 200px; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>MiiCall Admin Dashboard (MongoDB)</h1>
          <p style="text-align: center;">Live Registered Users</p>
          <table>
            <thead>
              <tr>
                <th>ID (Mongo)</th>
                <th>Name</th>
                <th>Email</th>
                <th>Password (Hashed)</th>
                <th>Joined Date</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(user => `
                <tr>
                  <td>${user._id}</td>
                  <td><strong>${user.name}</strong></td>
                  <td>${user.email}</td>
                  <td class="password-cell">${user.password}</td>
                  <td><span class="badge">${new Date(user.createdAt).toLocaleString()}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          ${users.length === 0 ? '<p style="text-align: center; margin-top: 20px; color: #999;">No users registered yet.</p>' : ''}
        </div>
        <script>
          // Auto refresh every 10 seconds
          setTimeout(() => location.reload(), 10000);
        </script>
      </body>
      </html>
    `;
    res.send(html);
  } catch (error) {
    res.status(500).send('Database Error: ' + error.message);
  }
};
