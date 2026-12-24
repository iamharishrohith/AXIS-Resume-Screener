"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, Plus, LogOut, ExternalLink, RefreshCw, Layers, Activity, Users, Trash2 } from "lucide-react";
import { getRecruiterSession, clearRecruiterSession, RecruiterUser } from "@/lib/auth";
import PurgeAllModal from "@/components/PurgeAllModal";

interface RecruiterNavbarProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function RecruiterNavbar({ onRefresh, isRefreshing }: RecruiterNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<RecruiterUser | null>(null);
  const [isPurgeModalOpen, setIsPurgeModalOpen] = useState(false);

  useEffect(() => {
    const session = getRecruiterSession();
    if (session) {
      setUser(session);
    }
  }, []);

  const handleLogout = () => {
    clearRecruiterSession();
    router.push("/login");
  };

  const navItems = [
    { label: "Pipeline Overview", href: "/dashboard", active: pathname === "/dashboard" },
    { label: "Requisition Manager", href: "/openings", active: pathname === "/openings" },
    { label: "Opening Status", href: "/openings/status", active: pathname.includes("/status") },
    { label: "Review Hub", href: "/openings/review", active: pathname.includes("/review") },
  ];

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        
        {/* Left: Brand + Navigation Links */}
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="font-bold text-sm tracking-tight text-slate-900 flex items-center gap-2 shrink-0">
            <div className="w-6 h-6 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="font-black text-slate-900 tracking-tight">AXIS Recruiter Workspace</span>
          </Link>

          {/* Navigation Links (Inside Login Only) */}
          <nav className="hidden md:flex items-center gap-1 h-14">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`h-full flex items-center px-3 text-xs font-semibold transition-all relative ${
                  item.active
                    ? "text-emerald-700 font-bold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/80"
                }`}
              >
                <span>{item.label}</span>
                {item.active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 rounded-t-full" />
                )}
              </Link>
            ))}

            <Link
              href="/careers"
              target="_blank"
              className="h-full flex items-center gap-1 px-3 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
            >
              <span>Public Portal</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </nav>
        </div>

        {/* Right: User Pill, Sync, New Requisition, Sign Out */}
        <div className="flex items-center gap-3">
          {user && (
            <span className="hidden sm:inline-block text-[11px] font-mono text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
              {user.email}
            </span>
          )}

          {onRefresh && (
            <button
              onClick={onRefresh}
              title="Sync live metrics"
              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-emerald-200"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-emerald-600" : ""}`} />
            </button>
          )}

          {/* Delete Option to Delete All (Recruiter Purge / Factory Reset) */}
          <button
            type="button"
            onClick={() => setIsPurgeModalOpen(true)}
            title="Delete / Purge All Data"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-rose-200 flex items-center gap-1 text-xs font-semibold"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden xl:inline text-rose-600">Delete All</span>
          </button>

          <Link
            href="/openings"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all active:scale-95 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Requisition</span>
            <span className="sm:hidden">New</span>
          </Link>

          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Global Purge / Delete All Modal */}
      <PurgeAllModal
        isOpen={isPurgeModalOpen}
        onClose={() => setIsPurgeModalOpen(false)}
        onSuccess={() => {
          if (onRefresh) onRefresh();
          else window.location.reload();
        }}
      />
    </header>
  );
}
