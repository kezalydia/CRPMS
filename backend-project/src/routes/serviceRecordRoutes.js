const express = require('express');
const { query } = require('../db');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { recordNumber, plateNumber, serviceDate, serviceCode } = req.body;
    const normalizedPlate = String(plateNumber).toUpperCase();

    const cars = await query('SELECT PlateNumber FROM Car WHERE PlateNumber = ? LIMIT 1', [normalizedPlate]);
    const services = await query('SELECT ServiceCode FROM Services WHERE ServiceCode = ? LIMIT 1', [serviceCode]);

    if (!cars[0]) return res.status(400).json({ message: 'Plate number does not exist' });
    if (!services[0]) return res.status(400).json({ message: 'Service code does not exist' });

    await query(
      `INSERT INTO ServiceRecord (RecordNumber, PlateNumber, ServiceDate, ServiceCode)
       VALUES (?, ?, ?, ?)`,
      [recordNumber, normalizedPlate, serviceDate, serviceCode]
    );
    res.status(201).json({ recordNumber, plateNumber: normalizedPlate, serviceDate, serviceCode });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  const records = await query(`
    SELECT
      RecordNumber AS recordNumber,
      RecordNumber AS _id,
      PlateNumber AS plateNumber,
      DATE_FORMAT(ServiceDate, '%Y-%m-%d') AS serviceDate,
      ServiceCode AS serviceCode
    FROM ServiceRecord
    ORDER BY ServiceDate DESC
  `);
  res.json(records);
});

router.get('/:recordNumber', async (req, res) => {
  const records = await query(
    `SELECT RecordNumber AS recordNumber, PlateNumber AS plateNumber,
      DATE_FORMAT(ServiceDate, '%Y-%m-%d') AS serviceDate, ServiceCode AS serviceCode
     FROM ServiceRecord WHERE RecordNumber = ? LIMIT 1`,
    [req.params.recordNumber]
  );
  if (!records[0]) return res.status(404).json({ message: 'Service record not found' });
  res.json(records[0]);
});

router.put('/:recordNumber', async (req, res) => {
  try {
    const { plateNumber, serviceDate, serviceCode } = req.body;
    const normalizedPlate = String(plateNumber).toUpperCase();
    const result = await query(
      `UPDATE ServiceRecord
       SET PlateNumber = ?, ServiceDate = ?, ServiceCode = ?
       WHERE RecordNumber = ?`,
      [normalizedPlate, serviceDate, serviceCode, req.params.recordNumber]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Service record not found' });
    }

    const records = await query(
      `SELECT RecordNumber AS recordNumber, PlateNumber AS plateNumber,
        DATE_FORMAT(ServiceDate, '%Y-%m-%d') AS serviceDate, ServiceCode AS serviceCode
       FROM ServiceRecord WHERE RecordNumber = ? LIMIT 1`,
      [req.params.recordNumber]
    );
    res.json(records[0]);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:recordNumber', async (req, res) => {
  try {
    const result = await query('DELETE FROM ServiceRecord WHERE RecordNumber = ?', [req.params.recordNumber]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Service record not found' });
    }
    res.json({ message: 'Service record deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
