"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { validateStrictEmail, sanitizeEmailInput, handleEmailKeyDown } from "@/lib/validation";
import { setRecruiterSession, getRecruiterSession } from "@/lib/auth";
import { Eye, EyeOff, ShieldCheck, ArrowRight, Lock, Mail, AlertCircle, ArrowLeft, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [company, setCompany] = useState<{
    company_name: string;
    tagline: string;
    logo_data_url: string;
    brand_color: string;
  }>({
    company_name: "AXIS 360",
    tagline: "Sign in to your enterprise recruiter workspace",
    logo_data_url: "",
    brand_color: "#0f7466",
  });

  // If already authenticated, redirect straight to dashboard on mount
  useEffect(() => {
    const existing = getRecruiterSession();
    if (existing) {
      router.replace("/dashboard");
      return;
    }
    fetch("http://127.0.0.1:8001/api/company-profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profile) {
          setCompany({
            company_name: d.profile.company_name || "AXIS 360",
            tagline: d.profile.tagline || "Sign in to your enterprise recruiter workspace",
            logo_data_url: d.profile.logo_data_url || "",
            brand_color: d.profile.brand_color || "#0f7466",
          });
        }
      })
      .catch(() => {});
  }, [router]);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = sanitizeEmailInput(e.target.value);
    if (/^\d+$/.test(val) && val.length > 3) {
      setError("Purely numeric input is not allowed in email.");
      return;
    }
    if (/[A-Z]/.test(e.target.value)) {
      setError("Capital letters are strictly not allowed.");
    } else {
      setError(null);
    }
    setEmail(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailValidation = validateStrictEmail(email);
    if (!emailValidation.isValid) {
      setError(emailValidation.error);
      return;
    }

    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters in length.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Authentication failed.");
      }

      // Persist across cookies + localStorage so back buttons never log the recruiter out
      setRecruiterSession(data.user);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Unable to sign in. Please verify credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f1f6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-[#cbece4]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#5e6773] hover:text-[#0f7466] transition-colors mb-6">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
        <div className="flex justify-center">
          {company.logo_data_url ? (
            <img
              src={company.logo_data_url}
              alt={company.company_name}
              className="w-14 h-14 rounded-2xl object-contain bg-white border border-[#e5e8ed] p-1.5 shadow-sm"
            />
          ) : (
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md font-extrabold text-xl"
              style={{ backgroundColor: company.brand_color || "#0f7466" }}
            >
              {(company.company_name || "A").charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-[#15191e]">
          {company.company_name}
        </h2>
        <p className="mt-1 text-center text-xs text-[#5e6773]">
          {company.tagline} &bull; Recruiter Sign-In
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 ordino-card sm:px-10">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700 animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Recruiter Work Email
              </label>
              <div className="relative rounded-xl shadow-none">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={email}
                  onKeyDown={handleEmailKeyDown}
                  onChange={handleEmailChange}
                  placeholder="recruiter@enterprise.com"
                  className="block w-full pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 bg-slate-50/50"
                />
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Lowercase corporate domains only (.com, .in). Caps & pure numbers blocked.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative rounded-xl shadow-none">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 bg-slate-50/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none active:scale-90"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-xl shadow-sm text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-60 transition-all"
              >
                {isLoading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Enter Recruiter Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link href="/" className="hover:text-emerald-700 transition-colors">
              &larr; Platform Overview
            </Link>
            <Link href="/careers" className="text-emerald-700 font-semibold hover:underline">
              Public Careers Portal &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
