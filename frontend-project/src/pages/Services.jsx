import React, { useEffect, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import api from '../api.js';
import FormField from '../components/FormField.jsx';
import Panel from '../components/Panel.jsx';
import Table from '../components/Table.jsx';

const initialForm = { serviceCode: '', serviceName: '', servicePrice: '' };

export default function Services() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingCode, setEditingCode] = useState('');
  const [message, setMessage] = useState('');

  async function loadServices() {
    try {
      const response = await api.get('/services');
      setServices(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load services');
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    try {
      const payload = { ...form, servicePrice: Number(form.servicePrice) };
      if (editingCode) {
        await api.put(`/services/${editingCode}`, payload);
      } else {
        await api.post('/services', payload);
      }
      setForm(initialForm);
      setEditingCode('');
      setMessage(editingCode ? 'Service updated successfully' : 'Service saved successfully');
      loadServices();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Service was not saved');
    }
  }

  function startEdit(service) {
    setEditingCode(service.serviceCode);
    setForm({
      serviceCode: service.serviceCode,
      serviceName: service.serviceName,
      servicePrice: String(service.servicePrice)
    });
    setMessage('');
  }

  function cancelEdit() {
    setEditingCode('');
    setForm(initialForm);
    setMessage('');
  }

  async function deleteService(serviceCode) {
    if (!window.confirm(`Delete service ${serviceCode}?`)) return;
    setMessage('');
    try {
      await api.delete(`/services/${serviceCode}`);
      setMessage('Service deleted successfully');
      loadServices();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Service was not deleted');
    }
  }

  return (
    <Panel title="Services">
      <form onSubmit={submit} className="grid gap-4 rounded-md border border-line bg-panel p-4 shadow-xl shadow-purple-900/10 md:grid-cols-4">
        <FormField label="Service code">
          <input
            className="rounded-md border border-line px-3 py-2"
            value={form.serviceCode}
            onChange={(event) => setForm({ ...form, serviceCode: event.target.value })}
            readOnly={Boolean(editingCode)}
            required
          />
        </FormField>
        <FormField label="Service name">
          <input
            className="rounded-md border border-line px-3 py-2"
            value={form.serviceName}
            onChange={(event) => setForm({ ...form, serviceName: event.target.value })}
            required
          />
        </FormField>
        <FormField label="Service price">
          <input
            className="rounded-md border border-line px-3 py-2"
            type="number"
            value={form.servicePrice}
            onChange={(event) => setForm({ ...form, servicePrice: event.target.value })}
            required
          />
        </FormField>
        <div className="flex gap-2 md:self-end">
          <button className="rounded-md bg-brand px-4 py-2 font-black uppercase tracking-wide text-white shadow-md shadow-brand/30">
            {editingCode ? 'Update service' : 'Save service'}
          </button>
          {editingCode && (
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
        {message && <p className="text-center text-sm font-black text-ink md:col-span-3">{message}</p>}
      </form>
      <Table
        columns={[
          { key: 'serviceCode', label: 'Code' },
          { key: 'serviceName', label: 'Service' },
          { key: 'servicePrice', label: 'Price', render: (row) => `${row.servicePrice.toLocaleString()} Rwf` }
        ]}
        rows={services}
        actions={(row) => (
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => startEdit(row)}
              className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand hover:text-white"
              title="Edit service"
            >
              <Pencil size={16} />
            </button>
            <button
              type="button"
              onClick={() => deleteService(row.serviceCode)}
              className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand hover:text-white"
              title="Delete service"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      />
    </Panel>
  );
}
