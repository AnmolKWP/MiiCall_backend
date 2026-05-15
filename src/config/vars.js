const path = require('path');

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'miicall_secret_key_123',
  jwtExpirationInterval: process.env.JWT_EXPIRATION_DAYS || '24h',
  dbPath: path.resolve(__dirname, '../../miicall.db'),
  mongoUri: process.env.MONGO_URI || 'mongodb+srv://anmolrajput10112001_db_user:wlj9k0s3lb7Y7IDS@cluster0.bllaklm.mongodb.net/miicall?appName=Cluster0',
  localMongoUri: 'mongodb://localhost:27017/miicall'
};
