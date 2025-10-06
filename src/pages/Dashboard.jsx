import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import { AuthContext } from "../context/AuthContext";

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);
  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const [expRes, incRes] = await Promise.all([
        api.get("/expenses", { headers: { Authorization: `Bearer ${token}` } }),
        api.get("/income", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setExpenses(expRes.data);
      setIncomes(incRes.data);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      if (err.response?.status === 401) {
        alert("Session expired. Please log in again.");
        localStorage.clear();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);
  const addExpense = (newExpense) => setExpenses((prev) => [newExpense, ...prev]);
  const updateExpense = (updated) =>
    setExpenses((prev) =>
      prev.map((e) => (e._id === updated._id ? updated : e))
    );
  const removeExpense = (id) =>
    setExpenses((prev) => prev.filter((e) => e._id !== id));
  const addIncome = (newIncome) => setIncomes((prev) => [newIncome, ...prev]);
  const updateIncome = (updated) =>
    setIncomes((prev) =>
      prev.map((i) => (i._id === updated._id ? updated : i))
    );
  const removeIncome = (id) =>
    setIncomes((prev) => prev.filter((i) => i._id !== id));

  const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalIncome = incomes.reduce((sum, i) => sum + Number(i.amount), 0);
  const savings = Math.max(totalIncome - totalExpense, 0);

  
  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome, {user?.name || "User"} 👋
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track your income, expenses & savings easily.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard title="Total Income" amount={totalIncome} color="green" />
        <SummaryCard title="Total Expenses" amount={totalExpense} color="red" />
        <SummaryCard title="Savings" amount={savings} color="blue" />
      </div>

      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-3">Manage Income</h2>
        <IncomeForm onAdd={addIncome} />
        {loading ? (
          <div className="text-gray-500 text-center py-4">Loading...</div>
        ) : (
          <IncomeList
            incomes={incomes}
            onDelete={removeIncome}
            onUpdate={updateIncome}
          />
        )}
      </div>
      <div className="bg-white p-6 rounded-2xl shadow">
        <ExpenseForm onAdd={addExpense} />
        <h2 className="text-xl font-semibold mb-3 mt-4">Your Expenses</h2>
        {loading ? (
          <div className="text-gray-500 text-center py-4">Loading...</div>
        ) : expenses.length > 0 ? (
          <ExpenseList
            expenses={expenses}
            onDelete={removeExpense}
            onUpdate={updateExpense}
          />
        ) : (
          <div className="text-gray-500 text-center py-4">
            No expenses added yet.
          </div>
        )}
      </div>
    </div>
  );
}
function IncomeForm({ onAdd }) {
  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await api.post(
        "/income",
        { source, amount, date },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onAdd(res.data);
      setSource("");
      setAmount("");
      setDate("");
    } catch (err) {
      console.error("❌ Error adding income:", err);
      setError(err?.response?.data?.message || "Failed to add income");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-4"
    >
      <input
        required
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="Source (e.g. Salary)"
        className="p-2 border rounded col-span-1 md:col-span-2"
      />
      <input
        required
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        type="number"
        placeholder="Amount"
        className="p-2 border rounded"
      />
      <input
        value={date}
        onChange={(e) => setDate(e.target.value)}
        type="date"
        className="p-2 border rounded"
      />
      <button
        disabled={loading}
        className="bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
      >
        {loading ? "Saving..." : "Add Income"}
      </button>
      {error && (
        <p className="text-red-500 text-sm col-span-4 mt-1">{error}</p>
      )}
    </form>
  );
}
function IncomeList({ incomes, onDelete, onUpdate }) {
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ source: "", amount: "", date: "" });

  const handleEdit = (inc) => {
    setEditId(inc._id);
    setForm({
      source: inc.source,
      amount: inc.amount,
      date: inc.date?.split("T")[0] || "",
    });
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.put(`/income/${editId}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onUpdate(res.data);
      setEditId(null);
    } catch (err) {
      console.error("❌ Update error:", err);
      alert("Failed to update income");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this income?")) return;
    try {
      const token = localStorage.getItem("token");
      await api.delete(`/income/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onDelete(id);
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert("Failed to delete income");
    }
  };

  return (
    <div className="space-y-2">
      {incomes.length === 0 ? (
        <p className="text-gray-500">No income added yet.</p>
      ) : (
        incomes.map((inc) => (
          <div
            key={inc._id}
            className="flex justify-between items-center border-b py-2"
          >
            {editId === inc._id ? (
              <div className="flex flex-wrap gap-2 w-full">
                <input
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  className="border p-1 rounded w-1/4"
                />
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="border p-1 rounded w-1/4"
                />
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="border p-1 rounded w-1/4"
                />
                <button
                  onClick={handleUpdate}
                  className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={() => setEditId(null)}
                  className="bg-gray-400 text-white px-3 py-1 rounded"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <span>{inc.source}</span>
                <span className="text-green-600 font-medium">₹{inc.amount}</span>
                <div className="space-x-2">
                  <button
                    onClick={() => handleEdit(inc)}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(inc._id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}


function SummaryCard({ title, amount, color }) {
  const colorMap = {
    green: "text-green-600 bg-green-100",
    red: "text-red-600 bg-red-100",
    blue: "text-blue-600 bg-blue-100",
  };

  return (
    <div className={`p-4 rounded-2xl shadow ${colorMap[color]}`}>
      <h3 className="font-semibold text-gray-700">{title}</h3>
      <p className="text-2xl font-bold mt-2">₹{amount.toFixed(2)}</p>
    </div>
  );
}
