export default function ScoutModal({ modal, onClose }) {
  if (!modal) return null;
  const isESPN = modal.source === "ESPN";
  const accentColor = isESPN ? "#60a5fa" : "#f0b429";
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background:"#0f2744", border:`1px solid ${accentColor}`, borderRadius:8, padding:20, maxWidth:520, width:"100%", maxHeight:"80vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
          <div>
            <div style={{ fontFamily:"'Oswald', sans-serif", fontSize:16, color:"#e2e8f0", letterSpacing:1 }}>{modal.name}</div>
            <div style={{ fontSize:11, color:accentColor, fontFamily:"'IBM Plex Mono', monospace", marginTop:2 }}>{modal.source} SCOUTING REPORT</div>
          </div>
          <button onClick={onClose} style={{ background:"transparent", border:"none", color:"#64748b", fontSize:18, cursor:"pointer", padding:"0 4px" }}>✕</button>
        </div>
        <div style={{ fontSize:13, color:"#cbd5e1", lineHeight:1.6 }}>{modal.text}</div>
        <div style={{ marginTop:12, fontSize:10, color:"#475569", fontStyle:"italic" }}>Source: {isESPN ? "Kiley McDaniel / ESPN" : "Keith Law / The Athletic"} — paraphrased for reference</div>
      </div>
    </div>
  );
}
