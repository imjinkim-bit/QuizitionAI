// src/pages/TesterChatPage.jsx
import React, { useEffect, useRef, useState } from "react";
import CompanyDetail from "./CompanyDetail";

// ====== Layout constants (Dashboard와 동일 패턴) ======
const LEFT_SIDEBAR_W = 64;
const TOP_H = 64;
const CHAT_MIN = 450;
const CHAT_MAX = 760;
const LOGO_SRC = "/quizition-logo.png";

export default function TesterChatPage({ onLogout, onGoCompany }) {
  const [uploads, setUploads] = useState([]);
  const fileInputRef = useRef(null);
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");

  // sidebar: 'home' | 'company' | 'chat' | 'research' | 'settings'
  const [nav, setNav] = useState("chat");

  // ====== Dashboard-style layout 상태 ======
  // sidebar + chat 위치 (왼쪽/오른쪽)
  const [sideOnRight, setSideOnRight] = useState(false); // false = 왼쪽, true = 오른쪽

  // chat 패널 열림/닫힘 + 너비
  const [chatOpen, setChatOpen] = useState(true);
  const [chatW, setChatW] = useState(CHAT_MIN);

  // 메인 리서치 상태
  const [resultStage, setResultStage] = useState("idle"); // 'idle' | 'loading' | 'ready'
  const [researchUnlocked, setResearchUnlocked] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null); // CompanyDetail 선택

  // 상단 state들 근처
  const [listScrollY, setListScrollY] = useState(0);


  // ====== Layout padding 계산 (Dashboard와 동일한 패턴) ======
  const padLeft = !sideOnRight ? LEFT_SIDEBAR_W + (chatOpen ? chatW : 0) : 0;
  const padRight = sideOnRight ? LEFT_SIDEBAR_W + (chatOpen ? chatW : 0) : 0;

  // 파일 업로드
  const onPickFiles = () => fileInputRef.current?.click();

  const onFilesSelected = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploads((prev) => [
      ...prev,
      ...files.map((f) => ({ name: f.name, size: f.size, type: f.type })),
    ]);
    e.target.value = "";
  };

  // 초기 인트로 메시지
  
  useEffect(() => {
    const intro = {
      id: crypto.randomUUID(),
      role: "assistant",
      tag: "intro",
      html:
        '<span style="font-weight:700;font-size:13px;color:#0f172a">AI:</span> ' +
        '<span style="font-size:13px;color:#0f172a">Welcome! What are you working on today? Attach any files with the <b>+</b> button, then tell me how you want me to analyze or screen them.</span>',
    };
    setMsgs([intro]);
  }, []);
  

  const send = () => {
    const t = text.trim();
    const hasText = t.length > 0;
    const hasFiles = uploads.length > 0;

    if (!hasText && !hasFiles) return;

    const safeText = hasText ? esc(t) : "";
    const filesSnapshot = uploads;

    // 1) 텍스트는 div로 감싸서 왼쪽 정렬
    const textHtml = hasText
      ? `<div style="font-size:13px;color:#0f172a;text-align:left;">${safeText}</div>`
      : "";

    // 2) 첨부파일은 작은 행 카드처럼
    const filesHtml = filesSnapshot.length
      ? `<div style="margin-top:8px;display:flex;flex-direction:column;align-items:flex-start;gap:4px;">
          ${filesSnapshot
            .map(
              (f) => `
              <div style="
                display:inline-flex;
                align-items:center;
                gap:8px;
                padding:6px 10px;
                border-radius:10px;
                border:1px solid #e2e8f0;
                background:#f9fafb;
                font-size:12px;
                color:#334155;
              ">
                <span style="
                  width:18px;
                  height:18px;
                  border-radius:999px;
                  border:1px solid #cbd5e1;
                  display:inline-flex;
                  align-items:center;
                  justify-content:center;
                  font-size:11px;
                ">📄</span>
                <span>${esc(f.name)}</span>
              </div>
            `
            )
            .join("")}
        </div>`
      : "";

    const userMsg = {
      id: crypto.randomUUID(),
      role: "user",
      html: `${textHtml}${filesHtml}`,
    };

    setMsgs((prev) => [...prev, userMsg]);
    setText("");
    setUploads([]);
    setTyping(true);

    setTimeout(() => {
      const ack = {
        id: crypto.randomUUID(),
        role: "assistant",
        html:
          '<span style="font-weight:700;font-size:13px;color:#0f172a">AI:</span> ' +
          '<span style="font-size:13px;color:#0f172a">Acknowledged. Parsing thesis & criteria… ' +
          '<span style="opacity:.6">(funding, leadership, hiring signals)</span> ' +
          'I can compile a research view for <b>Healthcare</b> with five recommended targets.</span>',
      };

      const cta = {
        id: crypto.randomUUID(),
        role: "assistant",
        html:
          `<button id="showResultsBtn" style="margin-top:10px;border:1px solid #bfdbfe;background:#eff6ff;color:#131e3a;padding:10px 12px;border-radius:10px;font-weight:800;cursor:pointer">Show Results</button>` +
          `<div style="font-size:12px;color:#64748b;margin-top:6px">(For the demo this unlocks your Healthcare research view.)</div>`,
      };

      setMsgs((prev) => [...prev, ack, cta]);
      setTyping(false);
    }, 1000);
  };



  // Show Results 버튼 → research unlock + 로딩 → ready
  useEffect(() => {
    const handler = (e) => {
      const el = e.target.closest("#showResultsBtn");
      if (!el) return;
      e.preventDefault();

      setNav("research");
      setResearchUnlocked(true);
      setResultStage("loading");
      setChatOpen(true);   // research 뷰로 왔을 때도 chat 열려 있게

      setTimeout(() => {
        setResultStage("ready");
      }, 1200);
    };

    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  // ====== Sidebar 버튼 핸들러 ======
  const goHome = () => {
    setNav("home");
    alert("Home view is not available in this tester demo yet.");
  };

  const toggleChat = () => {
    setNav("chat");
    setChatOpen((open) => !open);
  };

  const goResearch = () => {
    setNav("research");
    // 메인 내용은 항상 research 섹션이라서 여기서는 상태만 바꿔줘도 됨
  };

  const goSettings = () => {
    setNav("settings");
    alert("System settings are not wired in this tester demo yet.");
  };

  const goCompany = () => {
    setNav("company");
    onGoCompany && onGoCompany();    // 부모(App)가 step을 company로 전환
  };
  

  const toggleSideDock = () => {
    setSideOnRight((v) => !v);
  };

  // ====== Chat 패널 드래그 리사이즈 ======
  const onDragMouseDown = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = chatW;
    const move = (ev) => {
      const dx = ev.clientX - startX;
      const delta = sideOnRight ? -dx : dx;
      const next = Math.min(CHAT_MAX, Math.max(CHAT_MIN, startW + delta));
      setChatW(next);
    };
    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };

  // ====== 메인 Research 섹션 (그대로 유지, 레이아웃만 Dashboard식으로 감싸서 사용) ======
  const researchSection = (
    <section
      style={{
        ...styles.blankRight,
        display: "block",
        placeItems: "unset",
        textAlign: "left",
        maxWidth: 1200,
        margin: "0 auto",
      }}
    >
      {resultStage === "idle" && (
        <div style={{ opacity: 0.35, fontSize: 13 }}>
          No results yet — run your first screen from the chat to populate this
          area.
        </div>
      )}

{resultStage === "loading" && (
  <div
    style={{
      minHeight: "calc(100vh - 200px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <div style={{ width: "min(92%, 860px)", textAlign: "left" }}>
      <div style={styles.skelTitle} />
      <div style={{ ...styles.skelRow, height: 18 }} />
      <div style={{ ...styles.skelRow, height: 18 }} />
      <div style={{ ...styles.skelRow, height: 18 }} />
      <div style={{ marginTop: 20, fontSize: 13, opacity: 0.65 }}>
        Generating Healthcare research view…
      </div>
    </div>
  </div>
)}

{resultStage === "ready" && researchUnlocked && !selectedCompany && (
  <div className="fade-slide-in">
    <div style={styles.researchShell}>
      <HealthcareResearchView
        onSelectCompany={(name) => {
          setListScrollY(window.scrollY || 0);
          window.scrollTo({ top: 0, behavior: "smooth" });
          setSelectedCompany(name);
        }}
      />
    </div>
  </div>
)}
{resultStage === "ready" && researchUnlocked && selectedCompany && (
  <div className="fade-slide-in">
    <CompanyDetail
      company={selectedCompany}
      onBack={() => {
        setSelectedCompany(null);
        requestAnimationFrame(() => {
          window.scrollTo({ top: listScrollY, behavior: "auto" });
        });
      }}
      onOpenChat={(name) => {
        setNav("chat");
        setChatOpen(true);
        const msg = {
          id: crypto.randomUUID(),
          role: "assistant",
          html: `Opened detail for <b>${name}</b>. Ask me how you want to analyze this target.`,
        };
        setMsgs((prev) => [...prev, msg]);
      }}
    />
  </div>
)}


    </section>
  );

  // ====== RENDER ======
  return (
    <div style={{ ...styles.page, overflowX: "hidden" }}>
      {/* Sidebar (Dashboard-style: 화면 좌/우 고정) */}
      <aside
        style={{
          position: "fixed",
          top: 0,
          [sideOnRight ? "right" : "left"]: 0,
          width: LEFT_SIDEBAR_W,
          height: "100vh",
          borderLeft: sideOnRight
            ? "1px solid rgba(2,6,23,0.06)"
            : "none",
          borderRight: !sideOnRight
            ? "1px solid rgba(2,6,23,0.06)"
            : "none",
          background: "#ffffffcc",
          backdropFilter: "blur(6px)",
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 8,
          gap: 6,
        }}
        aria-label="Sidebar"
      >
        <button
          type="button"
          style={{
            ...styles.sideBtn,
            ...(nav === "home" ? styles.sideBtnActive : null),
          }}
          title="Home"
          onClick={goHome}
        >
          🏠
        </button>

        <button
          type="button"
          style={{
            ...styles.sideBtn,
            ...(nav === "company" ? styles.sideBtnActive : null),
          }}
          title="Company profile"
          onClick={goCompany}
        >
          👤
        </button>

        <button
          type="button"
          style={{
            ...styles.sideBtn,
            ...(nav === "chat" ? styles.sideBtnActive : null),
          }}
          title="Chat"
          onClick={toggleChat}
        >
          💬
        </button>

        <button
          type="button"
          style={{
            ...styles.sideBtn,
            ...(nav === "research" ? styles.sideBtnActive : null),
          }}
          title="Research"
          onClick={goResearch}
        >
          📊
        </button>

        <button
          type="button"
          style={{
            ...styles.sideBtn,
            ...(nav === "settings" ? styles.sideBtnActive : null),
          }}
          title="System settings"
          onClick={goSettings}
        >
          ⚙️
        </button>

        <button
          type="button"
          style={styles.sideBtn}
          title={sideOnRight ? "Dock sidebar left" : "Dock sidebar right"}
          onClick={toggleSideDock}
        >
          ↔
        </button>
      </aside>

      {/* Chat panel (Dashboard-style: 1/3 패널, 드래그 리사이즈) */}
      <section
  style={{
    position: "fixed",
    top: 0,
    [sideOnRight ? "right" : "left"]: LEFT_SIDEBAR_W,
    width: chatOpen ? chatW : 0,
    minWidth: chatOpen ? CHAT_MIN : 0,
    maxWidth: CHAT_MAX,
    height: "100vh",
    background: "#fff",
    borderRight: !sideOnRight ? "1px solid #e5e7eb" : "none",
    borderLeft: sideOnRight ? "1px solid #e5e7eb" : "none",
    boxShadow: "inset -1px 0 0 #e5e7eb",
    display: "grid",          // 항상 렌더
    gridTemplateRows: "auto 1fr auto auto",
    zIndex: 40,
    boxSizing: "border-box",
    overflow: "hidden",
    opacity: chatOpen ? 1 : 0,
    pointerEvents: chatOpen ? "auto" : "none",
    transform: chatOpen
      ? "translateX(0)"
      : sideOnRight
      ? "translateX(16px)"
      : "translateX(-16px)",
    transition:
      "width 0.25s ease, min-width 0.25s ease, opacity 0.15s ease, transform 0.25s ease",
  }}
  aria-label="AI Chat"
>

        {/* Drag handle */}
        <div
          style={{
            position: "absolute",
            top: 0,
            [sideOnRight ? "left" : "right"]: -4,
            width: 8,
            height: "100%",
            cursor: "col-resize",
            background: "transparent",
          }}
          onMouseDown={onDragMouseDown}
          title="Drag to resize"
        />

        <div style={styles.chatHeader}>
          <strong>Chat</strong>
          <button
            style={styles.topLogout}
            type="button"
            onClick={() => setChatOpen(false)}
          >
            x
          </button>
        </div>

        <div style={styles.scroll}>
          {msgs.map((m) => (
            <div
            key={m.id}
            style={{
              display: "flex",
              justifyContent:
                m.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            <div
              className="msg-enter"
              style={m.role === "user" ? styles.userBubble : styles.aiBubble}
              dangerouslySetInnerHTML={{ __html: m.html }}
            />
          </div>
          
          ))}
          {typing && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div style={styles.aiBubble}>
                <span className="dots">Typing</span>…
              </div>
            </div>
          )}
        </div>

        <div style={styles.footer}>
          <button style={styles.uploadBtn} onClick={onPickFiles}>
            +
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.xlsx"
            style={{ display: "none" }}
            onChange={onFilesSelected}
          />
          <input
            style={styles.input}
            placeholder={
              uploads.length
                ? `Ask about your thesis…`
                : `Attach files and ask me to run a screen…`
            }
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />
          <button style={styles.send} onClick={send}>
          ↑
          </button>
        </div>

        {uploads.length > 0 && (
          <div style={styles.chipsRow}>
            {uploads.map((f) => (
              <span key={f.name} style={styles.badge}>
                {f.name}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 상단 글로벌 바 (Dashboard-style: padLeft/padRight 반영) */}
      <header
        style={{
          ...styles.top,
          position: "fixed",
          top: 0,
          left: padLeft,
          right: padRight,
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={styles.q}>
            <img
              src={LOGO_SRC}
              alt="Quizition AI logo"
              style={styles.logoImg}
            />
          </div>

          <div>
            <div style={{ fontWeight: 800 }}>Quizition AI</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              Signed in as <b>Jin Kim</b> · Aurelius Partners
            </div>
          </div>
        </div>

        <button type="button" style={styles.topLogout} onClick={onLogout}>
          Log out
        </button>
      </header>

      {/* 메인 컨텐츠 (Dashboard-style: paddingTop + padLeft/padRight) */}
      <main
        style={{
          paddingTop: TOP_H + 16,
          paddingLeft: padLeft + 5,
          paddingRight: padRight + 5,
          maxWidth: 1800,
          margin: "0 auto",
          transition: "padding .15s ease",
        }}
      >
        {researchSection}
      </main>

      <style>{`
  @keyframes pulseDots { 0%{opacity:.3} 50%{opacity:1} 100%{opacity:.3} }
  .dots { animation: pulseDots 1.2s ease-in-out infinite; }
  @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  @keyframes msgEnter {
    0% { opacity: 0; transform: translateY(6px) scale(0.98); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  .msg-enter { animation: msgEnter 0.18s ease-out; transform-origin: bottom; }

  /* 추가 - 리스트/상세 공통 전환 */
  @keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
.fade-slide-in {
  animation: fadeSlideIn .42s cubic-bezier(.22,.61,.36,1) both;
}

`}</style>


    </div>
  );
}

/* Healthcare 연구 카드 뷰 (tester용, 기존 로직 그대로) */
/* Healthcare 연구 카드 뷰 (tester용) */
function HealthcareResearchView({ onSelectCompany }) {
  const companies = [
    {
      rank: 1,
      name: "CareLink Systems",
      meta: "Founded: 2016 | 180 employees | Chicago, IL",
      readiness: "87%",
      confidence: "91%",
      tags: ["Series B ($18M)", "+35% hiring", "New CTO (Q2 2025)"],
      why: "Offers EMR interoperability tools that complement HealthSync's data platform; strong growth momentum in hospital SaaS adoption.",
      future:
        "Integration could expand HealthSync's hospital network coverage by ~40% and unlock data sharing capabilities between client systems.",
    },
    {
      rank: 2,
      name: "MediRoute Analytics",
      meta: "Founded: 2018 | 95 employees | Boston, MA",
      readiness: "84%",
      confidence: "88%",
      tags: ["28% headcount growth", "3 hospital pilots", "$12M Series B"],
      why: "Specializes in hospital logistics and patient flow software, a natural adjacency to HealthSync's operational analytics tools.",
      future:
        "Potential to merge logistics data and clinical scheduling modules into one unified SaaS, improving hospital efficiency by 20%.",
    },
    {
      rank: 3,
      name: "HealthSync Data",
      meta: "Founded: 2015 | 150 employees | Austin, TX",
      readiness: "81%",
      confidence: "85%",
      tags: ["18% YoY ARR growth", "Midwest presence", "AI analytics module"],
      why: "Direct product overlap with HealthSync's existing SaaS suite; predictive analytics creates deep synergy.",
      future:
        "Integration could enable real-time performance dashboards across multiple HealthSync partner hospitals.",
    },
    {
      rank: 4,
      name: "DocuMed Flow",
      meta: "Founded: 2017 | 80 employees | Raleigh, NC",
      readiness: "79%",
      confidence: "82%",
      tags: ["22% ARR growth", "4 regional networks", "$10M contracts"],
      why: "Offers document workflow automation for hospitals, aligning with HealthSync's digitization strategy.",
      future:
        "Immediate efficiency boost with potential to reduce administrative workload by 25% after system integration.",
    },
    {
      rank: 5,
      name: "Pulseware AI",
      meta: "Founded: 2019 | 60 employees | San Diego, CA",
      readiness: "78%",
      confidence: "80%",
      tags: ["$9M Series A", "3 compliance pilots", "31% job growth"],
      why: "Clinical compliance automation SaaS complements HealthSync's data management suite.",
      future:
        "Post acquisition integration could create a compliance ready SaaS bundle, reducing onboarding time for healthcare clients by 30%.",
    },
  ];

  return (
    <div style={{ maxWidth: "100%", textAlign: "left" }}>
      {/* 1) Thesis Summary */}
      <div style={{ ...styles.cardTitle, marginBottom: 8 }}>
        💡 Deal Thesis 1 - Healthcare SaaS Enablement
      </div>
      <p
        style={{
          color: "#475569",
          lineHeight: 1.6,
          fontSize: 14,
          marginBottom: 14,
        }}
      >
        Digitizing the back office of healthcare by acquiring mid-market SaaS
        providers focused on EMR/EHR integration, billing, or scheduling tools.
      </p>

      {/* Criteria grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 12,
          marginBottom: 12,
        }}
      >
        {[
          ["ARR Range", "$10–40M"],
          ["Growth Rate", "20%+"],
          ["Structure", "Founder-owned"],
          ["Synergy With", "HealthSync"],
        ].map(([label, value]) => (
          <div
            key={label}
            style={{
              background: "#f3f6f9",          
              border: "1px solid #e5e7eb",
              borderRadius: 10,
              padding: 12,
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "#64748b",
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              {label}
            </div>
            <div
              style={{ fontSize: 15, fontWeight: 800, color: "#101f3e" }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Key signals */}
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: "#64748b",
          marginTop: 4,
          marginBottom: 6,
        }}
      >
        Key Signals of Interest
      </div>
      <div>
      {[
  "💰 Series B/C funding events",
  "👔 New CTO/COO appointments",
  "👷 30% hiring growth (6 months)",
].map((t, i) => (
  <span
  key={i}
  style={{
    ...styles.tag,
    marginBottom: 6,
    marginRight: 8,
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    color: "#1e40af",
    fontWeight: 700,          // 여기 추가
  }}
>
    {t}
  </span>
))}

      </div>

      {/* 2) Market Signal Analysis */}
      <div
        style={{
          ...styles.card,
          marginTop: 14,
          background: "#fbfcfd",   // ← 추가: 살짝 밝은 배경
        }}
      >
        <div style={styles.cardTitle}>🔍 Market Signal Analysis</div>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 13,
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    ...styles.th,
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Signal Type
                </th>
                <th
                  style={{
                    ...styles.th,
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Description
                </th>
                <th
                  style={{
                    ...styles.th,
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Companies Detected
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                [
                  "Funding Events",
                  "18 Series B/C deals in past 6 months",
                  "CareLink, MedFlow, Pulseware",
                ],
                [
                  "Leadership Changes",
                  "7 new CTO/COO appointments",
                  "MediRoute, Clinovate",
                ],
                [
                  "Hiring Spikes",
                  "9 companies over 25% headcount growth",
                  "CareLink, EvolveHealth",
                ],
              ].map((row, i) => (
                <tr key={i}>
                  <td style={{ ...styles.td, fontWeight: 700 }}>{row[0]}</td>
                  <td style={styles.td}>{row[1]}</td>
                  <td style={styles.td}>{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3) AI-Recommended Companies */}
            {/* 3) AI-Recommended Companies */}
            <div style={{ ...styles.card, marginTop: 14 }}>
        <div style={styles.cardTitle}>🎯 AI Recommended Companies</div>

        {companies.map((c) => (
          <div
            key={c.name}
            onClick={() => onSelectCompany && onSelectCompany(c.name)}
            style={{
              padding: 16,
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              background: "#fbfcfd",
              marginBottom: 12,
              cursor: "pointer",
              transition: "transform .1s ease, box-shadow .1s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-2px)";
              e.currentTarget.style.boxShadow =
                "0 2px 10px rgba(15,23,42,0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 8,
              }}
            >
              <div>
                <div
                  style={{
                    fontWeight: 800,
                    color: "#101f3e",
                    marginBottom: 6,
                  }}
                >
                  {c.rank}. {c.name}
                </div>

                <div
                  style={{
                    fontSize: 13,
                    color: "#64748b",
                    marginTop: 2,
                    marginBottom: 6,   // ← 메타와 태그 사이 간격
                  }}
                >
                  {c.meta}
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, fontWeight: 700 }}>
                <span style={{ color: "#059669" }}>
                  Readiness: {c.readiness}
                </span>
                <span style={{ color: "#2563eb" }}>
                  Confidence: {c.confidence}
                </span>
              </div>
            </div>

            <div
              style={{
                marginTop: 4,        // ← 메타와 배지 사이도 살짝 띄우기
                marginBottom: 10,
              }}
            >
              {c.tags.map((t) => (
                <span
                  key={t}
                  style={{ ...styles.tag, marginBottom: 6, marginRight: 6 }}
                >
                  {t}
                </span>
              ))}
            </div>

            <div
              style={{
                fontSize: 13,
                color: "#475569",
                lineHeight: 1.6,
                marginBottom: 6,
              }}
            >
              <b>Why Match:</b> {c.why}
            </div>
            <div
              style={{
                fontSize: 13,
                color: "#059669",
                lineHeight: 1.6,
              }}
            >
              <b>Future Implication:</b> {c.future}
            </div>
          </div>
        ))}
      </div>


      {/* 4) Summary Statistics */}
      <div style={{ ...styles.card, marginTop: 14, marginBottom: 4 }}>
        <div style={styles.cardTitle}>📊 Summary Statistics</div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 12,
          }}
        >
          {[
            ["Total Companies Screened", "247"],
            ["Companies Matched Criteria", "34"],
            ["Top Tier (80%+ scores)", "5"],
            ["Average Confidence", "85.2%"],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                background: "#fbfcfd",     
                border: "1px solid #e5e7eb",
                borderRadius: 10,
                padding: 12,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: "#64748b",
                  fontWeight: 700,
                  marginBottom: 4,
                }}
              >
                {label}
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#101f3e",
                }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function esc(s) {
  return s
    .replaceAll(/&/g, "&amp;")
    .replaceAll(/</g, "&lt;")
    .replaceAll(/>/g, "&gt;");
}

const styles = {
  researchShell: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 16,
  },
  q: {
    width: 36,
    height: 36,
    borderRadius: 10,
    overflow: "hidden",
    display: "grid",
    placeItems: "center",
    background: "#0f172a",
  },
  logoImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  },

  card: {
    width: "100%",
    borderRadius: 14,
    border: "1px solid #e5e7eb",
    background: "#ffffff",
    padding: 16,
    boxShadow: "0 8px 20px rgba(15,23,42,0.04)",
  },

  cardTitle: {
    fontSize: 13,
    fontWeight: 800,
    color: "#101f3e",
    marginBottom: 10,
  },

  tag: {
    fontSize: 12,
    color: "#475569",
    background: "#f1f5f9",              // 살짝 밝은 회색 파랑
    padding: "4px 8px",
    borderRadius: 999,
    border: "1px solid #e2e8f0",        // 테두리 추가
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    whiteSpace: "nowrap",
  },
  

  th: {
    textAlign: "left",
    padding: "8px 10px",
    fontSize: 12,
    fontWeight: 700,
    color: "#64748b",
    background: "#ffffff",
  },

  td: {
    padding: "8px 10px",
    borderTop: "1px solid #e5e7eb",
    fontSize: 13,
    color: "#101f3e",
    verticalAlign: "top",
  },

  topLogout: {
    padding: "6px 10px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
    background: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },

  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(1500px 600px at 50% -10%, rgba(1,15,33,.05), rgba(1,15,33,0) 60%), #e2ede5",
    color: "#101f3e",
  },

  top: {
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 24px",
    background: "#ffffffcc",
    backdropFilter: "blur(8px)",
    borderBottom: "1px solid rgba(2,6,23,.06)",
  },

  sideBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    background: "#fff",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    boxShadow: "0 2px 6px rgba(2,6,23,.06)",
    fontSize: 18,
  },
  
  sideBtnActive: {
    background: "#eff6ff",
    color: "#2b4a74",
    border: "1px solid #bfdbfe",
    boxShadow: "0 0 0 1px #dbeafe",
  },
  
  // Chat 내부 요소 (기존 것 재사용)
  chatHeader: {
    height: 48,
    padding: "10px 12px",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  scroll: {
    padding: 12,
    overflowY: "auto",
    display: "grid",
    alignContent: "start",
    gap: 12,
  },

  footer: {
    padding: 12,
    display: "flex",
    gap: 8,
    borderTop: "1px solid #e5e7eb",
    background: "#fff",
  },

  input: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    padding: "0 12px",
    outline: "none",
  },

  send: {
    border: 0,
    background: "#66aae5",
    color: "#ffffff",
    width: 36,
    height: 36,
    borderRadius: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: 700,
    cursor: "pointer",
  },
  
  uploadBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    background: "#fff",
    fontWeight: 800,
    cursor: "pointer",
  },

  chipsRow: {
    padding: 8,
    paddingTop: 6,
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
    borderTop: "1px solid #e5e7eb",
    background: "#fafafa",
  },

  badge: {
    fontSize: 12,
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    padding: "4px 8px",
    borderRadius: 999,
  },

  aiBubble: {
    display: "inline-block",
    maxWidth: "82%",
    border: "1px solid #e2e8f0",
    background: "#f1f5f9",
    borderRadius: 14,
    padding: "12px 14px",
    lineHeight: 1.5,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    fontSize: 14,
  },
  
  userBubble: {
    display: "inline-block",
    maxWidth: "82%",
    border: "1px solid #e2e8f0",
    background: "#ffffff",
    color: "#101f3e",
    borderRadius: 14,
    padding: "12px 14px",
    lineHeight: 1.5,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    fontSize: 13,
  },
  
  

  // 메인 카드 컨테이너
  blankRight: {
    border: "none",
    background: "transparent",
    borderRadius: 0,
    boxShadow: "none",
    minHeight: "calc(100vh - 120px)",
    padding: 0,
  },
  

  // 로딩 스켈레톤
  skelRow: {
    height: 16,
    margin: "10px 0",
    borderRadius: 8,
    background:
      "linear-gradient(90deg,#ffffff 0%,#e5e7eb 50%,#ffffff 100%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.3s linear infinite",
  },
  skelTitle: {
    height: 22,
    margin: "6px 0 14px",
    borderRadius: 8,
    background:
      "linear-gradient(90deg,#ffffff 0%,#e5e7eb 50%,#ffffff 100%)",
    backgroundSize: "200% 100%",
    animation: "shimmer 1.3s linear infinite",
  },
};
