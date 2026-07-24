import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const [formState, setFormState] = useState<{
    submitted: boolean;
    error: boolean;
  }>({ submitted: false, error: false });

  const [formData, setFormData] = useState({
    name: "",
    practiceName: "",
    email: "",
    phone: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate submission
    if (!formData.name || !formData.practiceName || !formData.email) {
      setFormState({ submitted: false, error: true });
      return;
    }
    setFormState({ submitted: true, error: false });
  };

  const scrollToForm = () => {
    document.getElementById("early-access")?.scrollIntoView({ behavior: "smooth" });
  };

  const resetForm = () => {
    setFormState({ submitted: false, error: false });
    setFormData({ name: "", practiceName: "", email: "", phone: "" });
  };

  return (
    <div className="min-h-dvh bg-white font-sans text-gray-800 antialiased" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-blue-600">
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path d="M8 16c0-1.5.5-3 1.5-4L16 8l6.5 4C23.5 13 24 14.5 24 16s-.5 3-1.5 4L16 24l-6.5-4C8.5 19 8 17.5 8 16z" fill="white" />
              <circle cx="16" cy="16" r="3" fill="currentColor" />
            </svg>
            <span className="text-xl font-bold tracking-tight text-gray-900">DentiFlow</span>
          </div>
          <button
            onClick={scrollToForm}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Get Early Access
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-16 text-center sm:pt-24 sm:pb-28">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500"></span>
            </span>
            AI-Powered for Dental Practices
          </div>

          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            AI-Powered Intake & Billing{" "}
            <span className="text-blue-600">for Dental Offices</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600 sm:text-xl">
            Automate patient intake, insurance verification, and billing — so your
            front desk can focus on patients, not paperwork.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <a
              href="/intake"
              className="w-full rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 hover:shadow-xl sm:w-auto inline-block text-center"
            >
              Try the AI Intake Demo
            </a>
            <p className="text-sm text-gray-500">No commitment • Free early access</p>
          </div>

          {/* Trust bar */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
            <span className="flex items-center gap-1.5">
              <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              HIPAA Compliant
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Integrates with Your PMS
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Saves 10+ Hours / Week
            </span>
          </div>
        </div>

        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl"></div>
        <div className="pointer-events-none absolute -bottom-12 left-0 h-48 w-48 rounded-full bg-blue-50 blur-3xl"></div>
      </section>

      {/* ── Problem / Solution ── */}
      <section className="border-t border-gray-100 bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Problem */}
            <div className="rounded-2xl border border-red-100 bg-red-50/50 p-8 sm:p-10">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="mb-3 text-2xl font-bold text-gray-900">The Problem</h2>
              <p className="mb-4 leading-relaxed text-gray-600">
                Your front desk team spends{" "}
                <strong className="text-gray-900">hours every day</strong> on repetitive
                paperwork: collecting patient demographics, verifying insurance details,
                entering data into your PMS, and chasing down billing codes.
              </p>
              <ul className="space-y-2 text-gray-600">
                {[
                  "15+ minutes per patient on intake paperwork",
                  "Insurance verification delays that slow down scheduling",
                  "Data entry errors that lead to claim rejections",
                  "Front desk burnout from repetitive administrative work",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-red-400">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Solution */}
            <div className="rounded-2xl border border-green-100 bg-green-50/50 p-8 sm:p-10">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="mb-3 text-2xl font-bold text-gray-900">How DentiFlow Solves It</h2>
              <p className="mb-4 leading-relaxed text-gray-600">
                DentiFlow is an <strong className="text-gray-900">AI-powered intake and billing clerk</strong>{" "}
                that handles the entire patient intake workflow automatically — from
                collecting information to producing a structured summary ready for your PMS.
              </p>
              <ul className="space-y-2 text-gray-600">
                {[
                  "AI handles the full patient conversation — nothing for staff to type",
                  "Insurance details validated in real time during intake",
                  "Clean, structured summaries drop right into your PMS",
                  "Your front desk refocuses on what matters: patient care",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-green-500">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="bg-gray-50 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 text-center">
            <span className="mb-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
              How It Works
            </span>
            <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Three simple steps to a faster front desk
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Staff Starts a Session",
                desc: "A front desk team member initiates an intake session with one click. No training required — DentiFlow knows exactly what to ask.",
                color: "bg-blue-600",
                bg: "bg-blue-100",
              },
              {
                step: "2",
                title: "AI Guides the Conversation",
                desc: "DentiFlow's AI asks the right questions in the right sequence, collecting demographics, medical history, and insurance details naturally.",
                color: "bg-blue-600",
                bg: "bg-blue-100",
              },
              {
                step: "3",
                title: "Summary Ready for Your PMS",
                desc: "The AI produces a clean, structured intake summary. Review it once, then drop it into your practice management system.",
                color: "bg-blue-600",
                bg: "bg-blue-100",
              },
            ].map((item) => (
              <div key={item.step} className="relative rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200/60">
                <div
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${item.bg} text-lg font-bold ${item.color.replace("bg-", "text-")}`}
                >
                  {item.step}
                </div>
                <h3 className="mb-3 text-xl font-semibold text-gray-900">{item.title}</h3>
                <p className="leading-relaxed text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Early Access Form ── */}
      <section id="early-access" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl">
            <div className="mb-10 text-center">
              <span className="mb-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                Early Access
              </span>
              <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                Be the first to try DentiFlow
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                We're onboarding a small group of dental practices. Sign up and we'll
                reach out to get you set up.
              </p>
            </div>

            {formState.submitted ? (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                  <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="mb-2 text-2xl font-bold text-gray-900">You're on the list!</h3>
                <p className="mb-6 text-gray-600">
                  Thanks{formData.name ? `, ${formData.name}` : ""}! We'll reach out to{" "}
                  <strong>{formData.email}</strong> soon with next steps.
                </p>
                <button
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Submit another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm sm:p-10">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Dr. Jane Smith"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="practiceName" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Practice Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="practiceName"
                      type="text"
                      required
                      value={formData.practiceName}
                      onChange={(e) => setFormData({ ...formData, practiceName: e.target.value })}
                      placeholder="Smile Dental Group"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="jane@smiledental.com"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Phone <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="(555) 123-4567"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                    />
                  </div>
                </div>

                {formState.error && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    Please fill in all required fields before submitting.
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-6 w-full rounded-xl bg-blue-600 px-6 py-4 text-lg font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 sm:w-auto sm:px-10"
                >
                  Request Early Access
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 bg-gray-50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" className="text-blue-600">
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path d="M8 16c0-1.5.5-3 1.5-4L16 8l6.5 4C23.5 13 24 14.5 24 16s-.5 3-1.5 4L16 24l-6.5-4C8.5 19 8 17.5 8 16z" fill="white" />
              <circle cx="16" cy="16" r="3" fill="currentColor" />
            </svg>
            <span className="font-semibold text-gray-900">DentiFlow</span>
          </div>
          <p className="text-sm text-gray-500">© 2026 DentiFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
