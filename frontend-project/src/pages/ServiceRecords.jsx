import { Pencil, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import api from '../api.js';
import FormField from '../components/FormField.jsx';
import Panel from '../components/Panel.jsx';
import Table from '../components/Table.jsx';

const initialForm = { recordNumber: '', plateNumber: '', serviceDate: '', serviceCode: '' };

export default function ServiceRecords() {
  const [records, setRecords] = useState([]);
  const [cars, setCars] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(false);

  async function loadData() {
    const [recordResponse, carResponse, serviceResponse] = await Promise.all([
      api.get('/service-records'),
      api.get('/cars'),
      api.get('/services')
    ]);
    setRecords(recordResponse.data);
    setCars(carResponse.data);
    setServices(serviceResponse.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (editing) {
      await api.put(`/service-records/${form.recordNumber}`, form);
    } else {
      await api.post('/service-records', form);
    }
    setForm(initialForm);
    setEditing(false);
    loadData();
  }

  async function remove(recordNumber) {
    await api.delete(`/service-records/${recordNumber}`);
    loadData();
  }

  function edit(row) {
    setForm({
      recordNumber: row.recordNumber,
      plateNumber: row.plateNumber,
      serviceDate: row.serviceDate?.slice(0, 10),
      serviceCode: row.serviceCode
    });
    setEditing(true);
  }

  return (
    <Panel title="ServiceRecord">
      <form onSubmit={submit} className="grid gap-4 rounded-md border border-line bg-panel p-4 shadow-xl shadow-purple-900/10 md:grid-cols-5">
        <FormField label="Record number">
          <input
            className="rounded-md border border-line px-3 py-2"
            value={form.recordNumber}
            onChange={(event) => setForm({ ...form, recordNumber: event.target.value })}
            readOnly={editing}
            required
          />
        </FormField>
        <FormField label="Plate number">
          <select
            className="rounded-md border border-line px-3 py-2"
            value={form.plateNumber}
            onChange={(event) => setForm({ ...form, plateNumber: event.target.value })}
            required
          >
            <option value="">Select car</option>
            {cars.map((car) => (
              <option key={car.plateNumber} value={car.plateNumber}>
                {car.plateNumber}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Service date">
          <input
            className="rounded-md border border-line px-3 py-2"
            type="date"
            value={form.serviceDate}
            onChange={(event) => setForm({ ...form, serviceDate: event.target.value })}
            required
          />
        </FormField>
        <FormField label="Service code">
          <select
            className="rounded-md border border-line px-3 py-2"
            value={form.serviceCode}
            onChange={(event) => setForm({ ...form, serviceCode: event.target.value })}
            required
          >
            <option value="">Select service</option>
            {services.map((service) => (
              <option key={service.serviceCode} value={service.serviceCode}>
                {service.serviceCode} - {service.serviceName}
              </option>
            ))}
          </select>
        </FormField>
        <button className="rounded-md bg-brand px-4 py-2 font-black uppercase tracking-wide text-white shadow-md shadow-brand/30 md:self-end">
          {editing ? 'Update record' : 'Save record'}
        </button>
      </form>
      <Table
        columns={[
          { key: 'recordNumber', label: 'Record No' },
          { key: 'plateNumber', label: 'Plate No' },
          { key: 'serviceDate', label: 'Date', render: (row) => row.serviceDate?.slice(0, 10) },
          { key: 'serviceCode', label: 'Service Code' }
        ]}
        rows={records}
        actions={(row) => (
          <div className="flex justify-center gap-2">
            <button onClick={() => edit(row)} className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand hover:text-white" title="Edit">
              <Pencil size={16} />
            </button>
            <button onClick={() => remove(row.recordNumber)} className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand hover:text-white" title="Delete">
              <Trash2 size={16} />
            </button>
          </div>
        )}
      />
    </Panel>
  );
}
