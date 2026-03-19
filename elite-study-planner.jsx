import { useState, useEffect, useRef } from "react";

// ── MOCK DATA ──────────────────────────────────────────────────────────────
const MOTIVATIONAL_MESSAGES = [
  "Progress, not perfection. You already showed up.",
  "One reset is worth ten breakdowns. You've got this.",
  "The best students aren't the ones who never fail — they're the ones who reset fastest.",
  "Your minimum win today is someone else's full day. Keep going.",
  "Consistency beats intensity every single time.",
  "Missing one day means nothing. Quitting does.",
];

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "History", "English", "Biology", "Economics", "Computer Science", "Philosophy", "Other"];

const INITIAL_TASKS = [
  { id: 1, title: "Review Chapter 4 — Calculus", subject: "Mathematics", priority: "high", duration: 60, status: "pending", difficulty: "hard", dueDate: "2026-03-20", notes: "Focus on integration by parts" },
  { id: 2, title: "Practice Essay Writing", subject: "English", priority: "medium", duration: 45, status: "done", difficulty: "medium", dueDate: "2026-03-19", notes: "" },
  { id: 3, title: "Flashcards — Organic Chemistry", subject: "Chemistry", priority: "high", duration: 30, status: "pending", difficulty: "hard", dueDate: "2026-03-21", notes: "Anki deck" },
  { id: 4, title: "Read History Chapter 7", subject: "History", priority: "low", duration: 40, status: "pending", difficulty: "easy", dueDate: "2026-03-22", notes: "" },
  { id: 5, title: "Physics Problem Set 3", subject: "Physics", priority: "high", duration: 90, status: "pending", difficulty: "hard", dueDate: "2026-03-20", notes: "Problems 12–25" },
];

const INITIAL_BLOCKS = [
  { id: 1, title: "Morning Deep Work", type: "deep study", start: "08:00", end: "09:30", subject: "Mathematics", color: "#f59e0b" },
  { id: 2, title: "Break", type: "break", start: "09:30", end: "10:00", subject: "", color: "#6b7280" },
  { id: 3, title: "Chemistry Revision", type: "revision", start: "10:00", end: "11:00", subject: "Chemistry", color: "#10b981" },
  { id: 4, title: "Lunch + Rest", type: "rest", start: "13:00", end: "14:00", subject: "", color: "#6b7280" },
  { id: 5, title: "Recovery Block", type: "catch-up", start: "17:00", end: "18:00", subject: "", color: "#8b5cf6" },
];

const WEEKLY_GOALS = [
  { id: 1, text: "Complete Calculus Chapter 4 & 5", done: false },
  { id: 2, text: "Write 2 practice essays", done: true },
  { id: 3, text: "Review all Chemistry flashcards", done: false },
  { id: 4, text: "Finish History Chapters 6–8", done: false },
];

const MOCK_ANALYTICS = {
  bySubject: [
    { subject: "Mathematics", hours: 8.5, color: "#f59e0b" },
    { subject: "Chemistry", hours: 5.0, color: "#10b981" },
    { subject: "Physics", hours: 6.2, color: "#3b82f6" },
    { subject: "English", hours: 3.0, color: "#ec4899" },
    { subject: "History", hours: 2.5, color: "#f97316" },
  ],
  weeklyCompletion: [72, 45, 88, 60, 91, 50, 78],
  streak: 5,
  resetDays: 3,
  recoveryRate: 84,
};

// ── HELPERS ────────────────────────────────────────────────────────────────
const today = new Date();
const dateStr = today.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
const BLOCK_COLORS = { "deep study": "#f59e0b", "practice": "#3b82f6", "revision": "#10b981", "break": "#6b7280", "catch-up": "#8b5cf6", "rest": "#6b7280" };

function getGreeting() {
  const h = today.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

// ── ICONS (inline SVG) ─────────────────────────────────────────────────────
const Icons = {
  Dashboard: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  Reset: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon"><path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 .49-7.51L1 10"/></svg>,
  Calendar: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  Chart: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  Settings: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>,
  Check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="icon-sm"><polyline points="20 6 9 17 4 12"/></svg>,
  Plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="icon-sm"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Sun: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon-sm"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  Moon: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon-sm"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
  Flame: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon-sm"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>,
  Trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon-sm"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
  AlertCircle: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="icon-sm"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
};

// ── MAIN APP ───────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(true);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [timeBlocks, setTimeBlocks] = useState(INITIAL_BLOCKS);
  const [top3, setTop3] = useState([INITIAL_TASKS[0], INITIAL_TASKS[2], INITIAL_TASKS[4]]);
  const [minimumWin, setMinimumWin] = useState("Review 10 chemistry flashcards");
  const [recoveryBlock, setRecoveryBlock] = useState("17:00–18:00 — Catch-up anything missed today");
  const [weeklyGoals, setWeeklyGoals] = useState(WEEKLY_GOALS);
  const [lowEnergyMode, setLowEnergyMode] = useState(false);
  const [nightResetStep, setNightResetStep] = useState(0);
  const [msgIdx] = useState(() => Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length));
  const [toast, setToast] = useState(null);
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);
  const pomodoroRef = useRef(null);

  const dm = darkMode;

  useEffect(() => {
    if (pomodoroActive) {
      pomodoroRef.current = setInterval(() => {
        setPomodoroTime(t => {
          if (t <= 1) { clearInterval(pomodoroRef.current); setPomodoroActive(false); showToast("🎉 Pomodoro complete!"); return 25 * 60; }
          return t - 1;
        });
      }, 1000);
    } else clearInterval(pomodoroRef.current);
    return () => clearInterval(pomodoroRef.current);
  }, [pomodoroActive]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  const completedTasks = tasks.filter(t => t.status === "done").length;
  const totalTasks = tasks.length;
  const progressPct = Math.round((completedTasks / totalTasks) * 100);

  function toggleTask(id) {
    setTasks(ts => ts.map(t => t.id === id ? { ...t, status: t.status === "done" ? "pending" : "done" } : t));
  }

  const theme = {
    bg: dm ? "#0d1117" : "#f8f7f4",
    surface: dm ? "#161b22" : "#ffffff",
    surface2: dm ? "#1c2230" : "#f0eeeb",
    border: dm ? "#2d3748" : "#e2ddd8",
    text: dm ? "#e8e3db" : "#1a1814",
    textMuted: dm ? "#8b8680" : "#756e66",
    accent: "#e8a838",
    accentSoft: dm ? "rgba(232,168,56,0.12)" : "rgba(232,168,56,0.1)",
    green: "#22c55e",
    purple: "#a78bfa",
    red: "#f87171",
    blue: "#60a5fa",
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,600;1,9..144,300&family=DM+Sans:wght@300;400;500&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    body{font-family:'DM Sans',sans-serif;background:${theme.bg};color:${theme.text};min-height:100vh;transition:background 0.3s,color 0.3s;}
    .icon{width:20px;height:20px;}
    .icon-sm{width:16px;height:16px;}
    .app{display:flex;min-height:100vh;}
    /* Sidebar */
    .sidebar{width:68px;background:${theme.surface};border-right:1px solid ${theme.border};display:flex;flex-direction:column;align-items:center;padding:24px 0;gap:8px;position:fixed;top:0;left:0;height:100vh;z-index:100;transition:background 0.3s,border 0.3s;}
    .logo{font-family:'Fraunces',serif;font-size:22px;color:${theme.accent};margin-bottom:16px;letter-spacing:-1px;}
    .nav-btn{width:44px;height:44px;border-radius:12px;border:none;background:transparent;color:${theme.textMuted};cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s;}
    .nav-btn:hover{background:${theme.accentSoft};color:${theme.accent};}
    .nav-btn.active{background:${theme.accentSoft};color:${theme.accent};}
    .nav-spacer{flex:1;}
    /* Main */
    .main{margin-left:68px;flex:1;padding:32px;max-width:960px;}
    /* Cards */
    .card{background:${theme.surface};border:1px solid ${theme.border};border-radius:16px;padding:24px;transition:background 0.3s,border 0.3s;}
    .card-sm{background:${theme.surface2};border:1px solid ${theme.border};border-radius:12px;padding:16px;}
    /* Typography */
    .display{font-family:'Fraunces',serif;font-weight:500;letter-spacing:-0.5px;}
    .label{font-size:11px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:${theme.textMuted};}
    /* Badges */
    .badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:500;}
    .badge-high{background:rgba(248,113,113,0.15);color:#f87171;}
    .badge-medium{background:rgba(251,191,36,0.15);color:#fbbf24;}
    .badge-low{background:rgba(34,197,94,0.15);color:#22c55e;}
    .badge-done{background:rgba(34,197,94,0.12);color:#22c55e;}
    .badge-hard{background:rgba(167,139,250,0.15);color:#a78bfa;}
    /* Progress */
    .progress-bar{height:6px;border-radius:3px;background:${theme.border};overflow:hidden;}
    .progress-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,${theme.accent},#f97316);transition:width 0.6s ease;}
    /* Buttons */
    .btn{display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:10px;border:none;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;transition:all 0.2s;}
    .btn-primary{background:${theme.accent};color:#0d1117;}
    .btn-primary:hover{opacity:0.9;transform:translateY(-1px);}
    .btn-ghost{background:transparent;color:${theme.textMuted};border:1px solid ${theme.border};}
    .btn-ghost:hover{background:${theme.surface2};color:${theme.text};}
    .btn-danger{background:rgba(248,113,113,0.12);color:#f87171;border:1px solid rgba(248,113,113,0.2);}
    .btn-success{background:rgba(34,197,94,0.12);color:#22c55e;border:1px solid rgba(34,197,94,0.2);}
    /* Checkbox */
    .check-box{width:20px;height:20px;border-radius:6px;border:1.5px solid ${theme.border};display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:all 0.15s;}
    .check-box.checked{background:${theme.green};border-color:${theme.green};}
    /* Input */
    .input{background:${theme.surface2};border:1px solid ${theme.border};border-radius:8px;padding:10px 14px;font-family:'DM Sans',sans-serif;font-size:14px;color:${theme.text};width:100%;outline:none;transition:border 0.2s;}
    .input:focus{border-color:${theme.accent};}
    .select{background:${theme.surface2};border:1px solid ${theme.border};border-radius:8px;padding:10px 14px;font-family:'DM Sans',sans-serif;font-size:14px;color:${theme.text};width:100%;outline:none;}
    /* Time block */
    .time-block{border-radius:10px;padding:12px 16px;display:flex;align-items:center;gap:12px;margin-bottom:8px;}
    /* Grid */
    .grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px;}
    .grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;}
    /* Toast */
    .toast{position:fixed;bottom:32px;left:50%;transform:translateX(-50%);background:${theme.accent};color:#0d1117;padding:12px 24px;border-radius:12px;font-weight:500;font-size:14px;z-index:9999;animation:slideUp 0.3s ease;}
    @keyframes slideUp{from{transform:translateX(-50%) translateY(20px);opacity:0;}to{transform:translateX(-50%) translateY(0);opacity:1;}}
    /* Pomodoro */
    .pomo{background:${theme.surface2};border:1px solid ${theme.border};border-radius:12px;padding:16px;text-align:center;}
    .pomo-time{font-family:'Fraunces',serif;font-size:40px;color:${theme.accent};line-height:1;}
    /* Responsive */
    @media(max-width:640px){.grid-2,.grid-3{grid-template-columns:1fr;}.main{padding:20px;}}
    /* Animations */
    .fade-in{animation:fadeIn 0.4s ease;}
    @keyframes fadeIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
    /* Night reset */
    .step-dot{width:8px;height:8px;border-radius:50%;background:${theme.border};transition:background 0.3s;}
    .step-dot.active{background:${theme.accent};}
    /* Streak */
    .streak-badge{background:linear-gradient(135deg,${theme.accent},#f97316);color:#0d1117;border-radius:12px;padding:8px 16px;font-weight:600;font-size:14px;display:inline-flex;align-items:center;gap:6px;}
    /* Bar chart */
    .bar{border-radius:4px 4px 0 0;transition:height 0.6s ease;}
    /* Low energy mode */
    .low-energy-banner{background:linear-gradient(135deg,rgba(167,139,250,0.15),rgba(96,165,250,0.1));border:1px solid rgba(167,139,250,0.3);border-radius:12px;padding:16px;margin-bottom:20px;}
  `;

  // ── PAGE COMPONENTS ──────────────────────────────────────────────────────

  function Dashboard() {
    const top3Done = top3.filter(t => t.status === "done").length;
    return (
      <div className="fade-in">
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <p className="label" style={{ marginBottom: 6 }}>{dateStr}</p>
          <h1 className="display" style={{ fontSize: 32, marginBottom: 8 }}>
            {getGreeting()} 👋
          </h1>
          <p style={{ color: theme.textMuted, fontSize: 15, fontStyle: "italic", fontFamily: "Fraunces, serif" }}>
            "{MOTIVATIONAL_MESSAGES[msgIdx]}"
          </p>
        </div>

        {lowEnergyMode && (
          <div className="low-energy-banner">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 18 }}>🌙</span>
              <strong style={{ color: theme.purple }}>Low Energy Mode Active</strong>
            </div>
            <p style={{ fontSize: 14, color: theme.textMuted }}>Today's plan is simplified. Focus only on your Minimum Win. Everything else is a bonus.</p>
          </div>
        )}

        {/* Day Progress */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div>
              <p className="label" style={{ marginBottom: 4 }}>Today's Progress</p>
              <h2 className="display" style={{ fontSize: 22 }}>{completedTasks} of {totalTasks} tasks done</h2>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ fontSize: 36, fontFamily: "Fraunces, serif", color: theme.accent }}>{progressPct}%</span>
            </div>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
            <div className="streak-badge"><Icons.Flame /> {MOCK_ANALYTICS.streak} day streak</div>
            <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => { setLowEnergyMode(!lowEnergyMode); showToast(lowEnergyMode ? "Normal mode restored" : "🌙 Low Energy Mode on"); }}>
              {lowEnergyMode ? "🌟 Normal Mode" : "🌙 Low Energy Mode"}
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 20 }}>
          {/* Top 3 Priorities */}
          <div className="card">
            <p className="label" style={{ marginBottom: 16 }}>Top 3 Priorities</p>
            {top3.map((task, i) => (
              <div key={task.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: i < 2 ? 14 : 0 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: theme.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, color: theme.accent, flexShrink: 0 }}>{i + 1}</div>
                <div
                  className="check-box"
                  style={task.status === "done" ? { background: theme.green, borderColor: theme.green } : {}}
                  onClick={() => {
                    toggleTask(task.id);
                    setTop3(prev => prev.map(t => t.id === task.id ? { ...t, status: t.status === "done" ? "pending" : "done" } : t));
                    if (task.status !== "done") showToast("✅ Priority complete!");
                  }}
                >
                  {task.status === "done" && <Icons.Check />}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, textDecoration: task.status === "done" ? "line-through" : "none", color: task.status === "done" ? theme.textMuted : theme.text }}>{task.title}</p>
                  <p style={{ fontSize: 12, color: theme.textMuted }}>{task.subject} · {task.duration}min</p>
                </div>
              </div>
            ))}
            {top3Done === 3 && (
              <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(34,197,94,0.1)", borderRadius: 10, border: "1px solid rgba(34,197,94,0.2)" }}>
                <p style={{ fontSize: 13, color: theme.green, fontWeight: 500 }}>🎉 All priorities done! Today is a win.</p>
              </div>
            )}
          </div>

          {/* Pomodoro + Minimum Win */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="pomo">
              <p className="label" style={{ marginBottom: 10 }}>Pomodoro Timer</p>
              <div className="pomo-time">{String(Math.floor(pomodoroTime / 60)).padStart(2, "0")}:{String(pomodoroTime % 60).padStart(2, "0")}</div>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}>
                <button className="btn btn-primary" style={{ fontSize: 13, padding: "8px 16px" }} onClick={() => setPomodoroActive(!pomodoroActive)}>{pomodoroActive ? "Pause" : "Start"}</button>
                <button className="btn btn-ghost" style={{ fontSize: 13, padding: "8px 16px" }} onClick={() => { setPomodoroActive(false); setPomodoroTime(25 * 60); }}>Reset</button>
              </div>
            </div>

            <div className="card-sm">
              <p className="label" style={{ marginBottom: 8 }}>⚡ Minimum Win</p>
              <p style={{ fontSize: 14, color: theme.text, lineHeight: 1.5 }}>{minimumWin}</p>
              <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 6 }}>If you do ONLY this today, it's still a win.</p>
            </div>
          </div>
        </div>

        {/* Recovery Block */}
        <div className="card" style={{ marginBottom: 20, borderLeft: `3px solid ${theme.purple}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p className="label" style={{ marginBottom: 4, color: theme.purple }}>Recovery Block</p>
              <p style={{ fontSize: 15 }}>{recoveryBlock}</p>
              <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 4 }}>This time is reserved — use it to catch up without stress.</p>
            </div>
            <span style={{ fontSize: 28 }}>🛡️</span>
          </div>
        </div>

        {/* Time Blocks Preview */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <p className="label">Today's Schedule</p>
            <button className="btn btn-ghost" style={{ fontSize: 12, padding: "6px 12px" }} onClick={() => setPage("reset")}>Edit</button>
          </div>
          {timeBlocks.slice(0, 4).map(b => (
            <div key={b.id} className="time-block" style={{ background: `${b.color}18`, borderLeft: `3px solid ${b.color}`, marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{b.title}</p>
                {b.subject && <p style={{ fontSize: 12, color: theme.textMuted }}>{b.subject}</p>}
              </div>
              <p style={{ fontSize: 13, color: theme.textMuted, fontFamily: "DM Sans" }}>{b.start}–{b.end}</p>
              <span className={`badge badge-${b.type === "catch-up" ? "hard" : b.type === "break" || b.type === "rest" ? "low" : "medium"}`}>{b.type}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function DailyReset() {
    const [newBlock, setNewBlock] = useState({ title: "", type: "deep study", start: "", end: "", subject: "" });
    const [newTask, setNewTask] = useState({ title: "", subject: "Mathematics", priority: "medium", duration: 30, difficulty: "medium", dueDate: "", notes: "" });
    const [showAddTask, setShowAddTask] = useState(false);
    const [showAddBlock, setShowAddBlock] = useState(false);

    const NIGHT_RESET_STEPS = [
      {
        title: "Review Today 🌅",
        content: (
          <div>
            <p style={{ color: theme.textMuted, marginBottom: 20, lineHeight: 1.6 }}>No judgment. Just look at what happened today.</p>
            {tasks.map(t => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div className={`check-box ${t.status === "done" ? "checked" : ""}`} onClick={() => toggleTask(t.id)}>
                  {t.status === "done" && <Icons.Check />}
                </div>
                <span style={{ flex: 1, fontSize: 14, color: t.status === "done" ? theme.textMuted : theme.text, textDecoration: t.status === "done" ? "line-through" : "none" }}>{t.title}</span>
                {t.status !== "done" && (
                  <button className="btn btn-ghost" style={{ fontSize: 12, padding: "4px 10px" }} onClick={() => { toggleTask(t.id); showToast("Moved to recovery ✓"); }}>
                    Move to recovery
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      },
      {
        title: "Set Tomorrow's Top 3 🎯",
        content: (
          <div>
            <p style={{ color: theme.textMuted, marginBottom: 20, lineHeight: 1.6 }}>Pick the 3 most important tasks for tomorrow. Not 10. Not 5. Three.</p>
            {tasks.filter(t => t.status !== "done").slice(0, 5).map((t, i) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12, padding: "12px 16px", borderRadius: 10, border: `1px solid ${top3.find(x => x.id === t.id) ? theme.accent : theme.border}`, background: top3.find(x => x.id === t.id) ? theme.accentSoft : theme.surface2, cursor: "pointer" }}
                onClick={() => {
                  const isIn = top3.find(x => x.id === t.id);
                  if (isIn) setTop3(p => p.filter(x => x.id !== t.id));
                  else if (top3.length < 3) { setTop3(p => [...p, t]); showToast("Added to Top 3"); }
                  else showToast("Top 3 is full — remove one first");
                }}>
                <span style={{ fontSize: 13, color: top3.find(x => x.id === t.id) ? theme.accent : theme.textMuted, fontWeight: 600 }}>{top3.findIndex(x => x.id === t.id) >= 0 ? `#${top3.findIndex(x => x.id === t.id) + 1}` : "+"}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14 }}>{t.title}</p>
                  <p style={{ fontSize: 12, color: theme.textMuted }}>{t.subject}</p>
                </div>
              </div>
            ))}
          </div>
        )
      },
      {
        title: "Set Your Minimum Win 🏅",
        content: (
          <div>
            <p style={{ color: theme.textMuted, marginBottom: 20, lineHeight: 1.6 }}>What's the ONE thing that, if done, makes tomorrow a success — even on a hard day?</p>
            <input className="input" value={minimumWin} onChange={e => setMinimumWin(e.target.value)} placeholder="e.g. Read one chapter of Economics" />
            <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 8 }}>Keep it small. Keep it specific. You'll thank yourself tomorrow.</p>
          </div>
        )
      },
      {
        title: "Plan Your Recovery Block 🛡️",
        content: (
          <div>
            <p style={{ color: theme.textMuted, marginBottom: 20, lineHeight: 1.6 }}>Block time tomorrow specifically for catching up. This is not wasted time — it's your safety net.</p>
            <input className="input" value={recoveryBlock} onChange={e => setRecoveryBlock(e.target.value)} placeholder="e.g. 17:00–18:00 — Catch-up anything missed" />
          </div>
        )
      },
      {
        title: "You're Set. Sleep Well. 🌙",
        content: (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>🌟</div>
            <h3 className="display" style={{ fontSize: 24, marginBottom: 12 }}>Reset complete.</h3>
            <p style={{ color: theme.textMuted, lineHeight: 1.7, marginBottom: 20 }}>You've done everything you need. Your plan for tomorrow is ready. Stop thinking, start resting.</p>
            <div className="streak-badge" style={{ margin: "0 auto", display: "inline-flex" }}><Icons.Flame /> Day {MOCK_ANALYTICS.streak + 1} streak starts tomorrow</div>
          </div>
        )
      }
    ];

    return (
      <div className="fade-in">
        <div style={{ marginBottom: 32 }}>
          <p className="label" style={{ marginBottom: 6 }}>Daily Reset</p>
          <h1 className="display" style={{ fontSize: 28, marginBottom: 8 }}>Plan. Reset. Repeat.</h1>
          <p style={{ color: theme.textMuted, fontSize: 14 }}>Use the Night Reset Flow to close today and set up tomorrow — or manage your tasks and schedule below.</p>
        </div>

        {/* Night Reset Flow */}
        <div className="card" style={{ marginBottom: 24, borderTop: `3px solid ${theme.accent}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <p className="label" style={{ marginBottom: 4 }}>Night Reset Flow</p>
              <h2 className="display" style={{ fontSize: 20 }}>{NIGHT_RESET_STEPS[nightResetStep].title}</h2>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {NIGHT_RESET_STEPS.map((_, i) => <div key={i} className={`step-dot ${i === nightResetStep ? "active" : ""}`} />)}
            </div>
          </div>
          {NIGHT_RESET_STEPS[nightResetStep].content}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
            <button className="btn btn-ghost" onClick={() => setNightResetStep(s => Math.max(0, s - 1))} disabled={nightResetStep === 0}>← Back</button>
            {nightResetStep < NIGHT_RESET_STEPS.length - 1
              ? <button className="btn btn-primary" onClick={() => setNightResetStep(s => s + 1)}>Continue →</button>
              : <button className="btn btn-success" onClick={() => { setNightResetStep(0); showToast("🌙 Night reset saved!"); }}>Finish & Sleep</button>}
          </div>
        </div>

        {/* Task Manager */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <p className="label">All Tasks</p>
            <button className="btn btn-primary" style={{ fontSize: 13, padding: "8px 14px" }} onClick={() => setShowAddTask(!showAddTask)}><Icons.Plus /> Add Task</button>
          </div>

          {showAddTask && (
            <div className="card-sm" style={{ marginBottom: 16 }}>
              <div className="grid-2" style={{ marginBottom: 12 }}>
                <input className="input" placeholder="Task title" value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} />
                <select className="select" value={newTask.subject} onChange={e => setNewTask({ ...newTask, subject: e.target.value })}>
                  {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="grid-3" style={{ marginBottom: 12 }}>
                <select className="select" value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
                  <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                </select>
                <select className="select" value={newTask.difficulty} onChange={e => setNewTask({ ...newTask, difficulty: e.target.value })}>
                  <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                </select>
                <input className="input" type="number" placeholder="Duration (min)" value={newTask.duration} onChange={e => setNewTask({ ...newTask, duration: Number(e.target.value) })} />
              </div>
              <div className="grid-2" style={{ marginBottom: 12 }}>
                <input className="input" type="date" value={newTask.dueDate} onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })} />
                <input className="input" placeholder="Notes (optional)" value={newTask.notes} onChange={e => setNewTask({ ...newTask, notes: e.target.value })} />
              </div>
              <button className="btn btn-primary" onClick={() => {
                if (!newTask.title) return;
                setTasks(ts => [...ts, { ...newTask, id: Date.now(), status: "pending" }]);
                setNewTask({ title: "", subject: "Mathematics", priority: "medium", duration: 30, difficulty: "medium", dueDate: "", notes: "" });
                setShowAddTask(false);
                showToast("Task added ✓");
              }}>Save Task</button>
            </div>
          )}

          {tasks.map(task => (
            <div key={task.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0", borderBottom: `1px solid ${theme.border}` }}>
              <div className={`check-box ${task.status === "done" ? "checked" : ""}`} onClick={() => { toggleTask(task.id); if (task.status !== "done") showToast("Task complete! ✅"); }}>
                {task.status === "done" && <Icons.Check />}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 500, textDecoration: task.status === "done" ? "line-through" : "none", color: task.status === "done" ? theme.textMuted : theme.text }}>{task.title}</p>
                <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, color: theme.textMuted }}>{task.subject}</span>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <span className={`badge badge-${task.difficulty}`}>{task.difficulty}</span>
                  <span style={{ fontSize: 12, color: theme.textMuted }}>{task.duration}min</span>
                  {task.dueDate && <span style={{ fontSize: 12, color: theme.textMuted }}>Due {task.dueDate}</span>}
                </div>
              </div>
              <button style={{ background: "transparent", border: "none", cursor: "pointer", color: theme.textMuted, padding: 4 }} onClick={() => { setTasks(ts => ts.filter(t => t.id !== task.id)); showToast("Task removed"); }}>
                <Icons.Trash />
              </button>
            </div>
          ))}
        </div>

        {/* Time Block Manager */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <p className="label">Time Blocks</p>
            <button className="btn btn-primary" style={{ fontSize: 13, padding: "8px 14px" }} onClick={() => setShowAddBlock(!showAddBlock)}><Icons.Plus /> Add Block</button>
          </div>

          {showAddBlock && (
            <div className="card-sm" style={{ marginBottom: 16 }}>
              <div className="grid-2" style={{ marginBottom: 12 }}>
                <input className="input" placeholder="Block title" value={newBlock.title} onChange={e => setNewBlock({ ...newBlock, title: e.target.value })} />
                <select className="select" value={newBlock.type} onChange={e => setNewBlock({ ...newBlock, type: e.target.value })}>
                  {Object.keys(BLOCK_COLORS).map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid-3" style={{ marginBottom: 12 }}>
                <input className="input" type="time" value={newBlock.start} onChange={e => setNewBlock({ ...newBlock, start: e.target.value })} />
                <input className="input" type="time" value={newBlock.end} onChange={e => setNewBlock({ ...newBlock, end: e.target.value })} />
                <select className="select" value={newBlock.subject} onChange={e => setNewBlock({ ...newBlock, subject: e.target.value })}>
                  <option value="">No subject</option>
                  {SUBJECTS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <button className="btn btn-primary" onClick={() => {
                if (!newBlock.title || !newBlock.start || !newBlock.end) return;
                setTimeBlocks(bs => [...bs, { ...newBlock, id: Date.now(), color: BLOCK_COLORS[newBlock.type] || theme.accent }]);
                setNewBlock({ title: "", type: "deep study", start: "", end: "", subject: "" });
                setShowAddBlock(false);
                showToast("Block added ✓");
              }}>Save Block</button>
            </div>
          )}

          {timeBlocks.map(b => (
            <div key={b.id} className="time-block" style={{ background: `${b.color}15`, borderLeft: `3px solid ${b.color}`, marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{b.title}</p>
                {b.subject && <p style={{ fontSize: 12, color: theme.textMuted }}>{b.subject}</p>}
              </div>
              <p style={{ fontSize: 13, color: theme.textMuted }}>{b.start}–{b.end}</p>
              <span className="badge badge-medium" style={{ background: `${b.color}20`, color: b.color }}>{b.type}</span>
              <button style={{ background: "transparent", border: "none", cursor: "pointer", color: theme.textMuted, padding: 4 }} onClick={() => { setTimeBlocks(bs => bs.filter(x => x.id !== b.id)); showToast("Block removed"); }}>
                <Icons.Trash />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function WeeklyVision() {
    const [newGoal, setNewGoal] = useState("");
    const maxHours = Math.max(...MOCK_ANALYTICS.bySubject.map(s => s.hours));

    return (
      <div className="fade-in">
        <div style={{ marginBottom: 32 }}>
          <p className="label" style={{ marginBottom: 6 }}>Weekly Vision</p>
          <h1 className="display" style={{ fontSize: 28 }}>The Big Picture</h1>
          <p style={{ color: theme.textMuted, fontSize: 14, marginTop: 8 }}>Light planning for the week. Keep it simple — you don't need a perfect plan.</p>
        </div>

        <div className="grid-2" style={{ marginBottom: 20 }}>
          {/* Weekly Goals */}
          <div className="card">
            <p className="label" style={{ marginBottom: 16 }}>Weekly Goals</p>
            {weeklyGoals.map(g => (
              <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div className={`check-box ${g.done ? "checked" : ""}`} onClick={() => setWeeklyGoals(gs => gs.map(x => x.id === g.id ? { ...x, done: !x.done } : x))}>
                  {g.done && <Icons.Check />}
                </div>
                <span style={{ fontSize: 14, flex: 1, textDecoration: g.done ? "line-through" : "none", color: g.done ? theme.textMuted : theme.text }}>{g.text}</span>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <input className="input" placeholder="Add a weekly goal..." value={newGoal} onChange={e => setNewGoal(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && newGoal) { setWeeklyGoals(g => [...g, { id: Date.now(), text: newGoal, done: false }]); setNewGoal(""); }}} />
              <button className="btn btn-primary" style={{ padding: "10px 14px" }} onClick={() => { if (newGoal) { setWeeklyGoals(g => [...g, { id: Date.now(), text: newGoal, done: false }]); setNewGoal(""); }}}>
                <Icons.Plus />
              </button>
            </div>
          </div>

          {/* Upcoming Deadlines */}
          <div className="card">
            <p className="label" style={{ marginBottom: 16 }}>Upcoming Deadlines</p>
            {tasks.filter(t => t.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).map(t => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14, padding: "10px 12px", borderRadius: 10, background: theme.surface2, border: `1px solid ${theme.border}` }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 500 }}>{t.title}</p>
                  <p style={{ fontSize: 12, color: theme.textMuted }}>{t.subject}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 12, color: theme.accent }}>{t.dueDate}</p>
                  <span className={`badge badge-${t.priority}`}>{t.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Study Hours by Subject */}
        <div className="card" style={{ marginBottom: 20 }}>
          <p className="label" style={{ marginBottom: 20 }}>Study Hours This Week</p>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: 120 }}>
            {MOCK_ANALYTICS.bySubject.map(s => (
              <div key={s.subject} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <p style={{ fontSize: 11, color: s.color, fontWeight: 600 }}>{s.hours}h</p>
                <div className="bar" style={{ width: "100%", height: `${(s.hours / maxHours) * 80}px`, background: `${s.color}30`, border: `2px solid ${s.color}50`, position: "relative", display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", background: s.color, borderRadius: "3px 3px 0 0", height: `${(s.hours / maxHours) * 100}%` }} />
                </div>
                <p style={{ fontSize: 10, color: theme.textMuted, textAlign: "center", lineHeight: 1.2 }}>{s.subject.split(" ")[0]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Habit Streaks */}
        <div className="card">
          <p className="label" style={{ marginBottom: 16 }}>Habit Tracker</p>
          <div className="grid-3">
            {[
              { label: "Reset Streak", value: `${MOCK_ANALYTICS.streak} days`, icon: "🔥", color: theme.accent },
              { label: "Recovery Rate", value: `${MOCK_ANALYTICS.recoveryRate}%`, icon: "🛡️", color: theme.green },
              { label: "Reset Days Done", value: MOCK_ANALYTICS.resetDays, icon: "🌙", color: theme.purple },
            ].map(stat => (
              <div key={stat.label} className="card-sm" style={{ textAlign: "center", border: `1px solid ${stat.color}30` }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
                <p style={{ fontSize: 22, fontFamily: "Fraunces, serif", fontWeight: 500, color: stat.color }}>{stat.value}</p>
                <p className="label" style={{ marginTop: 4, fontSize: 10 }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function Analytics() {
    const maxBar = Math.max(...MOCK_ANALYTICS.weeklyCompletion);
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    return (
      <div className="fade-in">
        <div style={{ marginBottom: 32 }}>
          <p className="label" style={{ marginBottom: 6 }}>Analytics</p>
          <h1 className="display" style={{ fontSize: 28 }}>Your Study Insights</h1>
          <p style={{ color: theme.textMuted, fontSize: 14, marginTop: 8 }}>Consistency over perfection. Here's what the numbers say.</p>
        </div>

        {/* KPI Row */}
        <div className="grid-3" style={{ marginBottom: 20 }}>
          {[
            { label: "Total Study Hours", value: "25.2h", sub: "This week", color: theme.accent },
            { label: "Avg Completion", value: "69%", sub: "7-day average", color: theme.blue },
            { label: "Tasks Completed", value: `${completedTasks}/${totalTasks}`, sub: "Today", color: theme.green },
          ].map(k => (
            <div key={k.label} className="card" style={{ borderTop: `3px solid ${k.color}` }}>
              <p style={{ fontSize: 32, fontFamily: "Fraunces, serif", fontWeight: 500, color: k.color }}>{k.value}</p>
              <p style={{ fontSize: 14, fontWeight: 500, marginTop: 4 }}>{k.label}</p>
              <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>{k.sub}</p>
            </div>
          ))}
        </div>

        {/* Weekly Completion Chart */}
        <div className="card" style={{ marginBottom: 20 }}>
          <p className="label" style={{ marginBottom: 20 }}>7-Day Completion Rate</p>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 140 }}>
            {MOCK_ANALYTICS.weeklyCompletion.map((pct, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <p style={{ fontSize: 11, color: theme.textMuted }}>{pct}%</p>
                <div style={{ width: "100%", background: theme.border, borderRadius: 6, height: 100, display: "flex", alignItems: "flex-end", overflow: "hidden" }}>
                  <div style={{ width: "100%", height: `${pct}%`, background: pct >= 80 ? theme.green : pct >= 60 ? theme.accent : theme.textMuted, borderRadius: 6, transition: "height 0.6s ease" }} />
                </div>
                <p style={{ fontSize: 11, color: theme.textMuted }}>{days[i]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid-2">
          {/* Subject Breakdown */}
          <div className="card">
            <p className="label" style={{ marginBottom: 16 }}>Hours by Subject</p>
            {MOCK_ANALYTICS.bySubject.map(s => (
              <div key={s.subject} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13 }}>{s.subject}</span>
                  <span style={{ fontSize: 13, color: s.color, fontWeight: 600 }}>{s.hours}h</span>
                </div>
                <div className="progress-bar">
                  <div style={{ height: "100%", borderRadius: 3, background: s.color, width: `${(s.hours / 10) * 100}%`, transition: "width 0.6s ease" }} />
                </div>
              </div>
            ))}
          </div>

          {/* Insights */}
          <div className="card">
            <p className="label" style={{ marginBottom: 16 }}>Smart Insights</p>
            {[
              { icon: "⏰", title: "Peak productivity", text: "You study best between 08:00–10:00 AM. Protect that time." },
              { icon: "📈", title: "Best subject", text: "Mathematics: highest completion rate at 82%." },
              { icon: "⚠️", title: "Needs attention", text: "History is your most skipped subject this week." },
              { icon: "🔁", title: "Recovery rate", text: `${MOCK_ANALYTICS.recoveryRate}% of missed tasks were rescheduled — excellent!` },
            ].map((ins, i) => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: i < 3 ? 16 : 0 }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{ins.icon}</span>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500 }}>{ins.title}</p>
                  <p style={{ fontSize: 12, color: theme.textMuted, marginTop: 2, lineHeight: 1.5 }}>{ins.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function Settings() {
    return (
      <div className="fade-in">
        <div style={{ marginBottom: 32 }}>
          <p className="label" style={{ marginBottom: 6 }}>Settings</p>
          <h1 className="display" style={{ fontSize: 28 }}>Preferences</h1>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <p className="label" style={{ marginBottom: 20 }}>Appearance</p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <p style={{ fontSize: 15, fontWeight: 500 }}>Theme</p>
              <p style={{ fontSize: 13, color: theme.textMuted, marginTop: 2 }}>Switch between dark and light mode</p>
            </div>
            <button className="btn btn-ghost" onClick={() => setDarkMode(!darkMode)} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {darkMode ? <><Icons.Sun /> Light Mode</> : <><Icons.Moon /> Dark Mode</>}
            </button>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <p className="label" style={{ marginBottom: 20 }}>Study System</p>
          {[
            { label: "Low Energy Mode", desc: "Simplify the daily plan when energy is low", value: lowEnergyMode, toggle: () => setLowEnergyMode(!lowEnergyMode) },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <p style={{ fontSize: 15, fontWeight: 500 }}>{s.label}</p>
                <p style={{ fontSize: 13, color: theme.textMuted, marginTop: 2 }}>{s.desc}</p>
              </div>
              <div
                onClick={s.toggle}
                style={{ width: 48, height: 26, borderRadius: 13, background: s.value ? theme.accent : theme.border, cursor: "pointer", position: "relative", transition: "background 0.2s" }}
              >
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: s.value ? 25 : 3, transition: "left 0.2s" }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <p className="label" style={{ marginBottom: 16 }}>About Elite Study Planner</p>
          <p style={{ fontSize: 14, color: theme.textMuted, lineHeight: 1.8 }}>
            Built for students who struggle with consistency, not capability. This app measures success by <em>resets completed</em> — not perfect days. Every morning you plan, every night you reset: that's the only metric that matters.
          </p>
          <div style={{ marginTop: 16, padding: "12px 16px", background: theme.accentSoft, borderRadius: 10 }}>
            <p style={{ fontSize: 13, color: theme.accent, fontWeight: 500 }}>Version 1.0 · Elite Study Planner</p>
          </div>
        </div>
      </div>
    );
  }

  const pages = { dashboard: <Dashboard />, reset: <DailyReset />, weekly: <WeeklyVision />, analytics: <Analytics />, settings: <Settings /> };

  return (
    <>
      <style>{css}</style>
      <div className="app" style={{ background: theme.bg, color: theme.text }}>
        {/* Sidebar */}
        <nav className="sidebar">
          <div className="logo">E</div>
          {[
            { id: "dashboard", icon: <Icons.Dashboard /> },
            { id: "reset", icon: <Icons.Reset /> },
            { id: "weekly", icon: <Icons.Calendar /> },
            { id: "analytics", icon: <Icons.Chart /> },
          ].map(n => (
            <button key={n.id} className={`nav-btn ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)} title={n.id}>
              {n.icon}
            </button>
          ))}
          <div className="nav-spacer" />
          <button className="nav-btn" onClick={() => setDarkMode(!darkMode)} title="Toggle theme">
            {darkMode ? <Icons.Sun /> : <Icons.Moon />}
          </button>
          <button className={`nav-btn ${page === "settings" ? "active" : ""}`} onClick={() => setPage("settings")}>
            <Icons.Settings />
          </button>
        </nav>

        {/* Main Content */}
        <main className="main">
          {pages[page]}
        </main>

        {/* Toast */}
        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}
