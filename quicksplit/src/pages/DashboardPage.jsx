import { useEffect, useState } from "react";
import { createGroup, getGroups, deleteGroup } from "../services/firestore";

export default function DashboardPage({ onOpenGroup, onLogout }) {
  const [groups,   setGroups]   = useState([]);
  const [newGroup, setNewGroup] = useState("");
  
  // ✅ ADDED
  const [membersInput, setMembersInput] = useState("");

  const [loading,  setLoading]  = useState(true);
  const [adding,   setAdding]   = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadGroups = async () => {
    const data = await getGroups();
    setGroups(data);
    setLoading(false);
  };

  useEffect(() => { loadGroups(); }, []);

  const handleAdd = async () => {
    if (!newGroup.trim()) return;
    setAdding(true);

    // ✅ ADDED
    const membersArray = membersInput
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);

    await createGroup(newGroup.trim(), membersArray);

    await loadGroups();
    setNewGroup("");

    // ✅ ADDED
    setMembersInput("");

    setAdding(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this group and all its expenses?")) return;
    setDeletingId(id);
    await deleteGroup(id);
    await loadGroups();
    setDeletingId(null);
  };

  return (
    <div style={{
      minHeight: "100dvh",
      background: "var(--bg)",
      padding: "0 20px 40px",
    }}>
      {/* Header */}
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "20px 0 24px",
        borderBottom: "1px solid var(--border)",
        marginBottom: 32,
      }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.3px" }}>
          ⚡ QuickSplit<span style={{ color: "var(--accent2)" }}>+</span>
        </h1>
        {onLogout && (
          <button className="btn-ghost btn-sm" onClick={onLogout}>
            Log out
          </button>
        )}
      </header>

      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        {/* Section title */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ fontSize: 18 }}>Your Groups</h2>
          {!loading && (
            <span className="badge badge-accent">{groups.length} group{groups.length !== 1 ? "s" : ""}</span>
          )}
        </div>

        {/* Create group */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
          <input
            placeholder="New group name…"
            value={newGroup}
            onChange={(e) => setNewGroup(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />

          {/* ✅ ADDED MEMBERS INPUT */}
          <input
            placeholder="Members (comma separated names)"
            value={membersInput}
            onChange={(e) => setMembersInput(e.target.value)}
          />

          <button
            className="btn-primary"
            onClick={handleAdd}
            disabled={adding || !newGroup.trim()}
            style={{ padding: "10px 20px", opacity: adding ? 0.6 : 1 }}
          >
            {adding ? <span className="spinner" style={{ width: 16, height: 16 }} /> : "＋ Add"}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
            <span className="spinner" />
          </div>
        )}

        {/* Empty */}
        {!loading && groups.length === 0 && (
          <div className="empty-state card">
            <div className="empty-icon">🚀</div>
            <p style={{ fontWeight: 500, color: "var(--text-head)" }}>No groups yet</p>
            <p>Create one above to start splitting expenses</p>
          </div>
        )}

        {/* Group list */}
        {!loading && groups.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {groups.map((g) => (
              <div
                key={g.id}
                className="card card-hover"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "16px 20px",
                  opacity: deletingId === g.id ? 0.5 : 1,
                  transition: "opacity 0.2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "var(--radius-sm)",
                    background: "var(--accent-bg)",
                    border: "1px solid var(--accent-border)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 18, flexShrink: 0,
                  }}>
                    👥
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p style={{
                      fontWeight: 600, color: "var(--text-head)", fontSize: 15,
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>
                      {g.name}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    className="btn-primary btn-sm"
                    onClick={() => onOpenGroup(g.id)}
                  >
                    Open →
                  </button>
                  <button
                    className="btn-danger btn-sm"
                    onClick={() => handleDelete(g.id)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}