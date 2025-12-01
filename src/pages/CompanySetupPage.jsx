// src/pages/CompanySetupPage.jsx
import React, { useState } from "react";

export default function CompanySetupPage({ onContinue, onBackToLogin }) {
  const [companyName, setCompanyName] = useState("");
  const [website, setWebsite] = useState("");
  const [hq, setHq] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [fundProfile, setFundProfile] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [targetRevenue, setTargetRevenue] = useState("10 to 70M");
  const [targetEbitda, setTargetEbitda] = useState("10%+");
  const [targetGeo, setTargetGeo] = useState("North America and Europe");
  const [targetOwnership, setTargetOwnership] = useState("Founder owned");
  const [fetchLoading, setFetchLoading] = useState(false);


  const [fetched, setFetched] = useState(false);
  const [fetchedData, setFetchedData] = useState({
    aum: "",
    portfolio: "",
    thesis: "",
    sectors: "",
  });

  const [mandate, setMandate] = useState("Buy and build");
  const [useCases, setUseCases] = useState({
    healthcare: true,
    industrial: true,
  });

  const [coolDown, setCoolDown] = useState("7 days");
  const [saving, setSaving] = useState(false);
  const signalsConfig = [
    { id: "funding", label: "Funding", group: "readiness" },
    { id: "poc", label: "Pilot or proof of concept", group: "readiness" },
    { id: "adoption", label: "Enterprise adoption", group: "readiness" },
    { id: "launch", label: "Product launch", group: "readiness" },
    { id: "capacity", label: "Factory or capacity", group: "readiness" },
    { id: "leadership", label: "Leadership", group: "confidence" },
    { id: "exports", label: "Exports or expansion", group: "confidence" },
    { id: "api", label: "API or integration", group: "confidence" },
    { id: "arrFlag", label: "ARR quality flag", group: "confidence" },
  ];
  
  const [selectedSignals, setSelectedSignals] = useState(
    Object.fromEntries(signalsConfig.map((s) => [s.id, true]))
  );
  
  const toggleSignal = (id) => {
    setSelectedSignals((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };
  
  // 👉 아코디언 열림/닫힘 상태
  const [openSections, setOpenSections] = useState({
    step1: true,
    step2: true,
    step3: true,
    step4: false, // 필터는 기본 접기
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleUseCase = (key) => {
    setUseCases((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFetch = () => {
    if (fetchLoading) return; // 중복 클릭 방지
  
    setFetchLoading(true);
    setFetched(false);
  
    setTimeout(() => {
      setFetched(true);
      setFetchedData({
        aum: "2B",
        portfolio: "12 active companies",
        thesis: "Mid market buy and build in healthcare and industrial",
        sectors: "Industrial services, healthcare tech",
      });
      setFetchLoading(false);
    }, 500);
  };
  

  const canContinue =
    companyName.trim().length > 0 && website.trim().length > 0;

  const handleContinue = () => {
    if (!canContinue || saving) return;

    setSaving(true);

    setTimeout(() => {
      setSaving(false);
      if (onContinue) onContinue();
    }, 500);
  };

  return (
    <div style={styles.page}>
      {/* 공통 Top Bar */}
      <header style={styles.topNav}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={styles.q}>
            <img
              src="/quizition-logo.png"
              alt="Quizition AI logo"
              style={styles.logoImg}
            />
          </div>

          <div>
            <div style={{ fontWeight: 800 }}>Quizition AI</div>
          </div>
        </div>
        <button
          type="button"
          style={styles.topLogout}
          onClick={onBackToLogin}
        >
          Log out
        </button>
      </header>

      {/* 페이지 헤더 */}
      <header style={styles.header}>
        <div>
          <div style={styles.kicker}>Setup wizard preview</div>
          <h1 style={styles.title}>Company setup</h1>
          <p style={styles.subtitle}>
            Tell Quizition how your firm invests so the AI can screen deals in
            the right way.
          </p>
        </div>
        <div style={styles.progressTag}>
          Required steps 1 to 3 · Filters optional
        </div>
      </header>

      <main style={styles.main}>
        {/* Step 1 */}
        <section style={styles.card}>
        <button
  type="button"
  style={styles.cardHeaderButton}
  onClick={() => toggleSection("step1")}
>
  <span
    style={{
      ...styles.chevron,
      ...(openSections.step1 ? styles.chevronOpen : null),
    }}
  >
    ▾
  </span>
  <span style={styles.stepTag}>Step 1</span>
  <span style={styles.cardTitle}>Company and data fetch</span>
  <span style={styles.requiredTag}>Required</span>
</button>

          {openSections.step1 && (
            <>
              <p style={styles.cardDesc}>
                Start with your firm profile. Quizition will pull public signals
                and propose a first thesis draft.
              </p>

              <div style={styles.twoCol}>
                <div style={{ display: "grid", gap: 10 }}>
                  <Field label="Company name">
                    <input
                      style={styles.input}
                      placeholder="Start typing…"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                    />
                  </Field>

                  <Field label="Website">
                    <input
                      style={styles.input}
                      placeholder="https://example.com"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </Field>

                  <Field label="HQ location">
                    <input
                      style={styles.input}
                      placeholder="City, country"
                      value={hq}
                      onChange={(e) => setHq(e.target.value)}
                    />
                  </Field>

                  <div style={styles.twoColInner}>
                    <Field label="Team size (optional)">
                      <input
                        style={styles.input}
                        placeholder="25"
                        value={teamSize}
                        onChange={(e) => setTeamSize(e.target.value)}
                      />
                    </Field>
                    <Field label="Fund profile (optional)">
                      <input
                        style={styles.input}
                        placeholder="Lower mid market, sector focused"
                        value={fundProfile}
                        onChange={(e) => setFundProfile(e.target.value)}
                      />
                    </Field>
                  </div>
                </div>

                <aside style={styles.sideBox}>
                <button
  style={{
    ...styles.primaryBtn,
    opacity: fetchLoading ? 0.7 : 1,
    cursor: fetchLoading ? "wait" : "pointer",
  }}
  onClick={handleFetch}
  disabled={fetchLoading}
>
  {fetchLoading ? "Fetching…" : "Fetch public data"}
</button>

                  <p style={styles.smallMuted}>
                    We will pull basic information from public sources so you do
                    not have to type everything.
                  </p>

                  <div style={styles.fetchedGrid}>
                    <MiniMetric
                      label="AUM"
                      value={fetched ? fetchedData.aum : "Pending"}
                    />
                    <MiniMetric
                      label="Portfolio"
                      value={fetched ? fetchedData.portfolio : "Pending"}
                    />
                    <MiniMetric
                      label="Draft thesis"
                      value={fetched ? fetchedData.thesis : "Not ready"}
                    />
                    <MiniMetric
                      label="Sectors"
                      value={fetched ? fetchedData.sectors : "Not set"}
                    />
                  </div>

                  <label style={styles.checkboxRow}>
  <input
    type="checkbox"
    checked={autoRefresh}
    onChange={(e) => setAutoRefresh(e.target.checked)}
    style={styles.checkboxInput}
  />
  <span>Auto refresh profile monthly</span>
</label>

                  <p style={styles.microcopy}>
                    We will not change anything in your live workspace until you
                    confirm.
                  </p>
                </aside>
              </div>
            </>
          )}
        </section>

        {/* Step 2 */}
        <section style={styles.card}>
        <button
  type="button"
  style={styles.cardHeaderButton}
  onClick={() => toggleSection("step2")}
>
  <span
    style={{
      ...styles.chevron,
      ...(openSections.step2 ? styles.chevronOpen : null),
    }}
  >
    ▾
  </span>
  <span style={styles.stepTag}>Step 2</span>
  <span style={styles.cardTitle}>Mandate and target profile</span>
  <span style={styles.requiredTag}>Required</span>
</button>

          {openSections.step2 && (
            <>
              <p style={styles.cardDesc}>
                Describe how you invest so the AI can focus on deals that fit
                your fund.
              </p>

              <Field label="Mandate">
                <div style={styles.segmentRow}>
                  {["Buy and build", "Control", "Minority"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMandate(m)}
                      style={{
                        ...styles.segmentBtn,
                        ...(mandate === m ? styles.segmentBtnActive : null),
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </Field>

              <div style={styles.fourGrid}>
  <Field label="Target revenue">
    <input
      style={styles.input}
      placeholder="10 to 70M"
      value={targetRevenue}
      onChange={(e) => setTargetRevenue(e.target.value)}
    />
  </Field>

  <Field label="Target EBITDA">
    <input
      style={styles.input}
      placeholder="10%+"
      value={targetEbitda}
      onChange={(e) => setTargetEbitda(e.target.value)}
    />
  </Field>

  <Field label="Geography">
    <input
      style={styles.input}
      placeholder="North America and Europe"
      value={targetGeo}
      onChange={(e) => setTargetGeo(e.target.value)}
    />
  </Field>

  <Field label="Ownership">
    <input
      style={styles.input}
      placeholder="Founder owned"
      value={targetOwnership}
      onChange={(e) => setTargetOwnership(e.target.value)}
    />
  </Field>
</div>

<p style={styles.previewText}>
  AI will prioritize companies with revenue {targetRevenue}, EBITDA {targetEbitda}, based in {targetGeo}, and {targetOwnership.toLowerCase()}.
</p>

            </>
          )}
        </section>

        {/* Step 3 */}
<section style={styles.card}>
  <button
    type="button"
    style={styles.cardHeaderButton}
    onClick={() => toggleSection("step3")}
  >
    <span
      style={{
        ...styles.chevron,
        ...(openSections.step3 ? styles.chevronOpen : null),
      }}
    >
      ▾
    </span>
    <span style={styles.stepTag}>Step 3</span>
    <span style={styles.cardTitle}>Signals and scoring</span>
    <span style={styles.requiredTag}>Required</span>
  </button>

  {openSections.step3 && (
    <>
      <p style={styles.cardDesc}>
        Choose the signals that matter for your deals and how they
        affect readiness and confidence.
      </p>

      <Field label="Signals to track">
        <div style={styles.signalsBoxRow}>
          {/* Readiness box */}
          <div
            style={{
              ...styles.scoreBox,
              background: "#eff6ff",
            }}
          >
            <h3 style={styles.impactTitle}>Readiness score</h3>
            <p style={styles.smallMuted}>
              Adjust how much each signal moves the deal readiness score.
            </p>

            {signalsConfig
              .filter((s) => s.group === "readiness")
              .map((s) => (
                <ScoreRow
                  key={s.id}
                  label={s.label}
                  active={selectedSignals[s.id]}
                  onToggle={() => toggleSignal(s.id)}
                />
              ))}
          </div>

          {/* Confidence box */}
          <div
            style={{
              ...styles.scoreBox,
              background: "#fef3c7",
            }}
          >
            <h3 style={styles.impactTitle}>Confidence score</h3>
            <p style={styles.smallMuted}>
              Tune how sensitive the AI should be to mixed or noisy signals.
            </p>

            {signalsConfig
              .filter((s) => s.group === "confidence")
              .map((s) => (
                <ScoreRow
                  key={s.id}
                  label={s.label}
                  active={selectedSignals[s.id]}
                  onToggle={() => toggleSignal(s.id)}
                />
              ))}

<label style={{ ...styles.checkboxRow, marginTop: 8 }}>
  <input
    type="checkbox"
    defaultChecked
    style={styles.checkboxInput}
  />
  <span>
    Include negative factors such as supply chain risk or backlog
    quality
  </span>
</label>

          </div>
        </div>
      </Field>

      <div style={styles.divider} />

      <div style={styles.alertRow}>
        <div>
          <div style={styles.alertTitle}>Alert policy</div>
          <p style={styles.smallMuted}>
            Control when alerts fire and how often similar alerts are
            merged.
          </p>
        </div>
        <div style={styles.alertInputs}>
          <Field label="Alert threshold">
            <input
              style={styles.input}
              placeholder="Only alert if score is at least 80"
            />
          </Field>
          <Field label="Cool down period">
            <select
              style={styles.input}
              value={coolDown}
              onChange={(e) => setCoolDown(e.target.value)}
            >
              <option>7 days</option>
              <option>14 days</option>
              <option>30 days</option>
            </select>
          </Field>
          <Field label="Duplicate alerts">
          <label style={styles.checkboxRow}>
  <input
    type="checkbox"
    defaultChecked
    style={styles.checkboxInput}
  />
  <span>Merge duplicates within 24 hours</span>
</label>

          </Field>
        </div>
      </div>
    </>
  )}
</section>


        {/* Step 4 - Filters and exclusions */}
        <section style={styles.card}>
        <button
  type="button"
  style={styles.cardHeaderButton}
  onClick={() => toggleSection("step4")}
>
  <span
    style={{
      ...styles.chevron,
      ...(openSections.step4 ? styles.chevronOpen : null),
    }}
  >
    ▾
  </span>
  <span style={styles.stepTag}>Step 4</span>
  <span style={styles.cardTitle}>Filters and exclusions</span>
  <span style={styles.optionalTag}>Optional</span>
</button>

          {openSections.step4 && (
            <>
              <p style={styles.cardDesc}>
                Optional filters to keep your screens focused on what fits your
                mandate.
              </p>

              <div style={styles.twoCol}>
                <Field label="Industries and sub industries">
                  <div style={styles.twoColInner}>
                    <textarea
                      style={styles.textarea}
                      placeholder="Include list. For example: healthcare SaaS, industrial software."
                    />
                    <textarea
                      style={styles.textarea}
                      placeholder="Exclude list. For example: biotech, pre revenue hardware."
                    />
                  </div>
                </Field>

                <Field label="Size filters">
                  <div style={styles.twoColInner}>
                    <input
                      style={styles.input}
                      placeholder="Revenue range. For example: 10 to 70M"
                    />
                    <input
                      style={styles.input}
                      placeholder="Employees or ARR range"
                    />
                  </div>
                </Field>
              </div>

              <div style={{ marginTop: 18 }}>
  <Field label="Keywords and conflicts">
    <div style={styles.twoColInner}>
      <textarea
        style={styles.textarea}
        placeholder="Include keywords. For example: EMR, routing, automation."
      />
      <textarea
        style={styles.textarea}
        placeholder="Exclude competitors and existing portfolio by name, domain, or keyword."
      />
    </div>
  </Field>
</div>

            </>
          )}
        </section>

        {/* Footer */}
        <div style={styles.footerRow}>
          <div style={styles.footerNote}>
            Steps 1 to 3 must be completed before you continue to the AI chat
            demo.
          </div>

          <div style={styles.footerButtons}>
            <button type="button" style={styles.secondaryBtn}>
              Save draft
            </button>
            <button
              type="button"
              style={{
                ...styles.primaryBtn,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                opacity: canContinue ? 1 : 0.6,
                cursor:
                  canContinue && !saving ? "pointer" : "not-allowed",
              }}
              disabled={!canContinue || saving}
              onClick={handleContinue}
            >
              {saving && <span style={styles.spinner} />}
              {saving ? "Saving..." : "Continue"}
            </button>
          </div>
        </div>
      </main>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

/* Helper components */

function Field({ label, children }) {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {label && <label style={styles.fieldLabel}>{label}</label>}
      {children}
    </div>
  );
}


function ScoreRow({ label, active, onToggle }) {
  const [value, setValue] = useState(60); // 슬라이더 숫자 상태

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginBottom: 8,
        opacity: active ? 1 : 0.4,
      }}
    >
      {/* 체크박스 버튼 */}
      <button
        type="button"
        onClick={onToggle}
        style={{
          ...styles.checkButton,
          ...(active ? styles.checkButtonOn : null),
        }}
        aria-pressed={active}
      >
        {active && <span style={styles.checkMark} />}
      </button>

      <div style={{ flex: 1 }}>
        <div style={styles.sliderLabel}>{label}</div>
        <div style={styles.sliderRow}>
          <input
            type="range"
            min="0"
            max="100"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            disabled={!active}
            style={styles.slider}
          />
          <span style={styles.sliderValue}>{value}</span>
        </div>
      </div>
    </div>
  );
}




function MiniMetric({ label, value }) {
  return (
    <div style={styles.metricBox}>
      <div style={styles.metricLabel}>{label}</div>
      <div style={styles.metricValue}>{value}</div>
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        ...styles.chip,
        ...(active ? styles.chipActive : null),
      }}
    >
      {label}
    </button>
  );
}


const styles = {
  topNav: {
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
  },
  chevron: {
    fontSize: 14,
    display: "inline-block",
    transition: "transform 0.18s ease",
    marginRight: 6,
    transform: "rotate(-90deg)",
  },
  
  chevronOpen: {
    transform: "rotate(0deg)",
  },
  
  signalsBoxRow: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
    gap: 12,
    marginTop: 4, // 또는 6 정도
  },
  
  checkboxInput: {
    width: 14,
    height: 14,
    accentColor: "#101f3e",   // 체크 색 & 테마
    backgroundColor: "#eff6ff",
    borderRadius: 4,
    border: "1px solid #cbd5f5",
  },

  scoreBox: {
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    padding: 12,
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  
  togglePill: {
    borderRadius: 999,
    border: "1px solid #cbd5f5",
    padding: "4px 10px",
    fontSize: 11,
    background: "#ffffff",
    color: "#4b5563",
    cursor: "pointer",
  },
  
  togglePillActive: {
    borderRadius: 999,
    border: "1px solid #1d4ed8",
    padding: "4px 10px",
    fontSize: 11,
    background: "#1d4ed8",
    color: "#ffffff",
    cursor: "pointer",
  },
  


  q: {
    width: 36,
    height: 36,
    borderRadius: 10,
    overflow: "hidden",
    display: "grid",
    placeItems: "center",
    background: "transparent",
  },

  logoImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  topLogout: {
    padding: "6px 10px",
    borderRadius: 8,
    border: "1px solid #e2e8f0",
    background: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },

  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(1200px 600px at 50% -10%, rgba(1,15,33,0.05), rgba(1,15,33,0) 60%), #e2ede5",
    color: "#101f3e",
    fontFamily:
      "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },
  header: {
    maxWidth: 1040,
    margin: "0 auto",
    padding: "24px 20px 8px",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
  },
  kicker: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.12,
    color: "#64748b",
    fontWeight: 600,
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    margin: 0,
    fontWeight: 800,
  },
  subtitle: {
    margin: "4px 0 0",
    fontSize: 14,
    color: "#64748b",
    maxWidth: 520,
  },
  progressTag: {
    fontSize: 12,
    padding: "6px 10px",
    borderRadius: 999,
    border: "1px solid #e2e8f0",
    background: "#fff",
    color: "#475569",
    whiteSpace: "nowrap",
  },
  main: {
    maxWidth: 1040,
    margin: "0 auto",
    padding: "0 20px 32px",
    display: "grid",
    gap: 16,
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    border: "1px solid rgba(15,23,42,0.06)",
    boxShadow: "0 16px 40px rgba(15,23,42,0.06)",
    padding: 20,
  },
  // 버튼+헤더 같이 쓰는 스타일
  cardHeaderButton: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
    border: "none",
    background: "transparent",
    width: "100%",
    padding: 0,
    textAlign: "left",
    cursor: "pointer",
  },
  stepTag: {
    fontSize: 11,
    padding: "3px 7px",
    borderRadius: 999,
    background: "#eff6ff",
    color: "#1d4ed8",
    fontWeight: 700,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 800,
  },
  requiredTag: {
    marginLeft: "auto",
    fontSize: 11,
    padding: "3px 7px",
    borderRadius: 999,
    background: "#dcfce7",
    color: "#166534",
    fontWeight: 600,
  },
  optionalTag: {
    marginLeft: "auto",
    fontSize: 11,
    padding: "3px 7px",
    borderRadius: 999,
    background: "#ffffff",
    color: "#475569",
    fontWeight: 600,
  },
  cardDesc: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 14,
  },
  twoCol: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1.5fr)",
    gap: 18,
  },
  twoColInner: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
    gap: 10,
  },
  input: {
    height: 36,
    borderRadius: 10,
    border: "1px solid #e2e8f0",
    padding: "0 10px",
    outline: "none",
    fontSize: 13,
  },
  textarea: {
    minHeight: 72,
    borderRadius: 10,
    border: "1px solid #e2e8f0",
    padding: "8px 10px",
    outline: "none",
    fontSize: 13,
    resize: "vertical",
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: 700,
    color: "#101f3e",
  },
  sideBox: {
    borderRadius: 14,
    border: "1px dashed #d1d5db",
    background: "#f9fafb",
    padding: 14,
    display: "grid",
    gap: 10,
    alignContent: "start",
  },
  primaryBtn: {
    border: "1px solid #101f3e",
    background: "#101f3e",
    color: "#fff",
    padding: "8px 12px",
    borderRadius: 10,
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 13,
  },
  secondaryBtn: {
    border: "1px solid #e2e8f0",
    background: "#fff",
    color: "#101f3e",
    padding: "8px 12px",
    borderRadius: 10,
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 13,
  },
  smallMuted: {
    fontSize: 12,
    color: "#6b7280",
  },
  microcopy: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 4,
  },
  fetchedGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 8,
  },
  metricBox: {
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    background: "#fff",
    padding: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 13,
    fontWeight: 700,
  },
  checkboxRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 13,
    color: "#374151",
  },
  segmentRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
  },
  segmentBtn: {
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    padding: "6px 12px",
    background: "#fff",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  segmentBtnActive: {
    background: "#101f3e",
    color: "#fff",
    borderColor: "#101f3e",
  },
  fourGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: 10,
    marginTop: 10,
    marginBottom: 6,
  },
  previewText: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 10,
  },
  chipRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    border: "1px solid #e5e7eb",
    padding: "6px 12px",
    fontSize: 12,
    cursor: "pointer",
    background: "#fff",
    color: "#101f3e",
    fontWeight: 600,
  },
  chipActive: {
    background: "#ecfdf5",
    borderColor: "#4ade80",
    color: "#166534",
  },
  signalsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 8,
  },
  impactBox: {
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    background: "#f9fafb",
    padding: 12,
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
    gap: 12,
  },
  impactCol: {
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    background: "#fff",
    padding: 10,
  },
  impactTitle: {
    fontSize: 13,
    fontWeight: 700,
    margin: "0 0 4px",
  },
  sliderLabel: {
    fontSize: 12,
    color: "#374151",
    marginBottom: 2,
  },
  slider: {
    width: "100%",
    accentColor: "#101f3e", // 슬라이더 트랙/손잡이 색
  },

  sliderRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },

  sliderValue: {
    minWidth: 32,
    textAlign: "right",
    fontSize: 12,
    color: "#0f172a",
    fontVariantNumeric: "tabular-nums",
  },

  checkButton: {
    width: 14,                 // ✅ checkboxInput과 동일
    height: 14,                // ✅ checkboxInput과 동일
    padding: 0,
    borderRadius: 4,           // ✅ checkboxInput과 동일
    border: "1px solid #cbd5f5",
    background: "#eff6ff",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.12s ease",
    boxSizing: "border-box",
    verticalAlign: "middle",
  },

  checkButtonOn: {
    background: "#101f3e",
    borderColor: "#101f3e",
  },

  checkMark: {
    width: 7,
    height: 4,
    borderLeft: "2px solid #ffffff",
    borderBottom: "2px solid #ffffff",
    transform: "rotate(-45deg) translate(0, -0.5px)",
    transformOrigin: "center",
  },

  divider: {
    height: 1,
    background: "#e5e7eb",
    marginTop: 14,
    marginBottom: 12,
  },
  alertRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: 20,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: 700,
  },
  alertInputs: {
    flex: 1,
    display: "grid",
    gridTemplateColumns:
      "minmax(0, 2.4fr) minmax(0, 1.2fr) minmax(0, 1.2fr)",
    gap: 10,
  },
  
  footerRow: {
    marginTop: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerNote: {
    fontSize: 12,
    color: "#64748b",
  },
  footerButtons: {
    display: "flex",
    gap: 8,
    alignItems: "center",
  },

  spinner: {
    width: 14,
    height: 14,
    borderRadius: "999px",
    border: "2px solid rgba(255,255,255,0.7)",
    borderTopColor: "transparent",
    animation: "spin 0.6s linear infinite",
  },
};
