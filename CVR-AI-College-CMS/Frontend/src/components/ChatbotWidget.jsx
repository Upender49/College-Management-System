import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useParams } from "react-router-dom";
import { verify } from "../services/verification.services";
import { sendChatbotMessage } from "../services/ai.services";
import "./ChatbotWidget.css";

// ── SVG Icons ─────────────────────────────────────────────────────────────────

function RobotIcon() {
  return (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "22px", height: "22px" }}>
      <line x1="20" y1="4" x2="20" y2="10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="20" cy="3" r="2" fill="currentColor"/>
      <rect x="8" y="10" width="24" height="18" rx="5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2"/>
      <circle cx="14" cy="18" r="3" fill="currentColor"/>
      <circle cx="26" cy="18" r="3" fill="currentColor"/>
      <circle cx="14.8" cy="17.2" r="1" fill="white"/>
      <circle cx="26.8" cy="17.2" r="1" fill="white"/>
      <path d="M14 24 Q20 27 26 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
      <path d="M12 28 H28 V33 Q20 36 12 33 Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
  );
}

function MaximizeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="15" height="15">
      <path d="M8 3H5a2 2 0 00-2 2v3M16 3h3a2 2 0 012 2v3M21 16v3a2 2 0 01-2 2h-3M8 21H5a2 2 0 01-2-2v-3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function MinimizeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="15" height="15">
      <path d="M4 14h6m0 0v6m0-6L3 21M20 10h-6m0 0V4m0 6l7-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="10" height="10">
      <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" fill="currentColor"/>
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" width="18" height="18">
      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

export function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pulseActive, setPulseActive] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Dynamic Session Fetching
  const location = useLocation();
  const { type } = useParams();
  const [studentId, setStudentId] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [authChecked, setAuthChecked] = useState(false);

  // Chat Data State
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Stop pulse after 5s
  useEffect(() => {
    const timer = setTimeout(() => setPulseActive(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Scroll to bottom logically when messages change
  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Fetch session details securely when opened
  useEffect(() => {
    if (isOpen && !authChecked) {
      const getDetails = async () => {
        const response = await verify(location, type);
        if (response.status && response.user && response.college && type === 's') {
          setStudentId(String(response.user._id));
          setCollegeId(String(response.college._id));
          setStudentName(response.user.first_name ? `${response.user.first_name}`.trim() : response.user.roll_no || "Student");
        }
        setAuthChecked(true);
      };
      getDetails();
    }
  }, [isOpen, authChecked, location, type]);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setPulseActive(false);
    if (isMobile) setIsFullscreen(true);
  }, [isMobile]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setIsFullscreen(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && isOpen) handleClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, handleClose]);

  // Main Chat Handler natively using local service
  const sendMessage = async () => {
    const text = inputText.trim();
    if (!text || isSending || !studentId || !collegeId) return;

    // Immediately push User Message
    const userMsg = { role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsSending(true);

    let aiText = "";
    // Insert empty AI message hook point
    setMessages((prev) => [...prev, { role: "ai", text: "" }]);

    try {
      await sendChatbotMessage(
        text, 
        studentId, 
        collegeId,
        history.slice(-4), 
        (chunk) => {
          aiText += chunk;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "ai", text: aiText };
            return updated;
          });
        }
      );
      setHistory((prev) => [...prev, { user: text, ai: aiText }]);
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "ai", text: `⚠️ ${err.message || "Failed to process request."}`, isError: true };
        return updated;
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* ── Fullscreen backdrop ── */}
      {isFullscreen && isOpen && (
        <div
          className="chatbot-backdrop"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      {/* ── Chat window ── */}
      <div
        className={[
          "chatbot-window",
          isOpen ? "chatbot-window--open" : "",
          isFullscreen ? "chatbot-window--fullscreen" : "",
        ].join(" ")}
        role="dialog"
        aria-modal="true"
        aria-label="Campus Assistant chatbot"
      >
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-header-left">
            <div className="chatbot-avatar">
              <RobotIcon />
            </div>
            <div className="chatbot-title-wrap">
              <span className="chatbot-title">Campus Assistant</span>
              <span className="chatbot-status">
                <span className="chatbot-status-dot" />
                Online
              </span>
            </div>
          </div>

          <div className="chatbot-controls">
            <button
              className="chatbot-ctrl-btn"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Minimize" : "Fullscreen"}
            >
              {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
            </button>
            <button
              className="chatbot-ctrl-btn chatbot-ctrl-btn--close"
              onClick={handleClose}
              title="Close"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* Body (Messages) */}
        <div className="chatbot-body" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {/* Loading session check */}
            {isOpen && !authChecked && (
              <div className="chatbot-loading" style={{ position: 'relative', margin: 'auto' }}>
                <div className="chatbot-loading-dots"><span /><span /><span /></div>
              </div>
            )}

            {/* Error block if non student */}
            {authChecked && !studentId && (
              <div style={{ margin: 'auto', textAlign: 'center', color: '#64748b' }}>
                <div style={{ marginBottom: '12px', opacity: 0.3, display: 'flex', justifyContent: 'center' }}>
                  <RobotIcon />
                </div>
                <p style={{ fontSize: '14px', fontWeight: 500 }}>AI Assistant is available</p>
                <p style={{ fontSize: '13px', marginTop: '4px' }}>exclusively for student accounts.</p>
              </div>
            )}

            {/* Empty Context Greeting */}
            {authChecked && studentId && messages.length === 0 && (
              <div style={{ textAlign: 'center', margin: 'auto 0', padding: '20px', color: '#64748b' }}>
                <div style={{ display: 'inline-block', marginBottom: '12px', background: 'var(--cw-brand-light)', padding: '12px', borderRadius: '16px', color: 'var(--cw-brand)' }}>
                  <RobotIcon />
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '6px' }}>Hi, {studentName}!</h4>
                <p style={{ fontSize: '13.5px', lineHeight: 1.5 }}>Ask me about your attendance, subject notes, assignments, or events.</p>
              </div>
            )}

            {/* Message Map */}
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', width: '100%' }}>
                
                {msg.role === 'ai' && (
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--cw-brand), var(--cw-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0, marginRight: '8px', alignSelf: 'flex-end' }}>
                     <SparkleIcon />
                  </div>
                )}
                
                <div style={{
                  maxWidth: '75%', 
                  padding: '12px 16px', 
                  fontSize: '14px', 
                  lineHeight: '1.5', 
                  whiteSpace: 'pre-wrap',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.04)',
                  backgroundColor: msg.role === 'user' ? 'var(--cw-brand)' : msg.isError ? '#fee2e2' : '#ffffff',
                  color: msg.role === 'user' ? '#fff' : msg.isError ? '#ef4444' : '#1e293b',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  border: msg.role === 'ai' ? '1px solid #e2e8f0' : 'none'
                }}>
                  {msg.text || (msg.role === "ai" && isSending ? (
                     <div className="chatbot-loading-dots" style={{ margin: '4px 0', gap: '4px' }}>
                       <span style={{width:'6px',height:'6px',backgroundColor:'var(--cw-brand)'}}></span>
                       <span style={{width:'6px',height:'6px',backgroundColor:'var(--cw-brand)'}}></span>
                       <span style={{width:'6px',height:'6px',backgroundColor:'var(--cw-brand)'}}></span>
                     </div>
                  ) : "")}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Chat Controller / Keyboard Input */}
          <div style={{ padding: '14px', background: '#ffffff', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!studentId || isSending}
              placeholder={studentId ? "Message CampusFlow..." : "Login required"}
              rows={1}
              style={{
                flex: 1, backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', color: '#1e293b', resize: 'none',
                fontFamily: 'inherit', fontSize: '14px', padding: '12px 14px', maxHeight: '100px', borderRadius: '24px',
                outline: 'none', transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--cw-brand)'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
            <button
              onClick={sendMessage}
              disabled={!inputText.trim() || isSending || !studentId}
              style={{
                width: '42px', height: '42px', flexShrink: 0,
                background: inputText.trim() && studentId && !isSending ? 'var(--cw-brand)' : '#e2e8f0',
                color: '#ffffff',
                border: 'none', borderRadius: '50%',
                cursor: inputText.trim() && studentId && !isSending ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                boxShadow: inputText.trim() && studentId && !isSending ? '0 4px 10px rgba(37,99,235,0.2)' : 'none'
              }}
            >
              <SendIcon />
            </button>
          </div>
        </div>

        {/* Footer badge */}
        <div className="chatbot-footer">
          <SparkleIcon />
          <span>Powered by CampusFlow AI</span>
        </div>
      </div>

      {/* ── Launcher button ── */}
      {!isOpen && (
        <button
          id="chatbot-launcher"
          className={["chatbot-launcher", pulseActive ? "chatbot-launcher--pulse" : ""].join(" ")}
          onClick={handleOpen}
          aria-label="Open Campus Assistant chatbot"
          title="Chat with Campus Assistant"
        >
          <span className="chatbot-launcher-icon">
            <RobotIcon />
          </span>
          <span className="chatbot-launcher-label">Ask AI</span>
          {pulseActive && <span className="chatbot-launcher-ring" aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
