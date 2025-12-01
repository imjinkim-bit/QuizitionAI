// src/pages/Dashboard.jsx
// ==================== Section 1: Imports & Setup ====================
import React, { useEffect, useMemo, useRef, useState } from "react";
import CompanyDetail from "./CompanyDetail";


export default function Dashboard({ onLogout }) {
  // ----- constants -----
  const LEFT_SIDEBAR_W = 64;
  const TOP_H = 64;
  // Chat panel bounds (filter 칩 잘림 방지)
  const CHAT_MIN = 420;
  const CHAT_MAX = 720;
  const CONTENT_MAX = 1200;

// ===================== Section 2: State & Utility Functions =====================
  // 위치/열림/폭
  const [backing, setBacking] = useState(false);
  const [sideOnRight, setSideOnRight] = useState(false); // false=왼쪽, true=오른쪽
  const [chatOpen, setChatOpen] = useState(false);
  const [chatW, setChatW] = useState(CHAT_MIN); // 기본 420
  const LOGO_SRC = "/quizition-logo.png"; // 실제 로고 파일 경로로 바꿔줘!

  const [vw, setVw] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1440
  );
  useEffect(() => {
    const onR = () => setVw(window.innerWidth);
    window.addEventListener("resize", onR);
    return () => window.removeEventListener("resize", onR);
  }, []);

  // 목록 스크롤 위치 메모
  const [lastListKey, setLastListKey] = useState(null); // 'home' | 'research'
  const [scrollMemo, setScrollMemo] = useState({ home: 0, research: 0 });

  const saveScroll = () => {
    const key = pageView === 'home' ? 'home' : 'research';
    setScrollMemo(prev => ({ ...prev, [key]: window.scrollY || 0 }));
    setLastListKey(key);
  };



  const [showPopup, setShowPopup] = useState(false); // 팝업 열기/닫기 상태 관리

const togglePopup = () => setShowPopup(prev => !prev); // 팝업 토글 함수

// ⚙️ Settings 모달 열림/닫힘
const [showSettings, setShowSettings] = useState(false);


// ----- app-wide settings (persisted) -----
const DEFAULT_SETTINGS = {
  appearance: "Light",
  accent: "Blue",
  lang: "Auto-detect",
  push: true,
  email: false,
};

const [settings, setSettings] = useState(() => {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem("qa_settings");
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch { return DEFAULT_SETTINGS; }
});


const updateSettings = (patch) => {
  setSettings((prev) => {
    const next = { ...prev, ...patch };
    try { localStorage.setItem("qa_settings", JSON.stringify(next)); } catch {}
    return next;
  });
};
const resetSettings = () => updateSettings(DEFAULT_SETTINGS);


// Page view: 'home' | 'company' | 'research' | 'detail'
const [pageView, setPageView] = useState('home');
const [selectedCompany, setSelectedCompany] = useState(null);
// Settings full page tabs
const SETTINGS_TABS = ["General","Notifications","Personalization","Integrations","Security & Audit","Data controls","Billing"];
const [settingsTab, setSettingsTab] = useState("General");

function goToResults() {
  // activeThesis 예: "1: Healthcare" | "2: Industrial"
  const isHealthcare = String(activeThesis || "").trim().startsWith("1");
  setScope(isHealthcare ? "Healthcare" : "Industrial");
  setPageView("research");
  window.scrollTo({ top: 0, behavior: "smooth" });
}



function openCompanyDetail(name) {
  saveScroll();
  setSelectedCompany({ name });
  setPageView('detail');
  // 상세 진입 시에만 상단 이동
  requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

  const SAFE_GUTTER = vw < 1280 ? 12 : 20;

  // 기존 chatOffsetLeft / chatOffsetRight는 "폭"을 줄이던 개념이라
  // 이제는 위치만 옮길 거라서, 패딩 계산에서는 빼고 쓸 거야.
  const padLeftBase =
    !sideOnRight ? LEFT_SIDEBAR_W + SAFE_GUTTER : SAFE_GUTTER;
  const padRightBase =
    sideOnRight ? LEFT_SIDEBAR_W + SAFE_GUTTER : SAFE_GUTTER;

  // 화면 중앙에 떠 있는 본문 블록을 좌우로 얼마나 이동시킬지
  // 채트가 왼쪽이면 오른쪽으로, 채트가 오른쪽이면 왼쪽으로 살짝 밀어줌
  const contentOffset = chatOpen
    ? sideOnRight
      ? -chatW / 2
      : chatW / 2
    : 0;





  // 화면 폭에 따라 Chat 상한 자동 조정 (본문 최소 960px 확보 목표)
  useEffect(() => {
    const MIN_CONTENT = 960;
    const minWidthForChat =
      LEFT_SIDEBAR_W + SAFE_GUTTER + MIN_CONTENT + CHAT_MIN;
  
    // 화면이 이보다 좁아지면 chat은 그냥 닫아버리고 본문만 보여주기
    if (vw < minWidthForChat) {
      setChatOpen(false);
      setChatW(CHAT_MIN);
      return;
    }
  
    const availableForChat =
      vw - (LEFT_SIDEBAR_W + SAFE_GUTTER + MIN_CONTENT);
  
    const upperBound = Math.min(CHAT_MAX, availableForChat);
  
    setChatW(w => Math.min(w, upperBound));
  }, [vw, sideOnRight]);
  

  // ==== relative "last update" ====
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [nowTick, setNowTick] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      setNowTick(Date.now());
    }, 60 * 1000); // 1분마다 갱신
  
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const r = document.documentElement;
    r.dataset.appearance = settings.appearance; // [data-appearance="Dark"] 같은 셀렉터로 스타일링
    r.dataset.accent = settings.accent;         // [data-accent="Green"] 등
  }, [settings.appearance, settings.accent]);
  
  function formatRelative(d) {
    const diffMs = nowTick - d.getTime();
    const diffMin = Math.floor(diffMs / (60 * 1000));
  
    // 1분 이내는 그냥 방금 업데이트 느낌으로
    if (diffMin <= 0) return "Just now";
  
    if (diffMin < 60) {
      return `${diffMin} min${diffMin > 1 ? "s" : ""} ago`;
    }
  
    const h = Math.floor(diffMin / 60);
    if (h < 24) {
      return `${h} hour${h > 1 ? "s" : ""} ago`;
    }
  
    const day = Math.floor(h / 24);
    return `${day} day${day > 1 ? "s" : ""} ago`;
  }
  
  const refreshNow = () => setLastUpdated(new Date());

  // ----- trends / alerts (mock) -----
  const trends = useMemo(
    () => [
      {
        thesis: "Healthcare SaaS",
        color: "#2563eb",
        highlight:
          "“Mid-market SaaS valuations dip 8% — M&A volume up in Q3 2025.”",
        insight:
          "High activity in EMR tools creates short-term buying opportunities.",
      },
      {
        thesis: "Industrial Automation",
        color: "#ea580c",
        highlight: "“U.S. manufacturing AI spend rises 23% YoY.”",
        insight:
          "Midwest automation firms show increased readiness after new factory investments.",
      },
    ],
    []
  );

  const alerts = useMemo(
    () => [
      { type: "Funding",   icon: "💰", thesis: "Healthcare", color: "#2563eb", text: "CareLink Systems closed $12M Series C round.", note: "Seller readiness revised +4 pts to 91%." },
      { type: "Leadership",icon: "👔", thesis: "Industrial", color: "#ea580c", text: "TitanFlow Automation appointed new VP of Engineering.", note: "Integration confidence increased due to process alignment." },
      { type: "Hiring",    icon: "👷", thesis: "Healthcare", color: "#2563eb", text: "Pulseware AI hiring +18% in Compliance Team.", note: "Possible expansion toward enterprise clients." },
      { type: "Expansion", icon: "🌍", thesis: "Industrial", color: "#ea580c", text: "FlowProTech entered Germany market.", note: "Cross-border synergy flagged for Upfit Logistics." },
    ],
    []
  );

  // ----- companies (mock) -----
  // NOTE: 다양성 확보(상승/보합/하락 혼재) + Confidence 정렬 테스트
  const companies = [
    { name: "CareLink Systems", thesis: "healthcare", activity: "Series C funding completed", readinessPrev: 91, readiness: 94, confidencePrev: 88, confidence: 90, action: "View Details" },
    { name: "MediRoute Analytics", thesis: "healthcare", activity: "New Hospital Pilot (3 partners)", readinessPrev: 88, readiness: 90, confidencePrev: 88, confidence: 90, action: "Ask AI about deal timing" },
    { name: "HealthSync Data", thesis: "healthcare", activity: "ARR +18% YoY", readinessPrev: 81, readiness: 81, confidencePrev: 86, confidence: 84, action: "Mark Priority" }, // ↓
    { name: "DocuMed Flow", thesis: "healthcare", activity: "SaaS adopted by Cleveland Clinic", readinessPrev: 82, readiness: 85, confidencePrev: 82, confidence: 85, action: "Save Note" },
    { name: "Pulseware AI", thesis: "healthcare", activity: "Compliance module launched", readinessPrev: 78, readiness: 83, confidencePrev: 79, confidence: 82, action: "Compare with HealthSync" },

    { name: "TitanFlow Automation", thesis: "industrial", activity: "Indiana factory operational", readinessPrev: 89, readiness: 92, confidencePrev: 88, confidence: 90, action: "See Signal History" },
    { name: "MechaSync Industries", thesis: "industrial", activity: "COO change confirmed", readinessPrev: 88, readiness: 90, confidencePrev: 86, confidence: 92, action: "Add to Pipeline" },
    { name: "FlowProTech", thesis: "industrial", activity: "EU expansion ongoing", readinessPrev: 87, readiness: 89, confidencePrev: 87, confidence: 89, action: "View Export Map" },
    { name: "Partify Solutions", thesis: "industrial", activity: "Canada API integration complete", readinessPrev: 83, readiness: 86, confidencePrev: 83, confidence: 83, action: "Add to Watchlist 2.0" }, // →
    { name: "AxisMotion Systems", thesis: "industrial", activity: "Robotics product launched", readinessPrev: 81, readiness: 84, confidencePrev: 81, confidence: 79, action: "Open Insight" }, // ↓
  ];

  // 상세 Latest activity(영문) — 회사 이름으로 매핑
  const activityDetails = {
    "CareLink Systems":
      "Series C $12M closed in Boston, lead: Orion Capital (co-investors: NorthBridge, Apex). Proceeds: GTM hires, SOC 2 completion.",
    "MediRoute Analytics":
      "90-day pilots at NYU Langone, Sutter Health, Mercy; scope: scheduling + billing; success metrics locked.",
    "DocuMed Flow":
      "Clinic-wide adoption in rev-cycle ops; first-month NPS 58; enterprise SSO live.",
    "Pulseware AI":
      "HIPAA audit trails shipped; SOC 2 Type I audit scheduled next month.",
    "HealthSync Data":
      "Growth driven by pricing uplift; SMB churn ticked up; two implementations delayed.",

    "TitanFlow Automation":
      "Fort Wayne, IN site online; 70% capacity ramp; ISO-9001 pre-audit passed; 3 anchor POs.",
    "MechaSync Industries":
      "Ex-Rockwell COO joined; 90-day ops plan with ERP cleanup & vendor SLAs.",
    "FlowProTech":
      "Germany distributor signed; cross-border logistics partner onboarded; CE paperwork complete.",
    "Partify Solutions":
      "Integrated with 2 Canadian distributors; first 1,200 SKUs syncing; rate-limit incident resolved.",
    "AxisMotion Systems":
      "Gen-2 arm launched; initial orders 35 units; one key supplier at capacity.",
  };

  // ----- refs / helpers -----
  const companiesRef = useRef(null);

  // tiny sparkline used in Trends
  const Spark = ({ color = "#334155" }) => (
    <svg width="80" height="24" viewBox="0 0 80 24" aria-hidden>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="0,18 12,12 22,16 34,8 46,14 58,6 70,10 80,4"
      />
    </svg>
  );

/* ====== Scope Tabs */
const HOME_TABS = ["All", "Healthcare", "Industrial"];      // 홈에서만 사용
const RESEARCH_TABS = ["Healthcare", "Industrial"];          // 리서치 전용
const [scope, setScope] = useState("All");                   // 홈 기본은 All 유지


  // 전역 정렬 토글 (Updates 전체에 적용)
  const [sortKey, setSortKey] = useState("readiness"); // 'readiness' | 'confidence'

  // 섹션별 필터링
  const trendsFiltered = trends.filter(t =>
    scope === "All"
      ? true
      : scope === "Healthcare"
        ? /health|ehr|care/i.test(t.thesis)
        : /industrial|manufactur|automation/i.test(t.thesis)
  );

  const alertsFiltered = alerts.filter(a =>
    scope === "All"
      ? true
      : scope === "Healthcare"
        ? a.thesis.toLowerCase().startsWith("health")
        : a.thesis.toLowerCase().startsWith("industrial")
  );

  // Updates용 정렬된 행들
  const rowsHC  = companies.filter(c => c.thesis === "healthcare").sort((a,b)=> b[sortKey]-a[sortKey]);
  const rowsIND = companies.filter(c => c.thesis === "industrial").sort((a,b)=> b[sortKey]-a[sortKey]);

  // 세그먼트별 Tracked 카운트
  const trackedCount = scope === "All" ? companies.length : scope === "Healthcare" ? rowsHC.length : rowsIND.length;

  // Top3 하이라이트 (그룹별)
  const top3HC  = new Set(rowsHC.slice(0,3).map(c=>c.name));
  const top3IND = new Set(rowsIND.slice(0,3).map(c=>c.name));

  // Chat UI state & handlers
  const [chatView, setChatView] = useState("list"); // 'list' | 'thread'
  const [activeThesis, setActiveThesis] = useState(null);

  // --- uploads (thread 공통) ---
const [uploads, setUploads] = useState([]); // [{name,type,size}] 리스트
const fileInputRef = useRef(null);
const onPickFiles = () => fileInputRef.current?.click();
const onFilesSelected = (e) => {
 const files = Array.from(e.target.files || []);
 if (!files.length) return;
 setUploads(prev => [
 ...prev,
 ...files.map(f => ({ name: f.name, size: f.size, type: f.type }))
 ]);
 // 같은 파일 재선택 가능하도록 초기화
 e.target.value = "";
};

  const toggleChat = () => setChatOpen(v => !v);
  const closeChat  = () => setChatOpen(false);
  const openThread = (name) => { setActiveThesis(name); setChatView("thread"); };
  const backToList = () => setChatView("list");

    // ---- Chat thread용 AI 인트로 메시지 선택 ----
    const getThreadIntro = () => {
      const t = String(activeThesis || "").trim();
      const isIndustrial = t.startsWith("2") || /Industrial/i.test(t);
      if (isIndustrial) {
        // 산업(Industrial) 스레드 전용 문구
        return "Pipeline updated — two firms improved readiness vs FlowProTech. Compare trends vs peers?";
      }
      // 헬스케어(Healthcare) 기본 문구
      return "Three companies show strong acquisition signals this month — CareLink • TitanFlow • AxisMotion. Want a quick rationale by signal type?";
    };
  


  const scrollToCompanies = () =>
    companiesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  // chatPane drag-resize (CHAT_MIN ~ CHAT_MAX)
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



// ===================== Section 3: styles 객체 =====================

const styles = {
page: {
minHeight: "100vh",
background:
"radial-gradient(1200px 600px at 50% -10%, rgba(15,23,42,0.04), rgba(15,23,42,0) 60%), #e2ede5",
color: "#101f3e",
overflowX: "hidden",
},


// Sidebar
side: {
position: "fixed",
top: 0,
[sideOnRight ? "right" : "left"]: 0,
width: LEFT_SIDEBAR_W,
height: "100vh",
borderLeft: sideOnRight ? "1px solid rgba(2,6,23,0.06)" : "none",
borderRight: !sideOnRight ? "1px solid rgba(2,6,23,0.06)" : "none",
background: "#ffffffcc",
backdropFilter: "blur(6px)",
zIndex: 50,
display: "flex",
flexDirection: "column",
alignItems: "center",
paddingTop: 8,
gap: 6,
},
sideBtn: {
width: 48,
height: 48,
borderRadius: 12,
display: "grid",
placeItems: "center",
cursor: "pointer",
border: "1px solid #e5e7eb",
background: "#fff",
fontSize: 18,
},
sideBtnActive: {
  background: "#eff6ff",
  color: "#2b4a74",
  border: "1px solid #bfdbfe",
  boxShadow: "0 0 0 1px #dbeafe",
},


// Chat panel
chatPane: {
  position: "fixed",
  top: 0,
  [sideOnRight ? "right" : "left"]: LEFT_SIDEBAR_W,
  width: chatW,
  minWidth: CHAT_MIN,
  maxWidth: CHAT_MAX,
  height: "100vh",
  background: "#fff",
  borderRight: !sideOnRight ? "1px solid #e5e7eb" : "none",
  borderLeft: sideOnRight ? "1px solid #e5e7eb" : "none",
  boxShadow: "inset -1px 0 0 #e5e7eb",
  display: "flex",               // 중요
  flexDirection: "column",       // 중요
  zIndex: 40,
  boxSizing: "border-box",
  transition: "transform .22s ease, opacity .22s ease",
},
chatHeader: {
height: 48,
padding: "10px 12px",
borderBottom: "1px solid #e5e7eb",
display: "flex",
alignItems: "center",
justifyContent: "space-between",
gap: 8,
},
chatHeaderLeft: { display: "flex", alignItems: "center", gap: 8 },
chatCloseBtn: {
border: "1px solid #e5e7eb",
background: "#fff",
borderRadius: 10,
padding: "6px 10px",
cursor: "pointer",
fontWeight: 700,
},
chatScroll: {
flex: 1,
overflowY: "auto",
overflowX: "hidden",
padding: 12,
display: "grid",
gap: 12,
wordBreak: "break-word",
overflowWrap: "anywhere",
whiteSpace: "normal",
},
chatFooter: {
padding: 10,
borderTop: "1px solid #e5e7f9",
display: "flex",
gap: 8,
},
uploadBtn: {
  width: 40,
  minWidth: 40,
  height: 40,
  borderRadius: 10,
  border: "1px solid #e5e7f0",
  background: "#fff",
  fontWeight: 800,
  cursor: "pointer",
  },
  uploadBadge: {
   marginLeft: 4,
   fontSize: 11,
   background: "#ffffff",
   border: "1px solid #e2e8f0",
   borderRadius: 999,
   padding: "2px 6px",
  },

chatInput: {
flex: 1,
border: "1px solid #e5e7f9",
borderRadius: 10,
padding: "10px 12px",
outline: "none",
},
chatSend: {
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
// chat thread용
msgWrap: {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "flex-start",
},
aiBubble: {
  display: "inline-block",          // ✅ 상자 크기를 내용에 맞춤
  maxWidth: "88%",                   // ✅ 너무 길어지지 않게
  border: "1px solid #e2e8f0",
  background: "#f1f5f9",
  borderRadius: 14,
  padding: 14,
  lineHeight: 1.5,
},

// Drag handle
dragHandle: {
position: "absolute",
top: 0,
[sideOnRight ? "left" : "right"]: -4,
width: 8,
height: "100%",
cursor: "col-resize",
background: "transparent",
},

// Top nav
topNav: {
  // fixed → 일반 레이아웃 안에 포함되도록 변경
  position: "relative",
  // 양 옆 여백 없애고 화면 끝까지
  left: 0,
  right: 0,
  height: TOP_H,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "10px 0",
  background: "#ffffffcc",
  backdropFilter: "blur(8px)",
  borderBottom: "1px solid rgba(2,6,23,0.06)",
  // 항상 맨 위에 있을 필요 없으니까 zIndex 제거
},




// Main Content Style
contentWrap: {
  // 원래: paddingTop: TOP_H + 16,
  paddingTop: 24,   // 적당히 위에 여백만 조금
  transition: "transform .15s ease",
},



// Profile Icon and Popup Style
profileIcon: {
width: 36,
height: 36,
borderRadius: "50%",
display: "grid",
placeItems: "center",
background: "#101f3e",
color: "#fff",
fontSize: 18,
cursor: "pointer",
},
popupOverlay: {
position: "fixed",
top: 0,
left: 0,
width: "100vw",
height: "100vh",
backgroundColor: "rgba(0, 0, 0, 0.3)", // Slight shadow background
display: "flex",
justifyContent: "center",
alignItems: "center",
zIndex: 1000,
},
popup: {
backgroundColor: "#fff",
padding: 20,
width: "80%",
maxWidth: "600px",
borderRadius: 8,
boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
},
popupHeader: {
display: "flex",
justifyContent: "space-between",
alignItems: "center",
fontSize: 18,
fontWeight: 700,
marginBottom: 10,
},
popupCloseBtn: {
cursor: "pointer",
fontSize: 20,
fontWeight: 700,
},
popupBody: {
fontSize: 14,
marginBottom: 20,
},
popupFooter: {
display: "flex",
justifyContent: "space-between",
},
footerBtn: {
padding: "8px 16px",
borderRadius: 8,
cursor: "pointer",
border: "1px solid #e5e7eb",
},

// 브랜드/버튼
q: {
  width: 36,
  height: 36,
  borderRadius: 10,
  display: "grid",
  placeItems: "center",
  background: "#ffffff",         // 필요하면 투명으로: "transparent"
  boxShadow: "0 4px 10px rgba(2,6,23,0.08)",
  padding: 4,                    // 로고가 너무 꽉 차 보이면 여백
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

refresh: {
border: "1px solid #e2e8f0",
background: "#fff",
padding: "4px 8px",
borderRadius: 999,
cursor: "pointer",
fontSize: 12,
},
logout: {
border: "1px solid #e2e8f0",
background: "#fff",
padding: "6px 10px",
borderRadius: 8,
cursor: "pointer",
fontWeight: 700,
fontSize: 13,
},
// 공통 카드/텍스트 (여백 & 타이포 튜닝)
smallMuted: { fontSize: 12, color: "#64748b" },
card: {
background: "#fff",
border: "1px solid rgba(2,6,23,0.06)",
borderRadius: 16,
boxShadow: "0 12px 32px rgba(2,6,23,0.08)",
padding: 16,
marginBottom: 18, // 섹션 간 간격
},
cardTitle: {
fontSize: 13, // 소폭 축소
fontWeight: 800,
color: "#101f3e",
marginBottom: 12,
lineHeight: 1.25,
},
list: { display: "grid", gap: 12 }, // 내부 항목 간격
pill: (color) => ({
  fontSize: 11,
  padding: "3px 8px",
  borderRadius: 999,
  color: "#101f3e",
  // ⬇️ 배경색 수정 (기존 "##f7fbff" 오타도 같이 해결)
  background: "#f1f5f9",
  fontWeight: 600,
  border: "1px solid #e2e8f0",
  whiteSpace: "nowrap",
}),

// 홈 상단 검색바
searchRow: {
display: "flex",
gap: 8,
alignItems: "center",
marginBottom: 18,
},
searchInput: {
flex: 1,
height: 44,
borderRadius: 12,
border: "1px solid #e2e8f0",
padding: "0 14px",
outline: "none",
fontSize: 14,
background: "#fff",
},
addBtn: {
  height: 44,
  padding: "0 12px",
  borderRadius: 12,
  border: "1px solid #bfdbfe",   // ← 테두리색 변경
  background: "#eff6ff",         // ← 배경색 변경
  color: "#1e3a8a",              // 파란 계열 글자색 (Tailwind blue-800)
  fontWeight: 700,
  cursor: "pointer",
},

// 테이블
table: {
width: "100%",
borderCollapse: "separate",
borderSpacing: 0,
fontSize: 14,
},
th: {
textAlign: "left",
padding: "10px 12px",
color: "#475569",
borderBottom: "1px solid #e2e8f0",
fontSize: 12,
},
td: {
  padding: "10px 12px",
  borderBottom: "1px solid #e2e8f0",   // 선 또렷하게
  lineHeight: 1.6,
},

thesisHeader: {
display: "flex",
alignItems: "center",
justifyContent: "space-between",
margin: "10px 0 6px",
position: "relative",
},
pillToggle: (active) => ({
padding: "6px 10px",
borderRadius: 999,
border: "1px solid #e2e8f0",
background: active ? "#101f3e" : "#fff",
color: active ? "#fff" : "#101f3e",
fontSize: 12,
fontWeight: 700,
cursor: "pointer",
}),
divider: {
height: 2,
background:
"linear-gradient(to right, rgba(148,163,184,0.25), rgba(148,163,184,0))",
margin: "20px 0 14px",
borderRadius: 999,
},
// Chat/Preview
coCard: {
border: "1px solid rgba(2,6,23,0.06)",
background: "#fff",
borderRadius: 12,
boxShadow: "0 6px 16px rgba(2,6,23,0.06)",
padding: 12,
paddingRight: 44, // ✅ 케밥 버튼 자리 확보(겹침 방지)
width: "100%",
maxWidth: "100%",
boxSizing: "border-box",
position: "relative",
},
previewCard: {
  border: "1px solid #e8edf3",
  background: "#f7fbff",
  borderRadius: 14,
  padding: 14,
  width: "100%",
  maxWidth: "100%",
  boxSizing: "border-box",
  display: "grid",
  gap: 10,
  position: "relative",
  transition: "transform .1s ease, box-shadow .1s ease",  // ✅ 추가
},

kebabBtn: {
position: "absolute",
top: 8,
right: 8,
width: 28,
height: 28,
borderRadius: 8,
border: "1px solid #e5e7eb",
background: "#fff",
cursor: "pointer",
display: "grid",
placeItems: "center",
},
previewHeader: { fontWeight: 800, lineHeight: 1.25, marginBottom: 2 },
previewMeta: { fontSize: 12, color: "#64748b", lineHeight: 1.6, marginBottom: 2 }, // 간격 축소
previewSection: { display: "grid", gap: 4, lineHeight: 1.6 },
previewLabel: { fontSize: 11, color: "#64748b", fontWeight: 700, letterSpacing: 0.2 },
previewText: { fontSize: 13, color: "#334155", lineHeight: 1.7 },
previewCTA: {
marginTop: 4,
paddingTop: 10,
borderTop: "1px dashed #dbe3ee",
fontSize: 13,
color: "#101f3e",
fontWeight: 700,
},
/* ===== Global scope segmented control ===== */
segWrap: {
display: "flex",
gap: 8,
alignItems: "center",
flexWrap: "wrap",
margin: "8px 0 16px",
},
segBtn: (active) => ({
display: "inline-flex",
alignItems: "center",
gap: 8,
padding: "8px 14px",
borderRadius: 999,
border: "1px solid #e2e8f0",
background: active ? "#101f3e" : "#fff",
color: active ? "#fff" : "#101f3e",
fontSize: 13,
fontWeight: 800,
cursor: "pointer",
}),
segDot: (active) => ({
width: 20,
height: 20,
borderRadius: 999,
display: "grid",
placeItems: "center",
border: active ? "1px solid rgba(255,255,255,.35)" : "1px solid #e2e8f0",
background: active ? "rgba(255,255,255,.18)" : "#f1f5f9",
color: active ? "#fff" : "#475569",
fontSize: 12,
fontWeight: 800,
}),
// Explore / View Impact 링크
exploreLink: {
color: "#101f3e",
fontWeight: 700,
cursor: "pointer",
textDecoration: "underline",
fontSize: 13,
},
/* ===== Settings modal styles ===== */
settingsOverlay: {
  position: "fixed", inset: 0, background: "rgba(2,6,23,.45)",
  display: "flex", justifyContent: "center", alignItems: "center",
  zIndex: 1100
},
settingsModal: {
  width: "min(88vw, 760px)",
  height: "min(88vh, 760px)",            // ⬅️ 높이 고정해서 정사각형 느낌
  background: "#101f3e", color: "#e5e7eb",
  borderRadius: 16, boxShadow: "0 20px 60px rgba(2,6,23,.5)",
  display: "grid",
  gridTemplateColumns: "240px 1fr"       // 살짝 넓힌 사이드바
},

settingsSidebar: { padding: 16, borderRight: "1px solid rgba(148,163,184,.2)" },
settingsTab: (active)=>({
  width:"100%", textAlign:"left", padding:"10px 12px", borderRadius:10,
  fontWeight:800, fontSize:13, cursor:"pointer",
  background: active ? "rgba(148,163,184,.15)" : "transparent",
  color:"#e2e8f0", border:"1px solid rgba(148,163,184,.25)", marginBottom:8
}),
settingsBody: { padding: 16, overflow: "auto" },
settingsRow: { display:"grid", gridTemplateColumns:"220px 1fr", gap:16, alignItems:"center", marginBottom:12 },
settingsSelect: { height:36, borderRadius:8, border:"1px solid #334155", background:"#111827", color:"#e5e7eb", padding:"0 10px" },
settingsSwitchWrap:{ display:"flex", alignItems:"center", gap:8 },
settingsFooter:{ borderTop:"1px solid rgba(148,163,184,.2)", padding:12, display:"flex", justifyContent:"space-between" },
ghostBtn:{ border:"1px solid rgba(148,163,184,.3)", background:"transparent", color:"#e5e7eb", padding:"8px 12px", borderRadius:10, fontWeight:800, cursor:"pointer" },
primaryBtn:{ border:"1px solid #e5e7eb", background:"#e5e7eb", color:"#101f3e", padding:"8px 12px", borderRadius:10, fontWeight:800, cursor:"pointer" },


};



// ===================== Section 4: Sidebar / Chat Panel / TopNav / Main Layout =====================

  /* ===================== RENDER ===================== */
  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <aside style={styles.side} aria-label="Sidebar">
  {/* Home */}
  <div
    style={{
      ...styles.sideBtn,
      ...(pageView === "home" ? styles.sideBtnActive : null),
    }}
    title="Home"
    onClick={() => {
      setPageView("home");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }}
  >
    🏠
  </div>

  {/* Company */}
  <div
    style={{
      ...styles.sideBtn,
      ...((pageView === "company" || showPopup) ? styles.sideBtnActive : null),
    }}
    title="Company Profile"
    onClick={() => setShowPopup(true)}
  >
    👤
  </div>

  {/* Chat */}
  <div
    style={{
      ...styles.sideBtn,
      ...(chatOpen ? styles.sideBtnActive : null),
    }}
    title="Chat"
    onClick={toggleChat}
  >
    💬
  </div>

  {/* Research */}
  <div
    style={{
      ...styles.sideBtn,
      ...(pageView === "research" ? styles.sideBtnActive : null),
    }}
    title="Research"
    onClick={() => {
      setScope("Healthcare");
      setPageView("research");
    }}
  >
    📊
  </div>

  {/* Settings */}
  <div
    style={{
      ...styles.sideBtn,
      ...((pageView === "settings" || showSettings) ? styles.sideBtnActive : null),
    }}
    title="System settings"
    onClick={() => setShowSettings(true)}
  >
    ⚙️
  </div>

  {/* Dock toggle */}
  <div
    style={styles.sideBtn}
    title={`Move chat to ${sideOnRight ? "left" : "right"}`}
    onClick={() => setSideOnRight((v) => !v)}
  >
    ↔︎
  </div>
</aside>



            {/* Chat panel */}
            <section
  style={{
    ...styles.chatPane,
    transform: chatOpen
      ? "translateX(0)"
      : sideOnRight
        ? "translateX(100%)"
        : "translateX(-100%)",
    opacity: chatOpen ? 1 : 0,
    pointerEvents: chatOpen ? "auto" : "none",
  }}
  aria-label="Chat panel"
>

        <div style={styles.chatHeader}>
          <div style={styles.chatHeaderLeft}>
            {chatView === "thread" && (
              <button
                style={styles.chatCloseBtn}
                onClick={backToList}
                title="Back to list"
                aria-label="Back"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" fill="none" stroke="#101f3e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}
            <strong>{chatView === "thread" ? activeThesis : "Chat"}</strong>
          </div>

          {/* 👉 오른쪽 버튼 묶음 */}
          <div style={{ display: "flex", gap: 8 }}>
          {chatView === "thread" && (
  <button
    style={{
      ...styles.chatCloseBtn,
      fontSize: 12,
      background: "#eff6ff",          // ✅ 추가
      borderColor: "#bfdbfe",
    }}
    onClick={goToResults}
    title="Show Results"
    aria-label="Show Results"
  >
    Show Results
  </button>
)}

            <button
              style={styles.chatCloseBtn}
              onClick={closeChat}
              aria-label="Close chat"
            >
              x
            </button>
          </div>
        </div>


        {/* Drag handle */}
        <div
          style={styles.dragHandle}
          onMouseDown={onDragMouseDown}
          title="Drag to resize"
        />

        {/* Chat content */}
        {chatView === "list" ? (
          <div style={styles.chatScroll}>
            {/* Company overview */}
            <div style={styles.coCard}>
              <button
                style={styles.kebabBtn}
                aria-label="Open company menu"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPopup(true); // ✅ 기존 팝업 열기
                }}
              >
                ⋮
              </button>

              <div style={{ fontWeight: 800, marginBottom: 6 }}>
                Aurelius Partners · <span style={styles.smallMuted}>Private Equity (Boston, MA)</span> · <b>AUM $2B</b> · <b>12</b> active portfolio companies
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {[
                  "Strategy: Buy-and-Build (mid-market)",
                  "Sectors: Industrial Services, Healthcare Tech",
                  "Target: Founder-owned, $10–70M revenue",
                  "Focus: strong ops fundamentals",
                  "Signals: funding • leadership • hiring",
                ].map((t, i) => (
                  <span key={i} style={styles.pill("#ffffff")}>{t}</span>
                ))}
              </div>
            </div>

            {/* Thesis preview cards */}
            <PreviewCard
              styles={styles}
              title="Thesis 1: Healthcare"
              meta="Deal Thesis — Healthcare SaaS Enablement"
              deal="Digitizing the healthcare back office by acquiring mid-market SaaS providers focused on EMR/EHR integrations, billing, and scheduling."
              summary="Founder-owned targets, ARR $10–40M with 20%+ growth."
              last="We aligned on ARR $10–40M, 20%+ growth, founder-owned, synergy with HealthSync; watch Series B/C funding, CTO/COO hires, and 30% hiring growth."
              update="Spot: Three companies are flashing strong acquisition signals — CareLink • TitanFlow • AxisMotion."
              cta="Want a quick rationale by signal type?"
              onOpen={() => openThread("1: Healthcare")}
              onMenu={() => alert("Thesis 1 menu (Edit / Rename / Archive)")}
            />

            <PreviewCard
              styles={styles}
              title="Thesis 2: Industrial"
              meta="Deal Thesis — Industrial Aftermarket Automation"
              deal="Connecting fragmented aftermarket supply chains via automation and logistics software modernizing parts/service operations."
              summary="Export-driven opportunities; watch new plant openings, EU exports, and 15% YoY growth."
              last="Revenue $20–70M, EBITDA 12%+, founder-owned; synergy with Upfit Logistics."
              update="Pipeline updated — two firms improved readiness vs FlowProTech."
              cta="Compare trends vs peers?"
              onOpen={() => openThread("2: Industrial")}
              onMenu={() => alert("Thesis 2 menu (Edit / Rename / Archive)")}
            />

            <div
              style={{
                border: "2px dashed #e2e8f0",
                background: "#fff",
                borderRadius: 14,
                padding: 20,
                textAlign: "center",
                fontWeight: 800,
                color: "#101f3e",
                cursor: "pointer",
              }}
              onClick={() => alert("Start new project (coming soon)")}
            >
              + Start new project
            </div>
          </div>
        ) : (
          <>
            <div style={styles.chatScroll}>
              <div style={styles.msgWrap}>
                <div style={styles.aiBubble}>
                  <b>AI: </b>
                  <span style={{ fontSize: 13, color: "#334155", lineHeight: 1.45 }}>
                  {getThreadIntro()}
                  </span>
                </div>
              </div>
            </div>
            <div style={styles.chatFooter}>
               {/* 업로드: + 버튼 + 숨김 input */}
 <button
 style={styles.uploadBtn}
 title="Upload files or images"
 aria-label="Upload files or images"
 onClick={onPickFiles}
 >
 +
 </button>
 <input
 ref={fileInputRef}
 type="file"
 multiple
 accept="image/*,.pdf,.ppt,.pptx,.xls,.xlsx,.doc,.docx,.txt"
 style={{ display: "none" }}
 onChange={onFilesSelected}
 />

 <input
 placeholder={`Ask about ${activeThesis}...`}
 style={styles.chatInput}
 />
 <button style={styles.chatSend}>↑</button>
 {/* 선택된 파일 수 뱃지 */}
 {uploads.length > 0 && (
 <span style={styles.uploadBadge}>{uploads.length} file(s)</span>
 )}
            </div>
          </>
        )}
      </section>

      {/* Top Navigation */}
      <header
  style={styles.topNav}
  aria-label="Top Navigation"
>
  {/* nav 안쪽 컨테이너: 콘텐츠 최대 폭 맞추기 */}
  <div
    style={{
      width: "100%",
      maxWidth: CONTENT_MAX,
      margin: "0 auto",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      paddingInline: 24,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={styles.q}>
        <img
          src={LOGO_SRC}
          alt="Quizition AI"
          style={{ width: 22, height: 22, display: "block" }}
        />
      </div>
      <div>
        <div style={{ fontWeight: 800 }}>Quizition AI</div>
        <div style={{ fontSize: 12, color: "#64748b" }}>
          Signed in as <b>Jin Kim</b> · Aurelius Partners
        </div>
      </div>
    </div>

    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={styles.tag}>
        AI Profile Synced · Last update {formatRelative(lastUpdated)}
      </span>
      <button style={styles.refresh} onClick={refreshNow} title="Refresh now">
        ↻ Refresh
      </button>
      <button style={styles.logout} onClick={onLogout}>Log out</button>
    </div>
  </div>
</header>


    <main
      style={{
        ...styles.contentWrap,
        paddingLeft: padLeftBase,
        paddingRight: padRightBase,
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
        transform: `translateX(${contentOffset}px)`,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: CONTENT_MAX,
          margin: "0 auto",
        }}
      >
        {/* HOME / RESEARCH / SETTINGS / DETAIL 분기 그대로 */}

  {/* HOME */}
  {pageView === 'home' && (
    <div className="fade-slide-slow">
      {/* 기존 홈 콘텐츠: Search/SegTabs/Trends/Alerts/Updates 그대로 */}
      {/* --- Search bar --- */}
      <div style={styles.searchRow}>
        <input
          style={styles.searchInput}
          placeholder="Search companies to track (name, website, or ticker)…"
        />
        <button
  style={styles.addBtn}
  className="add-dashboard-btn"
  onClick={() => alert("Added to Dashboard tracking!")}
>
  Add to Dashboard
</button>

      </div>

      {/* --- Global scope segmented tabs --- */}
      <div style={styles.segWrap} role="tablist" aria-label="Dashboard scope">
        {HOME_TABS.map(tab => {
          const active = scope === tab;
          const count =
            tab === "All" ? companies.length :
            tab === "Healthcare" ? rowsHC.length : rowsIND.length;
          return (
            <button
              key={tab}
              role="tab"
              aria-selected={active}
              style={styles.segBtn(active)}
              onClick={() => setScope(tab)}
            >
              {tab}
              <span style={styles.segDot(active)}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* --- Current Trends --- */}
      <section style={styles.card} aria-labelledby="trends-title">
        <div id="trends-title" style={styles.cardTitle}>Current Trends</div>
        <div style={styles.list}>
        {trendsFiltered.map((t, i) => (
  <div
    key={i}
    style={{
      border: "1px solid #e2e8f0",
      borderRadius: 12,
      padding: 12,
      transition: "all .12s ease-out",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-2px)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
    }}
  >

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={styles.pill(t.color)}>{t.thesis}</span>
                  <Spark color={t.color} />
                </div>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={() => alert(`Open sector dashboard: ${t.thesis}`)}
                  style={styles.exploreLink}
                >
                  Explore more →
                </span>
              </div>
              <div style={{ marginTop: 8, color: "#101f3e", fontWeight: 700, lineHeight: 1.6 }}>{t.highlight}</div>
              <div style={{ marginTop: 6, fontSize: 13, color: "#475569", lineHeight: 1.7 }}>{t.insight}</div>
            </div>
          ))}
        </div>
      </section>

      {/* --- Smart Alerts --- */}
      <section style={styles.card} aria-labelledby="alerts-title">
        <div id="alerts-title" style={styles.cardTitle}>Smart Alerts</div>
        <div style={styles.list}>
          {alertsFiltered.map((a, i) => (
            <div
              key={i}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                padding: 12,
                transition: "transform .1s ease",
                lineHeight: 1.6,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 18 }}>{a.icon}</span>
                <span style={styles.pill(a.color)}>{a.type}</span>
                <span style={{ ...styles.smallMuted, marginLeft: 6 }}>Thesis: {a.thesis}</span>
                <span
                  onClick={() => alert(`Jump to AI Chat with context: ${a.text}`)}
                  style={{ ...styles.exploreLink, marginLeft: "auto" }}
                  role="button"
                >
                  View Impact →
                </span>
              </div>
              <div style={{ marginTop: 6, fontWeight: 700 }}>{a.text}</div>
              <div style={{ marginTop: 4, fontSize: 13, color: "#475569" }}>{a.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* --- Updates --- */}
      <section ref={companiesRef} style={styles.card} aria-labelledby="updates-title">
        <div
          id="updates-title"
          style={{
            ...styles.cardTitle,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <div>
            Updates on Your Watched Companies{" "}
            <span style={styles.smallMuted}>({trackedCount} Tracked)</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              style={styles.pillToggle(sortKey === "readiness")}
              onClick={() => setSortKey("readiness")}
            >
              Top Readiness
            </button>
            <button
              style={styles.pillToggle(sortKey === "confidence")}
              onClick={() => setSortKey("confidence")}
            >
              Top Confidence
            </button>
          </div>
        </div>

        {scope === "All" && (
  <>
    <div style={{ ...styles.thesisHeader, marginTop: 6 }}>
  <div style={{ fontWeight: 800 }}>
    Thesis 1: Healthcare{" "}
    <span style={styles.smallMuted}>Top 3 highlighted</span>
  </div>
</div>

    <UpdatesTable
      rows={rowsHC}
      highlightSet={top3HC}
      activityDetails={activityDetails}
      onViewCompany={openCompanyDetail}
    />

    <div style={styles.divider} />

    <div style={{ ...styles.thesisHeader, marginTop: 6 }}>
  <div style={{ fontWeight: 800 }}>
    Thesis 2: Industrial{" "}
    <span style={styles.smallMuted}>Top 3 highlighted</span>
  </div>
</div>

    <UpdatesTable
      rows={rowsIND}
      highlightSet={top3IND}
      activityDetails={activityDetails}
      onViewCompany={openCompanyDetail}
    />

    {/* ⬇ 여기 공통 텍스트 한 줄만 추가 */}
    <div
  style={{
    marginTop: 14,   // 👈 8 → 14로 증가
    fontSize: 12,
    color: "#64748b",
  }}
>
  Top 3 companies in each thesis are highlighted based on{" "}
  {sortKey === "readiness"
    ? "readiness score changes."
    : "confidence score changes."}
</div>

  </>
)}


{scope === "Healthcare" && (
  <>
    <div style={styles.thesisHeader}>
      <div style={{ fontWeight: 800 }}>Thesis 1: Healthcare</div>
    </div>
    <UpdatesTable
      rows={rowsHC}
      highlightSet={top3HC}
      activityDetails={activityDetails}
      onViewCompany={openCompanyDetail}
    />
  </>
)}



        {scope === "Industrial" && (
          <>
            <div style={styles.thesisHeader}>
              <div style={{ fontWeight: 800 }}>Thesis 2: Industrial</div>
            </div>
            <UpdatesTable
  rows={rowsIND}
  highlightSet={top3IND}
  activityDetails={activityDetails}
  onViewCompany={openCompanyDetail}
/>

          </>
        )}
      </section>
    </div>
  )}

{/* RESEARCH */}
{pageView === 'research' && (
  <section className="fade-slide-slow" style={styles.card}>
    {/* ---- Scope Tabs (numbers removed) ---- */}
<div style={styles.segWrap} role="tablist" aria-label="Research scope">
  {RESEARCH_TABS.map(tab => {
    const active = scope === tab;
    return (
      <button
        key={tab}
        role="tab"
        aria-selected={active}
        style={styles.segBtn(active)}
        onClick={() => setScope(tab)}
      >
        {tab}
      </button>
    );
  })}
</div>



        {/* ---- Conditional rendering by tab ---- */}
        {scope === "Healthcare" && (
      <>
        {/* 1) Thesis Summary */}
        <div style={{ ...styles.cardTitle, marginBottom: 8 }}>
          💡 Deal Thesis 1 — Healthcare SaaS Enablement
        </div>
        <p style={{ color: '#475569', lineHeight: 1.6, fontSize: 14, marginBottom: 14 }}>
          Digitizing the back office of healthcare by acquiring mid-market SaaS providers
          focused on EMR/EHR integration, billing, or scheduling tools.
        </p>

        {/* Criteria grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 12, marginBottom: 12,
        }}>
          {[
            ['ARR Range', '$10–40M'],
            ['Growth Rate', '20%+'],
            ['Structure', 'Founder-owned'],
            ['Synergy With', 'HealthSync'],
          ].map(([label, value]) => (
            <div key={label} style={{ background: '#f3f6f9', border: '1px solid #e5e7eb', borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700, marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#101f3e' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Key signals */}
        <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginTop: 4, marginBottom: 6 }}>
          Key Signals of Interest
        </div>
        <div>
          {[
            '💰 Series B/C funding events',
            '👔 New CTO/COO appointments',
            '👷 30% hiring growth (6 months)',
          ].map((t, i) => (
            <span key={i} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 10px', background: '#ecfdf5', color: '#065f46',
              border: '1px solid #a7f3d0', borderRadius: 8, fontSize: 12,
              fontWeight: 700, marginRight: 6, marginBottom: 6,
            }}>
              {t}
            </span>
          ))}
        </div>

        {/* 2) Market Signal Analysis */}
        <div style={{ ...styles.card, marginTop: 14, background: "#fbfcfd" }}>
          <div style={styles.cardTitle}>🔍 Market Signal Analysis</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={{ ...styles.th, borderBottom: '2px solid #e5e7eb' }}>Signal Type</th>
                  <th style={{ ...styles.th, borderBottom: '2px solid #e5e7eb' }}>Description</th>
                  <th style={{ ...styles.th, borderBottom: '2px solid #e5e7eb' }}>Companies Detected</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Funding Events', '18 Series B/C deals in past 6 months', 'CareLink, MedFlow, Pulseware'],
                  ['Leadership Changes', '7 new CTO/COO appointments', 'MediRoute, Clinovate'],
                  ['Hiring Spikes', '9 companies >25% headcount growth', 'CareLink, EvolveHealth'],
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
        <div style={{ ...styles.card, marginTop: 14 }}>
          <div style={styles.cardTitle}>🎯 AI-Recommended Companies</div>

          {[
            {
              rank: 1, name: 'CareLink Systems',
              meta: 'Founded: 2016 | 180 employees | Chicago, IL',
              readiness: '87%', confidence: '91%',
              tags: ['Series B ($18M)', '+35% hiring', 'New CTO (Q2 2025)'],
              why: "Offers EMR interoperability tools that complement HealthSync's data platform; strong growth momentum in hospital SaaS adoption.",
              future: "Integration could expand HealthSync's hospital network coverage by ~40% and unlock data sharing capabilities between client systems.",
            },
            {
              rank: 2, name: 'MediRoute Analytics',
              meta: 'Founded: 2018 | 95 employees | Boston, MA',
              readiness: '84%', confidence: '88%',
              tags: ['28% headcount growth', '3 hospital pilots', '$12M Series B'],
              why: 'Specializes in hospital logistics and patient flow software — a natural adjacency to HealthSync\'s operational analytics tools.',
              future: 'Potential to merge logistics data and clinical scheduling modules into one unified SaaS, improving hospital efficiency by 20%.',
            },
            {
              rank: 3, name: 'HealthSync Data',
              meta: 'Founded: 2015 | 150 employees | Austin, TX',
              readiness: '81%', confidence: '85%',
              tags: ['18% YoY ARR growth', 'Midwest presence', 'AI analytics module'],
              why: "Direct product overlap with HealthSync's existing SaaS suite; predictive analytics creates deep synergy.",
              future: 'Integration could enable real-time performance dashboards across multiple HealthSync partner hospitals.',
            },
            {
              rank: 4, name: 'DocuMed Flow',
              meta: 'Founded: 2017 | 80 employees | Raleigh, NC',
              readiness: '79%', confidence: '82%',
              tags: ['22% ARR growth', '4 regional networks', '$10M contracts'],
              why: "Offers document workflow automation for hospitals, aligning with HealthSync's digitization strategy.",
              future: 'Immediate efficiency boost — potential to reduce administrative workload by 25% after system integration.',
            },
            {
              rank: 5, name: 'Pulseware AI',
              meta: 'Founded: 2019 | 60 employees | San Diego, CA',
              readiness: '78%', confidence: '80%',
              tags: ['$9M Series A', '3 compliance pilots', '31% job growth'],
              why: "Clinical compliance automation SaaS complements HealthSync's data management suite.",
              future: 'Post-acquisition integration could create a compliance-ready SaaS bundle, reducing onboarding time for healthcare clients by 30%.',
            },
          ].map((c) => (
            <div
              key={c.name}
              style={{
                padding: 16,
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                background: '#fbfcfd',
                marginBottom: 12,
                cursor: "pointer",
                transition: "all .12s ease-out",
              }}
              onClick={() => openCompanyDetail(c.name)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                <div style={{ fontWeight: 800, color: '#101f3e', marginBottom: 6 }}>
                    {c.rank}. {c.name}
                  </div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{c.meta}</div>
                </div>
                <div style={{ display: 'flex', gap: 12, fontWeight: 700 }}>
                  <span style={{ color: '#059669' }}>Readiness: {c.readiness}</span>
                  <span style={{ color: '#2563eb' }}>Confidence: {c.confidence}</span>
                </div>
              </div>

              <div style={{ marginBottom: 10 }}>
  {c.tags.map((t) => (
    <span
      key={t}
      style={{ ...styles.tag, marginBottom: 6, marginRight: 6 }}
    >
      {t}
    </span>
  ))}
</div>


              <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, marginBottom: 6 }}>
                <b>Why Match:</b> {c.why}
              </div>
              <div style={{ fontSize: 13, color: '#059669', lineHeight: 1.6 }}>
                <b>Future Implication:</b> {c.future}
              </div>
            </div>
          ))}
        </div>

        {/* 4) Summary Statistics */}
        <div style={{ ...styles.card, marginTop: 14 }}>
          <div style={styles.cardTitle}>📊 Summary Statistics</div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 12,
          }}>
            {[
              ['Total Companies Screened', '247'],
              ['Companies Matched Criteria', '34'],
              ['Top Tier (80%+ scores)', '5'],
              ['Average Confidence', '85.2%'],
            ].map(([label, value]) => (
              <div key={label} style={{ background: '#f3f6f9', border: '1px solid #e5e7eb', borderRadius: 10, padding: 12 }}>
                <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700, marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#101f3e' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </>
    )}



    {scope === "Industrial" && (
      <>
        {/* 1) Thesis Summary */}
        <div style={{ ...styles.cardTitle, marginBottom: 8 }}>
          ⚙️ Deal Thesis 2 — Industrial Aftermarket Automation
        </div>
        <p style={{ color: '#475569', lineHeight: 1.6, fontSize: 14, marginBottom: 14 }}>
          Connecting the fragmented supply chain by acquiring industrial automation and logistics software
          companies that modernize aftermarket parts and service operations.
        </p>

        {/* Criteria grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 12, marginBottom: 12,
        }}>
          {[
            ['Revenue Range', '$20–70M'],
            ['EBITDA', '≥12%'],
            ['Structure', 'Founder-owned, export-driven'],
            ['Synergy With', 'Upfit Logistics'],
          ].map(([label, value]) => (
            <div key={label} style={{ background: '#f3f6f9', border: '1px solid #e5e7eb', borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700, marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#101f3e' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Key signals */}
        <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginTop: 4, marginBottom: 6 }}>
          Key Signals of Interest
        </div>
        <div>
          {[
            '🏭 New plant openings or expansions',
            '🚢 European/APAC export activity',
            '📈 15% YoY revenue growth',
            '👔 New COOs/VPs of Operations',
          ].map((t, i) => (
            <span key={i} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 10px', background: '#eff6ff', color: '#1e40af',
              border: '1px solid #bfdbfe', borderRadius: 8, fontSize: 12,
              fontWeight: 700, marginRight: 6, marginBottom: 6,
            }}>
              {t}
            </span>
          ))}
        </div>

        {/* 2) Market Signal Analysis */}
        <div style={{ ...styles.card, marginTop: 14, background: "#fbfcfd" }}>
          <div style={styles.cardTitle}>🔍 Market Signal Analysis</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={{ ...styles.th, borderBottom: '2px solid #e5e7eb' }}>Signal Type</th>
                  <th style={{ ...styles.th, borderBottom: '2px solid #e5e7eb' }}>Description</th>
                  <th style={{ ...styles.th, borderBottom: '2px solid #e5e7eb' }}>Companies Detected</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Plant Expansion', '11 new factories in past 6 months', 'TitanFlow, AxisMotion'],
                  ['Export Activity', '8 firms entered EU/APAC markets', 'FlowProTech, InnoGear'],
                  ['Leadership Change', '5 new COOs/VPs of Ops', 'MechaSync, RailNex'],
                  ['Hiring Growth', '10 firms +20% engineers YoY', 'TitanFlow, Partify'],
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
        <div style={{ ...styles.card, marginTop: 14 }}>
          <div style={styles.cardTitle}>🎯 AI-Recommended Companies</div>

          {[
  {
    rank: 1,
    name: "TitanFlow Automation",
    meta: "Founded: 2012 | 240 employees | Fort Wayne, IN",
    readiness: "89%",
    confidence: "93%",
    tags: ["New factory (Q1 2025)", "+35% hiring", "Midwest logistics partner"],
    why: "New Indiana plant and automation stack line up with Upfit's supply chain optimization.",
    future: "15-20% cost reduction via predictive maintenance and automated tracking after integration.",
  },
  {
    rank: 2,
    name: "MechaSync Industries",
    meta: "Founded: 2014 | 190 employees | Dallas, TX",
    readiness: "85%",
    confidence: "88%",
    tags: ["COO transition", "+22% hiring", "AI analytics launch"],
    why: "Industrial IoT monitoring platform overlaps with Upfit's data driven logistics model.",
    future: "Could boost monitored equipment uptime by around 25 percent across factories.",
  },
  {
    rank: 3,
    name: "FlowProTech",
    meta: "Founded: 2013 | 120 employees | Cleveland, OH",
    readiness: "83%",
    confidence: "87%",
    tags: ["EU expansion (DE/NL)", "19% YoY revenue", "Automotive OEMs"],
    why: "Logistics automation already embedded with auto OEMs, same customer base as Upfit.",
    future: "Joint EU go to market could expand Upfit's international footprint by about 30 percent.",
  },
  {
    rank: 4,
    name: "AxisMotion Systems",
    meta: "Founded: 2011 | 210 employees | Detroit, MI",
    readiness: "81%",
    confidence: "85%",
    tags: ["15M plant renovation", "New robotics line", "+27% Midwest hiring"],
    why: "OEM component automation network supports Upfit's manufacturing integration roadmap.",
    future: "Pulls forward robotics deployment by roughly 1 year and adds about 18 percent throughput potential.",
  },
  {
    rank: 5,
    name: "Partify Solutions",
    meta: "Founded: 2019 | 75 employees | Minneapolis, MN",
    readiness: "78%",
    confidence: "83%",
    tags: ["+32% engineering growth", "Canada SaaS expansion", "New API integration"],
    why: "Aftermarket parts logistics SaaS fits Upfit's customer base and cross border operations.",
    future: "May reduce inventory turnover time by about 22 percent through more streamlined cross border tracking.",
  },
].map((c) => (
  <div
    key={c.name}
    style={{
      border: "1px solid #e2e8f0",
      borderRadius: 12,
      padding: 12,
      marginBottom: 12,
      background: "#fbfcfd",
      cursor: "pointer",
      transition: "all .12s ease-out",
    }}
    onClick={() => openCompanyDetail(c.name)}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-2px)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0)";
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
        <div style={{ fontSize: 13, color: "#64748b" }}>{c.meta}</div>
      </div>
      <div style={{ display: "flex", gap: 12, fontWeight: 700 }}>
        <span style={{ color: "#059669" }}>Readiness: {c.readiness}</span>
        <span style={{ color: "#2563eb" }}>Confidence: {c.confidence}</span>
      </div>
    </div>

    <div style={{ marginBottom: 10 }}>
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
        <div style={{ ...styles.card, marginTop: 14 }}>
          <div style={styles.cardTitle}>📊 Summary Statistics</div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 12,
          }}>
            {[
              ['Total Companies Screened', '212'],
              ['Companies Matched Criteria', '31'],
              ['Top Tier (80%+ scores)', '5'],
              ['Average Confidence', '84.9%'],
            ].map(([label, value]) => (
              <div key={label} style={{ background: '#f3f6f9', border: '1px solid #e5e7eb', borderRadius: 10, padding: 12 }}>
                <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700, marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#101f3e' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </>
    )}
    </section>
  )}

{/* SETTINGS (Full Page Placeholder) */}
{pageView === 'settings' && (
  <>
    {/* ← Back to Dashboard: 상단 글로벌 네비와 콘텐츠 사이 */}
    <div style={{
 margin: "12px 0",
 display:"flex",
 justifyContent:"flex-end" // ➜ 오른쪽 끝으로
 }}>
 <button
 style={{
 ...styles.footerBtn,
 background:"#ffffff", // ➜ 밝은 톤
 color:"#101f3e",
 borderColor:"#e2e8f0"
 }}
        onClick={()=>setPageView('home')}
      >
        ← Back to Dashboard
      </button>
    </div>

    <section style={{ display:"grid", gridTemplateColumns:"260px 1fr", gap:12, minHeight: 520 }}>
      {/* Left: nav */}
      <aside
        style={{
          background:"#fff", border:"1px solid rgba(2,6,23,0.06)", borderRadius:16, padding:12,
          height:"fit-content", position:"sticky", top: styles.topNav.height
        }}
      >
        <div style={{fontWeight:800, marginBottom:8}}>Settings</div>
        <div style={{ display:"grid", gap:8 }}>
          {SETTINGS_TABS.map(t=>(
            <button
              key={t}
              onClick={()=>setSettingsTab(t)}
              style={{
                textAlign:"left", padding:"10px 12px", borderRadius:10, cursor:"pointer",
                fontWeight:800, fontSize:13,
                border: "1px solid #e2e8f0",
                background: settingsTab===t ? "#101f3e" : "#fff",
                color: settingsTab===t ? "#fff" : "#101f3e"
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </aside>

      {/* Right: content */}
      <div style={{ display:"grid", alignContent:"start", gap:12 }}>
        {/* 상단 바: 탭 제목만 (Open quick settings 제거) */}
        <div style={{
          display:"flex", justifyContent:"space-between", alignItems:"center",
          background:"#fff", border:"1px solid rgba(2,6,23,0.06)", borderRadius:16, padding:"12px 16px"
        }}>
          <div style={{fontWeight:800}}>{settingsTab}</div>
          {/* 우측 액션 없음 */}
        </div>

        {/* 실제 컨텐츠 카드들 */}
<div style={{ display:"grid", gap:12 }}>
  {/* General */}
  {settingsTab==="General" && (
    <div style={styles.card}>
              <div style={styles.cardTitle}>General</div>
              <div style={{ display:"grid", gap:12 }}>
                <label style={styles.settingsRow}>
                  <span>Appearance</span>
                  <select
                    value={settings.appearance}
                    onChange={(e)=>updateSettings({appearance:e.target.value})}
                    style={styles.settingsSelect}
                  >
                    <option>Light</option><option>Dark</option><option>Auto</option>
                  </select>
                </label>
                <label style={styles.settingsRow}>
                  <span>Accent color</span>
                  <select
                    value={settings.accent}
                    onChange={(e)=>updateSettings({accent:e.target.value})}
                    style={styles.settingsSelect}
                  >
                    <option>Blue</option><option>Pink</option><option>Green</option><option>Slate</option>
                  </select>
                </label>
                <label style={styles.settingsRow}>
                  <span>Language</span>
                  <select
                    value={settings.lang}
                    onChange={(e)=>updateSettings({lang:e.target.value})}
                    style={styles.settingsSelect}
                  >
                    <option>Auto-detect</option><option>English</option><option>Korean</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {/* Notifications */}
  {settingsTab==="Notifications" && (
    <div style={styles.card}>
              <div style={styles.cardTitle}>Notifications</div>
              <div style={{ display:"grid", gap:12 }}>
                <label style={styles.settingsRow}>
                  <span>Push</span>
                  <label style={styles.settingsSwitchWrap}>
                    <input
                      type="checkbox"
                      checked={!!settings.push}
                      onChange={(e)=>updateSettings({push:e.target.checked})}
                    />
                    <span>Enable push notifications</span>
                  </label>
                </label>
                <label style={styles.settingsRow}>
                  <span>Email</span>
                  <label style={styles.settingsSwitchWrap}>
                    <input
                      type="checkbox"
                      checked={!!settings.email}
                      onChange={(e)=>updateSettings({email:e.target.checked})}
                    />
                    <span>Send daily summary email</span>
                  </label>
                </label>
              </div>
            </div>
          )}

          {/* 나머지 탭들 ― 각각 독립 조건 */}
  {settingsTab==="Personalization" && (
    <div style={styles.card}>
      <div style={styles.cardTitle}>Personalization</div>
      <p style={{ color:"#475569", fontSize:13 }}>Theme & tone presets (coming soon).</p>
    </div>
  )}
        {settingsTab==="Integrations" && (
          <>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Apps & Connectors</div>
              <div style={{ display:"grid", gap:10 }}>
                {["Slack","Google Drive","Notion","Gmail"].map(app=>(
                  <div key={app} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", border:"1px solid #e2e8f0", borderRadius:12, padding:12 }}>
                    <div style={{fontWeight:700}}>{app}</div>
                    <div style={{ display:"flex", gap:8 }}>
                      <button style={styles.footerBtn} onClick={()=>alert(`Connect ${app}`)}>Connect</button>
                      <button style={styles.footerBtn} onClick={()=>alert(`Test ${app}`)}>Test</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Webhooks (coming soon)</div>
              <p style={{ color:"#475569", fontSize:13 }}>Receive event callbacks for alerts, pipelines, and audits.</p>
            </div>
          </>
        )}

        {settingsTab==="Security & Audit" && (
          <>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Security</div>
              <div style={{ display:"grid", gap:10 }}>
                <label style={{ display:"grid", gridTemplateColumns:"220px 1fr", alignItems:"center" }}>
                  <span>MFA enforcement</span>
                  <input type="checkbox" onChange={()=>alert("Toggle MFA")} />
                </label>
                <label style={{ display:"grid", gridTemplateColumns:"220px 1fr", alignItems:"center" }}>
                  <span>Session timeout (minutes)</span>
                  <input style={styles.searchInput} defaultValue="30" />
                </label>
              </div>
            </div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Audit Logs</div>
              <p style={{ color:"#475569", fontSize:13 }}>Export CSV / Stream to SIEM (coming soon).</p>
              <button style={styles.footerBtn} onClick={()=>alert("Export CSV")}>Export CSV</button>
            </div>
          </>
        )}

        {settingsTab==="Data controls" && (
          <>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Retention</div>
              <label style={{ display:"grid", gridTemplateColumns:"220px 1fr", alignItems:"center" }}>
                <span>Message retention (days)</span>
                <input style={styles.searchInput} defaultValue="90" />
              </label>
            </div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>PII Redaction (beta)</div>
              <p style={{ color:"#475569", fontSize:13 }}>Mask emails, phone numbers, IDs in logs and exports.</p>
              <button style={styles.footerBtn} onClick={()=>alert("Enable redaction")}>Enable</button>
            </div>
          </>
        )}

        {settingsTab==="Billing" && (
          <>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Plan</div>
              <p style={{ color:"#475569", fontSize:13 }}>Current: Team (5 seats). Renewal: 2025-12-31</p>
              <div style={{ display:"flex", gap:8 }}>
                <button style={styles.footerBtn} onClick={()=>alert("Manage seats")}>Manage seats</button>
                <button style={styles.footerBtn} onClick={()=>alert("Change plan")}>Change plan</button>
              </div>
            </div>
            <div style={styles.card}>
              <div style={styles.cardTitle}>Invoices</div>
              <p style={{ color:"#475569", fontSize:13 }}>Download recent invoices (coming soon)</p>
            </div>
         </>
        )}
      </div>
    </div>
  </section>
 </>   
)}






  {/* COMPANY */}
  {pageView === 'company' && (
    <section style={styles.card}>
      <div style={styles.cardTitle}>Company Profile & Settings</div>
      <div style={{ display: "grid", gap: 14 }}>
        <label>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Company Name</div>
          <input style={styles.searchInput} defaultValue="Aurelius Partners" />
        </label>
        <label>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>AUM</div>
          <input style={styles.searchInput} defaultValue="$2B" />
        </label>
        <label>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Primary Sectors</div>
          <input style={styles.searchInput} defaultValue="Industrial Services, Healthcare Tech" />
        </label>
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button
            style={{ ...styles.footerBtn, background: "#101f3e", color: "#fff", borderColor: "#101f3e" }}
            onClick={() => alert("Saved")}
          >
            Save
          </button>
          <button style={styles.footerBtn} onClick={() => setPageView('home')}>Back to Home</button>
        </div>
      </div>
    </section>
  )}

{/* DETAIL */}
{pageView === 'detail' && (
  <div className={backing ? "slide-out-to-right" : "fade-slide-slow"}>
    <CompanyDetail
      company={selectedCompany}
      onBack={() => {
        setBacking(true);               // 1) 먼저 슬라이드 아웃
        setTimeout(() => {              // 2) 애니메이션 끝나면 복귀
          const target = lastListKey || 'research';
          setPageView(target);
          if (target === 'research') setScope('Healthcare');
          setBacking(false);
          requestAnimationFrame(() => {
            const y = scrollMemo[target] || 0;
            window.scrollTo({ top: y, behavior: 'auto' });
          });
        }, 220); // CSS duration과 동일
      }}
    />
  </div>
)}


        {/* >>>>>>>>>>> detail 분기 끝 <<<<<<<<<<< */}

  {/* POPUP: 어느 화면이든 */}
{showPopup && (
  <div style={styles.popupOverlay} role="dialog" aria-modal="true" onClick={() => setShowPopup(false)}>
      <div style={styles.popup} onClick={(e) => e.stopPropagation()}>
        <div style={styles.popupHeader}>
          <span>Company Overview</span>
          <span
            style={{ ...styles.footerBtn, border: "none", background: "transparent" }}
            onClick={() => setShowPopup(false)}
            aria-label="Close"
          >✕</span>
        </div>
        <div style={styles.popupBody}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>
            Aurelius Partners · <span style={styles.smallMuted}>Private Equity (Boston, MA)</span> · <b>AUM $2B</b> · <b>12</b> active portfolio companies
          </div>
          <ul style={{ margin: 0, paddingLeft: 16, lineHeight: 1.7 }}>
            <li>Strategy: Buy-and-Build (mid-market)</li>
            <li>Sectors: Industrial Services, Healthcare Tech</li>
            <li>Target: Founder-owned, $10–70M revenue</li>
            <li>Focus: strong ops fundamentals</li>
          </ul>
        </div>
        <div style={styles.popupFooter}>
  <div /> {/* left spacer */}
  <button
    style={{ ...styles.footerBtn, background: "#101f3e", color: "#fff", borderColor: "#101f3e" }}
    onClick={() => { setShowPopup(false); setPageView('company'); }}
  >
    Edit
  </button>
</div>

      </div>
    </div>
  )}
</div>
</main>

{showSettings && (
  <SettingsModal
    styles={styles}
    onClose={() => setShowSettings(false)}
    onOpenFull={() => { setShowSettings(false); setPageView('settings'); }}
    settings={settings}
    updateSettings={updateSettings}
    resetSettings={resetSettings}
  />
)}



      {/* keyframes (남겨둠: 현재 애니메이션 사용 안함) */}
      <style>{`
  /* Top 3 highlight rows: soft blue pulse */
  @keyframes rowPulse {
    0% {
      background-color: #f8fbff;
      box-shadow:
        0 0 0 0 rgba(191, 219, 254, 0);
    }
    45% {
      background-color: #eff6ff;
      box-shadow:
        0 0 0 6px rgba(191, 219, 254, 0.9);
    }
    100% {
      background-color: #f8fbff;
      box-shadow:
        0 0 0 0 rgba(191, 219, 254, 0);
    }
  }
  .add-dashboard-btn:hover {
    background: #dbeafe;    /* #eff6ff 보다 살짝 진한 하이라이트 */
    border-color: #93c5fd; /* 더 진한 파란 테두리 */
  }
  .top-highlight-row {
    position: relative;
    border-radius: 8px;
    animation: rowPulse 1.9s ease-out infinite;
  }
`}</style>

    </div>
  );
} // <<< DO NOT REMOVE (컴포넌트 닫기)

// ==================== Section 5: UpdatesTable Component ====================

function UpdatesTable({ rows, highlightSet, activityDetails, onViewCompany }) {

  // 펼침 상태 (회사 이름 클릭)
  const [open, setOpen] = useState(() => new Set());

  const th = {
    textAlign: "left",
    padding: "10px 12px",
    color: "#475569",
    borderBottom: "1px solid #e2e8f0",
    fontSize: 12,
  };
  const td = {
    padding: "10px 12px",
    borderBottom: "1px solid #e2e8f0",
    fontSize: 14,
  };

  const baseRowStyle = {
    transition: "all .12s ease-out",
  };

  const toggle = (name) => {
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(name)) n.delete(name);
      else n.add(name);
      return n;
    });
  };

  return (
    <div style={{ overflowX: "auto", marginTop: 6 }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "separate",
          borderSpacing: 0,
        }}
      >
        <thead>
          <tr>
            <th style={th}>Company</th>
            <th style={th}>Latest Activity</th>
            <th style={th}>Readiness</th>
            <th style={th}>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => {
            const isTop = highlightSet.has(c.name);
            const rowStyle = {
              ...baseRowStyle,
              ...(isTop ? { background: "rgb(239, 247, 255)" } : null),
            };

            const expanded = open.has(c.name);

            return (
              <React.Fragment key={c.name}>
                {/* ===== 메인 행 ===== */}
                <tr
                  className={isTop ? "top-highlight-row" : undefined}
                  style={rowStyle}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <td
                    style={{
                      ...td,
                      fontWeight: 700,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                    onClick={() => toggle(c.name)}
                  >
                    {c.name}
                  </td>

                  <td style={{ ...td, lineHeight: 1.6 }}>{c.activity}</td>
                  <td style={td}>
                    <b style={{ color: "#059669" }}>
                      {deltaLabel("Readiness", c.readinessPrev, c.readiness)}
                    </b>
                  </td>
                  <td style={td}>
                    <b style={{ color: "#2563eb" }}>
                      {deltaLabel("Confidence", c.confidencePrev, c.confidence)}
                    </b>
                  </td>
                </tr>

                {/* ===== 펼쳐지는 요약 행 (항상 렌더 + 스타일 애니메이션) ===== */}
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      ...td,
                      background: expanded ? "#f7fbff" : "transparent",
                      paddingTop: expanded ? 6 : 0,
                      paddingBottom: expanded ? 10 : 0,
                      borderBottom: expanded ? td.borderBottom : "none",
                      // 안 보일 때는 높이 0으로 말아버리기
                      transition:
                        "padding .26s ease, background-color .26s ease, border-bottom-color .26s ease",
                    }}
                  >
                    <div
                      className="expand-panel"
                      style={{
                        display: "grid",
                        gap: 8,
                        maxHeight: expanded ? 260 : 0, // 필요시 숫자 조정
                        opacity: expanded ? 1 : 0,
                        transform: expanded
                          ? "translateY(0)"
                          : "translateY(-4px)",
                        overflow: "hidden",
                        transition:
                          "max-height .26s ease, opacity .26s ease, transform .26s ease",
                      }}
                    >
                      {/* 펼쳐진 설명: latest activity + 변화 이유 (이전 내용 그대로) */}
                      <div>
                        <b>Latest activity: </b>
                        {activityDetails[c.name] ?? c.activity}
                      </div>

                      {buildExplain(
                        "Readiness",
                        c.readinessPrev,
                        c.readiness,
                        c.activity,
                        c.name
                      )}
                      {buildExplain(
                        "Confidence",
                        c.confidencePrev,
                        c.confidence,
                        c.activity,
                        c.name
                      )}

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          marginTop: 6,
                        }}
                      >
                        <span style={{ fontWeight: 700 }}>Quick actions:</span>

                        <button
                          style={{
                            border: "1px solid #e2e8f0",
                            background: "#fff",
                            padding: "6px 10px",
                            borderRadius: 8,
                            cursor: "pointer",
                            fontSize: 13,
                          }}
                          onClick={() => {
                            if (c.thesis === "healthcare") {
                              onViewCompany?.(c.name);
                            } else {
                              alert(`${c.name}: Detail view coming soon`);
                            }
                          }}
                        >
                          📈 View Details
                        </button>

                        {(() => {
                          const override =
                            c.name === "CareLink Systems" &&
                            /^View/i.test(c.action)
                              ? "⭐ Mark Priority"
                              : c.name === "FlowProTech" &&
                                /^View/i.test(c.action)
                              ? "📊 See History"
                              : null;
                          const label = override ?? labelForAction(c.action);
                          return (
                            <button
                              style={{
                                border: "1px solid #e2e8f0",
                                background: "#fff",
                                padding: "6px 10px",
                                borderRadius: 8,
                                cursor: "pointer",
                                fontSize: 13,
                              }}
                              onClick={() =>
                                alert(`${c.name}: ${label}`)
                              }
                            >
                              {label}
                            </button>
                          );
                        })()}

                        <button
                          style={{
                            border: "1px solid #e2e8f0",
                            background: "#fff",
                            padding: "6px 10px",
                            borderRadius: 8,
                            cursor: "pointer",
                            fontSize: 13,
                          }}
                          onClick={() => alert(`${c.name}: Add Note`)}
                        >
                          📝 Add Note
                        </button>

                        <button
                          style={{
                            border: "1px solid #e2e8f0",
                            background: "#fff",
                            padding: "6px 10px",
                            borderRadius: 8,
                            cursor: "pointer",
                            fontSize: 13,
                          }}
                          onClick={() => alert(`${c.name}: Open in Chat`)}
                        >
                          💬 Open in Chat
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}




// ==================== Section 6: PreviewCard Component ====================
/* ---------- Thesis Preview component (Deal Thesis 중복 제거 & 간격 조정) ---------- */
function PreviewCard({
  styles,
  title,
  meta,
  deal,
  summary,
  last,
  update,
  cta,
  lastSummary,
  onOpen,
  onMenu,
}) {
  const dealText    = deal ?? "";
  const summaryText = summary ?? "";
  const lastText    = last ?? lastSummary ?? "";
  const updateText  = update ?? "";
  const ctaText     = cta ?? "";

  return (
    <div
      style={styles.previewCard}
      onClick={onOpen}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-1px)";
        e.currentTarget.style.boxShadow = "0 2px 10px rgba(15,23,42,0.08)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >

      <button
        style={styles.kebabBtn}
        aria-label={`Open menu for ${title}`}
        onClick={(e) => { e.stopPropagation(); onMenu?.(); }}
      >
        ⋮
      </button>

      <div style={styles.previewHeader}>{title}</div>
      <div style={styles.previewMeta}>{meta}</div>

      {/* Deal Thesis 라벨 섹션 제거, 본문만 한 번 표시 (메타와 간격 최소화) */}
      <div style={{ ...styles.previewText, marginTop: 0 }}>
        {dealText || "—"}
      </div>

      <div style={styles.previewSection}>
        <div style={styles.previewLabel}>Summary</div>
        <div style={styles.previewText}>{summaryText || "—"}</div>
      </div>

      <div style={styles.previewSection}>
        <div style={styles.previewLabel}>Last chat recap</div>
        <div style={styles.previewText}>{lastText || "—"}</div>
      </div>

      <div style={styles.previewSection}>
        <div style={styles.previewLabel}>Spot update</div>
        <div style={styles.previewText}>{updateText || "—"}</div>
      </div>

      {ctaText ? (
        <div style={styles.previewCTA}>{ctaText}</div>
      ) : (
        <div style={styles.previewCTA}>&nbsp;</div>
      )}
    </div>
  );
}


// ==================== Section 7: Helper Functions ====================

function arrow(prev, curr) {
  if (Number(curr) > Number(prev)) return "↑";
  if (Number(curr) < Number(prev)) return "↓";
  return "→";
}

// 숫자 구분자는 하이픈으로 변경 (추세 화살표는 유지)
function deltaLabel(kind, prev, curr) {
  return `${kind} ${arrow(prev, curr)} ${prev} - ${curr}`;
}

function labelForAction(a) {
  if (a.startsWith("Ask AI"))   return "💬 Ask AI";
  if (a.startsWith("View"))     return "📈 View Details";
  if (a.startsWith("Compare"))  return "🔗 Compare";
  if (a.startsWith("See"))      return "📊 See History";
  if (a.startsWith("Add"))      return "➕ Add";
  if (a.startsWith("Open"))     return "🔧 Open Insight";
  if (a.startsWith("Save"))     return "📝 Save Note";
  if (a.startsWith("Mark"))     return "⭐ Mark Priority";
  return a;
}

/* ===== Reasoning for expanded row (safe) =====
   항상 {read, conf} 문자열을 반환. 매칭 안 되면 '—'.
*/
function reasonFromActivity(activity) {
  const a = String(activity || "").toLowerCase();

  const inc = {
    funding_read:  "Fresh capital raises seller leverage and execution runway.",
    funding_conf:  "Balance sheet strength reduces perceived risk around delivery and hiring.",
    pilot_read:    "Live pilots de-risk integration and signal product–market fit.",
    pilot_conf:    "Institutional pilot design increases evidence quality.",
    adopted_read:  "Institutional adoption validates enterprise readiness.",
    adopted_conf:  "Reference account improves deal win probability.",
    launched_read: "New module broadens product surface and upsell paths.",
    launched_conf: "Compliance roadmap reduces perceived risk in enterprise deals.",
    op_read:       "New facility de-risks capacity and delivery timelines.",
    op_conf:       "Proven throughput reduces perceived execution risk.",
    coo_read:      "Leadership alignment raises integration planning cadence.",
    coo_conf:      "Leadership alignment improves integration planning and cadence.",
    exp_read:      "New geography increases TAM and distribution leverage.",
    exp_conf:      "Early wins + regulatory clearance support forecasts.",
    api_read:      "Completed API work reduces technical friction for integration.",
    api_conf:      "— (insufficient early data yet)",
    robo_read:     "New product line expands roadmap and demand signals.",
    robo_conf:     "—",
    arr_read:      "—",
    arr_conf:      "Mixed quality of growth and backlog add uncertainty.",
  };

  if (/series|funding/.test(a))            return { read: inc.funding_read, conf: inc.funding_conf };
  if (/pilot/.test(a))                      return { read: inc.pilot_read,   conf: inc.pilot_conf };
  if (/adopted/.test(a))                    return { read: inc.adopted_read, conf: inc.adopted_conf };
  if (/compliance|launched/.test(a))        return { read: inc.launched_read,conf: inc.launched_conf };
  if (/factory|operational/.test(a))        return { read: inc.op_read,      conf: inc.op_conf };
  if (/coo/.test(a))                        return { read: inc.coo_read,     conf: inc.coo_conf };
  if (/expansion|entered/.test(a))          return { read: inc.exp_read,     conf: inc.exp_conf };
  if (/api integration/.test(a))            return { read: inc.api_read,     conf: inc.api_conf };
  if (/robotics|product launched/.test(a))  return { read: inc.robo_read,    conf: inc.robo_conf };
  if (/arr/.test(a))                        return { read: inc.arr_read,     conf: inc.arr_conf };

  return { read: "—", conf: "—" };
}

// 안전한 설명 행 생성 (예외 없이 문자열만)
function buildExplain(kind, prev, curr, activity, company) {
  const dir = arrow(prev, curr); // ↑ ↓ →
  const base = reasonFromActivity(activity);
  let explain = kind === "Readiness" ? base.read : base.conf;

  // 변화가 없으면 '—' (특정 케이스 보합 메시지 유지)
  if (dir === "→") {
    if (company === "Partify Solutions" && kind === "Confidence") {
      explain = "— (insufficient early data yet)";
    } else {
      explain = "—";
    }
  }

  // AxisMotion의 Confidence 하락 특수 사유
  if (company === "AxisMotion Systems" && kind === "Confidence" && dir === "↓") {
    explain = "Supply-chain constraint adds risk to delivery SLAs.";
  }

  return (
    <div style={{ fontSize: 13, color: "#334155" }}>
      <b style={{ color: kind === "Readiness" ? "#059669" : "#2563eb" }}>
        {kind} {dir} {prev} - {curr}
      </b>{" "}
      <span>· {String(explain)}</span>
    </div>
  );
}


function SettingsModal({ styles, onClose, onOpenFull, settings, updateSettings, resetSettings }) {
  const [tab, setTab] = useState("General"); // "General" | "Notifications" | "Personalization"

  return (
    <div style={styles.settingsOverlay} role="dialog" aria-modal="true" onClick={onClose}>
      <div style={styles.settingsModal} onClick={(e)=>e.stopPropagation()}>
        {/* Left: tabs */}
        <aside style={styles.settingsSidebar}>
          <div style={{display:"flex", alignItems:"center", marginBottom:8}}>
            <strong>Settings</strong>
          </div>
          {["General","Notifications","Personalization"].map(t=>(
            <button key={t} style={styles.settingsTab(tab===t)} onClick={()=>setTab(t)}>{t}</button>
          ))}
        </aside>

        {/* Right */}
        <section style={{display:"grid", gridTemplateRows:"1fr auto"}}>
          <div style={styles.settingsBody}>
            {tab==="General" && (
              <>
                <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", margin:"4px 0 12px"}}>
                  <h3 style={{margin:0}}>General</h3>
                  <button aria-label="Close" onClick={onClose} style={styles.ghostBtn}>✕</button>
                </div>

                <div style={styles.settingsRow}>
                  <div>Appearance</div>
                  <select
                    value={settings.appearance}
                    onChange={(e)=>updateSettings({appearance:e.target.value})}
                    style={styles.settingsSelect}
                  >
                    <option>Light</option><option>Dark</option><option>Auto</option>
                  </select>
                </div>

                <div style={styles.settingsRow}>
                  <div>Accent color</div>
                  <select
                    value={settings.accent}
                    onChange={(e)=>updateSettings({accent:e.target.value})}
                    style={styles.settingsSelect}
                  >
                    <option>Blue</option><option>Pink</option><option>Green</option><option>Slate</option>
                  </select>
                </div>

                <div style={styles.settingsRow}>
                  <div>Language</div>
                  <select
                    value={settings.lang}
                    onChange={(e)=>updateSettings({lang:e.target.value})}
                    style={styles.settingsSelect}
                  >
                    <option>Auto-detect</option><option>English</option><option>Korean</option>
                  </select>
                </div>
              </>
            )}

            {tab==="Notifications" && (
              <>
                <h3 style={{margin:"4px 0 12px"}}>Notifications</h3>
                <div style={styles.settingsRow}>
                  <div>Push</div>
                  <label style={styles.settingsSwitchWrap}>
                    <input
                      type="checkbox"
                      checked={!!settings.push}
                      onChange={(e)=>updateSettings({push:e.target.checked})}
                    />
                    <span>Enable push notifications</span>
                  </label>
                </div>
                <div style={styles.settingsRow}>
                  <div>Email</div>
                  <label style={styles.settingsSwitchWrap}>
                    <input
                      type="checkbox"
                      checked={!!settings.email}
                      onChange={(e)=>updateSettings({email:e.target.checked})}
                    />
                    <span>Send daily summary email</span>
                  </label>
                </div>
              </>
            )}

            {tab==="Personalization" && (
              <>
                <h3 style={{margin:"4px 0 12px"}}>Personalization</h3>
                <div style={{fontSize:13, opacity:.9}}>
                  Control theme & tone presets for AI responses (coming soon).
                </div>
              </>
            )}
          </div>

          <div style={styles.settingsFooter}>
            <button style={styles.ghostBtn} onClick={resetSettings}>Reset to defaults</button>
            <div style={{display:"flex", gap:8}}>
              <button style={styles.primaryBtn} onClick={onOpenFull}>Open full settings</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

