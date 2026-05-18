const express = require('express');
const { query } = require('../db');

const router = express.Router();

async function buildBill(recordNumber) {
  const rows = await query(
    `SELECT
      sr.RecordNumber AS recordNumber,
      DATE_FORMAT(sr.ServiceDate, '%Y-%m-%d') AS serviceDate,
      c.PlateNumber AS plateNumber,
      c.Type AS type,
      c.Model AS model,
      c.ManufacturingYear AS manufacturingYear,
      c.DriverPhone AS driverPhone,
      c.MechanicName AS mechanicName,
      s.ServiceCode AS serviceCode,
      s.ServiceName AS serviceName,
      s.ServicePrice AS servicePrice,
      p.PaymentNumber AS paymentNumber,
      p.AmountPaid AS amountPaid,
      DATE_FORMAT(p.PaymentDate, '%Y-%m-%d') AS paymentDate
     FROM ServiceRecord sr
     JOIN Car c ON c.PlateNumber = sr.PlateNumber
     JOIN Services s ON s.ServiceCode = sr.ServiceCode
     LEFT JOIN Payment p ON p.RecordNumber = sr.RecordNumber
     WHERE sr.RecordNumber = ?
     LIMIT 1`,
    [recordNumber]
  );

  const row = rows[0];
  if (!row) return null;

  return {
    record: {
      recordNumber: row.recordNumber,
      plateNumber: row.plateNumber,
      serviceDate: row.serviceDate,
      serviceCode: row.serviceCode
    },
    car: {
      plateNumber: row.plateNumber,
      type: row.type,
      model: row.model,
      manufacturingYear: row.manufacturingYear,
      driverPhone: row.driverPhone,
      mechanicName: row.mechanicName
    },
    service: {
      serviceCode: row.serviceCode,
      serviceName: row.serviceName,
      servicePrice: Number(row.servicePrice)
    },
    payment: row.paymentNumber
      ? {
          paymentNumber: row.paymentNumber,
          recordNumber: row.recordNumber,
          amountPaid: Number(row.amountPaid),
          paymentDate: row.paymentDate
        }
      : null
  };
}

router.post('/', async (req, res) => {
  try {
    const { paymentNumber, recordNumber, paymentDate } = req.body;
    const records = await query(
      `SELECT sr.RecordNumber, s.ServicePrice
       FROM ServiceRecord sr
       JOIN Services s ON s.ServiceCode = sr.ServiceCode
       WHERE sr.RecordNumber = ?
       LIMIT 1`,
      [recordNumber]
    );

    if (!records[0]) return res.status(400).json({ message: 'Record number does not exist' });

    const amountPaid = Number(req.body.amountPaid || records[0].ServicePrice || 0);
    await query(
      `INSERT INTO Payment (PaymentNumber, RecordNumber, AmountPaid, PaymentDate)
       VALUES (?, ?, ?, ?)`,
      [paymentNumber, recordNumber, amountPaid, paymentDate]
    );
    res.status(201).json({ paymentNumber, recordNumber, amountPaid, paymentDate });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  const payments = await query(`
    SELECT
      PaymentNumber AS paymentNumber,
      PaymentNumber AS _id,
      RecordNumber AS recordNumber,
      AmountPaid AS amountPaid,
      DATE_FORMAT(PaymentDate, '%Y-%m-%d') AS paymentDate
    FROM Payment
    ORDER BY PaymentDate DESC
  `);
  res.json(payments.map((payment) => ({ ...payment, amountPaid: Number(payment.amountPaid) })));
});

router.get('/bill/:recordNumber', async (req, res) => {
  const bill = await buildBill(req.params.recordNumber);
  if (!bill) return res.status(404).json({ message: 'Bill not found' });
  res.json({
    billNumber: `BILL-${bill.record.recordNumber}`,
    receiver: 'SmartPark Garage Cashier',
    car: bill.car,
    serviceRecord: bill.record,
    service: bill.service,
    payment: bill.payment,
    balance: bill.service.servicePrice - (bill.payment?.amountPaid || 0)
  });
});

router.put('/:paymentNumber', async (req, res) => {
  try {
    const { recordNumber, amountPaid, paymentDate } = req.body;
    const amount = Number(amountPaid);

    if (!recordNumber || !paymentDate || !Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({ message: 'Payment details are not valid' });
    }

    const records = await query('SELECT RecordNumber FROM ServiceRecord WHERE RecordNumber = ? LIMIT 1', [
      recordNumber
    ]);
    if (!records[0]) return res.status(400).json({ message: 'Record number does not exist' });

    const result = await query(
      `UPDATE Payment
       SET RecordNumber = ?, AmountPaid = ?, PaymentDate = ?
       WHERE PaymentNumber = ?`,
      [recordNumber, amount, paymentDate, req.params.paymentNumber]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json({ paymentNumber: req.params.paymentNumber, recordNumber, amountPaid: amount, paymentDate });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:paymentNumber', async (req, res) => {
  try {
    const result = await query('DELETE FROM Payment WHERE PaymentNumber = ?', [req.params.paymentNumber]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json({ message: 'Payment deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
