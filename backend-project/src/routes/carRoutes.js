const express = require('express');
const { query } = require('../db');

const router = express.Router();

function validateCarInput(req, res) {
  const { plateNumber, type, model, manufacturingYear, driverPhone, mechanicName } = req.body;
  if (!plateNumber || !type || !model || !manufacturingYear || !driverPhone || !mechanicName) {
    res.status(400).json({ message: 'All car fields are required' });
    return null;
  }

  const year = Number(manufacturingYear);
  const currentYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(year) || year < 1900 || year > currentYear) {
    res.status(400).json({ message: 'Manufacturing year is not valid' });
    return null;
  }

  return {
    plateNumber: String(plateNumber).toUpperCase(),
    type,
    model,
    manufacturingYear: year,
    driverPhone,
    mechanicName
  };
}

router.post('/', async (req, res) => {
  try {
    const car = validateCarInput(req, res);
    if (!car) return;

    await query(
      `INSERT INTO Car
       (PlateNumber, Type, Model, ManufacturingYear, DriverPhone, MechanicName)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [car.plateNumber, car.type, car.model, car.manufacturingYear, car.driverPhone, car.mechanicName]
    );
    res.status(201).json(car);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A car with this plate number already exists' });
    }
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  const cars = await query(`
    SELECT
      PlateNumber AS plateNumber,
      PlateNumber AS _id,
      Type AS type,
      Model AS model,
      ManufacturingYear AS manufacturingYear,
      DriverPhone AS driverPhone,
      MechanicName AS mechanicName
    FROM Car
    ORDER BY PlateNumber ASC
  `);
  res.json(cars);
});

router.get('/:plateNumber', async (req, res) => {
  const cars = await query(
    `SELECT PlateNumber AS plateNumber, Type AS type, Model AS model,
      ManufacturingYear AS manufacturingYear, DriverPhone AS driverPhone, MechanicName AS mechanicName
     FROM Car WHERE PlateNumber = ? LIMIT 1`,
    [req.params.plateNumber.toUpperCase()]
  );
  if (!cars[0]) return res.status(404).json({ message: 'Car not found' });
  res.json(cars[0]);
});

router.put('/:plateNumber', async (req, res) => {
  try {
    const car = validateCarInput({ body: { ...req.body, plateNumber: req.params.plateNumber } }, res);
    if (!car) return;

    const result = await query(
      `UPDATE Car
       SET Type = ?, Model = ?, ManufacturingYear = ?, DriverPhone = ?, MechanicName = ?
       WHERE PlateNumber = ?`,
      [car.type, car.model, car.manufacturingYear, car.driverPhone, car.mechanicName, car.plateNumber]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json(car);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:plateNumber', async (req, res) => {
  try {
    const result = await query('DELETE FROM Car WHERE PlateNumber = ?', [req.params.plateNumber.toUpperCase()]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json({ message: 'Car deleted' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'This car has service records. Delete related service records first.'
      });
    }
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
