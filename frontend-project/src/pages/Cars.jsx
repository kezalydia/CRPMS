import React, { useEffect, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import api from '../api.js';
import FormField from '../components/FormField.jsx';
import Panel from '../components/Panel.jsx';
import Table from '../components/Table.jsx';

const initialForm = {
  plateNumber: '',
  type: '',
  model: '',
  manufacturingYear: '',
  driverPhone: '',
  mechanicName: ''
};

export default function Cars() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingPlate, setEditingPlate] = useState('');
  const [message, setMessage] = useState('');

  async function loadCars() {
    try {
      const response = await api.get('/cars');
      setCars(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load cars. Check backend and login session.');
    }
  }

  useEffect(() => {
    loadCars();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    try {
      const payload = { ...form, manufacturingYear: Number(form.manufacturingYear) };
      if (editingPlate) {
        await api.put(`/cars/${editingPlate}`, payload);
      } else {
        await api.post('/cars', payload);
      }
      setForm(initialForm);
      setEditingPlate('');
      setMessage(editingPlate ? 'Car updated successfully' : 'Car recorded successfully');
      loadCars();
    } catch (error) {
      if (!error.response) {
        setMessage('Backend API is not running. Start the backend and MySQL, then try again.');
        return;
      }
      if (error.response.status === 401) {
        setMessage('Your login session expired. Logout and login again.');
        return;
      }
      setMessage(error.response?.data?.message || 'Car was not saved');
    }
  }

  function startEdit(car) {
    setEditingPlate(car.plateNumber);
    setForm({
      plateNumber: car.plateNumber,
      type: car.type,
      model: car.model,
      manufacturingYear: String(car.manufacturingYear),
      driverPhone: car.driverPhone,
      mechanicName: car.mechanicName
    });
    setMessage('');
  }

  function cancelEdit() {
    setEditingPlate('');
    setForm(initialForm);
    setMessage('');
  }

  async function deleteCar(plateNumber) {
    const confirmed = window.confirm(`Delete car ${plateNumber}?`);
    if (!confirmed) return;

    setMessage('');
    try {
      await api.delete(`/cars/${plateNumber}`);
      setMessage('Car deleted successfully');
      loadCars();
    } catch (error) {
      if (!error.response) {
        setMessage('Backend API is not running. Start the backend and MySQL, then try again.');
        return;
      }
      setMessage(error.response?.data?.message || 'Car was not deleted');
    }
  }

  return (
    <Panel title="Car">
      <form onSubmit={submit} className="grid gap-4 rounded-md border border-line bg-panel p-4 shadow-xl shadow-purple-900/10 md:grid-cols-3">
        {Object.entries({
          plateNumber: 'Plate number',
          type: 'Type',
          model: 'Model',
          manufacturingYear: 'Manufacturing year',
          driverPhone: 'Driver phone',
          mechanicName: 'Mechanic name'
        }).map(([key, label]) => (
          <FormField key={key} label={label}>
            <input
              className="rounded-md border border-line px-3 py-2"
              type={key === 'manufacturingYear' ? 'number' : 'text'}
              value={form[key]}
              onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              required
            />
          </FormField>
        ))}
        <div className="flex gap-2 md:self-end">
          <button className="rounded-md bg-brand px-4 py-2 font-black uppercase tracking-wide text-white shadow-md shadow-brand/30">
            {editingPlate ? 'Update car' : 'Save car'}
          </button>
          {editingPlate && (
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
        {message && <p className="text-center text-sm font-black text-ink md:col-span-2 md:self-end">{message}</p>}
      </form>
      <Table
        columns={[
          { key: 'plateNumber', label: 'Plate No' },
          { key: 'type', label: 'Type' },
          { key: 'model', label: 'Model' },
          { key: 'manufacturingYear', label: 'Year' },
          { key: 'driverPhone', label: 'Phone' },
          { key: 'mechanicName', label: 'Mechanic' }
        ]}
        rows={cars}
        actions={(row) => (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => startEdit(row)}
              className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand"
              title="Edit car"
            >
              <Pencil size={16} />
            </button>
            <button
              type="button"
              onClick={() => deleteCar(row.plateNumber)}
              className="rounded-md border border-line bg-panelSoft p-2 text-ink hover:bg-brand"
              title="Delete car"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      />
    </Panel>
  );
}
