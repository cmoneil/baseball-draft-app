export const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500&display=swap');`;

export const S = {
  app: { background: "#0a1628", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" },
  header: { background: "linear-gradient(135deg, #0f2040 0%, #0a1628 100%)", borderBottom: "2px solid #f0b429", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 },
  headerTitle: { fontFamily: "'Oswald', sans-serif", fontSize: 22, fontWeight: 700, color: "#f0b429", letterSpacing: 2, margin: 0 },
  headerSub: { fontSize: 11, color: "#64748b", letterSpacing: 1, fontFamily: "'IBM Plex Mono', monospace" },
  statusBar: { display: "flex", alignItems: "center", gap: 12, fontSize: 11, fontFamily: "'IBM Plex Mono', monospace" },
  statusDot: (ok) => ({ width: 7, height: 7, borderRadius: "50%", background: ok ? "#22c55e" : "#ef4444", display: "inline-block", marginRight: 4, animation: ok ? "pulse 2s infinite" : "none" }),
  tabs: { display: "flex", gap: 2, padding: "10px 16px 0", background: "#0a1628", borderBottom: "1px solid #1e3a5f" },
  tab: (active) => ({ padding: "8px 18px", cursor: "pointer", fontFamily: "'Oswald', sans-serif", fontSize: 13, letterSpacing: 1, fontWeight: active ? 600 : 400, color: active ? "#f0b429" : "#64748b", borderBottom: active ? "2px solid #f0b429" : "2px solid transparent", background: "none", border: "none", outline: "none", transition: "color 0.2s" }),
  body: { padding: "16px 16px" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 },
  card: (highlight) => ({ background: highlight ? "#0d2347" : "#111e35", border: `1px solid ${highlight ? "#3b82f6" : "#1e3a5f"}`, borderRadius: 6, overflow: "hidden" }),
  cardHeader: (highlight) => ({ padding: "8px 12px", background: highlight ? "#1a3a6e" : "#162040", borderBottom: `1px solid ${highlight ? "#3b82f6" : "#1e3a5f"}`, display: "flex", justifyContent: "space-between", alignItems: "center" }),
  cardTitle: (highlight) => ({ fontFamily: "'Oswald', sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: 1, color: highlight ? "#60a5fa" : "#94a3b8" }),
  playerRow: (isKeeper) => ({ display: "flex", alignItems: "center", padding: "4px 10px", borderBottom: "1px solid #0f1f38", gap: 6, fontSize: 12 }),
  posTag: (pos) => {
    const colors = { C:"#8b5cf6", "1B":"#3b82f6", "2B":"#06b6d4", "3B":"#f59e0b", SS:"#10b981", CO:"#f97316", MI:"#14b8a6", OF:"#22c55e", UT:"#6366f1", SP:"#ef4444", P:"#f43f5e", RP:"#ec4899" };
    return { minWidth: 28, textAlign: "center", padding: "1px 4px", borderRadius: 3, fontSize: 10, fontWeight: 600, fontFamily: "'Oswald', sans-serif", background: (colors[pos] || "#64748b") + "33", color: colors[pos] || "#94a3b8", border: `1px solid ${(colors[pos] || "#64748b")}55` };
  },
  playerName: (isKeeper, isDraftedToday) => ({ flex: 1, fontSize: 12, color: isDraftedToday ? "#f0b429" : isKeeper ? "#94a3b8" : "#e2e8f0", fontWeight: isDraftedToday ? 600 : 400 }),
  salary: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#475569" },
  mlbTeam: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#334155", minWidth: 28 },
  input: { background: "#0f2040", border: "1px solid #1e3a5f", borderRadius: 4, color: "#e2e8f0", padding: "7px 10px", fontSize: 13, outline: "none", fontFamily: "'Inter', sans-serif" },
  button: (variant) => ({
    padding: "7px 14px", borderRadius: 4, cursor: "pointer", fontSize: 12, fontFamily: "'Oswald', sans-serif", letterSpacing: 1, fontWeight: 600, border: "none", outline: "none",
    background: variant === "gold" ? "#f0b429" : variant === "red" ? "#dc2626" : variant === "ghost" ? "transparent" : "#1e3a5f",
    color: variant === "gold" ? "#0a1628" : variant === "ghost" ? "#64748b" : "#e2e8f0",
    transition: "opacity 0.2s",
  }),
  section: { marginBottom: 16 },
  label: { fontSize: 11, fontFamily: "'Oswald', sans-serif", letterSpacing: 1, color: "#64748b", display: "block", marginBottom: 4 },
  statBox: { background: "#111e35", border: "1px solid #1e3a5f", borderRadius: 6, padding: "10px 14px", textAlign: "center" },
  statNum: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 22, fontWeight: 500, color: "#f0b429" },
  statLabel: { fontSize: 11, color: "#64748b", fontFamily: "'Oswald', sans-serif", letterSpacing: 1 },
  chatBubble: (role) => ({ maxWidth: "85%", alignSelf: role === "user" ? "flex-end" : "flex-start", background: role === "user" ? "#1e3a5f" : "#111e35", border: `1px solid ${role === "user" ? "#3b82f6" : "#1e3a5f"}`, borderRadius: 8, padding: "10px 14px", fontSize: 13, lineHeight: 1.6 }),
  scrollBox: { overflowY: "auto", maxHeight: 340, display: "flex", flexDirection: "column", gap: 8, padding: "10px 0" },
};
