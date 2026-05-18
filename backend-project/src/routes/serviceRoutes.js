const express = require('express');
const { query } = require('../db');

const router = express.Router();

function validateService(req, res, codeOverride) {
  const { serviceCode, serviceName, servicePrice } = req.body;
  const code = codeOverride || serviceCode;
  const price = Number(servicePrice);

  if (!code || !serviceName || !servicePrice) {
    res.status(400).json({ message: 'All service fields are required' });
    return null;
  }

  if (!Number.isFinite(price) || price < 0) {
    res.status(400).json({ message: 'Service price is not valid' });
    return null;
  }

  return { serviceCode: code, serviceName, servicePrice: price };
}

router.post('/', async (req, res) => {
  try {
    const service = validateService(req, res);
    if (!service) return;

    await query(
      'INSERT INTO Services (ServiceCode, ServiceName, ServicePrice) VALUES (?, ?, ?)',
      [service.serviceCode, service.serviceName, service.servicePrice]
    );
    res.status(201).json(service);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A service with this code already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  const services = await query(`
    SELECT
      ServiceCode AS serviceCode,
      ServiceCode AS _id,
      ServiceName AS serviceName,
      CAST(ServicePrice AS DECIMAL(12, 2)) AS servicePrice
    FROM Services
    ORDER BY ServiceCode ASC
  `);
  res.json(services.map((service) => ({ ...service, servicePrice: Number(service.servicePrice) })));
});

router.get('/:serviceCode', async (req, res) => {
  const services = await query(
    `SELECT ServiceCode AS serviceCode, ServiceName AS serviceName, ServicePrice AS servicePrice
     FROM Services WHERE ServiceCode = ? LIMIT 1`,
    [req.params.serviceCode]
  );
  if (!services[0]) return res.status(404).json({ message: 'Service not found' });
  res.json({ ...services[0], servicePrice: Number(services[0].servicePrice) });
});

router.put('/:serviceCode', async (req, res) => {
  try {
    const service = validateService(req, res, req.params.serviceCode);
    if (!service) return;

    const result = await query(
      'UPDATE Services SET ServiceName = ?, ServicePrice = ? WHERE ServiceCode = ?',
      [service.serviceName, service.servicePrice, service.serviceCode]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json(service);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:serviceCode', async (req, res) => {
  try {
    const result = await query('DELETE FROM Services WHERE ServiceCode = ?', [req.params.serviceCode]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }

    res.json({ message: 'Service deleted' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'This service has service records. Delete related service records first.'
      });
    }
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
