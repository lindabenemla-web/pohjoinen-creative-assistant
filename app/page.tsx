"use client";

import { useState, useRef } from "react";

const SAMPLE_INPUT = {
  category: "Winter jackets (insulated, waterproof)",
  season: "Winter 2024 — October to January",
  goal: "Drive online purchases, target €50 CPA or below",
  bestAd:
    "UGC-style reel of a customer hiking in Lapland in -25°C, minimal editing, voiceover saying 'I've tried 6 jackets in 10 years. This is the one.' — 4.2% CTR, €38 CPA",
  worstAd:
    "Studio product shot on white background, headline 'New arrival: Arktis Pro Winter Jacket', bullet points of features. — 0.6% CTR, €120+ CPA, poor thumb-stop",
  learnings:
    "Authentic cold-weather imagery dramatically outperforms studio shots. Warmth claims with specific temperatures work better than vague lifestyle copy. Retargeting warm audiences converts at 3x the rate of cold traffic. We haven't tested TikTok much yet.",
};

interface CreativeConcept {
  title: string;
  platform: string;
  description: string;
}

interface DesignerBrief {
  concept: string;
  brief: string;
}

interface GenerateResult {
  whatIsWorking: string;
  whatIsWeak: string;
  adHooks: string[];
  adCopyVariants: string[];
  creativeConcepts: CreativeConcept[];
  designerBriefs: DesignerBrief[];
  testingPlan: string;
}

function renderMarkdown(text: string) {
  return text
    .split("\n")
    .map((line, i) => {
      const formatted = line
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>");
      return (
        <span key={i}>
          <span dangerouslySetInnerHTML={{ __html: formatted }} />
          <br />
        </span>
      );
    });
}

export default function Home() {
  const [form, setForm] = useState({
    category: "",
    season: "",
    goal: "",
    bestAd: "",
    worstAd: "",
    learnings: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [error, setError] = useState("");
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const useSample = () => {
    setForm(SAMPLE_INPUT);
    setResult(null);
    setError("");
  };

  const generate = async () => {
    if (!form.category || !form.season || !form.goal) {
      setError("Please fill in at least product category, season, and campaign goal.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      setResult(data.result);
      setIsDemo(data.demo);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "24px 16px 64px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 24 }}>🧊</span>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#111" }}>
            Pohjoinen AI Creative Testing Assistant
          </h1>
        </div>
        <p style={{ color: "#555", fontSize: 13 }}>
          Generate paid social ad creative testing ideas for Pohjoinen Oy — faster, more specific, and grounded in what's already working.
        </p>
        <div
          style={{
            marginTop: 8,
            display: "inline-block",
            background: "#fef3c7",
            border: "1px solid #fcd34d",
            borderRadius: 6,
            padding: "4px 10px",
            fontSize: 12,
            color: "#92400e",
          }}
        >
          ⚠️ Proof of concept — built for a recruitment challenge
        </div>
      </div>

      {/* Form */}
      <div
        style={{
          background: "#fff",
          borderRadius: 10,
          border: "1px solid #e5e7eb",
          padding: 24,
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600 }}>Campaign inputs</h2>
          <button
            onClick={useSample}
            style={{
              background: "#f3f4f6",
              border: "1px solid #d1d5db",
              borderRadius: 6,
              padding: "6px 14px",
              fontSize: 13,
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            Use sample input
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Field label="Product category *" name="category" value={form.category} onChange={handleChange} placeholder="e.g. Winter jackets (insulated, waterproof)" />
          <Field label="Season / timing *" name="season" value={form.season} onChange={handleChange} placeholder="e.g. Winter 2024 — October to January" />
          <Field label="Campaign goal *" name="goal" value={form.goal} onChange={handleChange} placeholder="e.g. Drive online purchases, target €50 CPA" />
          <TextArea label="Best performing ad example" name="bestAd" value={form.bestAd} onChange={handleChange} placeholder="Describe your best recent ad — what it showed, what the results were" />
          <TextArea label="Worst performing ad example" name="worstAd" value={form.worstAd} onChange={handleChange} placeholder="Describe a recent ad that underperformed — format, copy, results" />
          <TextArea label="Previous learnings" name="learnings" value={form.learnings} onChange={handleChange} placeholder="What have you already learned from past tests? What works, what doesn't?" />
        </div>

        {error && (
          <p style={{ marginTop: 12, color: "#dc2626", fontSize: 13 }}>{error}</p>
        )}

        <button
          onClick={generate}
          disabled={loading}
          style={{
            marginTop: 20,
            width: "100%",
            background: loading ? "#9ca3af" : "#1d4ed8",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "12px 20px",
            fontSize: 15,
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Generating ideas..." : "Generate creative ideas"}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div ref={resultsRef} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {isDemo && (
            <div
              style={{
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: 8,
                padding: "10px 16px",
                fontSize: 13,
                color: "#1e40af",
              }}
            >
              <strong>Demo mode:</strong> No API key is configured, so this is pre-written example output based on the winter jackets scenario. The structure and quality of output is representative of what the real AI generates from your actual inputs.
            </div>
          )}

          <Section title="✅ What's working" color="#dcfce7" borderColor="#86efac">
            {renderMarkdown(result.whatIsWorking)}
          </Section>

          <Section title="⚠️ What's weak" color="#fef9c3" borderColor="#fde047">
            {renderMarkdown(result.whatIsWeak)}
          </Section>

          <Section title="💡 10 new ad hooks" color="#f8fafc" borderColor="#e2e8f0">
            <ol style={{ paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
              {result.adHooks.map((hook, i) => (
                <li key={i} style={{ fontWeight: 500 }}>{hook}</li>
              ))}
            </ol>
          </Section>

          <Section title="✍️ 5 short ad copy variants" color="#f8fafc" borderColor="#e2e8f0">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {result.adCopyVariants.map((copy, i) => (
                <div
                  key={i}
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 8,
                    padding: "12px 14px",
                    fontSize: 13,
                  }}
                >
                  {renderMarkdown(copy)}
                </div>
              ))}
            </div>
          </Section>

          <Section title="🎬 3 creative concepts (Meta / TikTok)" color="#f8fafc" borderColor="#e2e8f0">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {result.creativeConcepts.map((c, i) => (
                <div
                  key={i}
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 8,
                    padding: "12px 14px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <strong>{c.title}</strong>
                    <span
                      style={{
                        background: "#dbeafe",
                        color: "#1d4ed8",
                        fontSize: 11,
                        padding: "2px 8px",
                        borderRadius: 20,
                        fontWeight: 500,
                      }}
                    >
                      {c.platform}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: "#374151" }}>{c.description}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="📋 Designer briefs" color="#f8fafc" borderColor="#e2e8f0">
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {result.designerBriefs.map((b, i) => (
                <div
                  key={i}
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 8,
                    padding: "12px 14px",
                  }}
                >
                  <strong style={{ display: "block", marginBottom: 8 }}>
                    Brief: {b.concept}
                  </strong>
                  <div style={{ fontSize: 13, color: "#374151", whiteSpace: "pre-line" }}>
                    {renderMarkdown(b.brief)}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="🧪 Testing plan" color="#f0fdf4" borderColor="#86efac">
            <div style={{ fontSize: 13, whiteSpace: "pre-line" }}>
              {renderMarkdown(result.testingPlan)}
            </div>
          </Section>
        </div>
      )}

      {/* Next steps — always visible */}
      <div
        style={{
          background: "#1e293b",
          color: "#e2e8f0",
          borderRadius: 10,
          padding: 24,
          marginTop: 16,
        }}
      >
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, color: "#f8fafc" }}>
          🚀 If this were production
        </h2>
        <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 16 }}>
          This is a proof of concept. Here's what would make it a real workflow tool for the Pohjoinen team:
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            {
              title: "Connect Meta / TikTok data via Google Sheets",
              desc: "Export ad performance data from Meta Ads Manager into a shared Google Sheet. Feed real CTR, CPA, and ROAS data into the prompt so the AI analyses your actual numbers — not just what you describe.",
            },
            {
              title: "Automate with n8n",
              desc: "Build an n8n workflow that pulls the latest Sheet data weekly, calls this API, and sends the output to Slack or Notion. Zero manual steps — creative ideas arrive before Monday's planning meeting.",
            },
            {
              title: "Canva template workflow",
              desc: "Connect the generated designer briefs to Canva templates via the Canva API or Brand Kit. One click from brief to template — designers spend time on craft, not setup.",
            },
            {
              title: "Save winning and losing learnings",
              desc: "Add a simple feedback loop: after each test, log the result (winning hook, losing concept, what surprised you). Pipe this back into the next generation so each run gets smarter.",
            },
          ].map((step, i) => (
            <div
              key={i}
              style={{
                background: "#334155",
                borderRadius: 8,
                padding: "12px 14px",
              }}
            >
              <strong style={{ fontSize: 13, color: "#f1f5f9" }}>
                {i + 1}. {step.title}
              </strong>
              <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 13, fontWeight: 500, marginBottom: 4, color: "#374151" }}>
        {label}
      </label>
      <input
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          width: "100%",
          border: "1px solid #d1d5db",
          borderRadius: 6,
          padding: "8px 10px",
          fontSize: 13,
          outline: "none",
          color: "#111",
        }}
      />
    </div>
  );
}

function TextArea({
  label,
  name,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 13, fontWeight: 500, marginBottom: 4, color: "#374151" }}>
        {label}
      </label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={3}
        style={{
          width: "100%",
          border: "1px solid #d1d5db",
          borderRadius: 6,
          padding: "8px 10px",
          fontSize: 13,
          outline: "none",
          resize: "vertical",
          color: "#111",
          fontFamily: "inherit",
        }}
      />
    </div>
  );
}

function Section({
  title,
  color,
  borderColor,
  children,
}: {
  title: string;
  color: string;
  borderColor: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: color,
        border: `1px solid ${borderColor}`,
        borderRadius: 10,
        padding: 20,
      }}
    >
      <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>{title}</h2>
      {children}
    </div>
  );
}
