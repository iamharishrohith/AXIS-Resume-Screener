"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { validateStrictEmail } from "@/lib/validation";
import { 
  Briefcase, UploadCloud, CheckCircle2, AlertCircle, 
  MapPin, Clock, Calendar, ArrowLeft, ShieldCheck, FileText, Check, Sparkles 
} from "lucide-react";

export default function ApplyJobPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const openingId = params?.id as string;

  const [opening, setOpening] = useState<any>(null);
  const [isLoadingOpening, setIsLoadingOpening] = useState(true);
  const [company, setCompany] = useState<any>({
    company_name: "AXIS 360",
    industry: "",
    hq_location: "",
    logo_data_url: "",
    brand_color: "#0f7466",
  });

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [college, setCollege] = useState("");
  const [degree, setDegree] = useState("Bachelor's");
  const [cgpa, setCgpa] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [applyAll, setApplyAll] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  useEffect(() => {
    if (searchParams?.get("applyAll") === "true") {
      setApplyAll(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!openingId) return;
    fetch(`http://127.0.0.1:8001/api/openings/${openingId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Opening not found");
        return res.json();
      })
      .then((data) => setOpening(data))
      .catch((err) => setError("This opening could not be loaded or is closed."))
      .finally(() => setIsLoadingOpening(false));
    fetch("http://127.0.0.1:8001/api/company-profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profile) setCompany(d.profile);
      })
      .catch(() => {});
  }, [openingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailCheck = validateStrictEmail(email);
    if (!emailCheck.isValid) {
      setError(emailCheck.error);
      return;
    }

    if (!resumeFile) {
      setError("Please attach your resume file (PDF, DOCX, or TXT).");
      return;
    }

    const formData = new FormData();
    formData.append("full_name", fullName);
    formData.append("email", email);
    if (phone) formData.append("phone", phone);
    if (address) formData.append("address", address);
    if (college) formData.append("college", college);
    if (degree) formData.append("degree", degree);
    if (cgpa) formData.append("cgpa", cgpa);
    if (portfolioUrl) formData.append("portfolio_url", portfolioUrl);
    if (githubUrl) formData.append("github_url", githubUrl);
    if (coverLetter) formData.append("cover_letter", coverLetter);
    formData.append("apply_all", applyAll ? "true" : "false");
    formData.append("resume", resumeFile);

    setIsSubmitting(true);

    try {
      const res = await fetch(`http://127.0.0.1:8001/api/apply/${openingId}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Application processing failed.");
      }

      setSubmissionResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to submit application. Please check fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingOpening) {
    return (
      <div className="min-h-screen bg-[#FAFCFB] flex items-center justify-center font-sans text-slate-400 text-xs font-medium">
        Loading position parameters...
      </div>
    );
  }

  if (submissionResult) {
    return (
      <div className="min-h-screen bg-[#FAFCFB] flex items-center justify-center p-4 font-sans text-slate-900 selection:bg-emerald-100">
        <div className="bg-white rounded-3xl border border-emerald-100 p-8 sm:p-10 max-w-lg w-full text-center apple-card space-y-6">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Application Successfully Screened</h2>
            <p className="text-xs text-slate-500 mt-1">
              Your resume was processed through the IEEE 11069785 NLP parsing and evaluation pipeline.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Candidate Hash ID:</span>
              <span className="font-mono font-bold text-slate-900">{submissionResult.candidate_id}</span>
            </div>
            {submissionResult.applied_openings && submissionResult.applied_openings.length > 1 ? (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 font-semibold block mb-1.5">Universal Candidacy ({submissionResult.applied_openings.length} Requisitions):</span>
                <div className="space-y-1">
                  {submissionResult.applied_openings.map((op: any) => (
                    <div key={op.opening_id} className="flex items-center justify-between bg-emerald-50/60 border border-emerald-100 px-2.5 py-1 rounded-lg text-[11px]">
                      <span className="font-semibold text-emerald-950">{op.title}</span>
                      <span className="font-mono text-emerald-700 text-[10px]">#{op.opening_id}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex justify-between">
                <span className="text-slate-500">Target Role:</span>
                <span className="font-medium text-slate-900">{opening?.title}</span>
              </div>
            )}
            <div className="flex justify-between pt-1">
              <span className="text-slate-500">Extracted Seniority:</span>
              <span className="font-bold text-emerald-700">{submissionResult.extracted_summary?.seniority_level}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Normalized Grade:</span>
              <span className="font-bold text-slate-900">{submissionResult.extracted_summary?.normalized_cgpa}/10</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/careers"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
            >
              Explore Other Openings
            </Link>
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-slate-700 active:scale-95 transition-all"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const bento = opening?.bento_config || {};

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20 selection:bg-emerald-100">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#e5e8ed] sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/careers" className="flex items-center gap-2 text-xs font-semibold text-[#5e6773] hover:text-[#0f7466] transition-all">
            <ArrowLeft className="w-4 h-4" />
            <span>All {company.company_name || "Company"} Careers</span>
          </Link>
          <span className="text-xs font-bold text-[#5e6773] uppercase tracking-wider">Candidate Application Portal</span>
        </div>
      </header>

      {/* Main Form Container */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Role Overview Card */}
        <div className="bg-white rounded-3xl border border-[#e5e8ed] p-6 ordino-card space-y-3">
          <div className="flex items-center gap-3 pb-3 border-b border-[#f1f3f6]">
            {company.logo_data_url ? (
              <img
                src={company.logo_data_url}
                alt={company.company_name}
                className="w-10 h-10 rounded-xl object-contain bg-white border border-[#e5e8ed] p-1"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-xl text-white font-bold text-sm flex items-center justify-center"
                style={{ backgroundColor: company.brand_color || "#0f7466" }}
              >
                {(company.company_name || "A").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-[#15191e]">{company.company_name || "AXIS 360"}</p>
              <p className="text-[11px] text-[#5e6773]">
                {[company.industry, company.hq_location].filter(Boolean).join(" · ") || "Official Recruitment Portal"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
              {opening?.department}
            </span>
            <span className="text-xs text-slate-300">&bull;</span>
            <span className="text-xs text-slate-500 font-medium">{opening?.employment_type}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {opening?.title}
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            {opening?.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-100">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {opening?.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Experience: {opening?.min_experience_years}+ Yrs
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Deadline: {opening?.end_date}
            </span>
          </div>
        </div>

        {/* Application Form */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 apple-card">
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-900">Candidate Information</h2>
            <p className="text-xs text-slate-500">
              Please fill out all required details. All submissions undergo automated blind screening.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Core Candidate Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Maya Chen"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maya.chen@domain.com"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                />
                <span className="text-[10px] text-slate-400">Strict lowercase, permanent email domains only</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-5678"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                />
              </div>

              {bento.require_address && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Current Location / Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="City, State / Country"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
              )}
            </div>

            {/* Academic Information (Bento Config) */}
            {(bento.require_college || bento.require_cgpa) && (
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Academic Background
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Degree</label>
                    <select
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                    >
                      <option value="Bachelor's">Bachelor's (B.Tech / B.E / B.S)</option>
                      <option value="Master's">Master's (M.S / M.Tech / MBA)</option>
                      <option value="PhD">Doctorate / PhD</option>
                      <option value="Associate's">Associate / Diploma</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">College / University</label>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. Stanford / IIT / University"
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CGPA / Marks (10-scale, 4-scale, or %)
                    </label>
                    <input
                      type="text"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      placeholder="e.g. 9.1 or 3.8/4.0"
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Links & Portfolio */}
            {bento.require_portfolio && (
              <div className="pt-3 border-t border-slate-100 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Links & Verification
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub / Code Repository</label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Portfolio / Personal Site</label>
                    <input
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://portfolio.me"
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Cover Letter */}
            {bento.require_cover_letter && (
              <div className="pt-3 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cover Letter (Optional)
                </label>
                <textarea
                  rows={3}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Highlight key engineering achievements or project context..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                />
              </div>
            )}

            {/* Resume File Upload Dropzone */}
            <div className="pt-3 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-900 mb-2 uppercase tracking-wider">
                Resume Document <span className="text-red-500">*</span>
              </label>
              <div className="border-2 border-dashed border-emerald-200 hover:border-emerald-500 rounded-3xl p-6 text-center bg-emerald-50/20 active:scale-98 transition-all cursor-pointer relative">
                <input
                  type="file"
                  required
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setResumeFile(e.target.files[0]);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <UploadCloud className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                {resumeFile ? (
                  <div>
                    <span className="text-xs font-bold text-slate-900">{resumeFile.name}</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {(resumeFile.size / 1024).toFixed(1)} KB &bull; Click to change
                    </p>
                  </div>
                ) : (
                  <div>
                    <span className="text-xs font-semibold text-slate-700">Click to upload or drag & drop</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Supports PDF, DOCX, and TXT (Max 15MB)
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Universal Multi-Role Application Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 cursor-pointer hover:bg-emerald-50 transition-colors">
                <input
                  type="checkbox"
                  checked={applyAll}
                  onChange={(e) => setApplyAll(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-slate-300 mt-0.5"
                />
                <div className="text-xs">
                  <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Apply to All Open Positions (Universal Candidacy)</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                    Submit this resume across all active enterprise requisitions simultaneously. AXIS will screen and rank your profile for every open role in parallel.
                  </p>
                </div>
              </label>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Parsing & Evaluating Resume...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Submit Application for Blind Review</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
