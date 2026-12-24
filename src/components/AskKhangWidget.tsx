import { useState } from 'react';
import { Send, Terminal } from 'lucide-react';
import { portfolio } from '../data/portfolio';

const ENDPOINT = 'https://drstone113-malpdfdetection.hf.space/api/v1/llm/chat';

const QUICK_PROMPTS = [
  'Summarize MalPDF results',
  'How does HealthApp handle safety?',
  'What roles is Khang open to?'
] as const;

type ResponseMode = 'Ready' | 'Live AI' | 'Offline';

function buildOfflineSummary(input: string): string {
  const q = input.toLowerCase();

  if (q.includes('malpdf') || q.includes('pdf') || q.includes('thesis') || q.includes('onnx')) {
    return 'MalPDF DeepDetection (PDF-TransGraph v4.2) is Khang\'s 2026 Graduation Thesis: a 4-modality Graphormer exported to a 3.60 MiB branchless ONNX graph with 1.662 ms CPU forward latency. Evaluated across 41,724 PDFs (99.93% F1-macro), 3,127 external publisher PDFs (0.22% FPR), and 93/93 active-trigger wild recall, paired with Mondrian Conformal calibration and fail-closed pikepdf binary CDR (SSIM 1.00).';
  }
  if (q.includes('health') || q.includes('nckh') || q.includes('rag') || q.includes('flutter')) {
    return 'HealthApp (NCKH 2026, 5-member CTU team) keeps RMR, TDEE, and MET calculations deterministic in backend Python services. Its BAAI/bge-m3 + PostgreSQL/pgvector hybrid RAG hits 54/55 Hit@1 (0.9909 MRR@10), while isolating draft Plan V2 records from confirmed Cloud Firestore daily logs. Verified with 140/140 safety-suite assertions and 2,085 passing automated tests.';
  }
  if (q.includes('ecocycle') || q.includes('gis') || q.includes('fleet') || q.includes('map')) {
    return 'EcoCycle (2026) is a GIS fleet monitoring and dispatch monorepo combining React, TypeScript, NestJS, TimescaleDB, Redis, Socket.IO telemetry, OpenLayers, and GraphHopper map matching for Ninh Kieu road geometry. An interactive simulated dispatch map ships directly in this portfolio.';
  }
  if (q.includes('pinggate') || q.includes('vpn') || q.includes('etw') || q.includes('wpf')) {
    return 'PingGate (2026) is a native C# / WPF Windows route optimizer that detects live game UDP endpoints via Windows ETW, installs scoped /32 OpenVPN host routes for 60-second trials, and automatically rolls back on latency or packet-loss regression. Verified by 168/168 passing Release tests.';
  }
  if (q.includes('pixel') || q.includes('game') || q.includes('flame') || q.includes('slay')) {
    return 'Pixel Adventure (Flutter 3.9 & Flame 1.33) features 4 animated characters, hazard physics, offline SQLite saves, and PocketBase leaderboards. Khang also built Here to Slay Online using React 18, Zustand, Tailwind CSS, and Socket.IO with bot opponents.';
  }
  if (
    q.includes('role') ||
    q.includes('hire') ||
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('gpa') ||
    q.includes('open')
  ) {
    return `${portfolio.profile.name} is a ${portfolio.profile.degree} at ${portfolio.profile.university} (GPA ${portfolio.profile.gpa}, graduating ${portfolio.profile.graduation}). ${portfolio.profile.availability}. Reach him at ${portfolio.profile.email} or ${portfolio.profile.phone}.`;
  }

  return 'Khang is a final-year IT student (High-Quality Program, Can Tho University, GPA 3.57 / 4.00) shipping verifiable ML security systems (MalPDF DeepDetection), Flutter/FastAPI research apps (HealthApp), real-time GIS dispatch (EcoCycle), native C#/WPF tools (PingGate), and full-stack web apps (Helm, Fashivo, Here to Slay, SnackShop, Planex). Ask about any specific build or contact info.';
}

function extractReply(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const data = payload as Record<string, unknown>;
  for (const key of ['reply', 'answer', 'response', 'content', 'text']) {
    const val = data[key];
    if (typeof val === 'string' && val.trim().length > 0) return val.trim();
  }
  const choices = data.choices;
  if (Array.isArray(choices) && choices.length > 0) {
    const first = choices[0] as Record<string, unknown> | undefined;
    const msg = first?.message as Record<string, unknown> | undefined;
    if (typeof msg?.content === 'string' && msg.content.trim().length > 0) {
      return msg.content.trim();
    }
  }
  return null;
}

export function AskKhangWidget() {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState(
    'Ask about MalPDF ONNX metrics, HealthApp safety isolation, EcoCycle telemetry, PingGate, or hiring availability.'
  );
  const [mode, setMode] = useState<ResponseMode>('Ready');
  const [loading, setLoading] = useState(false);

  async function askQuestion(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app: 'portfolio',
          message: trimmed,
          question: trimmed
        }),
        signal: controller.signal
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: unknown = await res.json();
      const reply = extractReply(json);
      if (!reply) throw new Error('Empty response');
      setAnswer(reply);
      setMode('Live AI');
    } catch {
      setAnswer(buildOfflineSummary(trimmed));
      setMode('Offline');
    } finally {
      window.clearTimeout(timer);
      setLoading(false);
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void askQuestion(query);
  };

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Apple-style Window Header Bar */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)]/14 text-[var(--accent)]">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Ask Khang
            </h3>
            <p className="text-xs text-[var(--muted)]">Portfolio assistant</p>
          </div>
        </div>

        <span className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-[var(--secondary)]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              loading
                ? 'bg-[var(--accent-soft)]'
                : mode === 'Live AI'
                  ? 'bg-[#30D158]'
                  : 'bg-[var(--accent)]'
            }`}
            aria-hidden="true"
          />
          <span>{loading ? 'Thinking...' : mode}</span>
        </span>
      </div>

      {/* Inset Monospace Terminal Output Well */}
      <div
        className="inset-well font-mono-tech flex-1 overflow-y-auto rounded-[18px] p-4 text-[12.5px] leading-relaxed text-[var(--secondary)]"
        aria-live="polite"
      >
        <span className="text-[var(--accent)]">&gt; </span>
        {answer}
      </div>

      {/* Rounded Quick Prompt Pills */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => {
              setQuery(prompt);
              void askQuestion(prompt);
            }}
            disabled={loading}
            className="glass-chip cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)] disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Rounded Pill Prompt Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <label htmlFor="ask-khang-input" className="sr-only">
          Ask about Thach Nguyen Khang&apos;s projects or experience
        </label>
        <input
          id="ask-khang-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about metrics, stack, roles..."
          className="inset-well font-mono-tech min-w-0 flex-1 rounded-full px-4 py-2.5 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          aria-label="Send question"
          className="liquid-cta inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </form>
    </div>
  );
}
