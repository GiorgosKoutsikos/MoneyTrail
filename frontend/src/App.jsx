import { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Calendar,
  Trash2,
  Plus,
  X,
  Pencil,
} from 'lucide-react';

import {
  getMonthlySummary,
  getCategoryAnalytics,
  getExpenses,
  getCategories,
  deleteExpense,
  deleteCategory,
  createExpense,
  createCategory,
  getYearlyAnalytics,
  updateCategory,
  updateExpense,
} from './api';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const START_YEAR = 2026; //Ορίζουμε το έτος που θέλουμε να εμφανίζεται στη λίστα
const endYear = new Date().getFullYear() + 2;
const years = Array.from(
  { length: endYear - START_YEAR + 1 }, //Άδεια λίστα με τόσες θέσεις
  (_, i) => START_YEAR + i, //Πώς να γεμίσει κάθε κενή θέση
);

export default function App() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [summary, setSummary] = useState(null);
  const [categoryStats, setCategoryStats] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [yearlyData, setYearlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0], //Ξεκινάει αυτόματα με τη σημερινή ημερομηνία
  );

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  //Form states for new expense
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [note, setNote] = useState('');
  const [categoryId, setCategoryId] = useState('');

  //Form states for new category
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#3B82F6');
  const [catLimit, setCatLimit] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      //Εκτελεί ταυτόχρονα και τις 5 κλήσεις στο API και περιμένει να ολοκληρωθούν όλες
      const [summaryRes, catStatsRes, expensesRes, categoriesRes, yearlyRes] =
        await Promise.all([
          getMonthlySummary({ year, month }),
          getCategoryAnalytics({ year, month }),
          getExpenses({ year, month }),
          getCategories(),
          getYearlyAnalytics({ year }),
        ]);

      //Αποθηκεύει τα δεδομένα (.data) κάθε απάντησης στα αντίστοιχα states
      setSummary(summaryRes.data);
      setCategoryStats(catStatsRes.data);
      setExpenses(expensesRes.data);
      setCategories(categoriesRes.data);
      setYearlyData(yearlyRes.data);
    } catch (error) {
      console.error('Error Loading: ', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [year, month]);

  const visibleCategoriesForDay = [...categories]; //Αντίγραφο με όλες τις ενεργές κατηγορίες.

  expenses
    .filter((exp) => exp.expense_date === selectedDate)
    .forEach((exp) => {
      const alreadyInList = visibleCategoriesForDay.some(
        (c) => c.id === exp.category_id, //Ελέγχει αν η κατηγορία αυτού του εξόδου υπάρχει ήδη στη λίστα
      );
      if (!alreadyInList && exp.category) {
        //Αν δεν υπάρχει, την προσθέτει προσωρινά στη λίστα μόνο για εκείνη τη μέρα (visibleCategoriesForDay.push(...)) και της κολλάει τη σημαία isArchived: true, ώστε το UI να ξέρει ότι είναι παλιά/διαγραμμένη.
        visibleCategoriesForDay.push({
          ...exp.category,
          isArchived: true,
        });
      }
    });

  //Φτιάχνει τα δεδομένα του γραφήματος χρησιμοποιώντας αυτή τη συμπληρωμένη λίστα, ώστε να φαίνονται κανονικά και τα έξοδα των αρχειοθετημένων κατηγοριών.
  const dailyChartData = visibleCategoriesForDay
    .map((cat) => {
      const spent = expenses
        .filter(
          (exp) =>
            exp.category_id === cat.id && exp.expense_date === selectedDate,
        )
        .reduce((sum, exp) => sum + Number(exp.amount), 0);

      return {
        category_id: cat.id,
        name: cat.name,
        spent,
        color: cat.color || '#3B82F6',
      };
    })
    .filter((item) => item.spent > 0);

  const dailyExpenses = expenses.filter(
    (exp) => exp.expense_date === selectedDate,
  );

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense')) return;
    try {
      await deleteExpense(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting expense: ', error);
    }
  };

  const handleEditExpenseClick = (expense) => {
    //Αποθηκεύει ποιο έξοδο επεξεργαζόμαστε
    setEditingExpense(expense);
    //Προ-συμπληρώνει τα πεδία της φόρμας με τα τρέχοντα στοιχεία του εξόδου
    setAmount(expense.amount);
    setCategoryId(expense.category_id);
    setExpenseDate(expense.expense_date);
    setNote(expense.note || '');

    setShowExpenseModal(true);
  };

  const handleEditCategoryClick = (category) => {
    //Αποθηκεύει ποια κατηγορία επεξεργαζόμαστε
    setEditingCategory(category);
    //Προ-συμπληρώνει τα πεδία της φόρμας με τα τρέχοντα στοιχεία της κατηγορίας
    setCatName(category.name);
    setCatColor(category.color);
    setCatLimit(category.monthly_limit || '');
    setShowCategoryModal(true);
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?'))
      return;
    try {
      await deleteCategory(id);
      fetchData();
    } catch (error) {
      setErrorMsg(error.response?.data?.detail || 'Cannot delete category');
      setTimeout(() => setErrorMsg(null), 5000); //Εξαφανίζεται μετά από 5 δευτ.
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault(); //Σταματάει το αυτόματο refresh της σελίδας από τη φόρμα

    //Ετοιμάζει το πακέτο δεδομένων στη μορφή που περιμένει το backend
    const payload = {
      amount: parseFloat(amount),
      category_id: parseInt(categoryId),
      expense_date: expenseDate,
      note: note || null,
    };

    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, payload);
      } else {
        await createExpense(payload);
      }

      //Αδειάζει τα πεδία της φόρμας
      setAmount('');
      setNote('');
      setShowExpenseModal(false); //Κλείνει το παράθυρο
      setEditingExpense(null); //Επανέρχεται η φόρμα σε κατάσταση δημιουργίας
      fetchData(); //Ξαναφέρνει τα δεδομένα από τη βάση για να ενημερωθεί το dashboard
    } catch (error) {
      console.error('Error creating expense: ', error);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();

    const payload = {
      name: catName,
      color: catColor,
      monthly_limit: catLimit ? parseFloat(catLimit) : null,
    };

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, payload);
      } else {
        await createCategory(payload);
      }

      setCatName('');
      setCatColor('#3B82F6');
      setCatLimit('');
      setShowCategoryModal(false);
      setEditingCategory(null);
      fetchData();
    } catch (error) {
      console.error('Error creating category: ', error);
    }
  };

  //Παίρνει τα ποσά από το summary (αν δεν έχουν φορτώσει ακόμα, βάζει 0 για να μην κρασάρει η σελίδα)
  const totalSpent = Number(summary?.total_spent || 0); //Σύνολο εξόδων τρέχοντος μήνα
  const prevTotal = Number(summary?.prev_total || 0); //Σύνολο εξόδων προηγούμενου μήνα
  const pctChange = summary?.percentage_change;

  //Μετατρέπει τα ποσά σε καθαρούς αριθμούς και κρατάει μόνο τις κατηγορίες με έξοδα > 0 για το γράφημα
  //(...c) Αντιγράφει όλα τα υπάρχοντα πεδία της κατηγορίας όπως είναι (π.χ. όνομα, χρώμα, όριο)
  const chartData = categoryStats
    .map((c) => ({ ...c, spent: Number(c.spent || 0) }))
    .filter((c) => c.spent > 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 text-white p-2 rounded-lg">
              <Wallet className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">MoneyTrail</h1>
          </div>

          {/* Month & Year Selectors */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h4 text-slate-400" />
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3"
            >
              {MONTHS.map((name, index) => (
                <option key={index + 1} value={index + 1}>
                  {name}
                </option>
              ))}
            </select>

            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                setEditingCategory(null);
                setCatName('');
                setCatColor('#3B82F6');
                setCatLimit('');
                setShowCategoryModal(true);
              }}
              className="inline-flex items-center gap-1.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Category
            </button>

            <button
              onClick={() => {
                setEditingExpense(null);
                setAmount('');
                setNote('');
                setExpenseDate(selectedDate);
                if (categories.length > 0 && !categoryId) {
                  setCategoryId(categories[0].id);
                }
                setShowExpenseModal(true);
              }}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Expense
            </button>
          </div>
        </div>
      </header>

      {errorMsg && (
        <div className="max-w-6xl mx-auto px-6 pt-4">
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg flex items-center justify-between text-sm">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)}>✕</button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-center text-slate-500 py-12">Loading data...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Total Spent */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  {/* Βρίσκει το όνομα του μήνα από τη λίστα (month - 1 επειδή οι λίστες ξεκινούν από το 0) */}
                  Total Spent ({MONTHS[month - 1]})
                </p>
                <p className="text-3xl font-bold texl-slate-900 mt-2">
                  {/* Εμφανίζει το ποσό πάντα με 2 δεκαδικά ψηφία */}
                  {totalSpent.toFixed(2)} €
                </p>
              </div>

              {/* Card 2: Previous Month */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Previous Month
                </p>
                <p className="text-3xl font-bold text-slate-700 mt-2">
                  {prevTotal.toFixed(2)} €
                </p>
              </div>

              {/* Card 3: Percentage Change */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  vs Previous Month
                </p>
                <div className="flex items-center gap-2 mt-2">
                  {pctChange === null || pctChange === undefined ? (
                    <span>-</span>
                  ) : (
                    <>
                      <span
                        className={`text-3xl font-bold ${
                          pctChange > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {pctChange > 0 ? `+${pctChange}%` : `${pctChange}%`}
                      </span>

                      {pctChange > 0 ? (
                        <TrendingUp className="w-6 h-6 text-rose-600" />
                      ) : (
                        <TrendingDown className="w-6 h-6 text-emerald-600" />
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Middle Section: Donut Chart & Budget Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              {/* Left: Spending Breakdown Chart */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900 mb-4">
                  Daily Spending Breakdown
                </h2>
                {dailyChartData.length === 0 ? (
                  <p className="text-sm text-slate-400 py-16 text-center">
                    No expenses recorded for this month.
                  </p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dailyChartData}
                          dataKey="spent"
                          nameKey="name"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={3}
                        >
                          {dailyChartData.map((entry) => (
                            <Cell key={entry.category_id} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => `${Number(value).toFixed(2)} €`}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Right: Budget Progress Bars */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                {/* Header με τίτλο & επιλογέα ημέρας */}
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Daily Spending
                  </h2>
                  <p className="text-xs text-slate-500">
                    Total for day: {''}
                    <strong className="text-slate-800">
                      {expenses
                        .filter((exp) => exp.expense_date === selectedDate) //έξοδα μόνο όσα έγιναν τη συγκεκριμένη ημερομηνία
                        .reduce((sum, exp) => sum + Number(exp.amount), 0) //Ξεκινάει από το 0 και προσθέτει ένα-ένα τα ποσά των φιλτραρισμένων εξόδων
                        .toFixed(2)}
                      €
                    </strong>
                  </p>
                </div>

                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700 bg-slate-50 focus:outline-none focus:border-indigo-500"
                />

                {/* Λίστα κατηγοριών για τη συγκεκριμένη ημέρα */}
                <div className="space-y-4">
                  {visibleCategoriesForDay.map((cat) => {
                    const spent = expenses
                      .filter(
                        (exp) =>
                          exp.category_id === cat.id &&
                          exp.expense_date === selectedDate,
                      )
                      .reduce((sum, exp) => sum + Number(exp.amount), 0);

                    const limit = cat.monthly_limit
                      ? Number(cat.monthly_limit)
                      : null;

                    const pct = limit
                      ? Math.min((spent / limit) * 100, 100)
                      : 0;

                    const isOver = limit && spent > limit;

                    return (
                      <div key={cat.id}>
                        <div className="flex justify-between items-center text-sm mb-1">
                          <span className="font-medium text-slate-800">
                            {cat.name}{' '}
                            {cat.isArchived && (
                              <span className="ml-2 text-xs text-slate-400">
                                (Archived)
                              </span>
                            )}
                          </span>

                          <div className="flex items-center gap-2">
                            <span className="text-slate-500">
                              <strong
                                className={
                                  isOver ? 'text-rose-600' : 'text-slate-900'
                                }
                              >
                                {spent.toFixed(2)} €
                              </strong>
                              {limit
                                ? ` / ${limit.toFixed(2)} €`
                                : ' (No limit)'}
                            </span>
                            {!cat.isArchived && (
                              <div className="flex items-center gap-1 ml-1">
                                <button
                                  onClick={() => handleEditCategoryClick(cat)}
                                  className="text-slate-400 hover:text-blue-600 p-1 rounded transition-colors"
                                  title="Edit category"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteCategory(cat.id)}
                                  className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                                  title="Delete category"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {limit && (
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: isOver
                                  ? '#E11D48'
                                  : cat.color || '#3B82F6',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Yearly Overview Bar Chart */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mt-8">
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                Yearly Spending Overview ({year})
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={yearlyData}>
                    <CartesianGrid
                      strokeDasharray="3 3" //Διακεκομμένες
                      vertical={false} //Μόνο τις οριζόντιες γραμμές
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                    <Tooltip
                      formatter={(value) => [
                        `${Number(value).toFixed(2)} €`,
                        'Total Spent',
                      ]}
                      cursor={{ fill: '#f1f5f9' }}
                    />
                    <Bar
                      dataKey="total_spent"
                      fill="#4f46e5"
                      radius={[6, 6, 0, 0]} //Στρογγυλεύει τις δύο πάνω γωνίες της μπάρας
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bottom Section: Recent Transactions Table */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mt-8">
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                Daily Transactions ({selectedDate})
              </h2>

              {dailyExpenses.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">
                  No transactions found for this month.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Note</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {dailyExpenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 text-slate-600">
                            {exp.expense_date}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white"
                              style={{
                                backgroundColor:
                                  exp.category?.color || '#64748b',
                              }}
                            >
                              {exp.category?.name}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {exp.note || '—'}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-slate-900">
                            {Number(exp.amount).toFixed(2)} €
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleEditExpenseClick(exp)}
                                className="text-slate-400 hover:text-blue-600 p-1 rounded transition-colors"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => handleDelete(exp.id)}
                                className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Modal 1: Add Expense */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingExpense ? 'Edit Expense' : 'New Expense'}
              </h3>
              <button
                onClick={() => {
                  setShowExpenseModal(false);
                  setEditingExpense(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Amount (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Note (optional)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g Groceries, Electricity bill..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                  >
                    {editingExpense ? 'Save Changes' : 'Add Expense'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowExpenseModal(false);
                      setEditingExpense(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: New Category */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCategory ? 'Edit Category' : 'New Category'}
              </h3>
              <button
                onClick={() => {
                  setShowCategoryModal(false);
                  setEditingCategory(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Food & Dining"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Color
                  </label>
                  <input
                    type="color"
                    value={catColor}
                    onChange={(e) => setCatColor(e.target.value)}
                    className="w-full h-10 border border-slate-300 rounded-lg p-1 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Monthly Limit (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={catLimit}
                    onChange={(e) => setCatLimit(e.target.value)}
                    placeholder="Optional"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                >
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryModal(false);
                    setEditingCategory(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
