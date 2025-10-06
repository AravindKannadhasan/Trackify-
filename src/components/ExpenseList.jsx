import React, { useState } from 'react';
import api from '../services/api';

function formatDate(d) {
  try { return new Date(d).toLocaleDateString(); } catch { return d; }
}

export default function ExpenseList({ expenses, onDelete, onUpdate }) {
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', amount: '', category: '', date: '' });

  const startEdit = (e) => {
    setEditingId(e._id);
    setForm({ title: e.title, amount: e.amount, category: e.category || '', date: e.date ? e.date.split('T')[0] : '' });
  };

  const cancel = () => { setEditingId(null); setForm({ title: '', amount: '', category: '', date: '' }); };

  const remove = async (id) => {
    if (!confirm('Delete this expense?')) return;
    await api.delete(`/expenses/${id}`);
    onDelete(id);
  };

  const save = async (id) => {
    const res = await api.put(`/expenses/${id}`, form);
    onUpdate(res.data);
    cancel();
  };

  return (
    <div>
      {expenses.length === 0 && <div className="text-slate-500">No expenses yet</div>}
      <ul className="space-y-2">
        {expenses.map((e) => (
          <li key={e._id} className="p-3 border rounded flex justify-between items-center bg-white">
            {editingId === e._id ? (
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                <input value={form.title} onChange={ev => setForm(f => ({...f, title: ev.target.value}))} className="p-1 border rounded" />
                <input value={form.amount} onChange={ev => setForm(f => ({...f, amount: ev.target.value}))} type="number" className="p-1 border rounded" />
                <input value={form.category} onChange={ev => setForm(f => ({...f, category: ev.target.value}))} className="p-1 border rounded" />
                <input value={form.date} onChange={ev => setForm(f => ({...f, date: ev.target.value}))} type="date" className="p-1 border rounded" />
                <div className="col-span-4 mt-2">
                  <button onClick={() => save(e._id)} className="mr-2 py-1 px-3 bg-green-600 text-white rounded">Save</button>
                  <button onClick={cancel} className="py-1 px-3 border rounded">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <div className="font-semibold">{e.title}</div>
                  <div className="text-sm text-slate-600">{e.category || '—'} • {formatDate(e.date)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="font-medium">₹{Number(e.amount).toFixed(2)}</div>
                  <button onClick={() => startEdit(e)} className="text-blue-600">Edit</button>
                  <button onClick={() => remove(e._id)} className="text-red-600">Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
