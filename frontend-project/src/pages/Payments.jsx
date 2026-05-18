import { Pencil, Printer, ReceiptText, Trash2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import api from '../api.js';
import FormField from '../components/FormField.jsx';
import Panel from '../components/Panel.jsx';
import Table from '../components/Table.jsx';

const initialForm = { paymentNumber: '', recordNumber: '', amountPaid: '', paymentDate: '' };

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [records, setRecords] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingPayment, setEditingPayment] = useState('');
  const [message, setMessage] = useState('');
  const [bill, setBill] = useState(null);

  async function loadData() {
    try {
      const [paymentResponse, recordResponse, serviceResponse] = await Promise.all([
        api.get('/payments'),
        api.get('/service-records'),
        api.get('/services')
      ]);
      setPayments(paymentResponse.data);
      setRecords(recordResponse.data);
      setServices(serviceResponse.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load payments');
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function priceForRecord(recordNumber) {
    const record = records.find((item) => item.recordNumber === recordNumber);
    const service = services.find((item) => item.serviceCode === record?.serviceCode);
    return service?.servicePrice || '';
  }

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    try {
      const amountPaid = Number(form.amountPaid || priceForRecord(form.recordNumber));
      const payload = { ...form, amountPaid };
      if (editingPayment) {
        await api.put(`/payments/${editingPayment}`, payload);
      } else {
        await api.post('/payments', payload);
      }
      setForm(initialForm);
      setEditingPayment('');
      setMessage(editingPayment ? 'Payment updated successfully' : 'Payment saved successfully');
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Payment was not saved');
    }
  }

  async function openBill(recordNumber) {
    const response = await api.get(`/payments/bill/${recordNumber}`);
    setBill(response.data);
  }

  function startEdit(payment) {
    setEditingPayment(payment.paymentNumber);
    setForm({
      paymentNumber: payment.paymentNumber,
      recordNumber: payment.recordNumber,
      amountPaid: String(payment.amountPaid),
      paymentDate: payment.paymentDate?.slice(0, 10) || ''
    });
    setBill(null);
    setMessage('');
  }

  function cancelEdit() {
    setEditingPayment('');
    setForm(initialForm);
    setMessage('');
  }

  async function deletePayment(paymentNumber) {
    if (!window.confirm(`Delete payment ${paymentNumber}?`)) return;
    setMessage('');
    try {
      await api.delete(`/payments/${paymentNumber}`);
      setMessage('Payment deleted successfully');
      setBill(null);
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Payment was not deleted');
    }
  }

  return (
    <Panel title="Payment">
      <form onSubmit={submit} className="grid gap-4 rounded-md border border-line bg-panel p-4 shadow-xl shadow-purple-900/10 md:grid-cols-5">
        <FormField label="Payment number">
          <input
            className="rounded-md border border-line px-3 py-2"
            value={form.paymentNumber}
            onChange={(event) => setForm({ ...form, paymentNumber: event.target.value })}
            readOnly={Boolean(editingPayment)}
            required
          />
        </FormField>
        <FormField label="Record number">
          <select
            className="rounded-md border border-line px-3 py-2"
            value={form.recordNumber}
            onChange={(event) => setForm({ ...form, recordNumber: event.target.value, amountPaid: priceForRecord(event.target.value) })}
            required
          >
            <option value="">Select record</option>
            {records.map((record) => (
              <option key={record.recordNumber} value={record.recordNumber}>
                {record.recordNumber} - {record.plateNumber}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Amount paid">
          <input
            className="rounded-md border border-line px-3 py-2"
            type="number"
            value={form.amountPaid}
            onChange={(event) => setForm({ ...form, amountPaid: event.target.value })}
            required
          />
        </FormField>
        <FormField label="Payment date">
          <input
            className="rounded-md border border-line px-3 py-2"
            type="date"
            value={form.paymentDate}
            onChange={(event) => setForm({ ...form, paymentDate: event.target.value })}
            required
          />
        </FormField>
        <div className="flex gap-2 md:self-end">
          <button className="rounded-md bg-brand px-4 py-2 font-black uppercase tracking-wide text-white shadow-md shadow-brand/30">
            {editingPayment ? 'Update payment' : 'Save payment'}
          </button>
          {editingPayment && (
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-panelSoft px-4 py-2 font-bold text-ink"
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
        {message && <p className="text-center text-sm font-black text-ink md:col-span-4">{message}</p>}
      </form>

      {bill && (
        <section className="rounded-md border border-line bg-panel p-5 text-center shadow-xl shadow-purple-900/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold">Bill {bill.billNumber}</h3>
              <p className="text-sm font-bold text-ink">Receiver: {bill.receiver}</p>
            </div>
            <button onClick={() => window.print()} className="no-print inline-flex items-center gap-2 rounded-md bg-brand px-3 py-2 font-black text-white">
              <Printer size={18} />
              Print
            </button>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <p><b>Plate:</b> {bill.car?.plateNumber}</p>
            <p><b>Driver phone:</b> {bill.car?.driverPhone}</p>
            <p><b>Mechanic:</b> {bill.car?.mechanicName}</p>
            <p><b>Service:</b> {bill.service?.serviceName}</p>
            <p><b>Service price:</b> {bill.service?.servicePrice?.toLocaleString()} Rwf</p>
            <p><b>Amount paid:</b> {bill.payment?.amountPaid?.toLocaleString()} Rwf</p>
            <p><b>Balance:</b> {bill.balance?.toLocaleString()} Rwf</p>
            <p><b>Payment date:</b> {bill.payment?.paymentDate?.slice(0, 10)}</p>
          </div>
        </section>
      )}

      <Table
        columns={[
          { key: 'paymentNumber', label: 'Payment No' },
          { key: 'recordNumber', label: 'Record No' },
          { key: 'amountPaid', label: 'Amount', render: (row) => `${row.amountPaid.toLocaleString()} Rwf` },
          { key: 'paymentDate', label: 'Date', render: (row) => row.paymentDate?.slice(0, 10) }
        ]}
        rows={payments}
        actions={(row) => (
          <div className="flex justify-center gap-2">
            <button onClick={() => openBill(row.recordNumber)} className="inline-flex items-center gap-2 rounded-md border border-line bg-panelSoft px-3 py-2 text-ink hover:bg-brand hover:text-white">
              <ReceiptText size={16} />
              Bill
            </button>
            <button
              type="button"
              onClick={() => startEdit(row)}
              className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand hover:text-white"
              title="Edit payment"
            >
              <Pencil size={16} />
            </button>
            <button
              type="button"
              onClick={() => deletePayment(row.paymentNumber)}
              className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand hover:text-white"
              title="Delete payment"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      />
    </Panel>
  );
}
