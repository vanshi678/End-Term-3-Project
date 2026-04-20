import { useEffect, useState, useMemo } from "react";
import { addExpense, getExpenses, getGroups } from "../services/firestore";
import { useApp } from "../context/AppContext";
import { MOCK_USERS } from "../data/constants";

import ExpenseForm       from "../components/ExpenseForm";
import ExpenseList       from "../components/ExpenseList";
import BalanceSummary    from "../components/BalanceSummary";
import DebtSimplification from "../components/DebtSimplification";
import Insights          from "../components/Insights";

const TABS = ["Expenses", "Balances", "Insights"];

export default function GroupPage({ groupId, onBack }) {
  const { computeBalances, simplifyDebts } = useApp();

  const [group,    setGroup]    = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [adding,   setAdding]   = useState(false);
  const [tab,      setTab]      = useState("Expenses");

  // For now we use MOCK_USERS as the group members.
  // In a real app this would come from the group document.
  const members = MOCK_USERS.map((u) => u.id);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const allGroups = await getGroups();
      const found = allGroups.find((g) => g.id === groupId);
      setGroup(found || null);

      const data = await getExpenses(groupId);
      setExpenses(data);
      setLoading(false);
    };
    load();
  }, [groupId]);

  const handleAdd = async ({ description, amount, category }) => {
    setAdding(true);
    // Default paidBy to first mock user — swap for auth.currentUser.uid when ready
    await addExpense(groupId, {
      description,
      amount,
      category,
      paidBy: MOCK_USERS[0].id,
      splitBetween: members,
    });
    const data = await getExpenses(groupId);
    setExpenses(data);
    setAdding(false);
  };

  const balances     = useMemo(() => computeBalances(expenses, members), [expenses, members, computeBalances]);
  const transactions = useMemo(() => simplifyDebts(balances), [balances, simplifyDebts]);
  const total        = useMemo(() => expenses.reduce((s, e) => s + Number(e.amount), 0), [expenses]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100dvh" }}>
        <span className="spinner" />
      </div>
    );
  }

  if (!group) {
    return (
      <div style={{ textAlign: "center", padding: 60 }}>
        <p style={{ color: "var(--text-muted)" }}>Group not found.</p>
        <button className="btn-ghost" onClick={onBack} style={{ marginTop: 16 }}>← Back</button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg)", padding: "0 20px 60px" }}>
      {/* Header */}
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 0 24px",
        borderBottom: "1px solid var(--border)",
        marginBottom: 28,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button className="btn-ghost btn-sm" onClick={onBack}>← Back</button>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700 }}>{group.name}</h1>
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {expenses.length} expense{expenses.length !== 1 ? "s" : ""} · ₹{total.toLocaleString("en-IN", { maximumFractionDigits: 0 })} total
            </p>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        {/* Add Expense */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Add Expense</h3>
          <ExpenseForm onAdd={handleAdd} loading={adding} />
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", gap: 4,
          background: "var(--surface2)",
          borderRadius: "var(--radius-sm)",
          padding: 4,
          marginBottom: 20,
        }}>
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1, padding: "8px 0",
                borderRadius: "var(--radius-sm)",
                background: tab === t ? "var(--surface3)" : "transparent",
                color: tab === t ? "var(--text-head)" : "var(--text-muted)",
                border: "none", fontSize: 13, fontWeight: 500,
                transition: "all 0.2s",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="fade-in" key={tab}>
          {tab === "Expenses" && (
            <ExpenseList expenses={expenses} groupId={groupId} setExpenses={setExpenses} />
          )}

          {tab === "Balances" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="card">
                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Member Balances
                </h3>
                <BalanceSummary balances={balances} members={members} />
              </div>

              <div className="card">
                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Simplified Debts
                </h3>
                <DebtSimplification transactions={transactions} />
              </div>
            </div>
          )}

          {tab === "Insights" && (
            <div className="card">
              <Insights expenses={expenses} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}