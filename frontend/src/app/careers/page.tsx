"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Briefcase, MapPin, Calendar, Clock, ArrowRight, 
  Search, ShieldCheck, CheckCircle2, Sparkles, ArrowLeft, Globe
} from "lucide-react";

export default function PublicCareersPage() {
  const [openings, setOpenings] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [company, setCompany] = useState<any>({
    company_name: "AXIS 360",
    tagline: "Join our mission to build next-generation platforms",
    industry: "",
    hq_location: "",
    website: "",
    about: "Every application is anonymized and objectively evaluated against role criteria, ensuring candidates are judged purely on engineering, domain mastery, and proven impact.",
    logo_data_url: "",
    brand_color: "#0f7466",
  });

  useEffect(() => {
    fetch("http://127.0.0.1:8001/api/openings")
      .then((res) => res.json())
      .then((data) => setOpenings(data.openings || []))
      .catch((err) => console.error(err));
    fetch("http://127.0.0.1:8001/api/company-profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (d?.profile) setCompany(d.profile);
      })
      .catch(() => {});
  }, []);

  const filtered = openings.filter((op) => {
    const matchesSearch = op.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === "All" || op.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const departments = ["All", ...Array.from(new Set(openings.map((o) => o.department)))];

  return (
    <div className="min-h-screen bg-[#f0f1f6] font-sans text-[#15191e] selection:bg-[#cbece4]">
      {/* Top Navbar */}
      <header className="border-b border-[#e5e8ed] sticky top-0 bg-white/95 backdrop-blur-md z-20 transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              {company.logo_data_url ? (
                <img
                  src={company.logo_data_url}
                  alt={company.company_name}
                  className="w-8 h-8 rounded-xl object-contain bg-white border border-[#e5e8ed] p-0.5"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs"
                  style={{ backgroundColor: company.brand_color || "#0f7466" }}
                >
                  {(company.company_name || "A").charAt(0).toUpperCase()}
                </div>
              )}
              <span className="font-extrabold text-[#15191e] tracking-tight text-sm">
                {company.company_name || "AXIS 360"} Careers
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/login" className="text-[#5e6773] hover:text-[#0f7466] transition-all">
              Recruiter Studio &rarr;
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-[#cbece4] px-3.5 py-1 rounded-full text-xs font-bold text-[#0f7466]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Blind AI Screening &bull; 100% Merit-Based Evaluation</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-[#15191e] tracking-tight">
          Careers at {company.company_name || "AXIS 360"}
        </h1>
        {company.tagline && (
          <p className="text-sm sm:text-base font-semibold text-[#0f7466]">{company.tagline}</p>
        )}
        <p className="text-sm text-[#5e6773] max-w-2xl mx-auto leading-relaxed">
          {company.about ||
            "Every application is anonymized and objectively evaluated against role criteria, ensuring candidates are judged purely on engineering, domain mastery, and proven impact."}
        </p>

        {(company.industry || company.hq_location || company.website) && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-[#5e6773]">
            {company.industry && (
              <span className="px-3 py-1 rounded-full bg-white border border-[#e5e8ed] font-semibold">
                {company.industry}
              </span>
            )}
            {company.hq_location && (
              <span className="px-3 py-1 rounded-full bg-white border border-[#e5e8ed] font-semibold flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#0f7466]" />
                {company.hq_location}
              </span>
            )}
            {company.website && (
              <span className="px-3 py-1 rounded-full bg-white border border-[#e5e8ed] font-semibold flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#0d3f8a]" />
                {company.website}
              </span>
            )}
          </div>
        )}

        {/* Search Bar */}
        <div className="max-w-xl mx-auto mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by role title, skill, or location..."
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
            />
          </div>
        </div>

        {/* Department Filters */}
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`text-xs px-3.5 py-1.5 rounded-full font-medium active:scale-95 transition-all ${
                selectedDept === dept
                  ? "bg-emerald-700 text-white shadow-xs font-semibold"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </section>

      {/* Universal Application Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md border border-emerald-700">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 bg-emerald-700/60 border border-emerald-500/40 px-3 py-1 rounded-full text-[11px] font-semibold text-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>One-Click Multi-Role Evaluation</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Universal Application &bull; Apply to All Open Roles
            </h2>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Don't want to choose just one role? Submit your resume once, and our IEEE 11069785 AI screening engine will automatically evaluate and rank your profile across every active requisition in parallel.
            </p>
          </div>

          <div className="shrink-0">
            {openings.length > 0 ? (
              <Link
                href={`/apply/${openings[0]?.id}?applyAll=true`}
                className="inline-flex items-center gap-2 bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold px-6 py-3.5 rounded-2xl shadow-sm transition-all active:scale-95"
              >
                <span>Apply to All Openings</span>
                <ArrowRight className="w-4 h-4 text-emerald-600" />
              </Link>
            ) : (
              <button disabled className="bg-emerald-800 text-emerald-300 text-xs px-5 py-2.5 rounded-xl opacity-60">
                No Active Openings
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Openings Listing */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-base font-bold text-slate-900">
            Open Requisitions ({filtered.length})
          </h2>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500 text-xs">
            No openings match your current search criteria.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((op) => (
              <div
                key={op.id}
                className="bg-white border border-[#E1EBE5] rounded-3xl p-6 apple-card-hover flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {op.department}
                    </span>
                    <span className="text-xs text-slate-300">&bull;</span>
                    <span className="text-xs text-slate-500 font-medium">{op.employment_type}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    {op.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 max-w-xl">
                    {op.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {op.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Min {op.min_experience_years}+ Yrs
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Deadline: {op.end_date}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  <Link
                    href={`/apply/${op.id}`}
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
