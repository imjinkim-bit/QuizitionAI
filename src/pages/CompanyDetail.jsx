// src/pages/CompanyDetail.jsx
import React, { useState } from "react";
import {
  ArrowLeft, TrendingUp, Shield, Zap, Calendar, DollarSign,
  Building, MessageSquare, FileText, Star, ExternalLink
} from "lucide-react";

/* ---------- helpers & shared styles ---------- */
function Card({ children }) {
  return (
    <div style={{
      background:"#fff",
      border:"1px solid rgba(2,6,23,0.06)",
      borderRadius:12,
      boxShadow:"0 8px 24px rgba(2,6,23,0.06)",
      padding:24   // ← 16 -> 24
    }}>
      {children}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom:16 }}>
      <div style={{ fontWeight:800, marginBottom:8 }}>{title}</div>
      {children}
    </div>
  );
}

const th = {
  textAlign:"left",
  padding:"8px 10px",
  borderBottom:"1px solid #e5e7eb",
  color:"#64748b",
  fontSize:12
};
const td = {
  padding:"10px 10px",
  borderBottom:"1px solid #ffffff",
  fontSize:14
};


/* ====== Header 전용 스타일 ====== */
const header = {
  metaRow: { display:"flex", alignItems:"center", gap:20, flexWrap:"wrap", marginTop:12, marginBottom:10, color:"#475569" },
  metaItem: { display:"inline-flex", alignItems:"center", gap:6, fontWeight:600 },
  growthPill: {                    // +32% YoY
    display:"inline-flex", alignItems:"center", gap:6, padding:"4px 8px",
    borderRadius:999, background:"#ecfdf5", color:"#047857", fontWeight:800, border:"1px solid #d1fae5"
  },
  btnRow: { display:"flex", gap:12, flexWrap:"wrap", marginTop:20 }
};

const primaryBtn = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "12px 16px",
  background: "#eff6ff",          // ← 배경
  color: "#101f3e",               // ← 글자색
  borderRadius: 12,
  border: "1px solid #bfdbfe",    // ← 테두리
  fontWeight: 800,
  boxShadow: "0 0 0 1px #dbeafe",
  cursor: "pointer",
};

const secondaryBtn = {             // 나머지 3개 버튼
  display:"inline-flex", alignItems:"center", gap:8,
  padding:"12px 16px", background:"#fff", color:"#101f3e",
  borderRadius:12, border:"1px solid #e2e8f0", fontWeight:800, cursor:"pointer"
};

/* ====== KPI 카드 (우측 2개) ====== */
function ScoreCard({ title, curr, prev, color }) {
  const delta = curr - prev;
  const up = delta >= 0;
  const sign = up ? "+" : "–";

  return (
    <div
      style={{
        background: "#fbfcfd",
        border: "1px solid #e2e8f0",
        borderRadius: 16,
        padding: "16px 18px",
        width: 200,
        boxShadow: "0 1px 2px rgba(2,6,23,0.05)",
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: "#64748b",
          marginBottom: 6,
          fontWeight: 700,
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: 36,
          lineHeight: 1,
          fontWeight: 900,
          color,
        }}
      >
        {curr}
      </div>

            {/* 변화값 강조 영역 */}
            <div
        style={{
          marginTop: 8,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 10px",
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 800,
            background: up ? "#dcfce7" : "#fee2e2",
            color: up ? "#15803d" : "#b91c1c",
            border: up ? "1px solid #bbf7d0" : "1px solid #fecaca",
            whiteSpace: "nowrap", // ← 줄바꿈 방지
            animation:
              up && delta !== 0 ? "pulseDelta 1.4s ease-in-out infinite" : "none",
          }}
        >
          {/* 화살표 */}
          <span style={{ fontSize: 11 }}> {up ? "↑" : "↓"} </span>

          {/* +2 pts를 같은 선상에 정렬 */}
          <span
            style={{
              display: "inline-flex",
              alignItems: "baseline",
              gap: 3,
            }}
          >
            <span style={{ fontSize: 12 }}>
              {sign}
              {Math.abs(delta)}
            </span>
            <span style={{ fontSize: 10 }}>pts</span>
          </span>
        </span>

        <span
          style={{
            fontSize: 11,
            color: "#64748b",
            fontWeight: 600,
          }}
        >
          score movement
        </span>
      </div>
    </div>
  );
}




// 제목 줄에서 lucide 아이콘 정렬용
const titleIcon = { marginRight: 8, verticalAlign: "-2px" };


const ui = {
  page: {
    minHeight: "100%",
    background: "transparent",
    padding: 0,
    paddingBottom: 40,
    overflowX: "hidden",   // 가로로 튀어나가는 것 방지
  },
  headerCard: {
    background: "#fff",
    border: "1px solid rgba(2,6,23,0.06)",
    borderRadius: 16,
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
    padding: 32,
    marginBottom: 20,
  },
  
  tag: {
    display:"inline-flex", alignItems:"center", gap:6,
    background:"#eff6ff", color:"#2563eb",
    padding:"4px 10px", borderRadius:999, fontSize:13, fontWeight:700
  },
  pillLight:(bg="#ffffff")=>({
    display:"inline-flex", alignItems:"center", gap:6,
    background:bg, padding:"2px 8px",
    border:"1px solid #e5e7eb", borderRadius:999, fontSize:12, fontWeight:700
  }),
  timelineWrap:{ borderLeft:"2px solid #e5e7eb", paddingLeft:14 },
  dot:{ position:"absolute", left:-19, top:4, width:10, height:10, borderRadius:999, background:"#101f3e" },
  muted:{ color:"#64748b" },
};

const ovGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
  gap: 24,
  marginBottom: 24,
};

const listItemBox = {
  display: "flex",
  gap: 12,
  padding: "14px 16px",
  background: "#fbfcfd",              // ← 여기
  border: "1px solid #e2e8f0",
  borderRadius: 12,
};


const riskBadge = (level) => ({
  display: "inline-block",
  padding: "6px 12px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 800,
  background:
    level === "Low" ? "#dcfce7" : level === "Medium" ? "#fef3c7" : "#fee2e2",
  color:
    level === "Low" ? "#166534" : level === "Medium" ? "#92400e" : "#991b1b",
});

const sectionTitle = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  fontWeight: 800,
  color: "#101f3e",
  fontSize: 18,
  marginBottom: 16,
};

const sectionIconWrap = {
  width: 28,
  height: 28,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 8,
  background: "#eff6ff",
  border: "1px solid #e2e8f0",
  color: "#101f3e",
};

// === Post-Integration 카드 스타일 ===
const piGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", // 카드 최소 폭 조금 줄임
  gap: 20,                                                      // gap 살짝 줄임
  marginBottom: 24,
  maxWidth: "100%",
  boxSizing: "border-box",
};


const piCard = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 16,
  padding: 20,
  boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
};

const piTitleRow = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  marginBottom: 12,
  color: "#101f3e",
  fontWeight: 800,
  fontSize: 18,
};

const piIconWrap = {
  width: 28,
  height: 28,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 8,
  background: "#ecfeff",            // 연한 시안
  border: "1px solid #bae6fd",
  color: "#101f3e",
};

const piBody = { color: "#475569", lineHeight: 1.6, marginBottom: 12 };

const piBadge = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "6px 12px",
  borderRadius: 999,
  background: "#dcfce7",            // 연녹
  color: "#166534",
  fontWeight: 700,
  fontSize: 13,
  border: "1px solid #bbf7d0",
};

// 심플 화살표 아이콘 (↗) 스타일
const bareArrow = { fontSize: 18, lineHeight: 1, color: "#101f3e", fontWeight: 800, marginRight: 8 };

// === Activity Timeline 전용 스타일 ===
const tlWrap = { 
  position: "relative", 
  paddingLeft: 36,       // 타임라인 영역 너비
  marginTop: 6 
};

const tlLine = {
  position: "absolute", 
  left: 24,              // 타임라인 X축(기준점)
  top: 12, 
  bottom: 12, 
  width: 2, 
  background: "#e6eeff"  // 더 연한 블루
};

const tlItem = { 
  position: "relative", 
  paddingLeft: 24,       // 컨텐츠가 점/선과 겹치지 않게
  paddingBottom: 30 
};

const tlDot = {
  position: "absolute",
  left: -18,             // (= 24 - 6 - tlWrap.paddingLeft[36]) => 기준점과 정확히 일치
  top: 2,
  width: 12, 
  height: 12, 
  borderRadius: 999,
  background: "#101f3e",
  boxShadow: "0 0 0 4px #eaf1ff" // 라이트 링
};

const pill = {
  display: "inline-flex", alignItems: "center", gap: 6,
  padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: 700,
  background: "#e0e7ff", color: "#3730a3" // 연보라 배지
};
const sectionTitleRow = { display:"flex", alignItems:"center", gap:10, fontWeight:800, marginBottom:14 };

/* ---------- SINGLE export (PATCH 버전만) ---------- */
export default function CompanyDetail({ company, onBack, onOpenChat }) {
  const [activeTab, setActiveTab] = useState("overview");

  // 회사별 데이터 매핑
  const companies = {
    "CareLink Systems": {
      name: "CareLink Systems",
      thesis: "Healthcare SaaS",
      readiness: 94,
      readinessPrev: 91,
      confidence: 90,
      confidencePrev: 88,
      description:
        "Leading EMR/EHR integration platform serving 200+ hospitals across North America. Specializes in billing automation and scheduling optimization.",
      location: "Boston, MA",
      employees: "120-150",
      revenue: "$18M ARR",
      growth: "+32% YoY",
      fundingHistory: [
        { round: "Series C", amount: "$12M", date: "Nov 2025", lead: "Orion Capital" },
        { round: "Series B", amount: "$6M", date: "Mar 2024", lead: "NorthBridge Ventures" },
        { round: "Series A", amount: "$2.5M", date: "Aug 2022", lead: "TechHealth Partners" },
      ],
      whyMatch: [
        { title: "Strategic Fit", text: "Strong synergy with your existing HealthSync portfolio - complementary product suite without overlap", score: 95 },
        { title: "Market Position", text: "Leading player in mid-market EMR integration with 200+ hospital clients and 98% retention", score: 92 },
        { title: "Growth Trajectory", text: "32% YoY growth with clear path to $50M ARR within 24 months based on pipeline", score: 88 },
        { title: "Team Quality", text: "Experienced founding team with prior exits + recent key hires from Epic and Cerner", score: 90 },
      ],
      postIntegration: [
        { area: "Revenue Synergy", detail: "Cross-sell opportunities: $4-6M additional ARR from HealthSync client base", timeline: "12-18 months" },
        { area: "Cost Optimization", detail: "Consolidated ops & shared infrastructure: $800K annual savings", timeline: "6-12 months" },
        { area: "Market Expansion", detail: "Combined offering enables enterprise segment entry (500+ bed hospitals)", timeline: "18-24 months" },
        { area: "Product Innovation", detail: "Integrated billing + scheduling platform - unique in market", timeline: "12 months" },
      ],
      risks: [
        { level: "Medium", title: "Integration Complexity", detail: "Two different tech stacks require careful planning" },
        { level: "Low", title: "Key Person Risk", detail: "Founder-led but strong #2 team in place" },
        { level: "Low", title: "Customer Concentration", detail: "Top 10 clients = 35% revenue (industry standard)" },
      ],
      recentActivity: [
        { date: "2025-11-01", icon: "💰", type: "Funding", text: "Series C $12M closed – Orion Capital lead", impact: "Readiness +3" },
        { date: "2025-10-15", icon: "🤝", type: "Partnership", text: "Strategic partnership with Cleveland Clinic", impact: "Confidence +2" },
        { date: "2025-09-28", icon: "👥", type: "Hiring", text: "VP of Engineering hired from Epic Systems", impact: "Confidence +1" },
        { date: "2025-09-10", icon: "🚀", type: "Product", text: "HIPAA compliance module launched", impact: "Readiness +2" },
      ],
    },

    "MediRoute Analytics": {
      name: "MediRoute Analytics",
      thesis: "Hospital Logistics SaaS",
      readiness: 84,
      readinessPrev: 82,
      confidence: 88,
      confidencePrev: 87,
      description:
        "End-to-end hospital logistics and patient-flow optimization platform with AI-driven bed management and scheduling analytics.",
      location: "Boston, MA",
      employees: "95",
      revenue: "$14M ARR",
      growth: "+28% YoY",
      fundingHistory: [
        { round: "Series B", amount: "$12M", date: "May 2025", lead: "Harbor Ventures" },
        { round: "Series A", amount: "$4M", date: "Dec 2022", lead: "MedTech Capital" },
      ],
      whyMatch: [
        { title: "Operational Fit", text: "Logistics and throughput analytics fill HealthSync’s gap in workflow visibility.", score: 93 },
        { title: "Market Traction", text: "3 pilot hospitals and national expansion pipeline.", score: 90 },
        { title: "Data Synergy", text: "Combining flow data with clinical dashboards yields 20% efficiency gains.", score: 88 },
        { title: "Tech Depth", text: "Cloud-native stack compatible with HealthSync API.", score: 87 },
      ],
      postIntegration: [
        { area: "Unified Scheduler", detail: "Hospital efficiency +20%.", timeline: "6–12 months" },
        { area: "Shared Infra", detail: "IT cost ↓ $500K /yr", timeline: "12 months" },
        { area: "Joint Marketing", detail: "Pipeline ↑ 25%", timeline: "9–15 months" },
      ],
      risks: [
        { level: "Medium", title: "Pilot Dependence", detail: "Still in early-stage deployments; performance not yet proven at scale." },
        { level: "Low", title: "Data Security", detail: "Compliant with SOC2 Type I; Type II in progress." },
      ],
      recentActivity: [
        { date: "2025-09-20", icon: "🚀", type: "Product", text: "Predictive Routing module launched", impact: "Readiness +2" },
        { date: "2025-08-05", icon: "🤝", type: "Partnership", text: "Pilot signed with Mass General Hospital", impact: "Confidence +1" },
        { date: "2025-06-30", icon: "👥", type: "Hiring", text: "Head of Data Science from Tableau", impact: "Confidence +1" },
      ],
    },

    "HealthSync Data": {
      name: "HealthSync Data",
      thesis: "Predictive Healthcare Analytics",
      readiness: 81,
      readinessPrev: 79,
      confidence: 85,
      confidencePrev: 84,
      description:
        "AI-driven data platform for clinical performance tracking and predictive hospital outcomes with real-time dashboards.",
      location: "Austin, TX",
      employees: "150",
      revenue: "$22M ARR",
      growth: "+18% YoY",
      fundingHistory: [
        { round: "Series C", amount: "$10M", date: "Feb 2024", lead: "Insight Partners" },
        { round: "Series B", amount: "$7M", date: "Sep 2021", lead: "Capital Health Ventures" },
        { round: "Series A", amount: "$3M", date: "Jul 2019", lead: "NextStage VC" },
      ],
      whyMatch: [
        { title: "Product Synergy", text: "Predictive modules complement HealthSync’s descriptive analytics.", score: 92 },
        { title: "Regional Strength", text: "Strong Midwest presence aligns with expansion.", score: 88 },
        { title: "Data Integration", text: "FHIR-compliant APIs = low integration friction.", score: 90 },
        { title: "Talent Overlap", text: "Shared stack (Python, Snowflake) simplifies merger.", score: 85 },
      ],
      postIntegration: [
        { area: "Merged Analytics", detail: "Real-time dashboards for 200+ clients", timeline: "9–15 months" },
        { area: "Unified Warehouse", detail: "Cost ↓ $700K / year", timeline: "6–9 months" },
        { area: "AI Benchmark Suite", detail: "ARR ↑ 15%", timeline: "12–18 months" },
      ],
      risks: [
        { level: "Medium", title: "Overlap Risk", detail: "Need clear brand differentiation to avoid client confusion." },
        { level: "Low", title: "Data Privacy", detail: "Compliant with HIPAA and GDPR – audited annually." },
      ],
      recentActivity: [
        { date: "2025-10-10", icon: "💰", type: "Funding", text: "Closed $10M Series C round", impact: "Readiness +2" },
        { date: "2025-08-22", icon: "🤝", type: "Partnership", text: "Partnered with Mercy Health System", impact: "Confidence +1" },
        { date: "2025-07-01", icon: "🚀", type: "Product", text: "Launched Predictive ICU Module", impact: "Readiness +1" },
      ],
    },

    "DocuMed Flow": {
      name: "DocuMed Flow",
      thesis: "Document Automation SaaS",
      readiness: 79,
      readinessPrev: 77,
      confidence: 82,
      confidencePrev: 81,
      description:
        "Secure workflow automation for medical documentation and billing processes serving over 120 regional clinics.",
      location: "Raleigh, NC",
      employees: "80",
      revenue: "$10M ARR",
      growth: "+22% YoY",
      fundingHistory: [
        { round: "Series B", amount: "$10M", date: "Apr 2025", lead: "Blue Cross Ventures" },
        { round: "Series A", amount: "$3M", date: "Nov 2022", lead: "HealthTech Seed" },
      ],
      whyMatch: [
        { title: "Strategic Fit", text: "Automation tools align with HealthSync digitization strategy.", score: 90 },
        { title: "Efficiency Gain", text: "25% admin load reduction post-integration.", score: 88 },
        { title: "Cross-sell Potential", text: "Document API links to HealthSync Data suite.", score: 85 },
        { title: "Market Coverage", text: "Adds 4 regional hospital networks.", score: 80 },
      ],
      postIntegration: [
        { area: "Shared Workflow", detail: "Processing speed ↑ 35%", timeline: "6–9 months" },
        { area: "Joint Sales Bundle", detail: "ARR ↑ 10%", timeline: "12 months" },
        { area: "Paperless Rollout", detail: "CO₂ savings ≈ 40 tons/year", timeline: "18 months" },
      ],
      risks: [
        { level: "Medium", title: "Tech Debt", detail: "Legacy Python backend needs refactor for scaling." },
        { level: "Low", title: "Client Retention", detail: "Renewal rate above 90% – stable base." },
      ],
      recentActivity: [
        { date: "2025-09-15", icon: "🚀", type: "Product", text: "E-Signature add-on released", impact: "Readiness +1" },
        { date: "2025-08-05", icon: "👥", type: "Hiring", text: "New Head of Ops from Philips HealthTech", impact: "Confidence +1" },
        { date: "2025-06-25", icon: "🤝", type: "Partnership", text: "Partnered with UNC Health Network", impact: "Readiness +1" },
      ],
    },

    "Pulseware AI": {
      name: "Pulseware AI",
      thesis: "Clinical Compliance Automation",
      readiness: 78,
      readinessPrev: 75,
      confidence: 80,
      confidencePrev: 79,
      description:
        "AI-based compliance and regulatory auditing platform trained on HIPAA and FDA rules, trusted by mid-size hospital networks.",
      location: "San Diego, CA",
      employees: "60",
      revenue: "$8M ARR",
      growth: "+31% YoY",
      fundingHistory: [
        { round: "Series A", amount: "$9M", date: "Jul 2025", lead: "Catalyst Health VC" },
        { round: "Seed", amount: "$2M", date: "Dec 2023", lead: "Pacific Angels" },
      ],
      whyMatch: [
        { title: "Regulatory Edge", text: "Adds compliance capabilities missing in HealthSync suite.", score: 92 },
        { title: "AI Advantage", text: "Proprietary model for automated audit trail analysis.", score: 88 },
        { title: "Customer Overlap", text: "3 shared hospital clients ease adoption.", score: 85 },
        { title: "Scalability", text: "Lightweight API for rapid embedding into HealthSync.", score: 83 },
      ],
      postIntegration: [
        { area: "Compliance Bundle", detail: "Onboarding time ↓ 30%", timeline: "6 months" },
        { area: "Shared Cert Pipeline", detail: "Audit cost ↓ $400K / year", timeline: "12 months" },
        { area: "AI Compliance Lab", detail: "Joint product launch", timeline: "18 months" },
      ],
      risks: [
        { level: "Medium", title: "AI Accuracy", detail: "Requires continuous model validation to avoid false flags." },
        { level: "Low", title: "Client Adoption", detail: "3 pilot clients completed compliance audits successfully." },
      ],
      recentActivity: [
        { date: "2025-10-02", icon: "💰", type: "Funding", text: "Closed $9M Series A", impact: "Readiness +3" },
        { date: "2025-09-18", icon: "🚀", type: "Product", text: "Completed 3 pilot projects", impact: "Confidence +1" },
        { date: "2025-07-30", icon: "👥", type: "Hiring", text: "31% headcount growth in engineering", impact: "Readiness +1" },
      ],
    }
    // ⚠️ 마지막 항목 뒤에 콤마(,) 금지
  };

  // 이름 매칭 (객체/문자열 모두 지원) + 기본값 CareLink
  const key = typeof company === "string" ? company : company?.name;
  const companyData = companies[key] || companies["CareLink Systems"];

  /* ---------- FULL RENDER WITH TABS (post/activity) ---------- */
  return (
    <div style={ui.page}>
      {/* Back 버튼 : 카드 바깥 */}
      <button
        onClick={onBack}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 14px",
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: 10,
          cursor: "pointer",
          fontWeight: 800,
          marginBottom: 14, // 카드와의 간격
        }}
      >
        <ArrowLeft size={16} /> Back
      </button>

      {/* Header */}
      <div style={ui.headerCard}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 24,
          }}
        >
          {/* 왼쪽: 타이틀/메타/설명/버튼 */}
          <div style={{ flex: 1 }}>
            <h1
              style={{
                fontSize: 34,
                fontWeight: 900,
                margin: 0,
                letterSpacing: "-0.02em",
              }}
            >
              {companyData.name}
            </h1>

            <div style={header.metaRow}>
              <span style={ui.tag}>
                <Building size={14} />
                {companyData.thesis}
              </span>
              <span style={header.metaItem}>📍 {companyData.location}</span>
              <span style={header.metaItem}>👥 {companyData.employees}</span>
              <span style={header.metaItem}>💰 {companyData.revenue}</span>
              {companyData.growth && (
                <span style={header.growthPill}>📊 {companyData.growth}</span>
              )}
            </div>

            <p
              style={{
                color: "#334155",
                lineHeight: 1.9,
                marginTop: 18,
                maxWidth: 980,
              }}
            >
              {companyData.description}
            </p>

            <div style={header.btnRow}>
              <button
                onClick={() => onOpenChat?.(companyData.name)}
                style={primaryBtn}
              >
                <MessageSquare size={16} /> Open in Chat
              </button>
              <button style={secondaryBtn}>
                <FileText size={16} /> Generate Report
              </button>
              <button style={secondaryBtn}>
                <Star size={16} /> Add to Priority
              </button>
              <button style={secondaryBtn}>
                <ExternalLink size={16} /> Visit Website
              </button>
            </div>
          </div>

          {/* 오른쪽: KPI 카드 2개 */}
          <div style={{ display: "flex", gap: 16, flexShrink: 0 }}>
            <ScoreCard
              title="Seller Readiness"
              curr={companyData.readiness}
              prev={companyData.readinessPrev}
              color="#16a34a"
            />
            <ScoreCard
              title="Integration Confidence"
              curr={companyData.confidence}
              prev={companyData.confidencePrev}
              color="#2563eb"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: 12,
          borderBottom: "1px solid #e2e8f0",
          marginBottom: 14,
        }}
      >
        {[
          { id: "overview", label: "Overview" },
          { id: "why", label: "Why This Match" },
          { id: "post", label: "Post-Integration" },
          { id: "activity", label: "Activity Timeline" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            style={{
              padding: "12px 16px",
              background: "transparent",
              border: "none",
              borderBottom:
                activeTab === t.id
                  ? "3px solid #101f3e"
                  : "3px solid transparent",
              color: activeTab === t.id ? "#101f3e" : "#64748b",
              fontWeight: 800,
              cursor: "pointer",
              marginBottom: -2,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div key="overview" className="company-tab-panel">
          <div style={ovGrid}>
            {/* 좌측: Funding History */}
            <Card>
              <div style={sectionTitle}>
                <DollarSign
                  size={18}
                  strokeWidth={2.5}
                  style={titleIcon}
                />
                Funding History
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {companyData.fundingHistory?.map((fund, i) => (
                  <div key={i} style={listItemBox}>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{ fontWeight: 800, marginBottom: 4 }}
                      >
                        {fund.round} - {fund.amount}
                      </div>
                      <div
                        style={{ fontSize: 13, color: "#64748b" }}
                      >
                        {fund.date} · Lead: {fund.lead}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* 우측: Risk Assessment */}
            <Card>
              <div style={sectionTitle}>
                <Shield
                  size={18}
                  strokeWidth={2.5}
                  style={titleIcon}
                />
                Risk Assessment
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {companyData.risks?.map((risk, i) => (
                  <div key={i} style={listItemBox}>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          marginBottom: 6,
                        }}
                      >
                        <span style={riskBadge(risk.level)}>
                          {risk.level}
                        </span>
                        <span style={{ fontWeight: 800 }}>
                          {risk.title}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          color: "#64748b",
                        }}
                      >
                        {risk.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "why" && (
        <div key="why" className="company-tab-panel">
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 24,
              marginBottom: 24,
            }}
          >
            {companyData.whyMatch?.map((reason, i) => (
              <Card key={i}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontWeight: 800,
                    marginBottom: 12,
                  }}
                >
                  <Zap
                    size={18}
                    strokeWidth={2.5}
                    style={titleIcon}
                  />
                  {reason.title}
                </div>

                <p
                  style={{
                    color: "#475569",
                    lineHeight: 1.6,
                    marginBottom: 14,
                  }}
                >
                  {reason.text}
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      height: 8,
                      background: "#e2e8f0",
                      borderRadius: 999,
                    }}
                  >
                    <div
                      style={{
                        width: `${reason.score}%`,
                        height: "100%",
                        background:
                          "linear-gradient(to right, #2563eb, #7c3aed)",
                        borderRadius: 999,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontWeight: 800,
                      color: "#2563eb",
                    }}
                  >
                    {reason.score}%
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === "post" && (
        <div key="post" className="company-tab-panel">
          <div style={piGrid}>
            {companyData.postIntegration?.map((item, i) => (
              <div key={i} style={piCard}>
                <div style={piTitleRow}>
                  <TrendingUp
                    size={18}
                    strokeWidth={2.5}
                    style={titleIcon}
                  />
                  {item.area}
                </div>

                <p style={piBody}>{item.detail}</p>

                <span style={piBadge}>
                  <Calendar size={14} />
                  {item.timeline}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "activity" && (
        <div key="activity" className="company-tab-panel">
          <Card>
            <div style={sectionTitleRow}>
              <Calendar
                size={18}
                strokeWidth={2.5}
                style={titleIcon}
              />
              <span>Recent Activity &amp; Signals</span>
            </div>

            <div style={tlWrap}>
              <div style={tlLine} />

              {companyData.recentActivity?.map((a) => (
                <div key={a.date + a.type} style={tlItem}>
                  <div style={tlDot} />
                  <div
                    style={{
                      fontSize: 12,
                      color: "#64748b",
                      marginBottom: 8,
                    }}
                  >
                    {a.date}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 18,
                        lineHeight: 1,
                      }}
                    >
                      {a.icon}
                    </span>
                    <span style={pill}>{a.type}</span>
                  </div>

                  <div
                    style={{
                      fontWeight: 700,
                      marginBottom: 4,
                    }}
                  >
                    {a.text}
                  </div>

                  <div
                    style={{
                      fontSize: 13,
                      color: "#059669",
                      fontWeight: 700,
                    }}
                  >
                    Impact: {a.impact}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

<style>{`
        .company-tab-panel {
          animation: companyTabSlideIn .42s cubic-bezier(.22,.61,.36,1);
        }
        @keyframes companyTabSlideIn {
          from { opacity: 0; transform: translateX(10px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        /* KPI delta pill pulse */
        @keyframes pulseDelta {
          0%   { box-shadow: 0 0 0 0 rgba(34,197,94,0.45); }
          70%  { box-shadow: 0 0 0 10px rgba(34,197,94,0); }
          100% { box-shadow: 0 0 0 0 rgba(34,197,94,0); }
        }
      `}</style>
    </div>
    
  );
}
