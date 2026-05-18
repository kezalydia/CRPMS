require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initializeDatabase, query } = require('./db');

const services = [
  { serviceCode: 'S001', serviceName: 'Engine repair', servicePrice: 150000 },
  { serviceCode: 'S002', serviceName: 'Transmission repair', servicePrice: 80000 },
  { serviceCode: 'S003', serviceName: 'Oil change', servicePrice: 60000 },
  { serviceCode: 'S004', serviceName: 'Chain replacement', servicePrice: 40000 },
  { serviceCode: 'S005', serviceName: 'Disc replacement', servicePrice: 400000 },
  { serviceCode: 'S006', serviceName: 'Wheel alignment', servicePrice: 5000 }
];

async function seed() {
  await initializeDatabase();

  for (const service of services) {
    await query(
      `INSERT INTO Services (ServiceCode, ServiceName, ServicePrice)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
       ServiceName = VALUES(ServiceName),
       ServicePrice = VALUES(ServicePrice)`,
      [service.serviceCode, service.serviceName, service.servicePrice]
    );
  }

  const password = await bcrypt.hash('Admin@123', 12);
  await query(
    `INSERT INTO Users (Username, Password)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE Password = VALUES(Password)`,
    ['admin', password]
  );

  console.log('MySQL seed completed. Login with admin / Admin@123');
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
