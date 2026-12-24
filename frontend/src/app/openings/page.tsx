"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Plus, Calendar, MapPin, 
  ExternalLink, Copy, Check, ArrowLeft, Users, X, Sparkles, Lock,
  BarChart3, ChevronRight, TrendingUp, Layers, Activity, Trash2
} from "lucide-react";
import RecruiterShell from "@/components/RecruiterShell";
import PurgeAllModal from "@/components/PurgeAllModal";

export default function OpeningsManagementPage() {
  const [openings, setOpenings] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Closed">("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rolePresets, setRolePresets] = useState<any[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState("");

  // Form State
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [location, setLocation] = useState("Remote / Hybrid");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState("2026-12-31");
  const [targetHires, setTargetHires] = useState(1);
  const [minExperience, setMinExperience] = useState(2.0);
  const [description, setDescription] = useState("");
  const [mustHaveSkills, setMustHaveSkills] = useState("python, fastapi, docker, postgresql");
  const [niceToHaveSkills, setNiceToHaveSkills] = useState("aws, kubernetes, redis");

  // Bento Checkboxes for Public Portal Requirements
  const [bentoConfig, setBentoConfig] = useState({
    require_cgpa: true,
    require_college: true,
    require_address: false,
    require_portfolio: true,
    require_cover_letter: false,
  });

  useEffect(() => {
    fetchOpenings();
    fetchPresets();
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("new") === "1") {
      setShowModal(true);
    }
  }, []);

  const fetchPresets = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8001/api/keywords/presets");
      if (res.ok) {
        const data = await res.json();
        setRolePresets(data.presets || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApplyPreset = (presetId: string) => {
    setSelectedPresetId(presetId);
    const found = rolePresets.find((p) => p.id === presetId);
    if (!found) return;

    setTitle(found.title);
    setDepartment(found.department);
    setMinExperience(found.min_experience_years);
    setDescription(found.description);
    setMustHaveSkills(found.must_have_skills.join(", "));
    setNiceToHaveSkills(found.nice_to_have_skills.join(", "));
  };

  const handleToggleCloseOpening = async (openingId: string, currentStatus: string) => {
    const endpoint = currentStatus === "Closed" ? "reopen" : "close";
    if (currentStatus !== "Closed" && !confirm("Finalize and close this opening? Public applications will be disabled.")) {
      return;
    }
    try {
      const res = await fetch(`http://127.0.0.1:8001/api/openings/${openingId}/${endpoint}`, { method: "POST" });
      if (res.ok) {
        fetchOpenings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOpening = async (openingId: string, title: string) => {
    if (!confirm(`Permanently delete requisition "${title}" and all its candidate data? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`http://127.0.0.1:8001/api/openings/${openingId}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Failed to delete opening");
      fetchOpenings();
    } catch (err: any) {
      alert(`Error deleting opening: ${err.message}`);
    }
  };

  const fetchOpenings = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8001/api/openings");
      if (res.ok) {
        const data = await res.json();
        setOpenings(data.openings || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateOpening = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      department,
      location,
      employment_type: employmentType,
      start_date: startDate,
      end_date: endDate,
      target_hires: parseInt(targetHires.toString(), 10),
      min_experience_years: parseFloat(minExperience.toString()),
      description,
      must_have_skills: mustHaveSkills.split(",").map((s) => s.trim()).filter(Boolean),
      nice_to_have_skills: niceToHaveSkills.split(",").map((s) => s.trim()).filter(Boolean),
      bento_config: bentoConfig,
    };

    try {
      const res = await fetch("http://127.0.0.1:8001/api/openings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        setTitle("");
        setDescription("");
        fetchOpenings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyUrl = (id: string) => {
    const url = `${window.location.origin}/apply/${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredOpenings = openings.filter((op) =>
    statusFilter === "All" ? true : op.status === statusFilter
  );

  return (
    <RecruiterShell onRefresh={fetchOpenings} pageTitle="Requisition Manager">
      <div className="space-y-6 pb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              Requisition Manager
            </h1>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Each requisition provides a dedicated candidate URL with customized intake requirements.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPurgeModalOpen(true)}
              className="px-4 py-2 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-full transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Delete all candidate applications or reset database"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>Purge All Data</span>
            </button>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-[#0f7466] hover:bg-[#0b5c51] text-white font-bold text-xs rounded-full transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New requisition</span>
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Active", "Closed"] as const).map((tab) => {
            const count =
              tab === "All"
                ? openings.length
                : openings.filter((o) => o.status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer border ${
                  statusFilter === tab
                    ? "bg-[#0f7466] text-white border-[#0f7466]"
                    : "bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--line)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    statusFilter === tab
                      ? "bg-white/20 text-white"
                      : "bg-[var(--surface-muted)] text-[var(--ink-primary)]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Openings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOpenings.map((op) => (
            <div
              key={op.id}
              className="ordino-card ordino-card-hover overflow-hidden flex flex-col justify-between"
            >
              <div className={`h-1.5 w-full ${op.status === "Active" ? "bg-[#0f7466]" : "bg-slate-300"}`} />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#15191e] bg-[#f7f3e4] px-2.5 py-0.5 rounded-full">
                      {op.department}
                    </span>
                    <h3 className="text-base font-bold text-[var(--ink-primary)] mt-1.5 line-clamp-1">
                      {op.title}
                    </h3>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                    op.status === 'Active' ? 'bg-[#cbece4] text-[#0f7466]' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {op.status}
                  </span>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2">
                  {op.description || "No description provided."}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{op.location} &bull; {op.employment_type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{op.start_date} to {op.end_date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Target: {op.target_hires} | Applicants: {op.applicant_count || 0}</span>
                  </div>
                </div>

                {/* Bento Requirements Badges */}
                <div className="pt-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Required Candidate Fields
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {op.bento_config?.require_cgpa && (
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                        CGPA / Marks
                      </span>
                    )}
                    {op.bento_config?.require_college && (
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                        College / Degree
                      </span>
                    )}
                    {op.bento_config?.require_portfolio && (
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                        Portfolio / GitHub
                      </span>
                    )}
                    {op.bento_config?.require_address && (
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                        Address
                      </span>
                    )}
                    {op.bento_config?.require_cover_letter && (
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                        Cover Letter
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-1.5">
                  <button
                    onClick={() => copyUrl(op.id)}
                    className="text-xs font-semibold py-2 px-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                    title="Copy Public Apply URL"
                  >
                    {copiedId === op.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Link</span>
                      </>
                    )}
                  </button>

                  <Link
                    href={`/openings/${op.id}/status`}
                    className="text-xs font-semibold py-2 px-3 border border-[var(--line)] hover:bg-[var(--surface-muted)] text-[var(--ink-primary)] rounded-full flex items-center justify-center gap-1 transition-all"
                  >
                    <Activity className="w-3.5 h-3.5 text-[#0d3f8a]" />
                    <span>Status</span>
                  </Link>

                  <Link
                    href={`/openings/${op.id}/review`}
                    className="flex-1 text-xs font-bold py-2 px-3 bg-[#0f7466] hover:bg-[#0b5c51] text-white rounded-full flex items-center justify-center gap-1 shadow-xs transition-all"
                  >
                    <span>Review</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCloseOpening(op.id, op.status)}
                    className={`flex-1 text-xs font-bold py-1.5 px-3 rounded-full flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                      op.status === "Closed"
                        ? "bg-[var(--surface-muted)] border-[var(--line)] text-[var(--ink-secondary)] hover:bg-slate-200"
                        : "bg-[#15191e] border-[#15191e] text-white hover:bg-black shadow-2xs"
                    }`}
                  >
                    <Lock className={`w-3 h-3 ${op.status === "Closed" ? "text-slate-400" : "text-[#e2f3a8]"}`} />
                    <span>{op.status === "Closed" ? "Reopen" : "Close"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteOpening(op.id, op.title)}
                    className="w-8 h-8 flex items-center justify-center text-rose-500 hover:text-rose-600 hover:bg-rose-50 border border-[var(--line)] hover:border-rose-300 rounded-full transition-colors cursor-pointer"
                    title="Delete requisition permanently"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-emerald-100 my-8">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Create New Job Opening</h3>
                <p className="text-xs text-slate-500">Configure role parameters, skills, and public intake fields</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg active:scale-90 transition-transform"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOpening} className="space-y-4 pt-4">
              {/* 10K+ Role Presets Selector */}
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/90 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Role & Keyword Presets (10,000+ Library)</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                    12,183 Keywords Loaded
                  </span>
                </div>
                <select
                  value={selectedPresetId}
                  onChange={(e) => handleApplyPreset(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-emerald-200 bg-white text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="">-- Choose a Role Preset to Auto-Fill Requirements & Keywords --</option>
                  {rolePresets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.department}) &bull; {p.must_have_skills?.length || 0} Must-Have Keywords
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500">
                  Selecting a preset automatically configures recommended title, department, minimum experience, and 20+ specialized domain keywords.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Machine Learning Engineer"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  >
                    <option value="Engineering">Engineering / Tech</option>
                    <option value="AI / ML">AI & Deep Learning</option>
                    <option value="Hardware / Embedded">Hardware & Embedded</option>
                    <option value="BPO / Operations">BPO & Customer Operations</option>
                    <option value="Product & Management">Product & Management</option>
                    <option value="Finance & Accounting">Finance & Accounting</option>
                    <option value="Sales & Marketing">Sales & Marketing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Hires</label>
                  <input
                    type="number"
                    min="1"
                    value={targetHires}
                    onChange={(e) => setTargetHires(parseInt(e.target.value, 10))}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Min Exp (Yrs)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={minExperience}
                    onChange={(e) => setMinExperience(parseFloat(e.target.value))}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Application Deadline</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Outline responsibilities, project scope, and team objectives..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Must-Have Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={mustHaveSkills}
                    onChange={(e) => setMustHaveSkills(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={niceToHaveSkills}
                    onChange={(e) => setNiceToHaveSkills(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Bento Checkbox Configuration */}
              <div className="pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-900 mb-1.5 uppercase tracking-wider">
                  Bento Public Candidate Intake Checklist
                </label>
                <p className="text-[11px] text-slate-500 mb-3">
                  Specify what mandatory sections candidates must supply when applying to this opening.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer text-xs font-medium text-slate-700 hover:bg-emerald-50 active:scale-95 transition-all">
                    <input
                      type="checkbox"
                      checked={bentoConfig.require_cgpa}
                      onChange={(e) => setBentoConfig({ ...bentoConfig, require_cgpa: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>CGPA / Marks</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer text-xs font-medium text-slate-700 hover:bg-emerald-50 active:scale-95 transition-all">
                    <input
                      type="checkbox"
                      checked={bentoConfig.require_college}
                      onChange={(e) => setBentoConfig({ ...bentoConfig, require_college: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>College & Degree</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer text-xs font-medium text-slate-700 hover:bg-emerald-50 active:scale-95 transition-all">
                    <input
                      type="checkbox"
                      checked={bentoConfig.require_portfolio}
                      onChange={(e) => setBentoConfig({ ...bentoConfig, require_portfolio: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Portfolio / GitHub</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer text-xs font-medium text-slate-700 hover:bg-emerald-50 active:scale-95 transition-all">
                    <input
                      type="checkbox"
                      checked={bentoConfig.require_address}
                      onChange={(e) => setBentoConfig({ ...bentoConfig, require_address: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Address</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer text-xs font-medium text-slate-700 hover:bg-emerald-50 active:scale-95 transition-all">
                    <input
                      type="checkbox"
                      checked={bentoConfig.require_cover_letter}
                      onChange={(e) => setBentoConfig({ ...bentoConfig, require_cover_letter: e.target.checked })}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Cover Letter</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 text-xs font-semibold text-slate-600 rounded-xl hover:bg-slate-50 active:scale-95 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Publish Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Global Purge All Modal */}
      <PurgeAllModal
        isOpen={isPurgeModalOpen}
        onClose={() => setIsPurgeModalOpen(false)}
        onSuccess={fetchOpenings}
      />
    </RecruiterShell>
  );
}
