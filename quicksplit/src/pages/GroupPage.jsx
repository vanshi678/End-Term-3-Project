import { useEffect, useState, useMemo } from "react";
import { addExpense, getExpenses, getGroups } from "../services/firestore";
import { useApp } from "../context/AppContext";

import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import BalanceSummary from "../components/BalanceSummary";
import DebtSimplification from "../components/DebtSimplification";
import Insights from "../components/Insights";

import "../styles/global.css"; // ✅ ADDED

const TABS = ["Expenses", "Balances", "Insights"];

export default function GroupPage({ groupId, onBack }) {
  const { computeBalances, simplifyDebts } = useApp();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [tab, setTab] = useState("Expenses");

  const [members, setMembers] = useState([]);
  const [paidBy, setPaidBy] = useState("");

  const [settled, setSettled] = useState({}); // ✅ ADDED

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const allGroups = await getGroups();
      const found = allGroups.find((g) => g.id === groupId);

      if (found) {
        setGroup(found);
        setMembers(found.members || []);
        setPaidBy(found.members?.[0] || "");
      }

      const data = await getExpenses(groupId);
      setExpenses(data);

      setLoading(false);
    };

    load();
  }, [groupId]);

  const handleAdd = async ({ description, amount, category }) => {
    setAdding(true);

    await addExpense(groupId, {
      description,
      amount,
      category,
      paidBy,
      splitBetween: members,
    });

    const data = await getExpenses(groupId);
    setExpenses(data);

    setAdding(false);
  };

  const balances = useMemo(
    () => computeBalances(expenses, members),
    [expenses, members, computeBalances]
  );

  const transactions = useMemo(
    () => simplifyDebts(balances),
    [balances, simplifyDebts]
  );

  const total = useMemo(
    () => expenses.reduce((s, e) => s + Number(e.amount), 0),
    [expenses]
  );

  // ✅ UPDATED
  const handleSettle = (user) => {
    setSettled((prev) => ({
      ...prev,
      [user]: !prev[user],
    }));
  };

  if (loading) return <div className="container">Loading...</div>;

  if (!group) {
    return (
      <div className="container">
        <p>Group not found</p>
        <button onClick={onBack}>← Back</button>
      </div>
    );
  }

  return (
    <div className="container"> {/* ✅ ADDED */}
      <button onClick={onBack}>← Back</button>

      <h1>{group.name}</h1>
      <p>{expenses.length} expenses · ₹{total}</p>

      {/* ➕ ADD EXPENSE */}
      <div className="card"> {/* ✅ ADDED */}
        <h3>Add Expense</h3>

        <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {members.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>

        <ExpenseForm onAdd={handleAdd} loading={adding} />
      </div>

      {/* TABS */}
      <div className="tabs"> {/* ✅ ADDED */}
        {TABS.map((t) => (
          <div
            key={t}
            className={`tab ${tab === t ? "active" : ""}`} // ✅ ADDED
            onClick={() => setTab(t)}
          >
            {t}
          </div>
        ))}
      </div>

      {/* EXPENSES TAB */}
      {tab === "Expenses" && (
        <>
          <div className="card"> {/* ✅ ADDED */}
            <h3>Members</h3>

            {members.length === 0 && <p>No members</p>}

            {members.map((m) => (
              <div key={m} className="member"> {/* ✅ ADDED */}
                <span>{m}</span>

                {balances[m] < 0 && (
                  <button
                    onClick={() => handleSettle(m)}
                    className={settled[m] ? "btn-settled" : "btn-settle"} // ✅ ADDED
                  >
                    {settled[m] ? "Settled" : "Settle"} {/* ✅ ADDED */}
                  </button>
                )}
              </div>
            ))}
          </div>

          <ExpenseList
            expenses={expenses}
            groupId={groupId}
            setExpenses={setExpenses}
          />
        </>
      )}

      {/* BALANCES TAB */}
      {tab === "Balances" && (
        <div className="card"> {/* ✅ ADDED */}
          <BalanceSummary balances={balances} members={members} />
        </div>
      )}

      {/* INSIGHTS TAB */}
      {tab === "Insights" && (
        <div className="card"> {/* ✅ ADDED */}
          <Insights expenses={expenses} />
        </div>
      )}
    </div>
  );
}