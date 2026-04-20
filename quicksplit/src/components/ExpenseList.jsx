import { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORY_ICONS } from "../data/constants";

export default function Insights({ expenses }) {
  const { getUser } = useApp();

  const stats = useMemo(() => {
    if (!expenses.length) return null;

    const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

    const byUser = {};
    expenses.forEach((e) => {
      byUser[e.paidBy] = (byUser[e.paidBy] || 0) + Number(e.amount);
    });

    const byCategory = {};
    expenses.forEach((e) => {
      const cat = e.category || "Other";
      byCategory[cat] = (byCategory[cat] || 0) + Number(e.amount);
    });

    const topUser     = Object.entries(byUser).sort((a, b) => b[1] - a[1])[0];
    const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];

    return { total, topUser, topCategory, count: expenses.length };
  }, [expenses]);

  if (!stats) {
    return (
      <div className="empty-state" style={{ padding: "20px 16px" }}>
        <p>Add expenses to see insights</p>
      </div>
    );
  }

  const topSpender = getUser(stats.topUser[0]);
  const catIcon    = CATEGORY_ICONS[stats.topCategory[0]] || "📦";

  const cards = [
    { label: "Total Spent",      value: `₹${stats.total.toLocaleString("en-IN", { maximumFractionDigits: 0 })}` },
    { label: "Expenses",         value: stats.count },
    { label: "Top Spender",      value: topSpender?.name || "—" },
    { label: "Top Category",     value: `${catIcon} ${stats.topCategory[0]}` },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      {cards.map((c) => (
        <div
          key={c.label}
          style={{
            background: "var(--surface2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: "14px 16px",
          }}
        >
          <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
            {c.label}
          </p>
          <p style={{ fontSize: 18, fontWeight: 600, fontFamily: "var(--heading)", color: "var(--text-head)" }}>
            {c.value}
          </p>
        </div>
      ))}
    </div>
  );
}