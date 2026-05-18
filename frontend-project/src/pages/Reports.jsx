import { Printer, ReceiptText, Search } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import api from '../api.js';
import FormField from '../components/FormField.jsx';
import Panel from '../components/Panel.jsx';
import Table from '../components/Table.jsx';

export default function Reports() {
  const today = new Date().toISOString().slice(0, 10);
  const [activeView, setActiveView] = useState('daily');
  const [date, setDate] = useState(today);
  const [report, setReport] = useState({ rows: [], totalAmount: 0, count: 0 });
  const [records, setRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState('');
  const [bill, setBill] = useState(null);
  const [message, setMessage] = useState('');

  async function loadReport(selectedDate = date) {
    try {
      const response = await api.get(`/reports/daily?date=${selectedDate}`);
      setReport(response.data);
      setMessage('');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load daily report');
    }
  }

  async function loadRecords() {
    try {
      const response = await api.get('/service-records');
      setRecords(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load service records');
    }
  }

  async function generateBill(event) {
    event.preventDefault();
    if (!selectedRecord) {
      setMessage('Select a record number first');
      return;
    }

    try {
      const response = await api.get(`/payments/bill/${selectedRecord}`);
      setBill(response.data);
      setMessage('');
    } catch (error) {
      setBill(null);
      setMessage(error.response?.data?.message || 'Unable to generate bill');
    }
  }

  useEffect(() => {
    loadReport(today);
    loadRecords();
  }, []);

  return (
    <Panel title="Reports">
      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={() => setActiveView('daily')}
          className={`rounded-md px-4 py-2 font-black uppercase tracking-wide ${
            activeView === 'daily' ? 'bg-brand text-white' : 'border border-line bg-panel text-ink'
          }`}
        >
          Daily Report
        </button>
        <button
          type="button"
          onClick={() => setActiveView('bill')}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 font-black uppercase tracking-wide ${
            activeView === 'bill' ? 'bg-brand text-white' : 'border border-line bg-panel text-ink'
          }`}
        >
          <ReceiptText size={18} />
          Bill
        </button>
      </div>

      {message && <p className="rounded-md border border-line bg-panel px-4 py-3 text-center font-black text-ink">{message}</p>}

      {activeView === 'daily' && (
        <>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            loadReport();
          }}
          className="no-print flex flex-wrap items-end justify-center gap-3 rounded-md border border-line bg-panel p-4 shadow-xl shadow-purple-900/10"
        >
          <FormField label="Report date">
            <input
              className="rounded-md border border-line px-3 py-2"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </FormField>
          <button className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 font-black uppercase tracking-wide text-white shadow-md shadow-brand/30">
            <Search size={18} />
            Generate
          </button>
        </form>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-md border border-line bg-panel p-4 text-center shadow-xl shadow-purple-900/10">
            <p className="text-sm font-black uppercase text-ink">Daily total</p>
            <p className="text-2xl font-black text-ink">{report.totalAmount.toLocaleString()} Rwf</p>
          </div>
          <div className="rounded-md border border-line bg-panel p-4 text-center shadow-xl shadow-purple-900/10">
            <p className="text-sm font-black uppercase text-ink">Paid cars</p>
            <p className="text-2xl font-black text-ink">{report.count}</p>
          </div>
          <div className="rounded-md border border-line bg-panel p-4 text-center shadow-xl shadow-purple-900/10">
            <p className="text-sm font-black uppercase text-ink">Date</p>
            <p className="text-2xl font-black text-ink">{report.date || date}</p>
          </div>
        </div>

        <Table
          columns={[
            { key: 'paymentNumber', label: 'Payment No' },
            { key: 'plateNumber', label: 'Plate No' },
            { key: 'serviceName', label: 'Service' },
            { key: 'amountPaid', label: 'Amount', render: (row) => `${row.amountPaid.toLocaleString()} Rwf` },
            { key: 'mechanicName', label: 'Mechanic' }
          ]}
          rows={report.rows}
        />
        </>
      )}

      {activeView === 'bill' && (
        <>
          <form
            onSubmit={generateBill}
            className="no-print flex flex-wrap items-end justify-center gap-3 rounded-md border border-line bg-panel p-4 shadow-xl shadow-purple-900/10"
          >
            <FormField label="Record number">
              <select
                className="rounded-md border border-line px-3 py-2"
                value={selectedRecord}
                onChange={(event) => setSelectedRecord(event.target.value)}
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
            <button className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 font-black uppercase tracking-wide text-white shadow-md shadow-brand/30">
              <ReceiptText size={18} />
              Generate Bill
            </button>
          </form>

          {bill && (
            <section className="rounded-md border border-line bg-panel p-5 text-center shadow-xl shadow-purple-900/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-black text-ink">Bill {bill.billNumber}</h3>
                  <p className="text-sm font-bold text-ink">Receiver: {bill.receiver}</p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-2 rounded-md bg-brand px-3 py-2 font-black text-white"
                >
                  <Printer size={18} />
                  Print
                </button>
              </div>
              <div className="mt-4 grid gap-3 text-center font-bold md:grid-cols-2">
                <p><b>Plate:</b> {bill.car?.plateNumber}</p>
                <p><b>Driver phone:</b> {bill.car?.driverPhone}</p>
                <p><b>Mechanic:</b> {bill.car?.mechanicName}</p>
                <p><b>Service:</b> {bill.service?.serviceName}</p>
                <p><b>Service price:</b> {bill.service?.servicePrice?.toLocaleString()} Rwf</p>
                <p><b>Amount paid:</b> {bill.payment?.amountPaid?.toLocaleString() || '0'} Rwf</p>
                <p><b>Balance:</b> {bill.balance?.toLocaleString()} Rwf</p>
                <p><b>Payment date:</b> {bill.payment?.paymentDate?.slice(0, 10) || 'Not paid yet'}</p>
              </div>
            </section>
          )}
        </>
      )}
    </Panel>
  );
}
