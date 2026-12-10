import { useState, useEffect } from 'react';
import { Wallet, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import {
  getMonthlySummary,
  getCategoryAnalytics,
  getExpenses,
  getCategories,
} from './api';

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
    <div className="p-8">
      <h1 className="text-2xl font-bold">
        MoneyTrail - {month}/{year}
      </h1>
      <p className="mt-2 text-lg">
        {loading ? 'Φόρτωση...' : `Σύνολο μήνα: ${summary?.total_spent} €`}
      </p>
    </div>
  );
}
