const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

let pool;

const config = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'CRPMS',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function initializeDatabase() {
  if (pool) return pool;

  const setupConnection = await mysql.createConnection({
    host: config.host,
    user: config.user,
    password: config.password
  });

  await setupConnection.query(`CREATE DATABASE IF NOT EXISTS \`${config.database}\``);
  await setupConnection.end();

  pool = mysql.createPool(config);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Users (
      UserId INT AUTO_INCREMENT PRIMARY KEY,
      Username VARCHAR(50) NOT NULL UNIQUE,
      Password VARCHAR(255) NOT NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Services (
      ServiceCode VARCHAR(20) PRIMARY KEY,
      ServiceName VARCHAR(100) NOT NULL,
      ServicePrice DECIMAL(12, 2) NOT NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Car (
      PlateNumber VARCHAR(20) PRIMARY KEY,
      Type VARCHAR(50) NOT NULL,
      Model VARCHAR(50) NOT NULL,
      ManufacturingYear INT NOT NULL,
      DriverPhone VARCHAR(30) NOT NULL,
      MechanicName VARCHAR(80) NOT NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ServiceRecord (
      RecordNumber VARCHAR(20) PRIMARY KEY,
      PlateNumber VARCHAR(20) NOT NULL,
      ServiceDate DATE NOT NULL,
      ServiceCode VARCHAR(20) NOT NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_record_car FOREIGN KEY (PlateNumber) REFERENCES Car(PlateNumber)
        ON UPDATE CASCADE ON DELETE RESTRICT,
      CONSTRAINT fk_record_service FOREIGN KEY (ServiceCode) REFERENCES Services(ServiceCode)
        ON UPDATE CASCADE ON DELETE RESTRICT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Payment (
      PaymentNumber VARCHAR(20) PRIMARY KEY,
      RecordNumber VARCHAR(20) NOT NULL,
      AmountPaid DECIMAL(12, 2) NOT NULL,
      PaymentDate DATE NOT NULL,
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UpdatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_payment_record FOREIGN KEY (RecordNumber) REFERENCES ServiceRecord(RecordNumber)
        ON UPDATE CASCADE ON DELETE RESTRICT
    )
  `);

  await ensureColumn('Users', 'CreatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
  await ensureColumn('Users', 'UpdatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
  await ensureColumn('Services', 'CreatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
  await ensureColumn('Services', 'UpdatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
  await ensureColumn('Car', 'CreatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
  await ensureColumn('Car', 'UpdatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
  await ensureColumn('ServiceRecord', 'CreatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
  await ensureColumn('ServiceRecord', 'UpdatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
  await ensureColumn('Payment', 'CreatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP');
  await ensureColumn('Payment', 'UpdatedAt', 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');

  await seedDefaultData();

  return pool;
}

async function ensureColumn(tableName, columnName, definition) {
  const [columns] = await pool.execute(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [config.database, tableName, columnName]
  );

  if (!columns.length) {
    await pool.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${definition}`);
  }
}

async function seedDefaultData() {
  const services = [
    ['S001', 'Engine repair', 150000],
    ['S002', 'Transmission repair', 80000],
    ['S003', 'Oil change', 60000],
    ['S004', 'Chain replacement', 40000],
    ['S005', 'Disc replacement', 400000],
    ['S006', 'Wheel alignment', 5000]
  ];

  for (const service of services) {
    await pool.execute(
      `INSERT INTO Services (ServiceCode, ServiceName, ServicePrice)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
       ServiceName = VALUES(ServiceName),
       ServicePrice = VALUES(ServicePrice)`,
      service
    );
  }

  const existingUsers = await pool.execute('SELECT UserId FROM Users WHERE Username = ? LIMIT 1', ['admin']);
  if (!existingUsers[0][0]) {
    const password = await bcrypt.hash('Admin@123', 12);
    await pool.execute('INSERT INTO Users (Username, Password) VALUES (?, ?)', ['admin', password]);
  }
}

async function query(sql, params = []) {
  const db = await initializeDatabase();
  const [rows] = await db.execute(sql, params);
  return rows;
}

module.exports = { initializeDatabase, query };
