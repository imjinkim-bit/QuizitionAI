// src/pages/DemoDashboard.jsx
import React from "react";

export default function DemoDashboard({ onLogout }) {
  const page = {
    minHeight: "100vh",
    background:
    "radial-gradient(1200px 600px at 50% -10%, rgba(1,15,33,0.05), rgba(1,15,33,0) 60%), #ffffff",
    color: "#101f3e",
    fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  };

  const topNav = {
    height: 64,
    padding: "10px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#ffffffcc",
    backdropFilter: "blur(8px)",
    borderBottom: "1px solid rgba(2,6,23,0.06)",
    position: "sticky",
    top: 0,
    zIndex: 10,
  };

  const q = {
    width: 36,
    height: 36,
    borderRadius: 10,
    overflow: "hidden",
    display: "grid",
    placeItems: "center",
    background: "#0f172a",
  };
  const logoImg = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  };
  

  const main = {
    maxWidth: 900,
    margin: "0 auto",
    padding: "32px 24px 40px",
    textAlign: "left",
  };

  const card = {
    background: "#fff",
    borderRadius: 16,
    border: "1px solid rgba(2,6,23,0.06)",
    boxShadow: "0 18px 40px rgba(15,23,42,0.08)",
    padding: 24,
  };

  const pill = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "4px 10px",
    borderRadius: 999,
    background: "#e2e8f0",
    fontSize: 12,
    fontWeight: 600,
    color: "#101f3e",
  };

  const primary = {
    marginTop: 20,
    padding: "10px 14px",
    borderRadius: 10,
    border: "none",
    background: "#101f3e",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  };

  const ghost = {
    marginTop: 12,
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid #e2e8f0",
    background: "#fff",
    fontSize: 13,
    cursor: "pointer",
  };

  return (
    <div style={page}>
      <header style={topNav}>
 <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
 <div style={q}>
 <img
 src="/quizition-logo.png"
 alt="Quizition AI logo"
 style={logoImg}
 />
 </div>

          <div>
            <div style={{ fontWeight: 800 }}>Quizition AI</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              Demo workspace · first-time view
            </div>
          </div>
        </div>
        <button
          style={{
            padding: "6px 10px",
            borderRadius: 8,
            border: "1px solid #e2e8f0",
            background: "#fff",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
          }}
          onClick={onLogout}
        >
          Log out
        </button>
      </header>

      <main style={main}>
        <div style={card}>
          <div style={{ marginBottom: 10 }}>
            <span style={pill}>New workspace · No history yet</span>
          </div>
          <h1 style={{ fontSize: 24, margin: "4px 0 10px" }}>
            Welcome to your Quizition AI demo.
          </h1>
          <p style={{ fontSize: 14, color: "#475569", lineHeight: 1.6 }}>
            This view is what a first-time user would see: no saved companies,
            no past chats, and no alerts yet.
          </p>
          <p style={{ fontSize: 14, color: "#475569", lineHeight: 1.6 }}>
            Later, you can connect your theses, upload a target list, and let
            Quizition AI start tracking signals for you.
          </p>

          <button
            style={primary}
            onClick={() => alert("Here you could open the AI Chat or setup wizard.")}
          >
            Start by defining your first thesis
          </button>

          <button
            style={ghost}
            onClick={() => alert("Placeholder: show simple checklist or tour here.")}
          >
            View setup checklist
          </button>
        </div>
      </main>
    </div>
  );
}
