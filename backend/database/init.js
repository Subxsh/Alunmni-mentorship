/**
 * Database Initialization Script
 * Creates the alumni_portal database and runs schema
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const initDatabase = async () => {
  let connection;
  
  try {
    console.log('🔌 Connecting to AWS RDS...');
    
    // Connect without specifying database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    console.log('✅ Connected to RDS successfully!');

    // Create database if it doesn't exist
    console.log('📦 Creating database...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'alumni_portal'}`);
    await connection.query(`USE ${process.env.DB_NAME || 'alumni_portal'}`);
    console.log('✅ Database created/selected');

    // Read and execute schema
    console.log('📋 Running schema.sql...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Remove DROP/CREATE DATABASE statements from schema
    const cleanSchema = schema
      .replace(/DROP DATABASE IF EXISTS alumni_portal;/gi, '')
      .replace(/CREATE DATABASE alumni_portal;/gi, '')
      .replace(/USE alumni_portal;/gi, '');

    await connection.query(cleanSchema);
    console.log('✅ Schema executed successfully!');

    console.log('\n🎉 Database initialization complete!');
    console.log('👉 Next step: Run "node database/seed.js" to add sample data\n');

  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

initDatabase();
