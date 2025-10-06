import React, { useState } from 'react';
import api from '../services/api';
export default function ExpenseForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post('/expenses', { title, amount, category, date });
      onAdd(res.data);
      setTitle(''); setAmount(''); setCategory(''); setDate('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Create failed');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">Add Expense</h3>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <input required value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" className="p-2 border rounded col-span-1 md:col-span-2" />
        <input required value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="Amount" className="p-2 border rounded" />
        <input value={category} onChange={e => setCategory(e.target.value)} placeholder="Category (optional)" className="p-2 border rounded" />
        <input value={date} onChange={e => setDate(e.target.value)} type="date" className="p-2 border rounded" />
        <div className="md:col-span-4">
          <button disabled={loading} className="py-2 px-4 bg-slate-800 text-white rounded">
            {loading ? 'Saving...' : 'Add Expense'}
          </button>
        </div>
      </form>
    </div>
  );
}
