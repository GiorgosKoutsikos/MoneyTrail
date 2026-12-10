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
        <p className="text-lg">
          {loading
            ? 'Loading...'
            : `Total (${MONTHS[month - 1]} ${year}): ${summary?.total_spent} €`}
        </p>
      </main>
    </div>
  );
}
