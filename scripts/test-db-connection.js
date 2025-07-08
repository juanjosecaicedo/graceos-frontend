const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

function loadEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) {
    console.log('⚠️  .env file not found');
    return {};
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const env = {};

  envContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      env[key.trim()] = valueParts.join('=').replace(/^["']|["']$/g, '').trim();
    }
  });

  return env;
}

async function testConnection() {
  console.log('🔍 Testing database connection...');

  // Load environment variables
  const env = loadEnvFile();

  const config = {
    host: env.DB_HOST || '127.0.0.1',
    port: parseInt(env.DB_PORT) || 3306,
    user: env.DB_USER || 'root',
    password: env.DB_PASSWORD || '',
    database: env.DB_NAME || 'church_administration'
  };

  console.log('📋 Connection config:');
  console.log(`   Host: ${config.host}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   User: ${config.user}`);
  console.log(`   Password: ${config.password ? '***' : '(empty)'}`);
  console.log(`   Database: ${config.database}`);
  console.log('');

  try {
    const connection = await mysql.createConnection(config);
    console.log('✅ Database connection successful!');

    // Test if database exists
    const [rows] = await connection.execute('SELECT DATABASE() as current_db');
    console.log(`📊 Connected to database: ${rows[0].current_db}`);

    await connection.end();
    console.log('🔌 Connection closed successfully');

  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(`   Error: ${error.message}`);
    console.error(`   Code: ${error.code}`);

    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Solutions:');
      console.log('1. Check if MySQL is running');
      console.log('2. Verify username and password in .env file');
      console.log('3. Create the database user if it doesn\'t exist');
      console.log('4. Use Docker setup: install docker-compose and run "docker-compose up -d"');
    }
  }
}

testConnection();
