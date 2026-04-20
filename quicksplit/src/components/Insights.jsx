import { useMemo } from "react";
import { useApp } from "../context/AppContext";

export default function Insights({ expenses }) {
  const { getUser } = useApp();

  const stats = useMemo(() => {
    if (expenses.length === 0) return null;

    const total = expenses.reduce((s, e) => s + e.amount, 0);

    const byUser = {};
    expenses.forEach(e => {
      byUser[e.paidBy] = (byUser[e.paidBy] || 0) + e.amount;
    });

    const top = Object.entries(byUser).sort((a, b) => b[1] - a[1])[0];

    return { total, top };
  }, [expenses]);

  if (!stats) return <p>No data</p>;

  const topUser = getUser(stats.top[0]);

  return (
    <div>
      <h3>Total: ₹{stats.total}</h3>
      <p>Top payer: {topUser?.name}</p>
    </div>
  );
}