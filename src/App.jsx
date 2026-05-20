import { useState, useEffect, useRef } from "react";
import {
  DEFAULT_SHEET_ID, DEFAULT_GID, MY_FARM, MY_ROSTER, MY_KEEPER_SALARIES,
  OTHER_TEAM_PLAYERS, SCORING_SYSTEM, ROSTER_TEMPLATE, NL_TEAMS,
} from "./constants";
import { FONTS, S } from "./styles";
import { useGameData } from "./hooks/useGameData";
import { useSheetData, parseSheetUrl } from "./hooks/useSheetData";
import ScoutModal from "./components/ScoutModal";

const DEFAULT_URL = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit?gid=${DEFAULT_GID}`;

export default function DraftApp() {
  const [sheetId, setSheetId] = useState(DEFAULT_SHEET_ID);
  const [gid, setGid] = useState(DEFAULT_GID);
  const [pendingUrl, setPendingUrl] = useState(DEFAULT_URL);
  const [urlError, setUrlError] = useState(null);
  const [activeTab, setActiveTab] = useState("board");
  const [watchlist, setWatchlist] = useState([]);
  const [watchName, setWatchName] = useState("");
  const [watchPos, setWatchPos] = useState("OF");
  const [watchNotes, setWatchNotes] = useState("");
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [posFilter, setPosFilter] = useState("ALL");
  const [showSettings, setShowSettings] = useState(false);
  const [extraContext, setExtraContext] = useState("");
  const [minorsClaimed, setMinorsClaimed] = useState({});
  const [minorsFilter, setMinorsFilter] = useState("NL");
  const [minorsPosFilter, setMinorsPosFilter] = useState("ALL");
  const [minorsSearch, setMinorsSearch] = useState("");
  const [scoutModal, setScoutModal] = useState(null);
  const [mlPosFilter, setMlPosFilter] = useState("ALL");
  const [mlShowProspectsOnly, setMlShowProspectsOnly] = useState(false);
  const [mlSearch, setMlSearch] = useState("");
  const [mlHideTaken, setMlHideTaken] = useState(false);
  const [mlProjections, setMlProjections] = useState({});
  const [mlProjLoading, setMlProjLoading] = useState(false);

  const { prospects, dynastyPlayers, posRankings, espnBlurbs, lawBlurbs } = useGameData();
  const { teams, loading, error, lastRefresh, countdown, fetchSheet } = useSheetData(sheetId, gid);

  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [aiMessages]);

  const takenNames = new Set(teams.flatMap(t => t.players.map(p => p.name.toUpperCase())));
  useEffect(() => {
    setWatchlist(w => w.map(p => ({ ...p, taken: takenNames.has(p.name.toUpperCase()) })));
  }, [teams]);

  const myTeam = teams.find(t => t.name.toLowerCase().includes("jayhawks"));
  const mySpent = myTeam?.players.reduce((s, p) => s + p.salary, 0) ?? 0;
  const myRemaining = (26 - mySpent).toFixed(1);
  const myPositions = myTeam?.players.map(p => p.pos) ?? [];
  const remainingSlots = (() => {
    const rem = [...ROSTER_TEMPLATE];
    for (const pos of myPositions) { const i = rem.indexOf(pos); if (i >= 0) rem.splice(i, 1); }
    return rem;
  })();

  const allKeepers = teams.flatMap(t => t.players.filter(p => p.isKeeper));
  const allDraftedToday = teams.flatMap(t => t.players.filter(p => !p.isKeeper));

  function buildAiContext() {
    const taken = teams.flatMap(t => t.players.map(p =>
      `${p.name} (${p.pos}/${p.mlb}) → ${t.name} @$${p.salary}M${p.isKeeper ? " [keeper]" : ""}`
    )).join("\n");

    const rosterPlayers = myTeam && myTeam.players.length > 0
      ? myTeam.players.map(p => ({
          pos: p.pos,
          name: p.name,
          mlb: p.mlb,
          salary: p.salary > 0 ? p.salary : (MY_KEEPER_SALARIES[p.name] || 0),
          isKeeper: p.isKeeper
        }))
      : Object.entries(MY_KEEPER_SALARIES)
          .filter(([,], i, arr) => arr.findIndex(([n]) => n === arr[i][0]) === i)
          .slice(0, 20)
          .map(([name, sal]) => ({ pos:"?", name, mlb:"", salary: sal, isKeeper: true }));
    const myRoster = rosterPlayers.map(p =>
      `  ${p.pos}: ${p.name}${p.mlb ? " ("+p.mlb+")" : ""} $${p.salary}M${p.isKeeper ? " [keeper]" : ""}`
    ).join("\n");

    const wl = watchlist.map(w => `  ${w.pos}: ${w.name}${w.taken ? " [TAKEN]" : " [available]"}${w.notes ? ` — ${w.notes}` : ""}`).join("\n") || "  (none)";
    const extra = extraContext ? `\nADDITIONAL CONTEXT / PROJECTIONS:\n${extraContext}` : "";

    const bpContext = `BP TOP 500 DYNASTY + POSITION RANKINGS — NL PLAYERS (${dynastyPlayers.length} total, sorted by dynasty rank):
MLB VETS (top ranked): ${dynastyPlayers.filter(p=>!p.isProspect).slice(0,20).map(p=>`${p.name} ${p.team} #${p.rank}`).join(", ")}
PROSPECTS: ${dynastyPlayers.filter(p=>p.isProspect).map(p=>`${p.name} ${p.team} ${p.pos} #${p.rank} dynasty${p.bpProspect ? ` (#${p.bpProspect} BP100)` : ""}${p.eta ? ` ETA:${p.eta}` : ""}`).join("; ")}`;

    const myFarmKeepers = prospects.filter(p => MY_FARM.has(p.name)).map(p => `  ${p.name} (${p.pos}, ${p.org})`).join("\n") || "  (none)";
    const nlTeamsSet = new Set(["ARI","ATL","CHC","CIN","COL","LAD","MIA","MIL","NYM","PHI","PIT","SD","SF","STL","WAS"]);
    const availableProspects = prospects.filter(p => nlTeamsSet.has(p.org) && !p.taken && !minorsClaimed[p.name])
      .map(p => {
        const ranks = [p.law&&"LAW#"+p.law, p.espn&&"ESPN#"+p.espn, p.bp&&"BP#"+p.bp, p.bpd&&"BPD#"+p.bpd].filter(Boolean).join(",");
        return "  " + p.name + " (" + p.pos + ", " + p.org + ") [" + ranks + "]";
      }).join("\n") || "  (none)";
    const takenProspects = prospects.filter(p => p.taken).map(p => "  " + p.name + " (" + p.org + ") -> " + (p.takenBy||"taken")).join("\n") || "  (none)";

    return `LIVE DRAFT STATE (${allDraftedToday.length} picks made today, ${allKeepers.length} keepers):
All taken players:
${taken || "(none yet)"}

MY TEAM — St. Louis Park Jayhawks:
${myRoster}
Salary: $${mySpent.toFixed(1)}M spent / $${myRemaining}M remaining
Positions still needed: ${remainingSlots.join(", ") || "FULL"}

MY FARM KEEPERS:
${myFarmKeepers}

MINORS DRAFT — AVAILABLE NL PROSPECTS:
${availableProspects}

MINORS DRAFT — TAKEN PROSPECTS:
${takenProspects}

MY WATCHLIST:
${wl}
${extra}

${bpContext}`;
  }

  const sendAiMessage = async (prefill) => {
    const text = prefill || aiInput.trim();
    if (!text || aiLoading) return;
    setAiInput("");
    const newMsgs = [...aiMessages, { role: "user", content: text }];
    setAiMessages(newMsgs);
    setAiLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are a fantasy baseball draft advisor for the UDICFBL — an 8-team NL-only auction keeper league. CRITICAL RULES: (1) $26M salary cap TOTAL per team — this is the entire budget for all 23 roster spots combined. If a team has $13M remaining, that $13M must cover every remaining roster spot, not just one player. Always factor in how many spots remain when discussing budget. (2) Only NL players eligible: ARI, ATL, CHC, CIN, COL, LAD, MIA, MIL, NYM, PHI, PIT, SD, SF, STL, WAS. Never suggest AL players. (3) Typical auction values: top stars $4-6M, good starters $1.5-3M, backups $0.3-1M, prospects $0.1-0.8M. The average player across the whole league costs ~$1.1M. (4) Never suggest a player will cost more than the team's remaining budget. Never suggest a total spend that exceeds $26M. Be concise and specific. Prioritize actionable advice.

${SCORING_SYSTEM}

${buildAiContext()}`,
          messages: newMsgs,
        }),
      });
      const data = await res.json();
      if (!res.ok) { console.error("AI API error:", JSON.stringify(data)); setAiMessages(m => [...m, { role: "assistant", content: `API Error ${res.status}: ${data?.error?.message || JSON.stringify(data)}` }]); setAiLoading(false); return; }
      const reply = data.content?.find(b => b.type === "text")?.text ?? "(no response)";
      setAiMessages(m => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      setAiMessages(m => [...m, { role: "assistant", content: `Error: ${e.message}` }]);
    } finally { setAiLoading(false); }
  };

  const addToWatchlist = () => {
    if (!watchName.trim()) return;
    setWatchlist(w => [...w, {
      name: watchName.trim(), pos: watchPos, notes: watchNotes.trim(),
      taken: takenNames.has(watchName.trim().toUpperCase()), id: Date.now(),
    }]);
    setWatchName(""); setWatchNotes("");
  };

  const removeFromWatchlist = (id) => setWatchlist(w => w.filter(p => p.id !== id));

  const generateProjections = async () => {
    if (mlProjLoading) return;
    setMlProjLoading(true);

    const CAP = 26;
    const teamSalaryContext = teams.length > 0
      ? teams.map(t => {
          const spent = t.players.reduce((s, p) => s + (p.salary || 0), 0);
          const remaining = (CAP - spent).toFixed(1);
          const slots = 23 - t.players.length;
          const positions = [...new Set(t.players.map(p => p.pos))].join(",");
          return `${t.name}: $${remaining}M remaining, ${slots} spots open, has: ${positions}`;
        }).join("\n")
      : "8 teams total, each with $26M cap. Estimated $8-15M remaining per team for auction picks.";

    const takenPosCounts = {};
    const takenForScarcity = teams.length > 0 ? teams.flatMap(t => t.players.map(p => p.name)) : [...OTHER_TEAM_PLAYERS];
    takenForScarcity.forEach(name => {
      const p = dynastyPlayers.find(x => x.name === name);
      if (p) takenPosCounts[p.pos] = (takenPosCounts[p.pos] || 0) + 1;
    });
    const scarcity = Object.entries(takenPosCounts).map(([pos, n]) => `${pos}: ${n} taken`).join(", ");

    const allTakenNames = teams.length > 0
      ? new Set(teams.flatMap(t => t.players.map(p => p.name)))
      : new Set([...OTHER_TEAM_PLAYERS, ...MY_ROSTER]);
    const nlAvail = dynastyPlayers.filter(p => !allTakenNames.has(p.name));
    const playerList = nlAvail.map(p => {
      const posRank = posRankings[p.name];
      const rankStr = posRank ? " [" + Object.entries(posRank).filter(([k]) => k.endsWith("Rank")).map(([k,v]) => k.replace("Rank","") + "#" + v).join(",") + "]" : "";
      return `${p.name} (${p.pos}, ${p.team}, age ${parseFloat(p.age).toFixed(1)}${p.isProspect ? ", ETA:" + (p.eta||"TBD") : ""}${rankStr}, BPD#${p.rank})`;
    }).join("\n");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: "You are an expert fantasy baseball auction analyst for the UDICFBL — an 8-team NL-only H2H keeper league. CRITICAL RULES: (1) $26M salary cap total per team, 23 roster spots. (2) ONLY NL players are eligible — ARI, ATL, CHC, CIN, COL, LAD, MIA, MIL, NYM, PHI, PIT, SD, SF, STL, WAS. Never include AL players. (3) All 8 teams combined spend ~$208M total on ~184 players, so average player value is ~$1.1M. (4) Realistic price ranges: elite stars $4-6M max (Elly De La Cruz, Ronald Acuna), very good players $2-4M, solid starters $1-2M, backups $0.3-1M, prospects $0.1-0.8M based on ETA. No player should exceed $6M. (5) Factor in position scarcity and team salary remaining. Return ONLY a valid JSON object with no markdown or explanation.",
          messages: [{
            role: "user",
            content: "Project auction values in $M for these available NL players. Use the team context and position scarcity to calibrate prices to reflect real competitive NL-only auction pressure.\n\nTEAM SALARY CONTEXT:\n" + teamSalaryContext + "\n\nPOSITION SCARCITY (already taken):\n" + scarcity + "\n\nAVAILABLE PLAYERS:\n" + playerList + "\n\nReturn JSON only, example format: {\"Elly De La Cruz\": 4.5, \"Paul Skenes\": 3.2}"
          }]
        })
      });
      const data = await res.json();
      if (!res.ok) { console.error("Projection API error:", JSON.stringify(data)); setMlProjLoading(false); return; }
      const text = data.content?.find(b => b.type === "text")?.text ?? "{}";
      const clean = text.replace(/```json|```/g, "").trim();
      const projObj = JSON.parse(clean);
      setMlProjections(projObj);
    } catch(e) {
      console.error("Projection error:", e);
    } finally {
      setMlProjLoading(false);
    }
  };

  const ALL_POS = ["ALL","C","1B","2B","3B","SS","CO","MI","OF","UT","SP","P","RP"];

  function applyUrl() {
    const parsed = parseSheetUrl(pendingUrl);
    if (!parsed) {
      setUrlError("Couldn't parse that URL — make sure it's a full Google Sheets link");
      return;
    }
    setSheetId(parsed.sheetId);
    setGid(parsed.gid);
    setShowSettings(false);
    setUrlError(null);
  }

  const renderPlayerRow = (p, showTeam = false) => (
    <div key={`${p.team}-${p.name}`} style={S.playerRow(p.isKeeper)}>
      <span style={S.posTag(p.pos)}>{p.pos}</span>
      <span style={S.playerName(p.isKeeper, !p.isKeeper)}>
        {p.name}
      </span>
      {showTeam && <span style={{ fontSize: 10, color: "#334155", fontFamily: "'IBM Plex Mono', monospace" }}>{p.team.split(" ").slice(-1)}</span>}
      <span style={S.mlbTeam}>{p.mlb}</span>
      <span style={S.salary}>${p.salary.toFixed(1)}</span>
    </div>
  );

  const tabDefs = [
    { id: "board", label: "DRAFT BOARD" },
    { id: "myteam", label: "MY TEAM" },
    { id: "minors", label: "MINORS DRAFT" },
    { id: "mlrankings", label: "ML RANKINGS" },
    { id: "watchlist", label: `WATCHLIST${watchlist.length > 0 ? ` (${watchlist.length})` : ""}` },
    { id: "ai", label: "AI ADVISOR" },
  ];

  return (
    <div style={S.app}>
      <ScoutModal modal={scoutModal} onClose={() => setScoutModal(null)} />
      <style>{`
        ${FONTS}
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0a1628; }
        ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 2px; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>

      {/* HEADER */}
      <div style={S.header}>
        <div>
          <div style={S.headerTitle}>⚾ UDICFBL DRAFT DAY</div>
          <div style={S.headerSub}>ST. LOUIS PARK JAYHAWKS · {new Date().getFullYear()} SEASON</div>
        </div>
        <div style={S.statusBar}>
          {loading && <span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid #f0b429", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />}
          <span>
            <span style={S.statusDot(!error)} />
            {error ? <span style={{ color: "#ef4444" }}>ERR</span> : lastRefresh ? <span style={{ color: "#22c55e" }}>LIVE</span> : "–"}
          </span>
          {lastRefresh && <span style={{ color: "#475569" }}>Updated {lastRefresh.toLocaleTimeString()} · next in {countdown}s</span>}
          <button onClick={fetchSheet} style={{ ...S.button("ghost"), fontSize: 11, padding: "4px 8px" }}>↺ REFRESH</button>
          <button onClick={() => setShowSettings(s => !s)} style={{ ...S.button("ghost"), fontSize: 11, padding: "4px 8px" }}>⚙</button>
        </div>
      </div>

      {/* SETTINGS PANEL */}
      {showSettings && (
        <div style={{ background: "#0f1f38", borderBottom: "1px solid #1e3a5f", padding: "12px 20px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: 300 }}>
            <label style={S.label}>GOOGLE SHEET URL</label>
            <input
              style={{ ...S.input, width: "100%" }}
              value={pendingUrl}
              onChange={e => { setPendingUrl(e.target.value); setUrlError(null); }}
              onKeyDown={e => e.key === "Enter" && applyUrl()}
              placeholder="https://docs.google.com/spreadsheets/d/..."
            />
            {urlError && <div style={{ color: "#ef4444", fontSize: 11, marginTop: 4 }}>{urlError}</div>}
          </div>
          <button onClick={applyUrl} style={S.button("gold")}>APPLY</button>
          <span style={{ fontSize: 11, color: "#475569", alignSelf: "center" }}>Paste the full Google Sheets URL</span>
        </div>
      )}

      {error && (
        <div style={{ background: "#1c0a0a", borderBottom: "1px solid #ef4444", padding: "8px 20px", fontSize: 12, color: "#ef4444" }}>
          ⚠ {error} · Make sure the sheet is publicly viewable (Share → Anyone with link)
        </div>
      )}

      {/* TABS */}
      <div style={S.tabs}>
        {tabDefs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={S.tab(activeTab === t.id)}>{t.label}</button>
        ))}
      </div>

      <div style={S.body}>

        {/* === DRAFT BOARD === */}
        {activeTab === "board" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 14 }}>
              {[
                { num: teams.length, label: "TEAMS" },
                { num: allKeepers.length, label: "KEEPERS" },
                { num: allDraftedToday.length, label: "DRAFTED TODAY" },
                { num: teams.reduce((s,t) => s + t.players.length, 0), label: "TOTAL PLAYERS" },
              ].map(({ num, label }) => (
                <div key={label} style={S.statBox}>
                  <div style={S.statNum}>{num}</div>
                  <div style={S.statLabel}>{label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 16, marginBottom: 10, fontSize: 11, color: "#64748b", fontFamily: "'IBM Plex Mono', monospace" }}>
              <span><span style={{ color: "#94a3b8" }}>Title Case</span> = keeper</span>
              <span><span style={{ color: "#f0b429" }}>ALL CAPS</span> = drafted today</span>
              <span><span style={{ color: "#60a5fa" }}>Blue border</span> = your team</span>
            </div>

            <div style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "wrap" }}>
              {ALL_POS.map(pos => (
                <button key={pos} onClick={() => setPosFilter(pos)} style={{ ...S.button(posFilter === pos ? "gold" : "default"), padding: "3px 10px", fontSize: 11 }}>{pos}</button>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10 }}>
              {teams.map(team => {
                const isMe = team.name.toLowerCase().includes("jayhawks");
                const filtered = posFilter === "ALL" ? team.players : team.players.filter(p => p.pos === posFilter);
                const teamSpent = team.players.reduce((s, p) => s + p.salary, 0);
                return (
                  <div key={team.name} style={S.card(isMe)}>
                    <div style={S.cardHeader(isMe)}>
                      <span style={S.cardTitle(isMe)}>{isMe ? "★ " : ""}{team.name.toUpperCase()}</span>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#f0b429" }}>
                        ${teamSpent.toFixed(1)}M / $26M
                      </span>
                    </div>
                    {filtered.length === 0
                      ? <div style={{ padding: "8px 10px", fontSize: 11, color: "#334155" }}>No {posFilter} players</div>
                      : filtered.map(p => (
                          <div key={p.name} style={{ display: "flex", alignItems: "center", padding: "3px 10px", borderBottom: "1px solid #0f1f38", gap: 6 }}>
                            <span style={S.posTag(p.pos)}>{p.pos}</span>
                            <span style={{ ...S.playerName(p.isKeeper, !p.isKeeper), fontSize: 11 }}>{p.name}</span>
                            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#334155" }}>{p.mlb}</span>
                            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#3d5a80" }}>${p.salary.toFixed(1)}</span>
                          </div>
                        ))
                    }
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* === MY TEAM === */}
        {activeTab === "myteam" && (
          <div style={{ maxWidth: 700 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 16 }}>
              {[
                { num: `$${mySpent.toFixed(1)}M`, label: "SPENT" },
                { num: `$${myRemaining}M`, label: "REMAINING" },
                { num: remainingSlots.length, label: "SLOTS LEFT" },
              ].map(({ num, label }) => (
                <div key={label} style={S.statBox}>
                  <div style={S.statNum}>{num}</div>
                  <div style={S.statLabel}>{label}</div>
                </div>
              ))}
            </div>

            {remainingSlots.length > 0 && (
              <div style={{ background: "#0f2040", border: "1px solid #1e3a5f", borderRadius: 6, padding: "10px 14px", marginBottom: 12 }}>
                <div style={{ ...S.label, marginBottom: 6 }}>POSITIONS NEEDED</div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {remainingSlots.map((pos, i) => (
                    <span key={i} style={{ ...S.posTag(pos), fontSize: 11, padding: "2px 7px" }}>{pos}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={S.card(true)}>
              <div style={S.cardHeader(true)}>
                <span style={S.cardTitle(true)}>★ ST. LOUIS PARK JAYHAWKS ROSTER</span>
                <span style={{ fontSize: 11, color: "#64748b" }}>{myTeam?.players.length ?? 0}/23</span>
              </div>
              {myTeam ? (
                myTeam.players.map(p => (
                  <div key={p.name} style={{ display: "flex", alignItems: "center", padding: "5px 12px", borderBottom: "1px solid #0f1f38", gap: 8 }}>
                    <span style={S.posTag(p.pos)}>{p.pos}</span>
                    <span style={{ flex: 1, fontSize: 13, color: !p.isKeeper ? "#f0b429" : "#cbd5e1", fontWeight: !p.isKeeper ? 600 : 400 }}>{p.name}</span>
                    <span style={{ fontSize: 11, color: "#475569", fontFamily: "'IBM Plex Mono', monospace" }}>{p.mlb}</span>
                    <span style={{ fontSize: 12, color: "#3d5a80", fontFamily: "'IBM Plex Mono', monospace" }}>${p.salary.toFixed(1)}M</span>
                    <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 10, background: p.isKeeper ? "#1e3a5f" : "#422006", color: p.isKeeper ? "#64748b" : "#f0b429" }}>
                      {p.isKeeper ? "KEEPER" : "NEW"}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ padding: 16, color: "#475569", fontSize: 13 }}>No roster data yet — waiting for sheet to load.</div>
              )}
            </div>
          </div>
        )}

        {/* === ML RANKINGS === */}
        {activeTab === "mlrankings" && (() => {
          const posGroup = (pos) => {
            if (["SP","RHP","LHP","RP"].includes(pos)) return "P";
            return pos;
          };

          const posGroups = ["ALL","C","1B","2B","3B","SS","OF","P","DH"];
          const norm = n => n.toLowerCase().normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .replace(/\s+(jr\.?|sr\.?|ii|iii|iv)$/i, "")
            .replace(/[^a-z ]/g, "").trim();
          const allSheetNorm = new Set(teams.flatMap(t => t.players.map(p => norm(p.name))));
          const mySheetNorm = new Set((myTeam?.players || []).map(p => norm(p.name)));
          const myRosterNorm = new Set([...MY_ROSTER].map(norm));
          const otherHardcodedNorm = new Set([...OTHER_TEAM_PLAYERS].map(norm));
          const myNames = { has: n => mySheetNorm.has(norm(n)) || myRosterNorm.has(norm(n)) };
          const otherTeamNames = {
            has: n => {
              const nn = norm(n);
              if (teams.length > 0) return allSheetNorm.has(nn) && !mySheetNorm.has(nn);
              return otherHardcodedNorm.has(nn);
            }
          };
          const filtered = dynastyPlayers
            .filter(p => !mlHideTaken || (!otherTeamNames.has(p.name) && !myNames.has(p.name)))
            .filter(p => mlPosFilter === "ALL" || posGroup(p.pos) === mlPosFilter)
            .filter(p => !mlShowProspectsOnly || p.isProspect)
            .filter(p => !mlSearch || p.name.toLowerCase().includes(mlSearch.toLowerCase()) || p.team.toLowerCase().includes(mlSearch.toLowerCase()));
          return (
            <div style={{padding:12}}>
              <div style={{display:"flex",gap:8,marginBottom:10,flexWrap:"wrap",alignItems:"center"}}>
                <input value={mlSearch} onChange={e=>setMlSearch(e.target.value)} placeholder="Search player or team..." style={{background:"#0f2744",border:"1px solid #1e3a5f",borderRadius:4,color:"#e2e8f0",padding:"4px 8px",fontSize:12,width:160}}/>
                {posGroups.map(pg => (
                  <button key={pg} onClick={()=>setMlPosFilter(pg)} style={{fontSize:10,padding:"2px 8px",borderRadius:3,border:"1px solid",borderColor:mlPosFilter===pg?"#60a5fa":"#1e3a5f",background:mlPosFilter===pg?"#1e3a5f":"transparent",color:mlPosFilter===pg?"#60a5fa":"#64748b",cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace"}}>{pg}</button>
                ))}
                <button onClick={()=>setMlHideTaken(v=>!v)} style={{fontSize:10,padding:"2px 8px",borderRadius:3,border:"1px solid",borderColor:mlHideTaken?"#ef4444":"#1e3a5f",background:mlHideTaken?"#2d0a0a":"transparent",color:mlHideTaken?"#ef4444":"#64748b",cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace"}}>HIDE TAKEN</button>
                <button onClick={()=>setMlShowProspectsOnly(v=>!v)} style={{fontSize:10,padding:"2px 8px",borderRadius:3,border:"1px solid",borderColor:mlShowProspectsOnly?"#f0b429":"#1e3a5f",background:mlShowProspectsOnly?"#422006":"transparent",color:mlShowProspectsOnly?"#f0b429":"#64748b",cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace"}}>PROSPECTS ONLY</button>
                <button onClick={generateProjections} disabled={mlProjLoading} style={{fontSize:10,padding:"2px 10px",borderRadius:3,border:"1px solid",borderColor:"#22c55e",background:mlProjLoading?"#0d2a1a":"transparent",color:mlProjLoading?"#64748b":"#22c55e",cursor:mlProjLoading?"default":"pointer",fontFamily:"'IBM Plex Mono',monospace",marginLeft:"auto"}}>
                  {mlProjLoading ? "GENERATING..." : Object.keys(mlProjections).length > 0 ? "↻ REFRESH PROJECTIONS" : "⚡ GENERATE PROJECTIONS"}
                </button>
                <span style={{fontSize:10,color:"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>{filtered.length} players</span>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                  <thead>
                    <tr style={{borderBottom:"1px solid #1e3a5f"}}>
                      {["RANK","NAME","TEAM","POS","AGE","ETA","BP100","POS RANK","PROJ $","STATUS"].map(h=>(
                        <th key={h} style={{padding:"4px 8px",textAlign:"left",color:"#475569",fontFamily:"'IBM Plex Mono',monospace",fontSize:10,fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const isMine = myNames.has(p.name);
                      const isFarm = MY_FARM.has(p.name);
                      const isTaken = otherTeamNames.has(p.name);
                      const rowBg = isMine ? "rgba(240,180,41,0.08)" : isFarm ? "rgba(34,197,94,0.06)" : "transparent";
                      const nameColor = isMine ? "#f0b429" : isFarm ? "#22c55e" : isTaken ? "#334155" : "#e2e8f0";
                      const rowOpacity = isTaken ? 0.45 : 1;
                      return (
                        <tr key={p.name+p.rank} style={{borderBottom:"1px solid #0d1f35",background:rowBg,opacity:rowOpacity}}>
                          <td style={{padding:"4px 8px",color:"#94a3b8",fontFamily:"'IBM Plex Mono',monospace",fontWeight:600}}>#{p.rank}</td>
                          <td style={{padding:"4px 8px",whiteSpace:"nowrap"}}>
                            <span style={{color: nameColor,fontWeight: isMine||isFarm?700:400}}>
                              {p.name}
                            </span>
                            {isMine && <span style={{marginLeft:6,fontSize:9,padding:"1px 4px",borderRadius:2,background:"#422006",color:"#f0b429",fontFamily:"'IBM Plex Mono',monospace"}}>MINE</span>}
                            {isFarm && <span style={{marginLeft:6,fontSize:9,padding:"1px 4px",borderRadius:2,background:"#14532d",color:"#22c55e",fontFamily:"'IBM Plex Mono',monospace"}}>FARM</span>}
                          </td>
                          <td style={{padding:"4px 8px",color:"#64748b",fontFamily:"'IBM Plex Mono',monospace"}}>{p.team}</td>
                          <td style={{padding:"4px 8px",color:"#94a3b8",fontFamily:"'IBM Plex Mono',monospace"}}>{p.pos}{p.secPos?`/${p.secPos}`:""}</td>
                          <td style={{padding:"4px 8px",color:"#64748b",fontFamily:"'IBM Plex Mono',monospace"}}>{parseFloat(p.age).toFixed(1)}</td>
                          <td style={{padding:"4px 8px",color: p.eta?"#f0b429":"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>{p.eta||"—"}</td>
                          <td style={{padding:"4px 8px",color: p.bpProspect?"#a78bfa":"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>{p.bpProspect?`#${p.bpProspect}`:"—"}</td>
                          <td style={{padding:"4px 8px",color:"#34d399",fontFamily:"'IBM Plex Mono',monospace",fontSize:10}}>
                            {(() => {
                              const pr = posRankings[p.name];
                              if (!pr) return "—";
                              const posRanks = Object.entries(pr).filter(([k])=>k.endsWith('Rank')).map(([k,v])=>`${k.replace('Rank','')} #${v}`);
                              return posRanks.join(", ") || "—";
                            })()}
                          </td>
                          <td style={{padding:"4px 8px",fontFamily:"'IBM Plex Mono',monospace",fontWeight:600}}>
                            {mlProjections[p.name] != null
                              ? <span style={{color: mlProjections[p.name] >= 3 ? "#f0b429" : mlProjections[p.name] >= 1.5 ? "#60a5fa" : "#94a3b8"}}>
                                  ${mlProjections[p.name].toFixed(1)}M
                                </span>
                              : <span style={{color:"#334155"}}>—</span>
                            }
                          </td>
                          <td style={{padding:"4px 8px"}}>
                            {p.isProspect
                              ? <span style={{fontSize:9,padding:"1px 5px",borderRadius:2,background:"#422006",color:"#f0b429",fontFamily:"'IBM Plex Mono',monospace"}}>PROSPECT</span>
                              : <span style={{fontSize:9,padding:"1px 5px",borderRadius:2,background:"#0d1f35",color:"#475569",fontFamily:"'IBM Plex Mono',monospace"}}>MLB VET</span>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* === WATCHLIST === */}
        {activeTab === "watchlist" && (
          <div style={{ maxWidth: 700 }}>
            <div style={{ background: "#0f2040", border: "1px solid #1e3a5f", borderRadius: 6, padding: 14, marginBottom: 16 }}>
              <div style={{ ...S.label, marginBottom: 10 }}>ADD TARGET PLAYER</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  style={{ ...S.input, flex: 2, minWidth: 160 }}
                  placeholder="Player name (exact)"
                  value={watchName}
                  onChange={e => setWatchName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addToWatchlist()}
                />
                <select
                  style={{ ...S.input, minWidth: 80 }}
                  value={watchPos}
                  onChange={e => setWatchPos(e.target.value)}
                >
                  {["C","1B","2B","3B","SS","CO","MI","OF","UT","SP","P","RP"].map(p => <option key={p}>{p}</option>)}
                </select>
                <input
                  style={{ ...S.input, flex: 2, minWidth: 160 }}
                  placeholder="Notes (e.g. priority, max bid)"
                  value={watchNotes}
                  onChange={e => setWatchNotes(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addToWatchlist()}
                />
                <button onClick={addToWatchlist} style={S.button("gold")}>+ ADD</button>
              </div>
            </div>

            {watchlist.length === 0 ? (
              <div style={{ color: "#475569", fontSize: 13, textAlign: "center", padding: 32 }}>
                No targets yet. Add players you're considering bidding on.
              </div>
            ) : (
              <div style={S.card(false)}>
                <div style={S.cardHeader(false)}>
                  <span style={S.cardTitle(false)}>TARGETS ({watchlist.filter(p => !p.taken).length} available · {watchlist.filter(p => p.taken).length} taken)</span>
                </div>
                {watchlist.map(p => (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", padding: "8px 12px", borderBottom: "1px solid #0f1f38", gap: 8, opacity: p.taken ? 0.4 : 1 }}>
                    <span style={S.posTag(p.pos)}>{p.pos}</span>
                    <span style={{ flex: 1, fontSize: 13, color: p.taken ? "#475569" : "#e2e8f0", textDecoration: p.taken ? "line-through" : "none" }}>{p.name}</span>
                    {p.notes && <span style={{ fontSize: 11, color: "#475569", fontStyle: "italic" }}>{p.notes}</span>}
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10, background: p.taken ? "#1c0a0a" : "#0a2a1a", color: p.taken ? "#ef4444" : "#22c55e" }}>
                      {p.taken ? "TAKEN" : "AVAILABLE"}
                    </span>
                    <button onClick={() => removeFromWatchlist(p.id)} style={{ ...S.button("ghost"), fontSize: 14, padding: "0 6px", color: "#ef4444" }}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* === AI ADVISOR === */}
        {activeTab === "ai" && (
          <div style={{ maxWidth: 760 }}>
            <div style={{ marginBottom: 12 }}>
              <label style={S.label}>PASTE PROJECTIONS / RANKINGS (optional — paste from FanGraphs, FantasyPros, etc.)</label>
              <textarea
                style={{ ...S.input, width: "100%", height: 80, resize: "vertical", fontSize: 11 }}
                placeholder="Paste any player rankings, projections, or notes here. This context will be included with every AI message."
                value={extraContext}
                onChange={e => setExtraContext(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {[
                "Who should I target next based on my roster needs?",
                "What positions are other teams stacking? Where's the value?",
                "Suggest a strategy for the rest of my budget.",
                "Who on my watchlist should I prioritize?",
                "Which scoring categories am I strongest/weakest in?",
              ].map(q => (
                <button key={q} onClick={() => sendAiMessage(q)} style={{ ...S.button("default"), fontSize: 11, padding: "4px 10px" }}>
                  {q.length > 45 ? q.slice(0, 45) + "…" : q}
                </button>
              ))}
            </div>

            <div style={{ background: "#0b1a2e", border: "1px solid #1e3a5f", borderRadius: 6, overflow: "hidden" }}>
              <div style={{ ...S.scrollBox, maxHeight: 380, padding: "12px 14px" }}>
                {aiMessages.length === 0 && (
                  <div style={{ color: "#475569", fontSize: 13, textAlign: "center", padding: 20 }}>
                    Ask anything about your draft strategy. I have full context of the live draft state, your roster, and scoring rules.
                  </div>
                )}
                {aiMessages.map((m, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontSize: 10, color: "#475569", fontFamily: "'IBM Plex Mono', monospace", marginBottom: 3, alignSelf: m.role === "user" ? "flex-end" : "flex-start" }}>
                      {m.role === "user" ? "YOU" : "AI ADVISOR"}
                    </div>
                    <div style={S.chatBubble(m.role)}>
                      {m.content.split("\n").map((line, j) => <div key={j}>{line || " "}</div>)}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div style={S.chatBubble("assistant")}>
                    <span style={{ animation: "pulse 1s infinite", color: "#f0b429" }}>Analyzing draft…</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div style={{ borderTop: "1px solid #1e3a5f", padding: "10px 12px", display: "flex", gap: 8 }}>
                <input
                  style={{ ...S.input, flex: 1 }}
                  placeholder="Ask about strategy, targets, value plays…"
                  value={aiInput}
                  onChange={e => setAiInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendAiMessage()}
                />
                <button onClick={() => sendAiMessage()} disabled={aiLoading} style={{ ...S.button("gold"), opacity: aiLoading ? 0.5 : 1 }}>ASK</button>
              </div>
            </div>

            <div style={{ fontSize: 11, color: "#334155", marginTop: 8, fontFamily: "'IBM Plex Mono', monospace" }}>
              Context: {teams.reduce((s,t) => s + t.players.length, 0)} players tracked · {myTeam?.players.length ?? 0} on my team · {watchlist.length} on watchlist
            </div>
          </div>
        )}

        {/* === MINORS DRAFT === */}
        {activeTab === "minors" && (() => {
          const claimedCount = Object.values(minorsClaimed).filter(Boolean).length;
          const allPos = ["ALL","C","1B","2B","3B","SS","OF","RHP","LHP","SP","RP"];

          const filtered = prospects.filter(p => {
            const isNL = NL_TEAMS.has(p.org);
            if (minorsFilter === "NL" && !isNL) return false;
            if (minorsFilter === "AL" && isNL) return false;
            if (minorsPosFilter !== "ALL" && !p.pos.includes(minorsPosFilter)) return false;
            if (minorsSearch && !p.name.toLowerCase().includes(minorsSearch.toLowerCase()) && !p.org.toLowerCase().includes(minorsSearch.toLowerCase())) return false;
            return true;
          }).sort((a,b) => {
            const aMin = Math.min(...[a.law,a.espn,a.bp,a.bpd].filter(x=>x>0).concat([999]));
            const bMin = Math.min(...[b.law,b.espn,b.bp,b.bpd].filter(x=>x>0).concat([999]));
            return aMin - bMin;
          });

          const listCount = p => [p.law,p.espn,p.bp,p.bpd].filter(x=>x>0).length;

          return (
            <div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:14 }}>
                {[
                  { num: prospects.filter(p=>NL_TEAMS.has(p.org)).length, label:"NL PROSPECTS" },
                  { num: prospects.filter(p=>NL_TEAMS.has(p.org) && [p.law,p.espn,p.bp,p.bpd].filter(x=>x>0).length>=2).length, label:"ON 2+ LISTS" },
                  { num: claimedCount, label:"CLAIMED" },
                  { num: filtered.filter(p=>!p.taken && !minorsClaimed[p.name]).length, label:"AVAILABLE" },
                ].map(({num,label}) => (
                  <div key={label} style={S.statBox}>
                    <div style={S.statNum}>{num}</div>
                    <div style={S.statLabel}>{label}</div>
                  </div>
                ))}
              </div>

              <div style={{ display:"flex", gap:8, marginBottom:10, flexWrap:"wrap", alignItems:"center" }}>
                <div style={{ display:"flex", gap:2 }}>
                  {["NL","AL","ALL"].map(f => (
                    <button key={f} onClick={()=>setMinorsFilter(f)} style={{...S.button(minorsFilter===f?"gold":"default"), padding:"3px 12px", fontSize:11}}>{f}</button>
                  ))}
                </div>
                <div style={{ display:"flex", gap:2, flexWrap:"wrap" }}>
                  {allPos.map(p => (
                    <button key={p} onClick={()=>setMinorsPosFilter(p)} style={{...S.button(minorsPosFilter===p?"gold":"default"), padding:"3px 8px", fontSize:11}}>{p}</button>
                  ))}
                </div>
                <input
                  style={{...S.input, padding:"4px 8px", fontSize:11, width:160}}
                  placeholder="Search name or org…"
                  value={minorsSearch}
                  onChange={e=>setMinorsSearch(e.target.value)}
                />
              </div>

              <div style={{ display:"flex", gap:16, marginBottom:10, fontSize:11, color:"#64748b", fontFamily:"'IBM Plex Mono', monospace" }}>
                <span><span style={{color:"#f0b429"}}>LAW</span> = Keith Law / Athletic</span>
                <span><span style={{color:"#60a5fa"}}>ESPN</span> = Kiley McDaniel</span>
                <span><span style={{color:"#a78bfa"}}>BP</span> = Baseball Prospectus Top 100 · <span style={{color:"#34d399"}}>BPD</span> = Baseball Prospectus Dynasty</span>
                <span><span style={{color:"#22c55e"}}>●</span> = NL org</span>
              </div>

              <div style={S.card(false)}>
                <div style={S.cardHeader(false)}>
                  <span style={S.cardTitle(false)}>PROSPECTS ({filtered.length})</span>
                  <button onClick={()=>setMinorsClaimed({})} style={{...S.button("ghost"), fontSize:10, padding:"2px 6px"}}>RESET ALL</button>
                </div>
                <div style={{ overflowY:"auto", maxHeight:520 }}>
                  {filtered.map(p => {
                    const isNL = NL_TEAMS.has(p.org);
                    const claimed = minorsClaimed[p.name];
                    const onLists = listCount(p);
                    return (
                      <div key={p.name} style={{ display:"flex", alignItems:"center", padding:"5px 12px", borderBottom:"1px solid #0f1f38", gap:8, opacity: (claimed || p.taken) ? 0.35 : 1, background: (claimed || p.taken) ? "#0a1628" : MY_FARM.has(p.name) ? "#0a2010" : "transparent" }}>
                        <span style={{ fontSize:8, color: isNL ? "#22c55e" : "#334155" }}>●</span>
                        <span style={{...S.posTag(p.pos.split("/")[0]), minWidth:32, fontSize:9}}>{p.pos}</span>
                        <span style={{ flex:1, fontSize:12, color: (claimed || p.taken) ? "#475569" : MY_FARM.has(p.name) ? "#22c55e" : onLists>=2 ? "#f0b429" : "#e2e8f0", fontWeight: MY_FARM.has(p.name) || onLists>=2 ? 600 : 400, textDecoration: (claimed || p.taken) ? "line-through" : "none" }}>{p.name}{MY_FARM.has(p.name) && <span style={{fontSize:9, marginLeft:5, color:"#22c55e", fontFamily:"'IBM Plex Mono', monospace"}}>★ MINE</span>}</span>
                        <span style={{ fontSize:11, fontFamily:"'IBM Plex Mono', monospace", color: isNL ? "#22c55e" : "#475569", minWidth:28 }}>{p.org}</span>
                        <div style={{ display:"flex", gap:4, minWidth:160, justifyContent:"flex-end" }}>
                          {p.law>0 && <span onClick={(e) => { e.stopPropagation(); const blurb = lawBlurbs[p.name]; if(blurb) setScoutModal({name:p.name, source:"LAW", text:blurb}); }} style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#422006", color:"#f0b429", fontFamily:"'IBM Plex Mono', monospace", cursor: lawBlurbs[p.name] ? "pointer" : "default", textDecoration: lawBlurbs[p.name] ? "underline" : "none", textDecorationStyle:"dotted" }}>LAW #{p.law}</span>}
                          {p.espn>0 && <span onClick={(e) => { e.stopPropagation(); const blurb = espnBlurbs[p.name]; if(blurb) setScoutModal({name:p.name, source:"ESPN", text:blurb}); }} style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#1e3a5f", color:"#60a5fa", fontFamily:"'IBM Plex Mono', monospace", cursor: espnBlurbs[p.name] ? "pointer" : "default", textDecoration: espnBlurbs[p.name] ? "underline" : "none", textDecorationStyle:"dotted" }}>ESPN #{p.espn}</span>}
                          {p.bp>0 && <span style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#2d1f5e", color:"#a78bfa", fontFamily:"'IBM Plex Mono', monospace" }}>BP #{p.bp}</span>}
                          {p.bpd>0 && <span style={{ fontSize:10, padding:"1px 5px", borderRadius:3, background:"#064e3b", color:"#34d399", fontFamily:"'IBM Plex Mono', monospace" }}>BPD #{p.bpd}</span>}
                        </div>
                        {p.taken
                          ? <span style={{ fontSize:10, padding:"2px 8px", borderRadius:3, background:"#1a0a0a", color:"#ef4444", fontFamily:"'IBM Plex Mono', monospace", minWidth:60, textAlign:"center", display:"inline-block" }}>TAKEN {p.takenBy}</span>
                          : <button
                              onClick={()=>setMinorsClaimed(c=>({...c,[p.name]:!c[p.name]}))}
                              style={{...S.button(claimed?"ghost":"default"), fontSize:10, padding:"2px 8px", minWidth:60}}
                            >{claimed ? "UNDO" : "CLAIM"}</button>
                        }
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
