import { useState } from "react";
import { CATEGORIES, CATEGORY_ICONS } from "../data/constants";

const INITIAL = { description: "", amount: "", category: "Other" };

export default function ExpenseForm({ onAdd, loading }) {
  const [form,   setForm]   = useState(INITIAL);
  const [errors, setErrors] = useState({});

  const set = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.description.trim())       e.description = "Description is required";
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0)
                                         e.amount      = "Enter a valid amount";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) return setErrors(e);

    await onAdd({ description: form.description.trim(), amount: Number(form.amount), category: form.category });
    setForm(INITIAL);
    setErrors({});
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Description */}
      <div>
        <input
          placeholder="What was it for?"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          style={{ borderColor: errors.description ? "var(--danger)" : undefined }}
        />
        {errors.description && (
          <p style={{ fontSize: 12, color: "var(--danger)", marginTop: 4 }}>{errors.description}</p>
        )}
      </div>

      {/* Amount + Category row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <div style={{ position: "relative" }}>
            <span style={{
              position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
              color: "var(--text-muted)", fontSize: 14, pointerEvents: "none",
            }}>₹</span>
            <input
              type="number"
              placeholder="0.00"
              value={form.amount}
              min="0"
              onChange={(e) => set("amount", e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              style={{
                paddingLeft: 28,
                borderColor: errors.amount ? "var(--danger)" : undefined,
              }}
            />
          </div>
          {errors.amount && (
            <p style={{ fontSize: 12, color: "var(--danger)", marginTop: 4 }}>{errors.amount}</p>
          )}
        </div>

        <select
          value={form.category}
          onChange={(e) => set("category", e.target.value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_ICONS[c]} {c}
            </option>
          ))}
        </select>
      </div>

      <button
        className="btn-primary"
        onClick={handleSubmit}
        disabled={loading}
        style={{ width: "100%", padding: "11px 0", opacity: loading ? 0.6 : 1 }}
      >
        {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : "＋ Add Expense"}
      </button>
    </div>
  );
}