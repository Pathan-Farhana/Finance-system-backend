import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Users, 
  Receipt, 
  TrendingUp, 
  PlusCircle, 
  Filter,
  ShieldCheck,
  LogOut,
  ChevronRight,
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Analytics {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  categoryBreakdown: Record<string, number>;
  monthlySummary: Record<string, { income: number; expense: number }>;
  recentTransactions: any[];
}

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "records" | "users">("dashboard");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newRecord, setNewRecord] = useState({
    amount: "",
    type: "EXPENSE",
    category: "",
    date: new Date().toISOString().split('T')[0],
    notes: ""
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchData();
    }
  }, [currentUser]);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      // Fetch Analytics
      const analyticsRes = await fetch("/api/analytics", {
        headers: { "x-user-id": currentUser.id.toString() }
      });
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setAnalytics(analyticsData);
      } else if (analyticsRes.status === 403) {
        console.warn("User does not have permission to view analytics");
        setAnalytics(null);
      }

      // Fetch Records
      const recordsRes = await fetch("/api/records", {
        headers: { "x-user-id": currentUser.id.toString() }
      });
      if (recordsRes.ok) {
        const recordsData = await recordsRes.json();
        setRecords(recordsData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setActiveTab("dashboard");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAnalytics(null);
    setRecords([]);
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const url = editingRecord ? `/api/records/${editingRecord.id}` : "/api/records";
      const method = editingRecord ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-user-id": currentUser.id.toString()
        },
        body: JSON.stringify({
          ...newRecord,
          amount: Number(newRecord.amount),
          userId: currentUser.id
        })
      });

      if (res.ok) {
        setShowModal(false);
        setEditingRecord(null);
        setError(null);
        setNewRecord({
          amount: "",
          type: "EXPENSE",
          category: "",
          date: new Date().toISOString().split('T')[0],
          notes: ""
        });
        fetchData();
      } else {
        const errorData = await res.json();
        setError(`Failed to ${editingRecord ? 'update' : 'create'} record: ` + (errorData.error || JSON.stringify(errorData)));
      }
    } catch (error) {
      console.error(`Error ${editingRecord ? 'updating' : 'creating'} record:`, error);
      setError("An unexpected error occurred.");
    }
  };

  const openEditModal = (record: any) => {
    setEditingRecord(record);
    setError(null);
    setNewRecord({
      amount: record.amount.toString(),
      type: record.type,
      category: record.category,
      date: record.date,
      notes: record.notes || ""
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingRecord(null);
    setError(null);
    setNewRecord({
      amount: "",
      type: "EXPENSE",
      category: "",
      date: new Date().toISOString().split('T')[0],
      notes: ""
    });
    setShowModal(true);
  };

  const handleRecordDelete = async (id: number) => {
    if (!currentUser) return;

    try {
      const res = await fetch(`/api/records/${id}`, {
        method: "DELETE",
        headers: {
          "x-user-id": currentUser.id.toString()
        }
      });

      if (res.ok) {
        fetchData();
      } else {
        const errorData = await res.json();
        console.error("Failed to delete record:", errorData);
      }
    } catch (error) {
      console.error("Error deleting record:", error);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
              <Wallet className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Finance System</h1>
            <p className="text-slate-500 text-center mt-2">Select a user role to explore the system backend capabilities</p>
          </div>

          <div className="space-y-3">
            {users.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-slate-400 text-sm">No users found. Please run the seed script.</p>
                <code className="block mt-2 p-2 bg-slate-100 rounded text-xs">npx tsx src/backend/seed.ts</code>
              </div>
            ) : (
              users.map((user) => (
                <button
                  key={user.id}
                  onClick={() => handleLogin(user)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                      <Users className="w-5 h-5 text-slate-600 group-hover:text-indigo-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">{user.role}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                </button>
              ))
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 flex items-center gap-3 border-bottom border-slate-100">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-100">
            <Wallet className="text-white w-6 h-6" />
          </div>
          <span className="font-bold text-xl text-slate-900">FinSys</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === "dashboard" ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab("records")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === "records" ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
          >
            <Receipt className="w-5 h-5" />
            Records
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === "users" ? "bg-indigo-50 text-indigo-600 font-semibold" : "text-slate-600 hover:bg-slate-50"}`}
          >
            <Users className="w-5 h-5" />
            User Roles
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Session</span>
            </div>
            <p className="font-bold text-slate-900 text-sm truncate">{currentUser.name}</p>
            <p className="text-xs text-slate-500">{currentUser.role} Access</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 text-slate-500 hover:text-red-600 transition-colors text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">
              {activeTab === "dashboard" && "Financial Overview"}
              {activeTab === "records" && "Transaction Records"}
              {activeTab === "users" && "System Users"}
            </h2>
            <p className="text-slate-500 mt-1">Welcome back, {currentUser.name.split(' ')[0]}!</p>
          </div>
          
          { (currentUser.role === "ADMIN" || currentUser.role === "ANALYST") && (
            <button 
              onClick={openCreateModal}
              className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <PlusCircle className="w-5 h-5" />
              New Entry
            </button>
          )}
        </header>

        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                      <ArrowUpCircle className="text-emerald-600 w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+12.5%</span>
                  </div>
                  <p className="text-slate-500 text-sm font-medium">Total Income</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">
                    ${analytics?.totalIncome.toLocaleString() ?? "0.00"}
                  </h3>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center">
                      <ArrowDownCircle className="text-rose-600 w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-full">-4.2%</span>
                  </div>
                  <p className="text-slate-500 text-sm font-medium">Total Expenses</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">
                    ${analytics?.totalExpenses.toLocaleString() ?? "0.00"}
                  </h3>
                </div>

                <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg shadow-indigo-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Wallet className="text-white w-6 h-6" />
                    </div>
                  </div>
                  <p className="text-indigo-100 text-sm font-medium">Net Balance</p>
                  <h3 className="text-2xl font-bold text-white mt-1">
                    ${analytics?.balance.toLocaleString() ?? "0.00"}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Transactions */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h4 className="font-bold text-slate-900 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-indigo-600" />
                      Recent Activity
                    </h4>
                    <button className="text-indigo-600 text-sm font-semibold hover:underline">View All</button>
                  </div>
                  <div className="divide-y divide-slate-50">
                    {analytics?.recentTransactions.map((tx: any) => (
                      <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === "INCOME" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                            {tx.type === "INCOME" ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{tx.category}</p>
                            <p className="text-xs text-slate-500">{tx.date}</p>
                          </div>
                        </div>
                        <p className={`font-bold ${tx.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}>
                          {tx.type === "INCOME" ? "+" : "-"}${Number(tx.amount).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <h4 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-indigo-600" />
                    Spending by Category
                  </h4>
                  <div className="space-y-4">
                    {analytics && Object.entries(analytics.categoryBreakdown).map(([category, amount]) => (
                      <div key={category}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-600 font-medium">{category}</span>
                          <span className="text-slate-900 font-bold">${amount.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(((amount as number) / (analytics?.totalIncome || 1)) * 100, 100)}%` }}
                            className="bg-indigo-500 h-full rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "records" && (
            <motion.div
              key="records"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Notes</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {records.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-slate-600">{record.date}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-bold">{record.category}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-md text-xs font-bold ${record.type === "INCOME" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                            {record.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">${Number(record.amount).toLocaleString()}</td>
                        <td className="px-6 py-4 text-sm text-slate-500 italic">{record.notes || "-"}</td>
                        <td className="px-6 py-4 text-right space-x-3">
                          <button 
                            disabled={currentUser.role !== "ADMIN"}
                            onClick={() => openEditModal(record)}
                            className="text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-semibold text-sm"
                          >
                            Edit
                          </button>
                          <button 
                            disabled={currentUser.role !== "ADMIN"}
                            onClick={() => handleRecordDelete(record.id)}
                            className="text-slate-400 hover:text-red-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-semibold text-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "users" && (
            <motion.div
              key="users"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {users.map((user) => (
                <div key={user.id} className={`p-6 rounded-2xl border-2 transition-all ${user.id === currentUser.id ? "border-indigo-500 bg-indigo-50/30" : "border-slate-100 bg-white"}`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.id === currentUser.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{user.name}</h4>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Role</span>
                      <span className={`px-2 py-1 rounded-md text-xs font-bold ${user.role === "ADMIN" ? "bg-purple-100 text-purple-700" : user.role === "ANALYST" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-700"}`}>
                        {user.role}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 bg-white/50 p-3 rounded-lg border border-slate-100">
                      {user.role === "ADMIN" && "Full system access: Create, Read, Update, and Delete all financial records and manage users."}
                      {user.role === "ANALYST" && "Advanced access: Read records, apply filters, and view detailed financial analytics and summaries."}
                      {user.role === "VIEWER" && "Basic access: Read-only view of financial records. No access to analytics or modification tools."}
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* New Entry Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-600 text-white">
                <h3 className="text-xl font-bold">{editingRecord ? 'Edit Financial Record' : 'New Financial Record'}</h3>
                <button onClick={() => setShowModal(false)} className="hover:bg-white/20 p-1 rounded-lg transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleCreateRecord} className="p-6 space-y-4">
                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-medium rounded-xl">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Type</label>
                    <select
                      value={newRecord.type}
                      onChange={(e) => setNewRecord({ ...newRecord, type: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    >
                      <option value="EXPENSE">Expense</option>
                      <option value="INCOME">Income</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={newRecord.amount}
                      onChange={(e) => setNewRecord({ ...newRecord, amount: e.target.value })}
                      placeholder="0.00"
                      className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Category</label>
                  <input
                    type="text"
                    required
                    value={newRecord.category}
                    onChange={(e) => setNewRecord({ ...newRecord, category: e.target.value })}
                    placeholder="e.g. Salary, Rent, Food"
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Date</label>
                  <input
                    type="date"
                    required
                    value={newRecord.date}
                    onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Notes (Optional)</label>
                  <textarea
                    value={newRecord.notes}
                    onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
                    placeholder="Add some details..."
                    rows={3}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-semibold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    {editingRecord ? 'Update Entry' : 'Save Entry'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
