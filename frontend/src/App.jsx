import { useState, useEffect } from 'react';
import { Wallet, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import {
  getMonthlySummary,
  getCategoryAnalytics,
  getExpenses,
  getCategories,
} from './api';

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

export default function App() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [summary, setSummary] = useState(null);
  const [categoryStats, setCategoryStats] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      //Εκτελεί ταυτόχρονα και τις 4 κλήσεις στο API και περιμένει να ολοκληρωθούν όλες
      const [summaryRes, catStatsRes, expensesRes, categoriesRes] =
        await Promise.all([
          getMonthlySummary({ year, month }),
          getCategoryAnalytics({ year, month }),
          getExpenses({ year, month }),
          getCategories(),
        ]);

      //Αποθηκεύει τα δεδομένα (.data) κάθε απάντησης στα αντίστοιχα states
      setSummary(summaryRes.data);
      setCategoryStats(catStatsRes.data);
      setExpenses(expensesRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error Loading: ', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [year, month]);

  //Παίρνει τα ποσά από το summary (αν δεν έχουν φορτώσει ακόμα, βάζει 0 για να μην κρασάρει η σελίδα)
  const totalSpent = Number(summary?.total_spent || 0); //Σύνολο εξόδων τρέχοντος μήνα
  const prevTotal = Number(summary?.prev_total || 0); //Σύνολο εξόδων προηγούμενου μήνα
  const pctChange = summary?.percentage_change;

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
              {[2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-center text-slate-500 py-12">Loading data...</p>
        ) : (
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
        )}
      </main>
    </div>
  );
}
