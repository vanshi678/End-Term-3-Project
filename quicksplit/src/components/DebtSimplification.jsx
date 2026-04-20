import { useApp } from "../context/AppContext";
import Avatar from "./Avatar";

export default function DebtSimplification({ transactions }) {
  const { getUser } = useApp();

  if (!transactions || transactions.length === 0) {
    return (
      <div className="empty-state" style={{ padding: "24px 16px" }}>
        <div className="empty-icon">🎉</div>
        <p>All settled up!</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {transactions.map((t, i) => {
        const from = getUser(t.from);
        const to   = getUser(t.to);

        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              background: "var(--surface2)",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar user={from} size={28} />
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>owes</span>
              <Avatar user={to} size={28} />
            </div>

            <span style={{ fontWeight: 600, color: "var(--accent2)", fontFamily: "var(--heading)" }}>
              ₹{t.amount.toFixed(2)}
            </span>
          </div>
        );
      })}
    </div>
  );
}