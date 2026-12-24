"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Briefcase,
  Activity,
  Users,
  ShieldCheck,
  Globe,
  Search,
  Check,
  Plus,
  Moon,
  Sun,
  RefreshCw,
  Trash2,
  LogOut,
  ChevronDown,
  ArrowRight,
  X,
  Command,
  ExternalLink,
  Sparkles,
  Settings,
} from "lucide-react";
import { getRecruiterSession, clearRecruiterSession, RecruiterUser } from "@/lib/auth";
import PurgeAllModal from "@/components/PurgeAllModal";

interface RecruiterShellProps {
  children: React.ReactNode;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  pageTitle?: string;
}

interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: "c1", text: "Review high-fit ATS candidates (>80%)", done: false },
  { id: "c2", text: "Verify skill taxonomy weights on active roles", done: false },
  { id: "c3", text: "Export shortlisted candidate CSV for hiring manager", done: true },
];

export default function RecruiterShell({
  children,
  onRefresh,
  isRefreshing = false,
  pageTitle = "AXIS 360",
}: RecruiterShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<RecruiterUser | null>(null);
  const [isPurgeOpen, setIsPurgeOpen] = useState(false);
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [openings, setOpenings] = useState<any[]>([]);
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);
  const [newTodo, setNewTodo] = useState("");
  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [companyProfile, setCompanyProfile] = useState<{
    company_name: string;
    logo_data_url: string;
    brand_color: string;
  }>({
    company_name: "AXIS 360",
    logo_data_url: "",
    brand_color: "#0f7466",
  });

  const cmdInputRef = useRef<HTMLInputElement>(null);

  const loadCompanyProfile = () => {
    fetch("http://127.0.0.1:8001/api/company-profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profile) {
          setCompanyProfile({
            company_name: d.profile.company_name || "AXIS 360",
            logo_data_url: d.profile.logo_data_url || "",
            brand_color: d.profile.brand_color || "#0f7466",
          });
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    const session = getRecruiterSession();
    if (session) setUser(session);
    loadCompanyProfile();

    const onProfileUpdated = () => loadCompanyProfile();
    window.addEventListener("axis-company-profile-updated", onProfileUpdated);

    try {
      const savedList = localStorage.getItem("axis_recruiter_checklist_v1");
      if (savedList) setChecklist(JSON.parse(savedList));
      const savedDark = localStorage.getItem("axis_theme_dark") === "true";
      if (savedDark) {
        setIsDark(true);
        document.documentElement.classList.add("dark-mode");
      }
    } catch {
      // ignore storage errors
    }
    return () => window.removeEventListener("axis-company-profile-updated", onProfileUpdated);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsCmdOpen(false);
        setIsChecklistOpen(false);
        setIsWorkspaceMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Load openings when Command Palette opens
  useEffect(() => {
    if (isCmdOpen) {
      setTimeout(() => cmdInputRef.current?.focus(), 40);
      fetch("http://127.0.0.1:8001/api/openings")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.openings) setOpenings(d.openings);
        })
        .catch(() => {});
    } else {
      setCmdQuery("");
    }
  }, [isCmdOpen]);

  const toggleDarkMode = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) document.documentElement.classList.add("dark-mode");
    else document.documentElement.classList.remove("dark-mode");
    try {
      localStorage.setItem("axis_theme_dark", String(next));
    } catch {}
  };

  const toggleChecklistItem = (id: string) => {
    const updated = checklist.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    setChecklist(updated);
    try {
      localStorage.setItem("axis_recruiter_checklist_v1", JSON.stringify(updated));
    } catch {}
  };

  const addChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    const updated = [
      { id: `c_${Date.now()}`, text: newTodo.trim(), done: false },
      ...checklist,
    ];
    setChecklist(updated);
    setNewTodo("");
    try {
      localStorage.setItem("axis_recruiter_checklist_v1", JSON.stringify(updated));
    } catch {}
  };

  const handleLogout = () => {
    clearRecruiterSession();
    router.push("/login");
  };

  const navItems = [
    {
      label: "Overview",
      href: "/dashboard",
      icon: Home,
      active: pathname === "/dashboard",
    },
    {
      label: "Requisitions",
      href: "/openings",
      icon: Briefcase,
      active: pathname === "/openings",
    },
    {
      label: "Opening Status",
      href: "/openings/status",
      icon: Activity,
      active: pathname.includes("/status"),
    },
    {
      label: "Candidate Journeys",
      href: "/openings/review",
      icon: Users,
      active: pathname.includes("/review"),
    },
    {
      label: "Compliance & Audit",
      href: "/compliance",
      icon: ShieldCheck,
      active: pathname === "/compliance",
    },
    {
      label: "Company Profile",
      href: "/settings",
      icon: Settings,
      active: pathname === "/settings",
    },
  ];

  const pendingCount = checklist.filter((i) => !i.done).length;

  const filteredOpenings = openings.filter((op) => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      op.title?.toLowerCase().includes(q) ||
      op.department?.toLowerCase().includes(q) ||
      op.location?.toLowerCase().includes(q) ||
      op.id?.toLowerCase().includes(q)
    );
  });

  const filteredNav = navItems.filter((item) =>
    !cmdQuery.trim() ? true : item.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--canvas-mist)] p-2 sm:p-3 md:p-4 pb-24 md:pb-6 transition-colors duration-200">
      {/* Framed Floating Workspace Shell */}
      <div className="max-w-[1440px] mx-auto bg-[var(--shell-surface)] rounded-[22px] border border-[var(--line)] shadow-[0_10px_40px_-14px_rgba(21,25,30,0.08)] min-h-[calc(100vh-2rem)] flex flex-col overflow-hidden">
        
        {/* Top Utility Bar */}
        <header className="h-16 px-4 sm:px-6 border-b border-[var(--line-subtle)] flex items-center justify-between gap-3 shrink-0 bg-[var(--shell-surface)] relative z-30">
          {/* Left: Workspace Switcher Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsWorkspaceMenuOpen((p) => !p)}
              className="flex items-center gap-2.5 bg-[#f7f3e4] hover:bg-[#efe9d1] border border-[#e5e8ed] rounded-full pl-1.5 pr-3.5 py-1.5 transition-colors cursor-pointer"
            >
              {companyProfile.logo_data_url ? (
                <img
                  src={companyProfile.logo_data_url}
                  alt={companyProfile.company_name}
                  className="w-7 h-7 rounded-full object-cover bg-white border border-[#e5e8ed]"
                />
              ) : (
                <span
                  className="w-7 h-7 rounded-full text-white font-extrabold text-xs flex items-center justify-center shadow-2xs"
                  style={{ backgroundColor: companyProfile.brand_color || "#0f7466" }}
                >
                  {(companyProfile.company_name || "A").charAt(0).toUpperCase()}
                </span>
              )}
              <span className="font-bold text-sm text-[#15191e] tracking-tight max-w-[140px] truncate">
                {companyProfile.company_name || "AXIS 360"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#5e6773]" />
            </button>

            {isWorkspaceMenuOpen && (
              <div className="absolute left-0 mt-2 w-60 bg-[var(--surface-card)] border border-[var(--line)] rounded-2xl shadow-xl p-2 z-50 modal-enter">
                <div className="px-3 py-2 border-b border-[var(--line-subtle)] mb-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Signed in as
                  </p>
                  <p className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                    {user?.email || "lead.recruiter@axis.ai"}
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setIsWorkspaceMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl hover:bg-[var(--surface-muted)] text-[var(--ink-primary)]"
                >
                  <span>Command Center</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setIsWorkspaceMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl hover:bg-[var(--surface-muted)] text-[var(--ink-primary)]"
                >
                  <span>Company Profile &amp; Login</span>
                  <Settings className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                </Link>
                <Link
                  href="/careers"
                  target="_blank"
                  onClick={() => setIsWorkspaceMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-xl hover:bg-[var(--surface-muted)] text-[#0f7466]"
                >
                  <span>Public Careers Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Center: Global Search / Command Palette Trigger */}
          <button
            type="button"
            onClick={() => setIsCmdOpen(true)}
            className="hidden sm:flex items-center justify-between w-full max-w-md bg-[var(--surface-muted)] hover:bg-[#eaedf2] border border-[var(--line)] rounded-full px-4 py-2 text-xs text-[var(--ink-secondary)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 truncate">
              <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
              <span className="truncate">Search requisitions, skills, candidates…</span>
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[var(--surface-card)] border border-[var(--line)] text-[10px] font-bold text-[var(--ink-muted)] shrink-0">
              <Command className="w-2.5 h-2.5" />K
            </span>
          </button>

          {/* Right: Circular Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search icon for mobile */}
            <button
              type="button"
              onClick={() => setIsCmdOpen(true)}
              title="Search (⌘K)"
              className="sm:hidden w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--ink-secondary)] cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Checklist Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsChecklistOpen((p) => !p)}
                title="Recruiter Checklist"
                className="w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--ink-secondary)] transition-colors cursor-pointer relative"
              >
                <Check className="w-4 h-4" />
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#0f7466] text-white text-[10px] font-bold flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </button>

              {isChecklistOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[var(--surface-card)] border border-[var(--line)] rounded-2xl shadow-xl p-4 z-50 space-y-3 modal-enter">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--ink-primary)]">
                      Recruiter Checklist ({pendingCount} open)
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsChecklistOpen(false)}
                      className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] p-1 rounded-full cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <form onSubmit={addChecklistItem} className="flex gap-1.5">
                    <input
                      type="text"
                      value={newTodo}
                      onChange={(e) => setNewTodo(e.target.value)}
                      placeholder="Add a to-do..."
                      className="flex-1 bg-[var(--surface-muted)] border border-[var(--line)] rounded-full px-3 py-1.5 text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[#0f7466]/30"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-[#0f7466] text-white rounded-full text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </form>

                  <div className="space-y-1.5 max-h-52 overflow-y-auto">
                    {checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleChecklistItem(item.id)}
                        className="w-full flex items-start gap-2.5 p-2 rounded-xl hover:bg-[var(--surface-muted)] text-left transition-colors cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            item.done
                              ? "bg-[#0f7466] border-[#0f7466] text-white"
                              : "border-[var(--line)] bg-[var(--surface-card)]"
                          }`}
                        >
                          {item.done && <Check className="w-2.5 h-2.5" />}
                        </span>
                        <span
                          className={`text-xs ${
                            item.done
                              ? "line-through text-[var(--ink-muted)]"
                              : "text-[var(--ink-primary)] font-medium"
                          }`}
                        >
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Create Requisition */}
            <Link
              href="/openings?new=1"
              title="New Requisition"
              className="w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-[#e2f3a8] hover:border-[#0f7466]/30 flex items-center justify-center text-[var(--ink-secondary)] hover:text-[#0f7466] transition-colors"
            >
              <Plus className="w-4 h-4" />
            </Link>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--ink-secondary)] transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Refresh */}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                title="Sync live SQLite metrics"
                className="w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-[var(--surface-muted)] flex items-center justify-center text-[var(--ink-secondary)] transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-[#0f7466]" : ""}`} />
              </button>
            )}

            {/* Delete All / Purge */}
            <button
              type="button"
              onClick={() => setIsPurgeOpen(true)}
              title="Delete / Purge All Data"
              className="w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-rose-50 hover:border-rose-200 flex items-center justify-center text-rose-500 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            {/* Sign Out */}
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="w-9 h-9 rounded-full border border-[var(--line)] bg-[var(--surface-card)] hover:bg-rose-50 hover:border-rose-200 flex items-center justify-center text-[var(--ink-muted)] hover:text-rose-600 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Workspace Body: Left Floating Rail + Main Canvas */}
        <div className="flex-1 flex gap-4 sm:gap-5 p-3 sm:p-5 bg-[var(--shell-surface)]">
          {/* Left Floating Icon Rail (Desktop) */}
          <aside className="hidden md:flex flex-col items-center shrink-0">
            <nav className="bg-[var(--surface-card)] border border-[var(--line)] rounded-[22px] p-2 shadow-2xs flex flex-col items-center gap-2 sticky top-5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group relative w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      item.active
                        ? "bg-[#e2f3a8] text-[#0f7466] shadow-2xs"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-14 whitespace-nowrap bg-[#1e242c] text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-md z-50">
                      {item.label}
                    </span>
                  </Link>
                );
              })}

              <div className="w-6 h-px bg-[var(--line)] my-1" />

              <Link
                href="/careers"
                target="_blank"
                className="group relative w-10 h-10 rounded-full flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[#cbece4]/60 hover:text-[#0f7466] transition-all"
              >
                <Globe className="w-[18px] h-[18px]" />
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-14 whitespace-nowrap bg-[#1e242c] text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-md z-50">
                  Public Careers Portal
                </span>
              </Link>
            </nav>
          </aside>

          {/* Main Workspace Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>

      {/* Mobile Floating Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-40 bg-[var(--surface-card)]/95 backdrop-blur-md border border-[var(--line)] rounded-full px-2 py-1.5 shadow-xl flex items-center justify-around">
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                item.active
                  ? "bg-[#0f7466] text-white"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.active && <span>{item.label.split(" ")[0]}</span>}
            </Link>
          );
        })}
        <Link
          href="/careers"
          target="_blank"
          className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--ink-secondary)]"
        >
          <Globe className="w-3.5 h-3.5" />
        </Link>
      </nav>

      {/* Command Palette Modal (⌘K) */}
      {isCmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-[12vh] p-4"
          onClick={() => setIsCmdOpen(false)}
        >
          <div
            className="bg-[var(--surface-card)] border border-[var(--line)] rounded-[20px] max-w-xl w-full shadow-2xl overflow-hidden modal-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--line-subtle)]">
              <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Search requisitions, pages, or actions..."
                className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsCmdOpen(false)}
                className="px-2 py-0.5 rounded-md bg-[var(--surface-muted)] text-[10px] font-bold text-[var(--ink-muted)] cursor-pointer"
              >
                esc
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-3 space-y-4">
              {filteredNav.length > 0 && (
                <div>
                  <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Go To
                  </p>
                  <div className="space-y-1">
                    {filteredNav.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => {
                            setIsCmdOpen(false);
                            router.push(item.href);
                          }}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--surface-muted)] text-left transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 text-xs font-semibold text-[var(--ink-primary)]">
                            <Icon className="w-4 h-4 text-[#0f7466]" />
                            {item.label}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredOpenings.length > 0 && (
                <div>
                  <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    Requisitions ({filteredOpenings.length})
                  </p>
                  <div className="space-y-1">
                    {filteredOpenings.slice(0, 6).map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => {
                          setIsCmdOpen(false);
                          router.push(`/openings/${op.id}/review`);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--surface-muted)] text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-xs font-bold text-[var(--ink-primary)]">{op.title}</p>
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            {op.department} · {op.location} · {op.applicant_count || 0} applicants
                          </p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#cbece4] text-[#0f7466]">
                          Review
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Actions
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCmdOpen(false);
                      router.push("/openings?new=1");
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[var(--surface-muted)] text-left transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-xs font-semibold text-[#0f7466]">
                      <Plus className="w-4 h-4" />
                      Create New Job Requisition
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-[#0f7466]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCmdOpen(false);
                      setIsPurgeOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-rose-50 text-left transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-xs font-semibold text-rose-600">
                      <Trash2 className="w-4 h-4" />
                      Purge / Delete All System Data
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Purge Modal */}
      <PurgeAllModal
        isOpen={isPurgeOpen}
        onClose={() => setIsPurgeOpen(false)}
        onSuccess={() => {
          if (onRefresh) onRefresh();
          else window.location.reload();
        }}
      />
    </div>
  );
}
