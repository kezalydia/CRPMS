const express = require('express');
const { query } = require('../db');

const router = express.Router();

function reportDate(dateText) {
  return (dateText ? new Date(dateText) : new Date()).toISOString().slice(0, 10);
}

router.get('/daily', async (req, res) => {
  const date = reportDate(req.query.date);
  const rows = await query(
    `SELECT
      p.PaymentNumber AS paymentNumber,
      DATE_FORMAT(p.PaymentDate, '%Y-%m-%d') AS paymentDate,
      p.AmountPaid AS amountPaid,
      sr.RecordNumber AS recordNumber,
      s.ServiceName AS serviceName,
      s.ServiceCode AS serviceCode,
      c.PlateNumber AS plateNumber,
      c.DriverPhone AS driverPhone,
      c.MechanicName AS mechanicName
     FROM Payment p
     JOIN ServiceRecord sr ON sr.RecordNumber = p.RecordNumber
     JOIN Services s ON s.ServiceCode = sr.ServiceCode
     JOIN Car c ON c.PlateNumber = sr.PlateNumber
     WHERE DATE(p.PaymentDate) = ?
     ORDER BY p.PaymentDate DESC`,
    [date]
  );

  const normalizedRows = rows.map((row) => ({ ...row, amountPaid: Number(row.amountPaid) }));
  const totalAmount = normalizedRows.reduce((sum, row) => sum + row.amountPaid, 0);

  res.json({ date, totalAmount, count: normalizedRows.length, rows: normalizedRows });
});

module.exports = router;
