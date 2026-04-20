import { useState } from "react";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../services/firebase";

export default function LoginPage({ onLogin }) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [mode,     setMode]     = useState("login"); // "login" | "signup"
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) return setError("Please fill in all fields.");
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onLogin();
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  const friendlyError = (code) => {
    const map = {
      "auth/user-not-found":       "No account with that email.",
      "auth/wrong-password":       "Incorrect password.",
      "auth/email-already-in-use": "Email already in use.",
      "auth/weak-password":        "Password must be 6+ characters.",
      "auth/invalid-email":        "Invalid email address.",
    };
    return map[code] || "Something went wrong. Please try again.";
  };

  return (
    <div style={{
      minHeight: "100dvh",
      background: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
    }}>
      {/* Background glow */}
      <div style={{
        position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: 500, height: 500,
        background: "radial-gradient(circle, rgba(124,110,248,0.08) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      <div className="card fade-in" style={{ width: "100%", maxWidth: 380, padding: "36px 32px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52,
            background: "var(--accent-bg)",
            border: "1px solid var(--accent-border)",
            borderRadius: "var(--radius)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontSize: 24, marginBottom: 16,
          }}>
            ⚡
          </div>
          <h1 style={{ fontFamily: "var(--heading)", fontSize: 26, fontWeight: 700, letterSpacing: "-0.5px" }}>
            QuickSplit<span style={{ color: "var(--accent2)" }}>+</span>
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 6 }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </p>
        </div>

        {/* Tabs */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr",
          background: "var(--surface2)",
          borderRadius: "var(--radius-sm)",
          padding: 4, marginBottom: 24, gap: 4,
        }}>
          {["login", "signup"].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(""); }}
              style={{
                padding: "8px 0",
                borderRadius: "var(--radius-sm)",
                background: mode === m ? "var(--surface3)" : "transparent",
                color: mode === m ? "var(--text-head)" : "var(--text-muted)",
                border: "none",
                fontSize: 14, fontWeight: 500,
                transition: "all 0.2s",
              }}
            >
              {m === "login" ? "Log In" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            autoComplete="email"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />

          {error && (
            <p style={{
              fontSize: 13, color: "var(--danger)",
              background: "var(--danger-bg)",
              padding: "8px 12px", borderRadius: "var(--radius-sm)",
              border: "1px solid rgba(239,68,68,0.2)",
            }}>
              {error}
            </p>
          )}

          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{ width: "100%", padding: "13px 0", marginTop: 4, fontSize: 15, opacity: loading ? 0.6 : 1 }}
          >
            {loading
              ? <span className="spinner" style={{ width: 18, height: 18 }} />
              : mode === "login" ? "Log In →" : "Create Account →"}
          </button>
        </div>
      </div>
    </div>
  );
}