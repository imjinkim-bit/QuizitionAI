// src/App.jsx
import React, { useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import DemoDashboard from "./pages/DemoDashboard";
import CompanySetupPage from "./pages/CompanySetupPage";
import TesterChatPage from "./pages/TesterChatPage";


export default function App() {
  // "ross" | "demo" | "tester" | null
  const [loginMode, setLoginMode] = useState(() => {
    const saved = localStorage.getItem("loginMode");
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    return isLoggedIn && saved ? saved : null;
  });

  // tester 전용 step
  const [testerStep, setTesterStep] = useState("company"); // "company" or "chat"

  // LoginPage → App
  const handleLogin = (mode) => {
    // mode 값 예시
    // "ross"   → 풀 Dashboard
    // "demo"   → DemoDashboard (예전 데모)
    // "tester" → Company setup → AI chat
    setLoginMode(mode);

    if (mode === "ross" || mode === "demo") {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("loginMode", mode);
    } else {
      // tester는 세션용 데모라서 굳이 저장 안 함
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("loginMode");
    }

    window.scrollTo({ top: 0 });
  };

  const handleLogout = () => {
    setLoginMode(null);
    setTesterStep("company");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("loginMode");
    window.scrollTo({ top: 0 });
  };

  // 뒤로가기 시 화면만 위로
  useEffect(() => {
    const onPop = () => window.scrollTo({ top: 0 });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // 아직 로그인 모드가 없으면 로그인 페이지
  if (!loginMode) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // ross 일반 계정 → 기존 Dashboard
  if (loginMode === "ross") {
    return <Dashboard onLogout={handleLogout} />;
  }

  // 예전 demo 모드 유지하고 싶을 때
  if (loginMode === "demo") {
    return <DemoDashboard onLogout={handleLogout} />;
  }

  // tester 로그인 플로우
  if (loginMode === "tester") {
    if (testerStep === "company") {
      return (
        <CompanySetupPage
          onContinue={() => setTesterStep("chat")}
          onBackToLogin={handleLogout}
        />
      );
    }
    // 회사 설정 끝나고 AI chat 데모 페이지
// src/App.jsx
return (
  <TesterChatPage
    onLogout={handleLogout}
    onGoCompany={() => setTesterStep("company")}
  />
);


  }

  return null;
}
