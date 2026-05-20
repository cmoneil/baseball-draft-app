import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export function useGameData() {
  const [prospects, setProspects] = useState([]);
  const [dynastyPlayers, setDynastyPlayers] = useState([]);
  const [posRankings, setPosRankings] = useState({});
  const [espnBlurbs, setEspnBlurbs] = useState({});
  const [lawBlurbs, setLawBlurbs] = useState({});
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    async function loadGameData() {
      const [prospectsRes, dynastyRes, posRes, blurbsRes] = await Promise.all([
        supabase.from('prospects').select('*'),
        supabase.from('dynasty_players').select('*').order('rank', { ascending: true }),
        supabase.from('position_rankings').select('*'),
        supabase.from('blurbs').select('*'),
      ]);

      if (prospectsRes.data) {
        setProspects(prospectsRes.data.map(p => ({
          name:    p.name,
          pos:     p.pos,
          org:     p.org,
          law:     p.law_rank,
          espn:    p.espn_rank,
          bp:      p.bp_rank,
          bpd:     p.bpd_rank,
          taken:   p.taken,
          takenBy: p.taken_by,
        })));
      }

      if (dynastyRes.data) {
        setDynastyPlayers(dynastyRes.data.map(p => ({
          rank:       p.rank,
          name:       p.name,
          team:       p.team,
          pos:        p.pos,
          secPos:     p.sec_pos,
          age:        p.age,
          eta:        p.eta,
          bpProspect: p.bp_prospect_rank,
          isProspect: p.is_prospect,
        })));
      }

      if (posRes.data) {
        const pr = {};
        for (const row of posRes.data) {
          if (!pr[row.player_name]) pr[row.player_name] = {};
          pr[row.player_name][row.rank_type] = row.rank_value;
        }
        setPosRankings(pr);
      }

      if (blurbsRes.data) {
        const espn = {}, law = {};
        for (const b of blurbsRes.data) {
          if (b.source === 'espn') espn[b.player_name] = b.text;
          else if (b.source === 'law') law[b.player_name] = b.text;
        }
        setEspnBlurbs(espn);
        setLawBlurbs(law);
      }

      setDataLoading(false);
    }
    loadGameData();
  }, []);

  return { prospects, dynastyPlayers, posRankings, espnBlurbs, lawBlurbs, dataLoading };
}
