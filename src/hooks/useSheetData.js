import { useState, useEffect, useRef, useCallback } from "react";
import { POLL_MS } from "../constants";

export function parseSheetUrl(url) {
  try {
    const idMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (!idMatch) return null;
    const sheetId = idMatch[1];
    const gidMatch = url.match(/[?&#]gid=(\d+)/);
    const gid = gidMatch ? gidMatch[1] : "0";
    return { sheetId, gid };
  } catch {
    return null;
  }
}

function parseCSV(text) {
  return text.split("\n").map(line => {
    const cols = []; let cur = "", inQ = false;
    for (const ch of line) {
      if (ch === '"') inQ = !inQ;
      else if (ch === "," && !inQ) { cols.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    cols.push(cur.trim());
    return cols;
  });
}

function isNewlyDrafted(name) {
  if (!name || name.length < 2) return false;
  const letters = name.replace(/[^a-zA-Z]/g, "");
  return letters.length > 0 && letters === letters.toUpperCase();
}

function extractTeams(rows) {
  const COL_STARTS = [0, 6, 12, 18];
  const BLOCKS = [
    { nameRow: 0, start: 2, end: 26 },
    { nameRow: 30, start: 32, end: 56 },
  ];
  const teams = [];
  for (const { nameRow, start, end } of BLOCKS) {
    for (const c of COL_STARTS) {
      const r0 = rows[nameRow];
      if (!r0?.[c]) continue;
      const teamName = r0[c].replace(/\s+[NB]$/, "").trim();
      if (!teamName) continue;
      const players = [];
      for (let r = start; r < end && r < rows.length; r++) {
        const row = rows[r];
        const pos = row?.[c]?.trim() ?? "";
        const name = row?.[c + 1]?.trim() ?? "";
        const mlb = row?.[c + 2]?.trim() ?? "";
        const sal = row?.[c + 3]?.trim() ?? "";
        if (!name || !pos || pos === "POS") continue;
        if (["Total", "Salary", "Position", "Maximum"].some(k => pos.includes(k) || name.includes(k))) continue;
        players.push({ pos, name, mlb, salary: parseFloat(sal.replace(/[$,]/g, "")) || 0, isKeeper: !isNewlyDrafted(name), team: teamName });
      }
      if (players.length > 0) teams.push({ name: teamName, players });
    }
  }
  return teams;
}

export function useSheetData(sheetId, gid) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [countdown, setCountdown] = useState(POLL_MS / 1000);
  const timerRef = useRef(null);
  const pollRef = useRef(null);

  const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;

  const fetchSheet = useCallback(async () => {
    setLoading(true); setError(null);
    const proxies = [
      csvUrl,
      `https://corsproxy.io/?${encodeURIComponent(csvUrl)}`,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(csvUrl)}`,
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(csvUrl)}`,
    ];
    let lastErr = null;
    for (const url of proxies) {
      try {
        const res = await fetch(url);
        if (!res.ok) { lastErr = `HTTP ${res.status}`; continue; }
        const text = await res.text();
        if (text.trim().startsWith("<")) { lastErr = "Received HTML — sheet may not be public"; continue; }
        const rows = parseCSV(text);
        const parsed = extractTeams(rows);
        if (parsed.length === 0) { lastErr = "No teams parsed — check sheet structure"; continue; }
        console.log("[Sheet] Parsed teams:", parsed.length, "| All player names:", parsed.flatMap(t => t.players.map(p => p.name)).join(", "));
        setTeams(parsed);
        setLastRefresh(new Date());
        setCountdown(POLL_MS / 1000);
        setError(null);
        setLoading(false);
        return;
      } catch (e) { lastErr = e.message; }
    }
    setError(`Failed to load: ${lastErr}. Make sure sheet is shared as "Anyone with the link can view".`);
    setLoading(false);
  }, [csvUrl]);

  useEffect(() => {
    fetchSheet();
    pollRef.current = setInterval(fetchSheet, POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [fetchSheet]);

  useEffect(() => {
    timerRef.current = setInterval(() => setCountdown(c => c <= 1 ? POLL_MS / 1000 : c - 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  return { teams, loading, error, lastRefresh, countdown, fetchSheet };
}
