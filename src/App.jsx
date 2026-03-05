import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════
   DATA LAYER — The "database" of the platform
   ═══════════════════════════════════════════ */

const FIELD_SITES = [
  { id: "FS-001", city: "Chennai", area: "Marina Beach", vendors: 7, materials: ["Banana leaf", "Paper cones", "LDPE bags"], risk: "medium" },
  { id: "FS-002", city: "Chennai", area: "Mylapore", vendors: 5, materials: ["Banana leaf", "Newspaper", "Aluminium foil"], risk: "medium" },
  { id: "FS-003", city: "Chennai", area: "T. Nagar", vendors: 6, materials: ["Dona plates", "LDPE bags", "Paper"], risk: "high" },
  { id: "FS-004", city: "Bangalore", area: "VV Puram Food Street", vendors: 9, materials: ["Banana leaf", "Areca plates", "Paper"], risk: "low" },
  { id: "FS-005", city: "Bangalore", area: "Malleshwaram", vendors: 6, materials: ["Newspaper", "Areca plates", "Plastic wrap"], risk: "medium" },
  { id: "FS-006", city: "Bangalore", area: "Jayanagar 4th Block", vendors: 5, materials: ["Banana leaf", "Paper", "Styrofoam"], risk: "medium" },
  { id: "FS-007", city: "Hyderabad", area: "Charminar", vendors: 8, materials: ["Aluminium foil", "Paper", "LDPE bags"], risk: "high" },
  { id: "FS-008", city: "Hyderabad", area: "Madhapur", vendors: 4, materials: ["Styrofoam", "Plastic cups", "Aluminium foil"], risk: "high" },
  { id: "FS-009", city: "Chennai", area: "Sowcarpet", vendors: 6, materials: ["Newspaper", "LDPE bags", "Dona plates"], risk: "high" },
  { id: "FS-010", city: "Hyderabad", area: "Ameerpet", vendors: 5, materials: ["Paper", "LDPE bags", "Thermocol"], risk: "high" },
];

const MATERIAL_DB = [
  { name: "LDPE Plastic Bags", type: "Synthetic", cost: "₹0.15-0.30/unit", migrationRisk: "High", heatSafe: false, biodegradable: false, fssaiCompliant: false, prevalence: 78 },
  { name: "Newspaper Wrapping", type: "Repurposed", cost: "₹0.05-0.10/unit", migrationRisk: "High (ink transfer)", heatSafe: false, biodegradable: true, fssaiCompliant: false, prevalence: 65 },
  { name: "Styrofoam / Thermocol", type: "Synthetic", cost: "₹0.50-1.00/unit", migrationRisk: "Very High", heatSafe: false, biodegradable: false, fssaiCompliant: false, prevalence: 42 },
  { name: "Banana Leaf", type: "Traditional", cost: "₹0.20-0.50/unit", migrationRisk: "None", heatSafe: true, biodegradable: true, fssaiCompliant: true, prevalence: 28 },
  { name: "Areca / Sal Leaf Plates", type: "Traditional", cost: "₹1.50-3.00/unit", migrationRisk: "None", heatSafe: true, biodegradable: true, fssaiCompliant: true, prevalence: 12 },
  { name: "Food-Grade Paper", type: "Compliant", cost: "₹1.00-2.50/unit", migrationRisk: "Low", heatSafe: true, biodegradable: true, fssaiCompliant: true, prevalence: 8 },
  { name: "Aluminium Foil", type: "Synthetic", cost: "₹0.80-1.50/unit", migrationRisk: "Medium (acidic foods)", heatSafe: true, biodegradable: false, fssaiCompliant: "Partial", prevalence: 35 },
  { name: "Clay Kulhad Cups", type: "Traditional", cost: "₹1.00-2.00/unit", migrationRisk: "Low", heatSafe: true, biodegradable: true, fssaiCompliant: true, prevalence: 15 },
];

const LEVERAGE_POINTS = [
  { num: 12, name: "Constants & Parameters", cat: "param", finding: "Compliant packaging costs 3-5× more. No subsidy exists. Materials unavailable in local informal markets.", impact: 1 },
  { num: 11, name: "Buffer Sizes", cat: "param", finding: "Vendor margin is ₹2-5 per unit — too thin to absorb any material cost increase.", impact: 1 },
  { num: 10, name: "Stocks & Flows", cat: "param", finding: "50+ vendor sites mapped. Full supply chain traced: import → wholesale → cart → consumer → waste.", impact: 2 },
  { num: 9, name: "System Delays", cat: "feedback", finding: "Bans are immediate but alternative supply chains take years. Vendors caught in limbo.", impact: 2 },
  { num: 8, name: "Negative Feedback Strength", cat: "feedback", finding: "No feedback loop exists between chemical migration science and vendor practice.", impact: 3 },
  { num: 7, name: "Positive Feedback Gain", cat: "feedback", finding: "Cheap plastic self-reinforces: lower cost → more demand → only plastic stocked → no alternatives.", impact: 3 },
  { num: 6, name: "Information Flows", cat: "design", finding: "CRITICAL: Safety data never reaches vendors. Chemical migration risks invisible to all actors.", impact: 4 },
  { num: 5, name: "System Rules", cat: "design", finding: "FSSAI designed for formal restaurants. Zero licensing pathway for cart-based vendors.", impact: 4 },
  { num: 4, name: "Self-Organization", cat: "design", finding: "Vendors self-organize: banana leaves for hot foods, newspaper for dry. Indigenous expertise untapped.", impact: 3 },
  { num: 3, name: "System Goals", cat: "intent", finding: "Current: eliminate informality. Alternative: equitable systems supporting livelihoods + safety.", impact: 5 },
  { num: 2, name: "Mindset / Paradigm", cat: "intent", finding: "Informality = unsafe = backward. Vendors framed as problems, not expert practitioners.", impact: 5 },
  { num: 1, name: "Transcend Paradigms", cat: "intent", finding: "No single paradigm holds all answers. The question must be reframed entirely.", impact: 5 },
];

const SUPPLY_CHAIN = [
  { stage: "Raw Material Import", actors: "International manufacturers, port authorities", gap: "Tariffs inflate cost of food-grade alternatives" },
  { stage: "National Distribution", actors: "Large-scale distributors, logistics companies", gap: "Compliant materials not profitable at informal scale" },
  { stage: "Wholesale Markets", actors: "Regional wholesalers, mandi operators", gap: "No demand signal for safe packaging; vendors buy cheapest" },
  { stage: "Local Retail", actors: "Neighbourhood shops, street suppliers", gap: "Stock only what sells: plastic bags, newspaper" },
  { stage: "Vendor Cart", actors: "Street food vendors (unit of analysis)", gap: "₹2-5 margin. No safety info. No compliant options available" },
  { stage: "Consumer Use", actors: "Daily consumers, families, workers", gap: "No awareness of chemical migration. Price-driven choice" },
  { stage: "Waste Stream", actors: "Rag-pickers, informal recyclers, municipal workers", gap: "Livelihoods depend on material type. Policy blind to this" },
];

const CAT_META = {
  param: { label: "Parameters", color: "#4A7C3F", bg: "#4A7C3F12" },
  feedback: { label: "Feedbacks", color: "#D4940A", bg: "#D4940A12" },
  design: { label: "Design", color: "#C45A3C", bg: "#C45A3C12" },
  intent: { label: "Intent", color: "#8B5E3C", bg: "#8B5E3C12" },
};

/* ═══════════════════
   HOOKS
   ═══════════════════ */
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold });
    o.observe(ref.current);
    return () => o.disconnect();
  }, [threshold]);
  return [ref, v];
}

function Reveal({ children, delay = 0, className = "" }) {
  const [ref, vis] = useInView();
  return (
    <div ref={ref} className={className} style={{ opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(24px)", transition: `all 0.6s cubic-bezier(0.22,1,0.36,1) ${delay}s` }}>
      {children}
    </div>
  );
}

/* ═══════════════════
   COMPONENTS
   ═══════════════════ */

function TopBar({ section }) {
  return (
    <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 200, background: "rgba(252,248,241,0.92)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border-light)" }}>
      <div style={{ maxWidth: 1320, margin: "0 auto", display: "flex", alignItems: "center", height: 52, padding: "0 24px", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: 2, background: "var(--terracotta)", transform: "rotate(45deg)" }} />
          <span style={{ fontFamily: "var(--display)", fontSize: 14, fontWeight: 700, color: "var(--ink)", letterSpacing: "-0.01em" }}>IFPS</span>
          <span style={{ fontSize: 10, color: "var(--muted)", borderLeft: "1px solid var(--border-light)", paddingLeft: 8, fontWeight: 500 }}>Informal Food Packaging Systems</span>
        </div>
        <div style={{ flex: 1 }} />
        <nav style={{ display: "flex", gap: 2, overflowX: "auto" }}>
          {[["overview","Overview"],["database","Database"],["leverage","Leverage"],["supply","Supply Chain"],["interventions","Interventions"],["about","About"]].map(([id, l]) => (
            <a key={id} href={`#${id}`} style={{ fontSize: 11, padding: "5px 11px", borderRadius: 6, textDecoration: "none", fontWeight: 600, color: section === id ? "var(--cream)" : "var(--muted)", background: section === id ? "var(--terracotta)" : "transparent", transition: "all 0.2s", whiteSpace: "nowrap" }}>{l}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function StatCard({ value, label, sub, color }) {
  return (
    <div style={{ background: "var(--card)", border: "1px solid var(--border-light)", borderRadius: 10, padding: "18px 20px", borderLeft: `3px solid ${color}` }}>
      <div style={{ fontFamily: "var(--display)", fontSize: 28, fontWeight: 700, color, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink)", marginTop: 4 }}>{label}</div>
      {sub && <div style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function RiskBadge({ level }) {
  const m = { high: ["#C45A3C", "#C45A3C15"], medium: ["#D4940A", "#D4940A15"], low: ["#4A7C3F", "#4A7C3F15"] };
  const [c, bg] = m[level] || m.medium;
  return <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: bg, color: c, textTransform: "uppercase", letterSpacing: "0.04em" }}>{level}</span>;
}

function BoolBadge({ val }) {
  if (val === true) return <span style={{ color: "#4A7C3F", fontSize: 14 }}>&#10003;</span>;
  if (val === false) return <span style={{ color: "#C45A3C", fontSize: 14 }}>&#10007;</span>;
  return <span style={{ color: "#D4940A", fontSize: 11, fontWeight: 600 }}>Partial</span>;
}

function ImpactDots({ n }) {
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[1,2,3,4,5].map(i => (
        <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: i <= n ? "var(--terracotta)" : "var(--border-light)" }} />
      ))}
    </div>
  );
}

/* ═══════════════════
   MAIN APP
   ═══════════════════ */
export default function App() {
  const [section, setSection] = useState("overview");
  const [matFilter, setMatFilter] = useState("all");
  const [lpOpen, setLpOpen] = useState(null);
  const [dbSearch, setDbSearch] = useState("");

  useEffect(() => {
    const ids = ["overview","database","leverage","supply","interventions","about"];
    const h = () => {
      for (const id of [...ids].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 160) { setSection(id); break; }
      }
    };
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const filteredMats = MATERIAL_DB.filter(m => {
    if (matFilter !== "all" && m.type.toLowerCase() !== matFilter) return false;
    if (dbSearch && !m.name.toLowerCase().includes(dbSearch.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ background: "var(--cream)", color: "var(--ink)", fontFamily: "var(--body)", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,400&display=swap');
        :root {
          --cream: #FCF8F1;
          --sand: #F2EADB;
          --jute: #E4D6C1;
          --card: #FFFFFF;
          --border-light: #E8DFD0;
          --ink: #1E1710;
          --muted: #8C7E6E;
          --terracotta: #C45A3C;
          --turmeric: #D4940A;
          --leaf: #4A7C3F;
          --clay: #8B5E3C;
          --chai: #5C3D22;
          --display: 'Fraunces', Georgia, serif;
          --body: 'DM Sans', system-ui, sans-serif;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; scroll-padding-top: 60px; }
        ::selection { background: #C45A3C22; color: var(--terracotta); }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: var(--cream); }
        ::-webkit-scrollbar-thumb { background: var(--jute); border-radius: 3px; }
        body { background: var(--cream); }
        .sec { padding: 72px 24px; max-width: 1320px; margin: 0 auto; }
        .divider { height: 1px; background: var(--jute); margin: 0 24px; max-width: 1320px; margin-left: auto; margin-right: auto; }
        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); font-weight: 700; padding: 10px 12px; border-bottom: 2px solid var(--jute); }
        td { padding: 10px 12px; border-bottom: 1px solid var(--border-light); font-size: 12.5px; vertical-align: middle; }
        tr:hover td { background: var(--sand); }
        .label-sm { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--terracotta); font-weight: 700; margin-bottom: 6px; }
      `}</style>

      <TopBar section={section} />

      {/* ═══ HERO / OVERVIEW ═══ */}
      <section id="overview" style={{ paddingTop: 52 }}>
        <div style={{ background: "var(--ink)", color: "var(--sand)", padding: "64px 24px 56px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.025, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 39px, #C45A3C 39px, #C45A3C 40px), repeating-linear-gradient(90deg, transparent, transparent 39px, #C45A3C 39px, #C45A3C 40px)", pointerEvents: "none" }} />
          <div style={{ maxWidth: 1320, margin: "0 auto", position: "relative", zIndex: 1 }}>
            <Reveal>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: "var(--terracotta)", transform: "rotate(45deg)" }} />
                <span style={{ fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--terracotta)", fontWeight: 700 }}>Knowledge Platform</span>
                <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "#C45A3C22", color: "var(--terracotta)", fontWeight: 600 }}>v1.0 — 2022 Field Data</span>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 style={{ fontFamily: "var(--display)", fontSize: "clamp(28px, 4.5vw, 48px)", lineHeight: 1.12, fontWeight: 700, maxWidth: 720, marginBottom: 16, color: "var(--cream)" }}>
                Informal Food Packaging<br />Systems Intelligence
              </h1>
            </Reveal>
            <Reveal delay={0.14}>
              <p style={{ fontSize: 16, lineHeight: 1.7, color: "#A99B8A", maxWidth: 600, marginBottom: 32 }}>
                A systems-oriented research platform mapping the material, economic, regulatory, and cultural forces that shape packaging decisions across India's informal street food economy. Built on primary field data from 50+ vendor sites.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, maxWidth: 780 }}>
                <StatCard value="50+" label="Field Sites" sub="3 cities documented" color="var(--terracotta)" />
                <StatCard value="8" label="Material Types" sub="Tested & catalogued" color="var(--turmeric)" />
                <StatCard value="12" label="Leverage Points" sub="Meadows framework" color="var(--leaf)" />
                <StatCard value="7" label="Supply Chain Stages" sub="Fully traced" color="var(--clay)" />
                <StatCard value="₹2-5" label="Vendor Margin" sub="Per packaging unit" color="var(--terracotta)" />
              </div>
            </Reveal>
          </div>
        </div>
        {/* Mission strip */}
        <div style={{ background: "var(--sand)", padding: "20px 24px", borderBottom: "1px solid var(--jute)" }}>
          <div style={{ maxWidth: 1320, margin: "0 auto", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--terracotta)", letterSpacing: "0.06em", textTransform: "uppercase", flexShrink: 0 }}>Platform Mission</span>
            <span style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>To make visible the systemic forces — material, economic, regulatory, cultural — that determine what 10+ million street food vendors wrap your food in, and where intervention can actually work.</span>
          </div>
        </div>
      </section>

      {/* ═══ DATABASE ═══ */}
      <section id="database" className="sec">
        <Reveal>
          <div className="label-sm">Materials Database</div>
          <h2 style={{ fontFamily: "var(--display)", fontSize: 26, marginBottom: 4 }}>Packaging Material Registry</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 20, maxWidth: 550 }}>Chemical migration testing, cost analysis, and regulatory compliance status for every material type documented across field sites.</p>
        </Reveal>
        <Reveal delay={0.08}>
          <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
            <input value={dbSearch} onChange={e => setDbSearch(e.target.value)} placeholder="Search materials..." style={{ fontSize: 12, padding: "7px 14px", borderRadius: 6, border: "1px solid var(--border-light)", background: "var(--card)", color: "var(--ink)", width: 200, outline: "none", fontFamily: "var(--body)" }} />
            {["all","traditional","synthetic","compliant","repurposed"].map(f => (
              <button key={f} onClick={() => setMatFilter(f)} style={{ fontSize: 10.5, padding: "5px 12px", borderRadius: 6, border: `1px solid ${matFilter === f ? "var(--terracotta)" : "var(--border-light)"}`, background: matFilter === f ? "var(--terracotta)" : "var(--card)", color: matFilter === f ? "white" : "var(--muted)", cursor: "pointer", fontWeight: 600, fontFamily: "var(--body)", textTransform: "capitalize" }}>{f}</button>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <div style={{ background: "var(--card)", borderRadius: 12, border: "1px solid var(--border-light)", overflow: "auto" }}>
            <table>
              <thead><tr><th>Material</th><th>Type</th><th>Cost</th><th>Migration Risk</th><th>Heat Safe</th><th>Biodegr.</th><th>FSSAI</th><th>Prevalence</th></tr></thead>
              <tbody>
                {filteredMats.map(m => (
                  <tr key={m.name}>
                    <td style={{ fontWeight: 600, color: "var(--ink)" }}>{m.name}</td>
                    <td><span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 4, background: "var(--sand)", color: "var(--muted)", fontWeight: 600 }}>{m.type}</span></td>
                    <td style={{ fontFamily: "var(--body)", fontWeight: 500 }}>{m.cost}</td>
                    <td><RiskBadge level={m.migrationRisk.includes("High") || m.migrationRisk.includes("Very") ? "high" : m.migrationRisk.includes("Medium") ? "medium" : "low"} /></td>
                    <td style={{ textAlign: "center" }}><BoolBadge val={m.heatSafe} /></td>
                    <td style={{ textAlign: "center" }}><BoolBadge val={m.biodegradable} /></td>
                    <td style={{ textAlign: "center" }}><BoolBadge val={m.fssaiCompliant} /></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ width: 60, height: 6, borderRadius: 3, background: "var(--sand)", overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${m.prevalence}%`, borderRadius: 3, background: m.prevalence > 50 ? "var(--terracotta)" : m.prevalence > 25 ? "var(--turmeric)" : "var(--leaf)" }} />
                        </div>
                        <span style={{ fontSize: 10, color: "var(--muted)", fontWeight: 600 }}>{m.prevalence}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Field Sites sub-section */}
        <Reveal delay={0.08}>
          <div className="label-sm" style={{ marginTop: 40 }}>Field Research Sites</div>
          <h3 style={{ fontFamily: "var(--display)", fontSize: 20, marginBottom: 12 }}>Documented Vendor Sites</h3>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {FIELD_SITES.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.04}>
              <div style={{ background: "var(--card)", border: "1px solid var(--border-light)", borderRadius: 10, padding: "16px 18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "var(--muted)", fontFamily: "var(--body)" }}>{s.id}</span>
                  <RiskBadge level={s.risk} />
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)" }}>{s.area}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>{s.city} · {s.vendors} vendors</div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                  {s.materials.map(m => <span key={m} style={{ fontSize: 9.5, padding: "2px 7px", borderRadius: 4, background: "var(--sand)", color: "var(--clay)", fontWeight: 500 }}>{m}</span>)}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* ═══ LEVERAGE POINTS ═══ */}
      <section id="leverage" className="sec">
        <Reveal>
          <div className="label-sm">Systems Analysis</div>
          <h2 style={{ fontFamily: "var(--display)", fontSize: 26, marginBottom: 4 }}>Leverage Points Registry</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 20, maxWidth: 600 }}>Donella Meadows' 12 leverage points mapped to field findings. Ranked from lowest (12) to highest (1) leverage. Categorized using Abson et al. (2017).</p>
        </Reveal>
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          {Object.entries(CAT_META).map(([k, v]) => (
            <span key={k} style={{ fontSize: 10, padding: "3px 10px", borderRadius: 4, background: v.bg, color: v.color, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>{v.label}</span>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {LEVERAGE_POINTS.map((lp, i) => {
            const meta = CAT_META[lp.cat];
            const open = lpOpen === lp.num;
            return (
              <Reveal key={lp.num} delay={i * 0.03}>
                <div onClick={() => setLpOpen(open ? null : lp.num)} style={{ background: "var(--card)", border: `1px solid ${open ? meta.color : "var(--border-light)"}`, borderRadius: 10, padding: "14px 18px", cursor: "pointer", transition: "all 0.25s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontFamily: "var(--display)", fontSize: 22, fontWeight: 700, color: meta.color, minWidth: 28, textAlign: "right" }}>{lp.num}</span>
                    <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>{lp.name}</span>
                      <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 4, background: meta.bg, color: meta.color, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em" }}>{meta.label}</span>
                    </div>
                    <ImpactDots n={lp.impact} />
                    <span style={{ color: meta.color, fontSize: 14, transform: open ? "rotate(180deg)" : "", transition: "0.25s" }}>&#9662;</span>
                  </div>
                  {open && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--border-light)", fontSize: 13, lineHeight: 1.75, color: "var(--muted)", paddingLeft: 40 }}>
                      {lp.finding}
                    </div>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <div className="divider" />

      {/* ═══ SUPPLY CHAIN ═══ */}
      <section id="supply" className="sec">
        <Reveal>
          <div className="label-sm">Supply Chain Intelligence</div>
          <h2 style={{ fontFamily: "var(--display)", fontSize: 26, marginBottom: 4 }}>Material Flow & Gap Analysis</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 24, maxWidth: 600 }}>Seven-stage supply chain traced from raw material import to waste stream. First systematic mapping of the informal food packaging supply chain. No prior study existed.</p>
        </Reveal>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {SUPPLY_CHAIN.map((s, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <div style={{ display: "flex", gap: 0, alignItems: "stretch" }}>
                {/* Left: Stage indicator */}
                <div style={{ width: 44, display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, paddingTop: 18 }}>
                  <div style={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid var(--terracotta)", background: i === 4 ? "var(--terracotta)" : "var(--card)", flexShrink: 0 }} />
                  {i < SUPPLY_CHAIN.length - 1 && <div style={{ width: 2, flex: 1, background: "var(--jute)", marginTop: 2 }} />}
                </div>
                {/* Right: Content */}
                <div style={{ flex: 1, background: i === 4 ? "var(--sand)" : "var(--card)", border: `1px solid ${i === 4 ? "var(--terracotta)" : "var(--border-light)"}`, borderRadius: 10, padding: "14px 18px", marginBottom: 8, borderLeft: i === 4 ? "3px solid var(--terracotta)" : undefined }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: i === 4 ? "var(--terracotta)" : "var(--ink)" }}>{s.stage}</span>
                    <span style={{ fontSize: 9.5, color: "var(--muted)", fontWeight: 500 }}>Stage {i + 1}/7</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)", marginBottom: 6 }}><strong>Actors:</strong> {s.actors}</div>
                  <div style={{ fontSize: 11.5, color: "var(--terracotta)", fontWeight: 600 }}>Gap: {s.gap}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        {/* Broken info flow callout */}
        <Reveal delay={0.3}>
          <div style={{ background: "var(--card)", border: "1px solid var(--turmeric)", borderRadius: 10, padding: 20, marginTop: 20, borderLeft: "3px solid var(--turmeric)" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--turmeric)", marginBottom: 4 }}>Critical Finding: Broken Information Flow (Meadows LP 6)</div>
            <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>Materials flow efficiently downward through this chain. But safety information (chemical migration data, FSSAI standards, material risks) flows in <strong>zero</strong> directions. No vendor in the study had ever seen test data for the materials they use daily. This is the highest-leverage intervention point in the entire system.</p>
          </div>
        </Reveal>
      </section>

      <div className="divider" />

      {/* ═══ INTERVENTIONS ═══ */}
      <section id="interventions" className="sec">
        <Reveal>
          <div className="label-sm">Intervention Framework</div>
          <h2 style={{ fontFamily: "var(--display)", fontSize: 26, marginBottom: 4 }}>Design Interventions by Leverage Level</h2>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 24, maxWidth: 600 }}>Moving up Meadows' hierarchy: interventions become harder but more transformative. Mapped using SOD ZIP analysis (Sevaldson).</p>
        </Reveal>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
          {[
            { level: "Parameters", sub: "LP 10-12 · Quick but shallow", color: "var(--leaf)", items: ["Subsidize compliant packaging at wholesale level", "Publish material cost comparison data openly", "Micro-credit for vendor bulk-buying cooperatives"] },
            { level: "Feedbacks", sub: "LP 7-9 · Systemic correction", color: "var(--turmeric)", items: ["Visual food-safety guides via existing supply chains", "Chemical migration data as public open-access resource", "Mobile-based vendor-to-scientist feedback networks"] },
            { level: "Design", sub: "LP 4-5 · Structural change", color: "var(--terracotta)", items: ["Create FSSAI 'street food vendor' licensing category", "Enable vendor self-organization through cooperatives", "Integrate indigenous material knowledge into regulation"] },
            { level: "Intent", sub: "LP 1-3 · Paradigm shift", color: "var(--clay)", items: ["Reframe system goal: 'formalize' → 'equitable food access'", "Position vendors as food system experts, not problems", "Transcend the formal/informal binary entirely"] },
          ].map((col, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div style={{ background: "var(--card)", border: "1px solid var(--border-light)", borderRadius: 10, padding: 22, borderTop: `3px solid ${col.color}`, height: "100%" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: col.color, fontFamily: "var(--display)", marginBottom: 2 }}>{col.level}</div>
                <div style={{ fontSize: 10.5, color: "var(--muted)", marginBottom: 16, fontStyle: "italic" }}>{col.sub}</div>
                {col.items.map((item, j) => (
                  <div key={j} style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: col.color, marginTop: 6, flexShrink: 0 }} />
                    <span style={{ fontSize: 12.5, lineHeight: 1.6, color: "var(--ink)" }}>{item}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.3}>
          <div style={{ background: "var(--sand)", borderRadius: 10, padding: 22, marginTop: 20, borderLeft: "3px solid var(--clay)" }}>
            <p style={{ fontSize: 14.5, fontStyle: "italic", color: "var(--chai)", lineHeight: 1.7, fontFamily: "var(--display)" }}>
              "People know intuitively where leverage points are. Time after time... everyone is trying very hard to push them in the wrong direction."
            </p>
            <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 6 }}>— Donella Meadows, 1999</p>
          </div>
        </Reveal>
      </section>

      <div className="divider" />

      {/* ═══ ABOUT / PROPRIETARY ═══ */}
      <section id="about" style={{ background: "var(--ink)", color: "var(--sand)" }}>
        <div className="sec" style={{ paddingBottom: 48 }}>
          <Reveal>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 40 }}>
              {/* Left: About the platform */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: "var(--terracotta)", transform: "rotate(45deg)" }} />
                  <span style={{ fontFamily: "var(--display)", fontSize: 16, fontWeight: 700, color: "var(--cream)" }}>About IFPS</span>
                </div>
                <p style={{ fontSize: 13, lineHeight: 1.8, color: "#A99B8A", marginBottom: 16 }}>
                  The Informal Food Packaging Systems (IFPS) platform is a knowledge management system built on original primary research. It organizes ethnographic field data, material science findings, systems analysis, and intervention frameworks into an accessible, searchable intelligence resource for design researchers, policymakers, and food systems practitioners.
                </p>
                <p style={{ fontSize: 13, lineHeight: 1.8, color: "#A99B8A", marginBottom: 16 }}>
                  The platform applies two theoretical frameworks: <strong style={{ color: "var(--cream)" }}>Systems Oriented Design</strong> (Sevaldson, 2006) for gigamapping and ZIP analysis, and <strong style={{ color: "var(--cream)" }}>Donella Meadows' 12 Leverage Points</strong> (1999) for systemic intervention mapping, organized using Abson et al.'s four-category model.
                </p>

                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--terracotta)", fontWeight: 700, marginBottom: 10 }}>Methodology</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {["Ethnographic Field Observation", "Vendor Interviews (50+ sites)", "Material Sample Collection", "Chemical Migration Testing", "Supply Chain Tracing", "Stakeholder Mapping", "SOD Gigamapping", "ZIP Analysis", "Equity-Centered Analysis"].map(t => (
                      <span key={t} style={{ fontSize: 10, padding: "3px 10px", borderRadius: 4, border: "1px solid #3D3228", color: "#A99B8A", fontWeight: 500 }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Proprietary + Credits */}
              <div>
                <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--terracotta)", fontWeight: 700, marginBottom: 12 }}>Proprietary Research</div>
                <p style={{ fontSize: 12.5, lineHeight: 1.8, color: "#8A7D6D", marginBottom: 14 }}>
                  All research data, systems analyses, leverage point mappings, field documentation, and intervention frameworks on this platform represent proprietary intellectual work by <strong style={{ color: "var(--cream)" }}>Pradyumna Satheesh</strong> conducted during engagement with <strong style={{ color: "var(--cream)" }}>BLG Group</strong> (2022).
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.8, color: "#8A7D6D", marginBottom: 14 }}>
                  The ethnographic field data — vendor observations, material samples, chemical migration results, and supply chain mappings — was gathered through original primary research. No prior study had systematically traced these supply chains or applied SOD methodology to this problem space.
                </p>
                <p style={{ fontSize: 12.5, lineHeight: 1.8, color: "#8A7D6D", marginBottom: 18 }}>
                  All content is protected under applicable intellectual property laws. No part may be reproduced or distributed without prior written permission, except brief citations with proper attribution.
                </p>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
                  {["All Rights Reserved", "Original Research", "No Unauthorized Use"].map(t => (
                    <span key={t} style={{ fontSize: 9.5, padding: "3px 10px", borderRadius: 100, border: "1px solid #3D3228", color: "#8A7D6D", fontWeight: 600, letterSpacing: "0.03em" }}>{t}</span>
                  ))}
                </div>

                <div style={{ borderTop: "1px solid #3D3228", paddingTop: 16 }}>
                  <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#8A7D6D", fontWeight: 700, marginBottom: 8 }}>Contact</div>
                  <p style={{ fontSize: 12.5, color: "#8A7D6D", lineHeight: 1.6 }}>
                    Pradyumna Satheesh · Design Researcher<br />
                    <a href="https://pradyumnasatheesh.com" style={{ color: "var(--terracotta)", textDecoration: "none" }}>pradyumnasatheesh.com</a>
                  </p>
                </div>

                <div style={{ borderTop: "1px solid #3D3228", paddingTop: 14, marginTop: 16 }}>
                  <p style={{ fontSize: 11.5, color: "#5A4D40", lineHeight: 1.65, fontStyle: "italic", fontFamily: "var(--display)" }}>
                    Dedicated to the street food vendors of India — whose daily labour, ingenuity, and deep material knowledge sustain millions, yet remain invisible to the systems designed to serve them.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
        <div style={{ borderTop: "1px solid #2A2218", padding: "16px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 10, color: "#4A3F32" }}>© 2022 Pradyumna Satheesh · All Rights Reserved · IFPS — Informal Food Packaging Systems Intelligence Platform</p>
        </div>
      </section>
    </div>
  );
}
