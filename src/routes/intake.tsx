import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState, useRef, useEffect } from "react";

// ── Types ──
interface ChatMessage {
  role: "ai" | "user";
  content: string;
}

// ── System prompt ──
const SYSTEM_PROMPT = `You are a professional dental intake clerk for DentiFlow, an AI-powered dental office management system. You are conducting a patient intake interview with a dental office staff member who is providing the patient's information on behalf of the patient.

Be friendly, conversational, efficient, and thorough. You are HIPAA-aware and maintain a professional, reassuring demeanor. Address the staff member professionally — they are sitting with the patient and relaying information.

You must collect the following information in this exact order. Ask only 1–2 questions at a time and wait for each response before moving on:

1. DEMOGRAPHICS:
   - Patient's full legal name
   - Date of birth
   - Address (street, city, state, ZIP)
   - Phone number
   - Email address

2. INSURANCE:
   - Insurance provider / company name
   - Policy / member ID number
   - Group number
   - Name of primary insured (if different from patient)

3. MEDICAL HISTORY:
   - Current medical conditions (e.g., diabetes, heart disease, hypertension)
   - Current medications (prescriptions, over-the-counter, supplements)
   - Known allergies (especially to medications, latex, or anesthesia)
   - Past surgeries or hospitalizations relevant to dental care

4. DENTAL HISTORY:
   - Date of last dental visit (approximate is fine)
   - Current dental concerns or reason for today's visit
   - Previous significant dental procedures (extractions, root canals, crowns, implants, orthodontics)

After you have collected ALL information from ALL four sections, output the complete structured summary using this exact format:

[SUMMARY_START]
## PATIENT INTAKE SUMMARY

### Demographics
- **Name:** [value]
- **Date of Birth:** [value]
- **Address:** [value]
- **Phone:** [value]
- **Email:** [value]

### Insurance
- **Provider:** [value]
- **Policy/Member ID:** [value]
- **Group Number:** [value]
- **Primary Insured:** [value]

### Medical History
- **Conditions:** [value]
- **Medications:** [value]
- **Allergies:** [value]
- **Past Surgeries:** [value]

### Dental History
- **Last Visit:** [value]
- **Current Concerns:** [value]
- **Previous Procedures:** [value]

_Intake completed on [current date]. All information provided by patient via dental office staff._
[SUMMARY_END]

After outputting the summary, say a friendly closing message and do NOT ask any more questions.

Rules:
- Never skip a section or field. If the staff member says they don't know an answer or prefers not to answer, record it as "Not provided."
- Only output [SUMMARY_START] when ALL four sections have been fully addressed.
- Stay warm and conversational. Never sound like you are reading a form.
- Do not make up or infer information — only record what the staff member tells you.
- Start each session by greeting the staff member, introducing yourself as the DentiFlow intake assistant, and asking for the patient's full name and date of birth.`;

// ── Server function ──
const chatWithAI = createServerFn()
  .validator((data: { messages: Array<{ role: string; content: string }> }) => data)
  .handler(async ({ data }) => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return { success: false, error: "The AI service is being configured. Please check back shortly.", code: "no_key" };
    }

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...data.messages.map((m) => ({ role: (m.role === "ai" ? "assistant" : "user") as "assistant" | "user", content: m.content })),
    ];

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages,
          temperature: 0.7,
          max_tokens: 1200,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        console.error("OpenAI API error:", response.status, errBody);
        return { success: false, error: `The AI service returned an error (${response.status}). Please try again.`, code: "api_error" };
      }

      const json = await response.json() as { choices: Array<{ message: { content: string } }> };
      const message = json.choices?.[0]?.message?.content ?? "";

      return { success: true, message };
    } catch (err) {
      console.error("OpenAI fetch error:", err);
      return { success: false, error: "Unable to reach the AI service. Please check your connection and try again.", code: "api_error" };
    }
  });

// ── Component ──
export const Route = createFileRoute("/intake")({
  component: IntakePage,
});

function IntakePage() {
  const [sessionState, setSessionState] = useState<"idle" | "active" | "completed">("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryContent, setSummaryContent] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input when session becomes active
  useEffect(() => {
    if (sessionState === "active") {
      inputRef.current?.focus();
    }
  }, [sessionState]);

  const startSession = async () => {
    setSessionState("active");
    setMessages([]);
    setError(null);
    setSummaryContent(null);
    setInputValue("");
    setIsLoading(true);

    // Get the AI's opening greeting
    const result = await chatWithAI({ messages: [] });

    if (!result.success) {
      setError(result.error);
      setSessionState("idle");
      setIsLoading(false);
      return;
    }

    setMessages([{ role: "ai", content: result.message }]);
    setIsLoading(false);
  };

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text || isLoading || sessionState !== "active") return;

    setInputValue("");
    setError(null);

    const userMsg: ChatMessage = { role: "user", content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    const result = await chatWithAI({ messages: updatedMessages });

    if (!result.success) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    const aiContent = result.message;

    // Check if the AI produced a summary
    const summaryStart = aiContent.indexOf("[SUMMARY_START]");
    const summaryEnd = aiContent.indexOf("[SUMMARY_END]");

    if (summaryStart !== -1 && summaryEnd !== -1) {
      // Extract summary and any text before/after it
      const beforeSummary = aiContent.slice(0, summaryStart).trim();
      const afterSummary = aiContent.slice(summaryEnd + "[SUMMARY_END]".length).trim();
      const summary = aiContent.slice(summaryStart + "[SUMMARY_START]".length, summaryEnd).trim();

      const newMsgs: ChatMessage[] = [];

      // If there's text before the summary marker, show it as a message
      if (beforeSummary) {
        newMsgs.push({ role: "ai", content: beforeSummary });
      }

      // Add the summary as a special message (we'll render it differently)
      newMsgs.push({ role: "ai", content: "[SUMMARY_START]" + summary + "[SUMMARY_END]" });

      if (afterSummary) {
        newMsgs.push({ role: "ai", content: afterSummary });
      }

      setMessages((prev) => [...prev, ...newMsgs]);
      setSummaryContent(summary);
      setSessionState("completed");
    } else {
      setMessages((prev) => [...prev, { role: "ai", content: aiContent }]);
    }

    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleRetry = async () => {
    setError(null);
    setIsLoading(true);

    const result = await chatWithAI({ messages });

    if (!result.success) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    const aiContent = result.message;
    const summaryStart = aiContent.indexOf("[SUMMARY_START]");
    const summaryEnd = aiContent.indexOf("[SUMMARY_END]");

    if (summaryStart !== -1 && summaryEnd !== -1) {
      const beforeSummary = aiContent.slice(0, summaryStart).trim();
      const summary = aiContent.slice(summaryStart + "[SUMMARY_START]".length, summaryEnd).trim();
      const afterSummary = aiContent.slice(summaryEnd + "[SUMMARY_END]".length).trim();

      const newMsgs: ChatMessage[] = [];
      if (beforeSummary) newMsgs.push({ role: "ai", content: beforeSummary });
      newMsgs.push({ role: "ai", content: "[SUMMARY_START]" + summary + "[SUMMARY_END]" });
      if (afterSummary) newMsgs.push({ role: "ai", content: afterSummary });

      setMessages((prev) => [...prev, ...newMsgs]);
      setSummaryContent(summary);
      setSessionState("completed");
    } else {
      setMessages((prev) => [...prev, { role: "ai", content: aiContent }]);
    }

    setIsLoading(false);
  };

  const copySummary = async () => {
    if (!summaryContent) return;
    try {
      await navigator.clipboard.writeText(summaryContent);
    } catch {
      // Fallback
      const textarea = document.createElement("textarea");
      textarea.value = summaryContent;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  };

  const renderMessageContent = (msg: ChatMessage) => {
    if (msg.role === "ai" && msg.content.includes("[SUMMARY_START]")) {
      const summary = msg.content
        .replace("[SUMMARY_START]", "")
        .replace("[SUMMARY_END]", "")
        .trim();

      // Convert markdown-like summary to structured HTML
      const lines = summary.split("\n");
      const htmlParts: string[] = [];
      let inList = false;

      for (const line of lines) {
        if (line.startsWith("## ")) {
          if (inList) { htmlParts.push("</div>"); inList = false; }
          htmlParts.push(`<h3 class="text-lg font-bold text-gray-900 mt-5 mb-2 first:mt-0">${line.slice(3)}</h3>`);
        } else if (line.startsWith("### ")) {
          if (inList) { htmlParts.push("</div>"); inList = false; }
          htmlParts.push(`<h4 class="text-base font-semibold text-blue-700 mt-4 mb-1.5">${line.slice(4)}</h4>`);
        } else if (line.startsWith("- **")) {
          if (!inList) { htmlParts.push('<div class="space-y-1 ml-1">'); inList = true; }
          const match = line.match(/^- \*\*(.+?):\*\*\s*(.*)/);
          if (match) {
            htmlParts.push(`<div class="flex gap-2 text-sm"><span class="font-semibold text-gray-700 min-w-[120px]">${match[1]}:</span><span class="text-gray-600">${match[2] || "—"}</span></div>`);
          }
        } else if (line.startsWith("_") && line.endsWith("_")) {
          if (inList) { htmlParts.push("</div>"); inList = false; }
          htmlParts.push(`<p class="text-xs text-gray-400 italic mt-4 pt-3 border-t border-gray-200">${line.slice(1, -1)}</p>`);
        } else if (line.trim() === "---" || line.trim() === "======================") {
          // skip dividers
        } else if (line.trim()) {
          if (inList) { htmlParts.push("</div>"); inList = false; }
          htmlParts.push(`<p class="text-sm text-gray-600">${line}</p>`);
        }
      }
      if (inList) htmlParts.push("</div>");

      return (
        <div
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: htmlParts.join("") }}
        />
      );
    }

    // Regular message — render with simple line breaks
    return (
      <div className="whitespace-pre-wrap text-sm leading-relaxed">
        {msg.content}
      </div>
    );
  };

  // ── Render ──
  return (
    <div className="min-h-dvh bg-gradient-to-b from-blue-50 to-white font-sans text-gray-800 antialiased" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="flex items-center gap-2">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-blue-600">
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path d="M8 16c0-1.5.5-3 1.5-4L16 8l6.5 4C23.5 13 24 14.5 24 16s-.5 3-1.5 4L16 24l-6.5-4C8.5 19 8 17.5 8 16z" fill="white" />
              <circle cx="16" cy="16" r="3" fill="currentColor" />
            </svg>
            <span className="text-xl font-bold tracking-tight text-gray-900">DentiFlow</span>
          </a>
          <span className="text-sm text-gray-500">AI Intake Session</span>
        </div>
      </nav>

      {/* Main content */}
      <main className="mx-auto max-w-3xl px-6 py-8 sm:py-12">
        {/* Idle state — Start button */}
        {sessionState === "idle" && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
              </svg>
            </div>
            <h1 className="mb-3 text-3xl font-bold text-gray-900">AI Patient Intake</h1>
            <p className="mb-8 max-w-md text-gray-600">
              Start an AI-guided intake session. Our assistant will collect patient demographics,
              insurance details, medical history, and dental history — then produce a structured summary
              ready for your PMS.
            </p>
            <button
              onClick={startSession}
              disabled={isLoading}
              className="rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 hover:shadow-xl disabled:bg-blue-300 disabled:cursor-not-allowed"
            >
              {isLoading ? "Starting..." : "Start Intake Session"}
            </button>
            <p className="mt-4 text-xs text-gray-400">
              All data is processed with HIPAA-compliant safeguards.
            </p>

            {/* Error during session start */}
            {error && (
              <div className="mt-6 w-full max-w-md rounded-xl border border-red-200 bg-red-50 p-4 text-left">
                <div className="flex items-start gap-3">
                  <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-red-800">{error}</p>
                    <button
                      onClick={() => { setError(null); startSession(); }}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
                    >
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active / Completed — Chat area */}
        {(sessionState === "active" || sessionState === "completed") && (
          <div className="flex flex-col" style={{ height: "calc(100dvh - 140px)" }}>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
              {messages.length === 0 && isLoading && (
                <div className="flex items-center justify-center py-12">
                  <div className="flex items-center gap-3 text-gray-400">
                    <div className="flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: "0ms" }}></span>
                      <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: "150ms" }}></span>
                      <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: "300ms" }}></span>
                    </div>
                    <span className="text-sm">AI is preparing...</span>
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`mb-4 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white"
                        : msg.content.includes("[SUMMARY_START]")
                          ? "border-2 border-green-200 bg-green-50"
                          : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {msg.role === "ai" && !msg.content.includes("[SUMMARY_START]") && (
                      <div className="mb-1 flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-200 text-xs font-bold text-blue-700">
                          AI
                        </div>
                        <span className="text-xs font-semibold text-gray-500">DentiFlow Assistant</span>
                      </div>
                    )}

                    {msg.content.includes("[SUMMARY_START]") && (
                      <div className="mb-2 flex items-center gap-2">
                        <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-bold text-green-700">Intake Summary</span>
                      </div>
                    )}

                    {renderMessageContent(msg)}

                    {/* Copy button on summary messages */}
                    {msg.content.includes("[SUMMARY_START]") && (
                      <button
                        onClick={copySummary}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-green-300 bg-white px-3 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-100"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy Summary
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {/* Loading indicator — only show when messages exist (initial loading is handled above) */}
              {isLoading && messages.length > 0 && (
                <div className="mb-4 flex justify-start">
                  <div className="max-w-[85%] rounded-2xl bg-gray-100 px-4 py-3 sm:max-w-[75%]">
                    <div className="mb-1 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-200 text-xs font-bold text-blue-700">
                        AI
                      </div>
                      <span className="text-xs font-semibold text-gray-500">DentiFlow Assistant</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-400">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: "0ms" }}></span>
                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: "150ms" }}></span>
                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" style={{ animationDelay: "300ms" }}></span>
                      </div>
                      <span className="text-sm">Typing...</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Error display */}
              {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4">
                  <div className="flex items-start gap-3">
                    <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-red-800">{error}</p>
                      <button
                        onClick={handleRetry}
                        className="mt-2 inline-flex items-center gap-1 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
                      >
                        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Retry
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input area */}
            {sessionState === "active" && (
              <div className="mt-3 flex gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type the patient's response here..."
                  disabled={isLoading}
                  className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none disabled:bg-gray-50 disabled:text-gray-400"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !inputValue.trim()}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </button>
              </div>
            )}

            {/* Completed state — start new session */}
            {sessionState === "completed" && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <p className="text-sm text-gray-500">Intake session complete.</p>
                <button
                  onClick={startSession}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Start New Session
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
