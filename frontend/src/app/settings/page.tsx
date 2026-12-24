"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRecruiterSession, setRecruiterSession } from "@/lib/auth";
import {
  Building2,
  Upload,
  Trash2,
  Save,
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Globe,
  MapPin,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import RecruiterShell from "@/components/RecruiterShell";

const BRAND_PRESETS = [
  { name: "Dispatch Teal", hex: "#0f7466" },
  { name: "Signal Cobalt", hex: "#0d3f8a" },
  { name: "Cargo Amber", hex: "#b45309" },
  { name: "Obsidian", hex: "#15191e" },
];

export default function CompanySettingsPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  // Company Profile State
  const [companyName, setCompanyName] = useState("AXIS 360");
  const [tagline, setTagline] = useState("");
  const [industry, setIndustry] = useState("");
  const [website, setWebsite] = useState("");
  const [hqLocation, setHqLocation] = useState("");
  const [about, setAbout] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [brandColor, setBrandColor] = useState("#0f7466");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<{ text: string; ok: boolean } | null>(null);

  // Recruiter Credentials State
  const [credentialsConfigured, setCredentialsConfigured] = useState(false);
  const [recruiterEmail, setRecruiterEmail] = useState("lead.recruiter@axis.ai");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);
  const [credsNotice, setCredsNotice] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    const session = getRecruiterSession();
    if (!session) {
      router.replace("/login");
      return;
    }
    loadProfile();
  }, [router]);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8001/api/company-profile");
      if (res.ok) {
        const data = await res.json();
        const p = data.profile;
        if (p) {
          setCompanyName(p.company_name || "AXIS 360");
          setTagline(p.tagline || "");
          setIndustry(p.industry || "");
          setWebsite(p.website || "");
          setHqLocation(p.hq_location || "");
          setAbout(p.about || "");
          setLogoDataUrl(p.logo_data_url || "");
          setBrandColor(p.brand_color || "#0f7466");
          setRecruiterEmail(p.recruiter_email || "lead.recruiter@axis.ai");
          setCredentialsConfigured(Boolean(p.credentials_configured));
        }
      }
    } catch (err) {
      console.error("Failed to load company profile:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setProfileNotice({ text: "Logo file must be under 1.5 MB.", ok: false });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setProfileNotice({ text: "Company name is required.", ok: false });
      return;
    }
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      const res = await fetch("http://127.0.0.1:8001/api/company-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName.trim(),
          tagline,
          industry,
          website,
          hq_location: hqLocation,
          about,
          logo_data_url: logoDataUrl,
          brand_color: brandColor,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to update company profile");
      setProfileNotice({
        text: "Company profile & logo saved. Updated across workspace and candidate portals.",
        ok: true,
      });
      window.dispatchEvent(new Event("axis-company-profile-updated"));
    } catch (err: any) {
      setProfileNotice({ text: err.message, ok: false });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredsNotice(null);

    if (!recruiterEmail.trim()) {
      setCredsNotice({ text: "Recruiter login email is required.", ok: false });
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setCredsNotice({ text: "New password must be at least 6 characters.", ok: false });
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setCredsNotice({ text: "New password and confirmation do not match.", ok: false });
      return;
    }
    if (!credentialsConfigured && !newPassword) {
      setCredsNotice({ text: "Please set an initial password (min 6 characters).", ok: false });
      return;
    }

    setSavingCreds(true);
    try {
      const res = await fetch("http://127.0.0.1:8001/api/company-profile/credentials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recruiter_email: recruiterEmail.trim().toLowerCase(),
          new_password: newPassword || null,
          current_password: currentPassword || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to update credentials");

      const currentSession = getRecruiterSession();
      if (currentSession) {
        setRecruiterSession({
          ...currentSession,
          email: recruiterEmail.trim().toLowerCase(),
        });
      }

      setCredentialsConfigured(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setCredsNotice({
        text: "Recruiter login email & password updated. Future sign-ins will require these credentials.",
        ok: true,
      });
    } catch (err: any) {
      setCredsNotice({ text: err.message, ok: false });
    } finally {
      setSavingCreds(false);
    }
  };

  return (
    <RecruiterShell onRefresh={loadProfile} isRefreshing={isLoading} pageTitle="Company Profile">
      <div className="space-y-6 pb-8">
        {/* Warm Sand Header Card */}
        <div className="ordino-sand-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt={companyName}
                className="w-12 h-12 rounded-2xl object-contain bg-white border border-[#e5e8ed] p-1.5 shrink-0"
              />
            ) : (
              <div
                className="w-12 h-12 rounded-2xl text-white font-extrabold text-lg flex items-center justify-center shrink-0 shadow-xs"
                style={{ backgroundColor: brandColor || "#0f7466" }}
              >
                {(companyName || "A").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#15191e]">
                  Company Profile &amp; Credentials
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#e2f3a8] text-[#15191e] text-[11px] font-bold">
                  Brand &amp; Auth
                </span>
              </div>
              <p className="text-xs text-[#5e6773] mt-0.5">
                Configure your company name, logo, and recruiter login so candidates clearly identify who is hiring across all roles
              </p>
            </div>
          </div>

          <Link
            href="/careers"
            target="_blank"
            className="px-4 py-2 rounded-full bg-white border border-[#e5e8ed] hover:bg-[#f4f6f8] text-xs font-bold text-[#15191e] flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#0f7466]" />
            <span>Preview Careers Portal</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 Cols: Company Profile & Logo Form */}
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 ordino-card p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line-subtle)]">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0f7466]" />
                <h2 className="text-base font-bold text-[var(--ink-primary)]">
                  Company Identity &amp; Logo
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                Shown on Careers &amp; Apply pages
              </span>
            </div>

            {profileNotice && (
              <div
                className={`px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                  profileNotice.ok
                    ? "bg-[#cbece4] text-[#0f7466]"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {profileNotice.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{profileNotice.text}</span>
              </div>
            )}

            {/* Logo Upload Row */}
            <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--line)]">
              {logoDataUrl ? (
                <img
                  src={logoDataUrl}
                  alt="Company logo preview"
                  className="w-16 h-16 rounded-2xl object-contain bg-white border border-[var(--line)] p-1.5"
                />
              ) : (
                <div
                  className="w-16 h-16 rounded-2xl text-white font-extrabold text-2xl flex items-center justify-center"
                  style={{ backgroundColor: brandColor || "#0f7466" }}
                >
                  {(companyName || "A").charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex-1 min-w-[200px] space-y-2">
                <p className="text-xs font-bold text-[var(--ink-primary)]">Company Logo</p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  Upload a PNG, JPG, or SVG logo (max 1.5 MB). Displays in workspace &amp; job portals.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3.5 py-1.5 rounded-full bg-[#0f7466] hover:bg-[#0b5c51] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Logo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {logoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoDataUrl("")}
                      className="px-3 py-1.5 rounded-full border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., Acme Robotics"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs font-semibold text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g., Building autonomous systems"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Industry
                </label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g., FinTech, SaaS, Healthcare"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  HQ Location
                </label>
                <input
                  type="text"
                  value={hqLocation}
                  onChange={(e) => setHqLocation(e.target.value)}
                  placeholder="e.g., Bengaluru / Remote"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Company Website
                </label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  About Company (Shown on Job Openings)
                </label>
                <textarea
                  rows={3}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Describe your company mission, engineering culture, and what candidates can expect..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-2">
                  Brand Accent Color
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {BRAND_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setBrandColor(preset.hex)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-2 cursor-pointer ${
                        brandColor === preset.hex
                          ? "border-[#15191e] bg-[#f7f3e4]"
                          : "border-[var(--line)] bg-[var(--surface-card)]"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                  <input
                    type="color"
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="w-8 h-8 rounded-full border border-[var(--line)] cursor-pointer bg-transparent"
                    title="Custom brand color"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-full bg-[#0f7466] hover:bg-[#0b5c51] text-white text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingProfile ? "Saving..." : "Save Company Profile"}</span>
              </button>
            </div>
          </form>

          {/* Right 5 Cols: Candidate Portal Preview + Recruiter Login & Password */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Candidate Portal Preview */}
            <div className="ordino-sand-card p-5 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5e6773] block">
                Candidate Portal Brand Preview
              </span>
              <div className="bg-white rounded-2xl border border-[#e5e8ed] p-4 space-y-3">
                <div className="flex items-center gap-3">
                  {logoDataUrl ? (
                    <img
                      src={logoDataUrl}
                      alt={companyName}
                      className="w-10 h-10 rounded-xl object-contain border border-[#e5e8ed] p-1"
                    />
                  ) : (
                    <div
                      className="w-10 h-10 rounded-xl text-white font-bold text-sm flex items-center justify-center"
                      style={{ backgroundColor: brandColor || "#0f7466" }}
                    >
                      {(companyName || "A").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-[#15191e]">
                      {companyName || "Your Company"}
                    </p>
                    <p className="text-[11px] text-[#5e6773]">
                      {tagline || "Careers & Open Positions"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] text-[#5e6773]">
                  {industry && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f4f6f8] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#0f7466]" />
                      {industry}
                    </span>
                  )}
                  {hqLocation && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f4f6f8] font-semibold flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#0f7466]" />
                      {hqLocation}
                    </span>
                  )}
                  {website && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f4f6f8] font-semibold flex items-center gap-1">
                      <Globe className="w-3 h-3 text-[#0d3f8a]" />
                      {website}
                    </span>
                  )}
                </div>
                {about && (
                  <p className="text-xs text-[#5e6773] leading-relaxed line-clamp-3">{about}</p>
                )}
              </div>
            </div>

            {/* Recruiter Login & Password Form */}
            <form onSubmit={handleSaveCredentials} className="ordino-card p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--line-subtle)]">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#0d3f8a]" />
                  <h2 className="text-base font-bold text-[var(--ink-primary)]">
                    Recruiter Login &amp; Password
                  </h2>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    credentialsConfigured
                      ? "bg-[#cbece4] text-[#0f7466]"
                      : "bg-[#f7dac3] text-amber-900"
                  }`}
                >
                  {credentialsConfigured ? "Protected" : "Setup"}
                </span>
              </div>

              {credsNotice && (
                <div
                  className={`px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
                    credsNotice.ok
                      ? "bg-[#cbece4] text-[#0f7466]"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  {credsNotice.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{credsNotice.text}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Recruiter Login Email
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={recruiterEmail}
                    onChange={(e) => setRecruiterEmail(e.target.value.toLowerCase())}
                    placeholder="recruiter@company.com"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs font-mono text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                  />
                </div>
              </div>

              {credentialsConfigured && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                    Current Password *
                  </label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  {credentialsConfigured ? "New Password (optional if keeping same)" : "Set Password *"}
                </label>
                <div className="relative">
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 pr-10 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type={showPasswords ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--line)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                />
              </div>

              <button
                type="submit"
                disabled={savingCreds}
                className="w-full py-2.5 rounded-full bg-[#15191e] hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Lock className="w-3.5 h-3.5 text-[#e2f3a8]" />
                <span>{savingCreds ? "Updating..." : "Update Login & Password"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </RecruiterShell>
  );
}
