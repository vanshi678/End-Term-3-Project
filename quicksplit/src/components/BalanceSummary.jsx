import { useApp } from "../context/AppContext";
import Avatar from "./Avatar";

export default function BalanceSummary({ balances, members }) {
  const { getUser } = useApp();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {members.map((uid) => {
        const user = getUser(uid);
        const bal  = balances[uid] ?? 0;
        const isSettled = Math.abs(bal) < 0.01;

        return (
          <div
            key={uid}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              background: "var(--surface2)",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Avatar user={user} size={32} />
              <span style={{ fontWeight: 500, color: "var(--text-head)", fontSize: 14 }}>
                {user?.name ?? uid}
              </span>
            </div>

            <span
              className={`badge ${
                isSettled
                  ? "badge-accent"
                  : bal > 0
                  ? "badge-success"
                  : "badge-danger"
              }`}
            >
              {isSettled
                ? "Settled"
                : bal > 0
                ? `+₹${bal.toFixed(2)}`
                : `-₹${Math.abs(bal).toFixed(2)}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}