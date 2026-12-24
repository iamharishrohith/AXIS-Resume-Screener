"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowRight, Brain, Cpu, Users, 
  BarChart3, CheckCircle2, Lock, Zap, FileSpreadsheet, Globe,
  Check, Sparkles, ChevronDown, Award, HelpCircle, Layers, ShieldCheck, Briefcase
} from "lucide-react";

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: "How does the Adjacent Skills Graph prevent qualified candidate rejection?",
      a: "Traditional ATS keyword systems look for exact verbatim matches (e.g., rejecting an applicant who wrote 'PostgreSQL' when the job asked for 'Postgres', or rejecting a PyTorch engineer for a deep learning role). Our ontology maps semantic adjacency with calibrated transfer weights, giving partial credit for closely related tools and frameworks."
    },
    {
      q: "How is academic scoring normalized across international grading scales?",
      a: "The engine parses grade scales dynamically: 10.0 scale, 4.0 scale (common in North America), and percentage distinctions (common in the UK and Commonwealth). All systems are mathematically projected onto a standardized 10-point scale with automatic distinction detection for scores above 8.5/10."
    },
    {
      q: "What prevents experience inflation from concurrent or overlapping roles?",
      a: "The system computes the net calendar union of all employment date intervals. Freelance or overlapping part-time roles concurrent with full-time positions are merged so candidates cannot turn 3 calendar years of simultaneous gigs into 6 years of experience."
    },
    {
      q: "Can the candidate portal process high volume without bottlenecks?",
      a: "Yes. Ingestion uses asynchronous non-blocking worker queues with SQLite WAL (Write-Ahead Logging) and vectorized Scikit-Learn TF-IDF transforms capable of processing up to 500 incoming resumes per second without dropped connections."
    },
    {
      q: "Are candidates evaluated blindly?",
      a: "Yes. Candidate demographic PII (names, phone numbers, personal identifiers) is separated into a cryptographically sealed vault and assigned an anonymized ID, allowing recruiters to make unbiased shortlisting decisions before unmasking."
    }
  ];

  return (
    <div className="min-h-screen bg-[#F6F8F7] font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Navbar */}
      <header className="border-b border-[#E1EBE5] sticky top-0 bg-white/90 backdrop-blur-md z-30 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-700 rounded-2xl flex items-center justify-center text-white font-bold text-sm shadow-sm active:scale-95 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-slate-900 tracking-tight text-base">
                AXIS AI Talent Intelligence
              </span>
              <span className="hidden sm:inline-block text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full ml-2 font-mono">
                IEEE 11069785
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/careers" className="text-slate-600 hover:text-slate-900 transition-colors">
              Explore Careers
            </Link>
            <Link 
              href="/login" 
              className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              <span>Recruiter Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full text-xs font-semibold text-emerald-800 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span>Sublinear TF-IDF NLP &bull; Linear SVM Hyperplane Calibration &bull; 60-30-10 ATS</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
            Enterprise resume screening with <span className="text-emerald-700 underline decoration-emerald-300">zero blind spots</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Eliminate traditional keyword ATS rejections. Detect adjacent transferable skills, normalize global academic grades, union overlapping employment dates, and rank candidates purely on demonstrable competence.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Launch Recruiter Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/careers"
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 active:scale-95 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition-all flex items-center justify-center gap-2 shadow-xs"
            >
              <Briefcase className="w-4 h-4 text-emerald-600" />
              <span>Explore Public Job Openings</span>
            </Link>
          </div>

          {/* Proof Strip */}
          <div className="pt-8 border-t border-[#E1EBE5] max-w-3xl mx-auto flex flex-wrap items-center justify-around gap-6 text-xs text-slate-600 font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>IEEE 11069785 Calibrated SVM</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Universal 7-Domain Ontology</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>High-Throughput Parallel Pipeline</span>
            </div>
          </div>
        </section>

        {/* Feature Bento Grid */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E1EBE5]">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Eliminating Common AI Screening Blind Spots
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Engineered specifically to solve real-world applicant tracking failure modes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E1EBE5] p-6 rounded-3xl apple-card-hover space-y-3">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center font-bold border border-emerald-200">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Adjacent Skills Graph</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Prevents rejecting qualified engineers over stack variances. Recognizes that mastering React transfers to Next.js, or Docker to Kubernetes.
              </p>
            </div>

            <div className="bg-white border border-[#E1EBE5] p-6 rounded-3xl apple-card-hover space-y-3">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center font-bold border border-emerald-200">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Academic Normalization</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Normalizes CGPA 10.0 scale, GPA 4.0 scale, and percentage grades into a unified 10-point scale with automatic distinction detection.
              </p>
            </div>

            <div className="bg-white border border-[#E1EBE5] p-6 rounded-3xl apple-card-hover space-y-3">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center font-bold border border-emerald-200">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">High-Throughput Ingestion</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Asynchronous non-blocking SQLite WAL and vectorized Scikit-Learn pipelines process incoming resume bursts effortlessly.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E1EBE5]">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">How AXIS AI Operates</h2>
            <p className="text-xs text-slate-500 mt-1">Three clean steps from candidate submission to ranked shortlist.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center font-bold text-base mx-auto border border-emerald-200">
                1
              </div>
              <h4 className="text-sm font-bold text-slate-900">Configured Requisition Intake</h4>
              <p className="text-xs text-slate-500">
                Recruiter defines core criteria and checks customized Bento fields for the public portal.
              </p>
            </div>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center font-bold text-base mx-auto border border-emerald-200">
                2
              </div>
              <h4 className="text-sm font-bold text-slate-900">Deep Extraction & Profiling</h4>
              <p className="text-xs text-slate-500">
                PyMuPDF and RapidOCR parse resumes, unioning date intervals and mapping transferable skills.
              </p>
            </div>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center font-bold text-base mx-auto border border-emerald-200">
                3
              </div>
              <h4 className="text-sm font-bold text-slate-900">Radar Projection & Export</h4>
              <p className="text-xs text-slate-500">
                Review 5-point balance radar, inspect candidate dossiers, and export shortlisted applicants.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E1EBE5]">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Frequently Asked Questions</h2>
            <p className="text-xs text-slate-500 mt-1">Everything you need to know about our talent screening architecture.</p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div 
                key={i} 
                className="bg-white border border-[#E1EBE5] rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full p-5 text-left text-xs font-bold text-slate-900 flex justify-between items-center hover:bg-slate-50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="p-5 pt-0 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-[#FAFCFB]">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA Strip */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 text-center">
          <div className="bg-emerald-950 text-white p-8 sm:p-12 rounded-3xl space-y-4 shadow-xl border border-emerald-800">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Ready to modernize your screening pipeline?</h2>
            <p className="text-xs sm:text-sm text-emerald-200 max-w-xl mx-auto">
              Open a requisition today, share your public candidate link, and experience algorithmic evaluation without bias or keyword blind spots.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <Link
                href="/login"
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                <span>Launch Recruiter Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E1EBE5] py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>&copy; 2026 AXIS AI Resume Screener &bull; IEEE 11069785 Architecture</span>
          <div className="flex gap-4">
            <Link href="/careers" className="hover:text-emerald-700 transition-colors">Careers</Link>
            <Link href="/openings" className="hover:text-emerald-700 transition-colors">Openings</Link>
            <Link href="/login" className="hover:text-emerald-700 transition-colors">Recruiter Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
