import { useState } from "react";

const COMPETITORS = [
  { name: "Custom Built New Homes", handle: "custombuiltnewhomes", followers: 7989, posts: 416 },
  { name: "MyHomeBuild", handle: "myhomebuildsa", followers: 3111, posts: 229 },
  { name: "Normus Homes", handle: "normushomes", followers: 2052, posts: 180 },
  { name: "Crew Built", handle: "crewbuilt_", followers: 1814, posts: 68 },
  { name: "Mastacon", handle: "mastacon__", followers: 1733, posts: 180 },
  { name: "Adelaide Green Homes", handle: "adelaide_green_homes", followers: 9051, posts: 562 },
  { name: "Imperium Design & Build", handle: "imperium_constructions", followers: 13000, posts: 741 },
  { name: "Bower Design & Construct", handle: "bower_design_construct", followers: 2762, posts: 148 },
  { name: "Claridge Construction", handle: "claridgeconstruction", followers: 3384, posts: 831 },
  { name: "Outset Design", handle: "outset_design", followers: 16000, posts: 1229 },
  { name: "Morgan Build", handle: "morganbuild", followers: 8777, posts: 158 },
  { name: "Klemm Homes", handle: "klemmhomes", followers: 18000, posts: 1495 },
  { name: "Diaz Homes", handle: "diazhomes", followers: 11000, posts: 199 },
  { name: "Regent Homes", handle: "regenthomesau", followers: 5797, posts: 1048 },
  { name: "Nuovo Homes", handle: "nuovohomes", followers: 6654, posts: 179 },
  { name: "ORA Projects", handle: "ora__projects", followers: 2898, posts: 284 },
];

const SYSTEM_PROMPT = `You are an expert Instagram marketing strategist for residential construction in Adelaide, South Australia.

Analyse the competitor data and return ONLY a raw JSON object. No markdown. No code fences. No explanation. Just the JSON.

Required structure:
{
  "competitorInsights": [{ "name": "string", "estimatedEngagementRate": "string", "strengths": "string", "contentStrategy": "string" }],
  "contentPatterns": [{ "type": "string", "effectiveness": "high", "rationale": "string" }],
  "topCompetitors": [{ "name": "string", "reason": "string" }],
  "levlStrategy": {
    "contentPillars": [{ "name": "string", "description": "string", "examplePosts": ["string", "string"] }],
    "postingFrequency": "string",
    "contentTypePriority": ["string"],
    "hashtagStrategy": "string",
    "engagementTactics": ["string"],
    "thingsToAvoid": ["string"]
  }
}

effectiveness values must be exactly: "high", "medium", or "low"

LEVL context: Boutique luxury residential builder in Adelaide, 3 years old, ~17 completions/year, custom and luxury homes. Brand: refined and restrained like Aesop or Tom Ford. Goal: grow Instagram to 2,000 followers.`;

export default function LEVLCompetitorTool() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [error, setError] = useState(null);

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    setAnalysis(null);

    const competitorData = COMPETITORS.map(c => ({
      name: c.name,
      handle: "@" + c.handle,
      followers: c.followers ? c.followers.toLocaleString() : "Unknown",
      totalPosts: c.posts || "Unknown",
      postsPerWeek: c.posts ? (c.posts / 156).toFixed(1) : "Unknown",
    }));

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{
            role: "user",
            content: "Analyse these Adelaide residential builder Instagram accounts and return the JSON: " + JSON.stringify(competitorData)
          }]
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error("API " + response.status + ": " + errText.substring(0, 300));
      }

      const data = await response.json();
      const blocks = (data.content || []).filter(b => b.type === "text");
      const rawText = blocks.map(b => b.text).join("");

      if (!rawText) {
        throw new Error("Empty response. Full data: " + JSON.stringify(data).substring(0, 400));
      }

      // Robustly extract JSON object
      const start = rawText.indexOf("{");
      const end = rawText.lastIndexOf("}");
      if (start === -1 || end === -1) {
        throw new Error("No JSON found in response: " + rawText.substring(0, 400));
      }

      const jsonStr = rawText.substring(start, end + 1);
      const parsed = JSON.parse(jsonStr);
      setAnalysis(parsed);

    } catch (err) {
      setError(err.message);
      console.error("Analysis error:", err);
    } finally {
      setLoading(false);
    }
  };

  const effectColor = (e) => e === "high" ? "#c8a96e" : e === "medium" ? "#8a9b7a" : "#6b7a8a";
  const gold = "#c8a96e";
  const panel = "#111";
  const border = "#1a1714";
  const dimText = "#8a7a6a";
  const mutedText = "#6b5e4e";
  const label = { fontSize: "10px", letterSpacing: "0.25em", color: mutedText, marginBottom: "16px", textTransform: "uppercase" };

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d0d", fontFamily: "Georgia, 'Times New Roman', serif", color: "#e8e0d4" }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #2a2520", padding: "40px 48px 32px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "10px", letterSpacing: "0.3em", color: mutedText, marginBottom: "8px", textTransform: "uppercase" }}>LEVL Construction · Marketing Intelligence</div>
            <h1 style={{ fontSize: "30px", fontWeight: "400", color: "#e8e0d4", margin: 0, letterSpacing: "-0.02em" }}>Instagram Competitor Analysis</h1>
            <div style={{ fontSize: "13px", color: mutedText, marginTop: "6px" }}>Adelaide Residential Builders · {COMPETITORS.length} accounts tracked</div>
          </div>
          <button onClick={runAnalysis} disabled={loading} style={{
            background: loading ? "#2a2520" : gold, color: loading ? mutedText : "#0d0d0d",
            border: "none", padding: "14px 32px", fontSize: "11px", letterSpacing: "0.2em",
            textTransform: "uppercase", cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit"
          }}>
            {loading ? "Analysing..." : analysis ? "Re-run Analysis" : "Run Analysis"}
          </button>
        </div>
      </div>

      {/* Competitor Grid */}
      <div style={{ padding: "40px 48px 0" }}>
        <div style={label}>Competitor Overview</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1px", background: border }}>
          {COMPETITORS.map((c, i) => (
            <div key={i} style={{ background: panel, padding: "20px", borderLeft: c.followers > 5000 ? "2px solid " + gold : "2px solid transparent" }}>
              <div style={{ fontSize: "11px", color: gold, marginBottom: "4px" }}>@{c.handle}</div>
              <div style={{ fontSize: "12px", color: "#e8e0d4", marginBottom: "12px", lineHeight: "1.3" }}>{c.name}</div>
              <div style={{ fontSize: "22px", color: "#e8e0d4" }}>{c.followers ? c.followers.toLocaleString() : "—"}</div>
              <div style={{ fontSize: "10px", color: "#4a4440", marginTop: "2px", letterSpacing: "0.1em" }}>FOLLOWERS</div>
              {c.posts && <div style={{ fontSize: "11px", color: mutedText, marginTop: "8px" }}>{c.posts} posts</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ padding: "80px 48px", textAlign: "center" }}>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <div style={{ width: "40px", height: "40px", border: "1px solid #2a2520", borderTop: "1px solid " + gold, borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 24px" }} />
          <div style={{ fontSize: "12px", letterSpacing: "0.2em", color: mutedText, textTransform: "uppercase" }}>Analysing competitor data...</div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ padding: "40px 48px" }}>
          <div style={{ background: "#1a0f0f", border: "1px solid #3a1515", padding: "20px", color: "#c87070", fontSize: "11px", fontFamily: "monospace", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {error}
          </div>
        </div>
      )}

      {/* Results */}
      {analysis && (
        <div style={{ padding: "40px 48px" }}>
          {/* Tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #2a2520", marginBottom: "40px" }}>
            {[["overview","Competitor Insights"],["content","Content Patterns"],["strategy","30-Day Strategy"]].map(([tab, lbl]) => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                background: "none", border: "none",
                borderBottom: activeTab === tab ? "1px solid " + gold : "1px solid transparent",
                color: activeTab === tab ? gold : "#4a4440",
                padding: "12px 24px", fontSize: "10px", letterSpacing: "0.2em",
                textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit", marginBottom: "-1px"
              }}>{lbl}</button>
            ))}
          </div>

          {/* Competitor Insights */}
          {activeTab === "overview" && (
            <div>
              {analysis.topCompetitors?.length > 0 && (
                <div style={{ marginBottom: "40px" }}>
                  <div style={label}>Top Competitors to Watch</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1px", background: border }}>
                    {analysis.topCompetitors.map((c, i) => (
                      <div key={i} style={{ background: panel, padding: "24px" }}>
                        <div style={{ fontSize: "10px", color: gold, letterSpacing: "0.15em", marginBottom: "8px" }}>#{i+1}</div>
                        <div style={{ fontSize: "15px", color: "#e8e0d4", marginBottom: "10px" }}>{c.name}</div>
                        <div style={{ fontSize: "12px", color: dimText, lineHeight: "1.6" }}>{c.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div style={label}>Individual Analysis</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1px", background: border }}>
                {analysis.competitorInsights?.map((c, i) => (
                  <div key={i} style={{ background: panel, padding: "24px", display: "grid", gridTemplateColumns: "180px 130px 1fr 1fr", gap: "24px" }}>
                    <div>
                      <div style={{ fontSize: "13px", color: "#e8e0d4" }}>{c.name}</div>
                      <div style={{ fontSize: "11px", color: gold, marginTop: "4px" }}>{c.estimatedEngagementRate}</div>
                    </div>
                    <div style={{ fontSize: "10px", color: dimText, paddingTop: "3px" }}>est. engagement</div>
                    <div style={{ fontSize: "12px", color: dimText, lineHeight: "1.6" }}>
                      <span style={{ color: mutedText, fontSize: "9px", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>Strengths</span>
                      {c.strengths}
                    </div>
                    <div style={{ fontSize: "12px", color: dimText, lineHeight: "1.6" }}>
                      <span style={{ color: mutedText, fontSize: "9px", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>Content Strategy</span>
                      {c.contentStrategy}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Content Patterns */}
          {activeTab === "content" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1px", background: border }}>
              {analysis.contentPatterns?.map((p, i) => (
                <div key={i} style={{ background: panel, padding: "28px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: effectColor(p.effectiveness) }} />
                    <div style={{ fontSize: "14px", color: "#e8e0d4" }}>{p.type}</div>
                    <div style={{ fontSize: "9px", letterSpacing: "0.15em", textTransform: "uppercase", color: effectColor(p.effectiveness), marginLeft: "auto" }}>{p.effectiveness}</div>
                  </div>
                  <div style={{ fontSize: "12px", color: dimText, lineHeight: "1.7" }}>{p.rationale}</div>
                </div>
              ))}
            </div>
          )}

          {/* 30-Day Strategy */}
          {activeTab === "strategy" && analysis.levlStrategy && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1px", background: border, marginBottom: "32px" }}>
                <div style={{ background: panel, padding: "28px" }}>
                  <div style={label}>Posting Frequency</div>
                  <div style={{ fontSize: "15px", color: gold, lineHeight: "1.6" }}>{analysis.levlStrategy.postingFrequency}</div>
                </div>
                <div style={{ background: panel, padding: "28px" }}>
                  <div style={label}>Hashtag Strategy</div>
                  <div style={{ fontSize: "13px", color: dimText, lineHeight: "1.7" }}>{analysis.levlStrategy.hashtagStrategy}</div>
                </div>
              </div>

              <div style={label}>Content Pillars</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1px", background: border, marginBottom: "32px" }}>
                {analysis.levlStrategy.contentPillars?.map((p, i) => (
                  <div key={i} style={{ background: panel, padding: "28px" }}>
                    <div style={{ fontSize: "10px", color: gold, letterSpacing: "0.15em", marginBottom: "8px" }}>PILLAR {i+1}</div>
                    <div style={{ fontSize: "15px", color: "#e8e0d4", marginBottom: "10px" }}>{p.name}</div>
                    <div style={{ fontSize: "12px", color: dimText, lineHeight: "1.6", marginBottom: "16px" }}>{p.description}</div>
                    <div style={{ fontSize: "9px", color: mutedText, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "8px" }}>Example Posts</div>
                    {p.examplePosts?.map((ep, j) => (
                      <div key={j} style={{ fontSize: "11px", color: "#7a6a5a", marginBottom: "4px", paddingLeft: "12px", borderLeft: "1px solid #2a2520" }}>{ep}</div>
                    ))}
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1px", background: border }}>
                <div style={{ background: panel, padding: "28px" }}>
                  <div style={label}>Engagement Tactics</div>
                  {analysis.levlStrategy.engagementTactics?.map((t, i) => (
                    <div key={i} style={{ display: "flex", gap: "12px", marginBottom: "10px" }}>
                      <div style={{ color: gold, fontSize: "11px", marginTop: "2px" }}>→</div>
                      <div style={{ fontSize: "12px", color: dimText, lineHeight: "1.6" }}>{t}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background: "#0f0d0b", padding: "28px" }}>
                  <div style={label}>Things to Avoid</div>
                  {analysis.levlStrategy.thingsToAvoid?.map((t, i) => (
                    <div key={i} style={{ display: "flex", gap: "12px", marginBottom: "10px" }}>
                      <div style={{ color: "#8a4040", fontSize: "11px", marginTop: "2px" }}>✕</div>
                      <div style={{ fontSize: "12px", color: "#6a5a4a", lineHeight: "1.6" }}>{t}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {!loading && !analysis && !error && (
        <div style={{ padding: "80px 48px", textAlign: "center" }}>
          <div style={{ fontSize: "12px", letterSpacing: "0.2em", color: "#4a4440", textTransform: "uppercase" }}>
            Press "Run Analysis" to generate competitor insights and your 30-day strategy
          </div>
        </div>
      )}
    </div>
  );
}
