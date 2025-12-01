// src/pages/LoginPage.jsx
import React, { useEffect, useRef, useState } from "react";

export default function LoginPage({ onLogin }) {

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [capsOn, setCapsOn] = useState(false);
  const [loading, setLoading] = useState(false);

  
  const idRef = useRef(null);
  const pwRef = useRef(null);

  // ---- Remember me (email only) ----
  useEffect(() => {
    const saved = localStorage.getItem("qa_saved_email");
    if (saved) {
      setIdentifier(saved);
      setRemember(true);
      setTimeout(() => pwRef.current?.focus(), 0);
    } else {
      setTimeout(() => idRef.current?.focus(), 0);
    }
  }, []);

  // ---- Validation ----
  const validate = () => {
    if (!identifier.trim()) return "Enter your email or ID.";
    if (!password.trim()) return "Enter your password.";
    return "";
  };

  function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
  
    const v = validate();
    if (v) {
      setError(v);
      (!identifier.trim() ? idRef : pwRef).current?.focus();
      return;
    }
  
    setError("");
    setLoading(true);
  
    // remember me 는 이메일만 저장
    const trimmedId = identifier.trim();
    if (remember) localStorage.setItem("qa_saved_email", trimmedId);
    else localStorage.removeItem("qa_saved_email");
  
    // 비밀번호로 데모 모드 결정
    const pw = password.trim().toLowerCase();
    let mode = null;
    if (pw === "tester") mode = "tester";   // 회사 설정 -> AI chat
    else if (pw === "ross") mode = "ross"; // 풀 대시보드
    // 필요하면 여기서 "demo" 모드도 추가 가능
    // else if (pw === "demo") mode = "demo";
  
    if (!mode) {
      setLoading(false);
      setError("Invalid demo credentials. Try tester or ross.");
      pwRef.current?.focus();
      return;
    }
  
    // 조금 기다렸다가 로그인되는 느낌만 주기
    setTimeout(() => {
      setLoading(false);
      onLogin(mode);
    }, 600);
  }
  
  
  // ---- Handlers ----
  const onChangeId = (e) => {
    setIdentifier(e.target.value);
    if (error) setError("");
  };
  const onChangePw = (e) => {
    setPassword(e.target.value);
    if (error) setError("");
  };
  const onPwKey = (e) => {
    const isCaps = e.getModifierState && e.getModifierState("CapsLock");
    setCapsOn(!!isCaps);
  };

  // ===== Styles =====
  const page = {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    background:
    "radial-gradient(1200px 600px at 50% -10%, rgba(1,15,33,0.05), rgba(1,15,33,0) 60%), #e2ede5",

  };
  const brandWrap = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  };
  const brandIcon = {
    height: 44,
    width: 44,
    borderRadius: 12,
    display: "grid",
    placeItems: "center",
    fontWeight: 700,
    boxShadow: "0 4px 10px rgba(2,6,23,0.2)",
  };
  const brandLogo = {
    height: 44,
    width: 44,
    borderRadius: 12,
    overflow: "hidden",
    boxShadow: "0 4px 10px rgba(2,6,23,0.18)",
  };
  
  const brandH = { fontSize: 22, fontWeight: 700, color: "#101f3e", margin: 0 };
  const brandP = { fontSize: 13, color: "#475569", margin: "4px 0 0" };

  const card = {
    width: 560,
    maxWidth: "92vw",
    background: "#fff",
    borderRadius: 16,
    boxShadow: "0 24px 60px rgba(2,6,23,0.15)",
    border: "1px solid rgba(2,6,23,0.06)",
    overflow: "hidden",
  };
  const cardHead = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "18px 22px 6px",
    color: "#475569",
    fontSize: 12,
    fontWeight: 600,
  };
  const cardBody = { padding: 22, paddingTop: 10 };

  const label = {
    display: "block",
    fontSize: 13,
    fontWeight: 700,
    color: "#101f3e",
    marginBottom: 6,
  };
  const inputRow = (invalid) => ({
    display: "flex",
    alignItems: "center",
    gap: 8,
    border: `1px solid ${invalid ? "#fecaca" : "#e2e8f0"}`,
    background: "#fff",
    borderRadius: 12,
    padding: "10px 12px",
    boxShadow: "0 1px 0 rgba(15,23,42,0.04)",
  });
  const input = {
    flex: 1,
    border: 0,
    outline: "none",
    fontSize: 15,
    color: "#101f3e",
    background: "transparent",
  };

  const rowMeta = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  };
  const primaryBtn = {
    width: "100%",
    border: 0,
    borderRadius: 12,
    padding: "12px 14px",
    fontWeight: 700,
    color: "#fff",
    background: "#101f3e",
    cursor: "pointer",
    boxShadow: "inset 0 -2px 0 rgba(255,255,255,0.08)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    opacity: loading ? 0.8 : 1,
  };
  const disabledBtn = loading ? { cursor: "not-allowed" } : {};
  const dividerWrap = {
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    gap: 10,
    alignItems: "center",
    margin: "16px 0",
  };
  const line = { height: 1, background: "#e2e8f0" };
  const or = {
    fontSize: 11,
    color: "#64748b",
    letterSpacing: 1,
    textTransform: "uppercase",
  };

  const ssoBtn = {
    width: "100%",
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    background: "#fff",
    padding: "12px 14px",
    fontWeight: 600,
    cursor: loading ? "not-allowed" : "pointer",
    opacity: loading ? 0.6 : 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  };
  const ssoIcon = { width: 18, height: 18, display: "block" };

  const legal = {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
    marginTop: 8,
  };
  const footer = {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
    marginTop: 16,
  };

  // ---- Small SVG icons ----
  const Icon = ({ d }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={d} stroke="#64748b" strokeWidth="1.7" />
    </svg>
  );
  const MailIcon = () => <Icon d="M4 6h16v12H4z M4 7l8 6 8-6" />;
  const LockIcon = () => <Icon d="M8 10V7a4 4 0 0 1 8 0v3 M4 10h16v10H4z" />;

  const Spinner = () => (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      aria-hidden="true"
      role="img"
      style={{ animation: "spin 0.9s linear infinite" }}
    >
      <circle cx="12" cy="12" r="9" stroke="#fff" strokeWidth="3" opacity="0.35" fill="none" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="#fff" strokeWidth="3" fill="none" />
    </svg>
  );

  // SSO Logos (inline SVG)
  const GoogleLogo = () => (
    <svg style={ssoIcon} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.1 0 5.9 1.1 8.1 3.2l6-6C34.8 3.1 29.7 1 24 1 14.6 1 6.4 6.6 2.9 14.6l7.7 6c1.8-5.4 6.9-9.1 13.4-9.1z"/>
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-2.8-.4-4.1H24v7.8h12.6c-.6 3.4-2.5 6.3-5.4 8.3l8.2 6.4c4.8-4.4 6.7-10.8 6.7-18.4z"/>
      <path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.7-6C.9 16 0 19.9 0 24s.9 8 2.9 10.6l7.7-6z"/>
      <path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.9l-8.2-6.4c-2.3 1.6-5.3 2.5-7.8 2.5-6.5 0-11.6-4.3-13.4-9.6l-7.7 6C6.4 41.4 14.6 48 24 48z"/>
    </svg>
  );
  const MicrosoftLogo = () => (
    <svg style={ssoIcon} viewBox="0 0 23 23" aria-hidden="true">
      <rect width="10.5" height="10.5" x="0.5" y="0.5" fill="#F35325"/>
      <rect width="10.5" height="10.5" x="12" y="0.5" fill="#81BC06"/>
      <rect width="10.5" height="10.5" x="0.5" y="12" fill="#05A6F0"/>
      <rect width="10.5" height="10.5" x="12" y="12" fill="#FFBA08"/>
    </svg>
  );
  const KeyIcon = () => (
    <svg style={ssoIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="7.5" cy="12.5" r="3.5" stroke="#475569" strokeWidth="1.7"/>
      <path d="M11 12.5h9M17 12.5v-3M19.5 12.5v-1.5" stroke="#475569" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
  );

  return (
    <div style={page}>
      <div style={{ width: 560, maxWidth: "92vw" }}>
        {/* Brand */}
        <div style={brandWrap}>
 <div style={brandLogo}>
 <img
 src="/quizition-logo.png"
 alt="Quizition AI logo"
 style={{
 width: "100%",
 height: "100%",
 objectFit: "cover",
 display: "block",
 }}
 />
 </div>
  <div>
    <h1 style={brandH}>Quizition AI</h1>
    <p style={brandP}>Sign in to your workspace</p>
  </div>
</div>

  {/* Demo Instruction */}
  <div
    style={{
      background: "rgba(255,255,255,0.8)",
      backdropFilter: "blur(6px)",
      border: "1px solid rgba(2,6,23,0.08)",
      padding: "10px 18px",
      borderRadius: 10,
      fontSize: 14,
      color: "#334155",
      marginTop: 4,
      marginBottom: 18,
      lineHeight: 1.5,
      boxShadow: "0 4px 12px rgba(2,6,23,0.08)",
    }}
  >
    <b>Welcome! Use a demo password to explore:</b><br/>
    • <b>tester</b> → first-time user setup flow<br/>
    • <b>ross</b> → full dashboard preview
  </div>

        {/* Card */}
        <div style={card}>
          <div style={cardHead}>
            <span>Welcome back</span>
            <span aria-live="polite">{loading ? "Signing in…" : " "}</span>
          </div>

          <div style={cardBody}>
            <form onSubmit={handleSubmit} noValidate>
              {/* Email / ID */}
              <label style={label} htmlFor="id">Email or ID</label>
              <div style={inputRow(error && !identifier)}>
                <MailIcon />
                <input
                  ref={idRef}
                  id="id"
                  type="text"
                  autoComplete="username"
                  placeholder="you@company.com or company-id"
                  style={input}
                  value={identifier}
                  onChange={onChangeId}
                  aria-invalid={!!(error && !identifier)}
                />
              </div>

              {/* Password */}
              <label style={{ ...label, marginTop: 12 }} htmlFor="pw">Password</label>
              <div style={inputRow(error && !password)}>
                <LockIcon />
                <input
                  ref={pwRef}
                  id="pw"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  style={input}
                  value={password}
                  onChange={onChangePw}
                  onKeyUp={onPwKey}
                  onKeyDown={onPwKey}
                  aria-invalid={!!(error && !password)}
                  aria-describedby={capsOn ? "caps-hint" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-pressed={showPw}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  style={{
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    padding: 4,
                    borderRadius: 6,
                  }}
                >
                  {/* single “eye” toggle */}
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    {showPw ? (
                      <>
                        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" stroke="#64748b" strokeWidth="1.7" fill="none"/>
                        <circle cx="12" cy="12" r="3.5" stroke="#64748b" strokeWidth="1.7" fill="none"/>
                      </>
                    ) : (
                      <>
                        <path d="M3 3l18 18" stroke="#64748b" strokeWidth="1.7" />
                        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" stroke="#64748b" strokeWidth="1.7" fill="none"/>
                      </>
                    )}
                  </svg>
                </button>
              </div>

              {/* CapsLock hint */}
              {capsOn && (
                <p id="caps-hint" style={{ color: "#b45309", fontSize: 12, marginTop: 6 }}>
                  Caps Lock is on
                </p>
              )}

              {/* remember / forgot */}
              <div style={rowMeta}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, color: "#334155" }}>
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    style={{ width: 16, height: 16 }}
                  />
                  Remember me (email only)
                </label>
                <button
                  type="button"
                  style={{ border: 0, background: "transparent", color: "#475569", cursor: loading ? "not-allowed" : "pointer", fontSize: 14 }}
                  disabled={loading}
                >
                  Forgot password?
                </button>
              </div>

              {/* inline error */}
              {error ? (
                <p role="alert" aria-live="assertive" style={{ color: "#dc2626", fontSize: 13, marginTop: 8 }}>
                  {error}
                </p>
              ) : null}

              {/* Submit */}
              <button
                type="submit"
                style={{ ...primaryBtn, marginTop: 12, ...disabledBtn }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Spinner /> Signing in…
                  </>
                ) : (
                  <>
                    Sign in <span style={{ marginLeft: 6 }}>&rsaquo;</span>
                  </>
                )}
              </button>

              {/* Divider */}
              <div style={dividerWrap} aria-hidden="true">
                <div style={line} />
                <span style={or}>or</span>
                <div style={line} />
              </div>

              {/* SSO */}
              <button type="button" style={ssoBtn} disabled={loading} aria-label="Continue with Google">
                <GoogleLogo />
                <span>Continue with Google</span>
              </button>
              <div style={{ height: 8 }} />
              <button type="button" style={ssoBtn} disabled={loading} aria-label="Continue with Microsoft">
                <MicrosoftLogo />
                <span>Continue with Microsoft</span>
              </button>
              <div style={{ height: 8 }} />
              <button type="button" style={ssoBtn} disabled={loading} aria-label="Magic link to email">
                <KeyIcon />
                <span>Magic link to email</span>
              </button>

              <p style={legal}>
                By signing in, you agree to our <u>Terms</u> and <u>Privacy Policy</u>.
              </p>
            </form>
          </div>
        </div>

        <div style={footer}>
          Need access? <u style={{ cursor: loading ? "not-allowed" : "pointer" }}>Request an invite</u>
        </div>
      </div>

      {/* spinner keyframes */}
      <style>{`@keyframes spin { from {transform: rotate(0)} to {transform: rotate(360deg)} }`}</style>
    </div>
  );
}
