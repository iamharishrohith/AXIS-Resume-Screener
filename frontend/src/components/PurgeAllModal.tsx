"use client";

import React, { useState } from "react";
import { Trash2, AlertTriangle, X, RefreshCw, CheckCircle2 } from "lucide-react";

interface PurgeAllModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function PurgeAllModal({ isOpen, onClose, onSuccess }: PurgeAllModalProps) {
  const [scope, setScope] = useState<"candidates" | "all">("candidates");
  const [isPurging, setIsPurging] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePurge = async () => {
    setIsPurging(true);
    setResultMessage(null);

    try {
      const res = await fetch("http://127.0.0.1:8001/api/system/purge-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope }),
      });

      if (!res.ok) {
        throw new Error(`Purge failed with status ${res.status}`);
      }

      const data = await res.json();
      const msg = scope === "all"
        ? `Factory Reset Complete: Purged ${data.purged_candidates || 0} candidates and ${data.purged_openings || 0} job requisitions.`
        : `Candidate Purge Complete: Cleared ${data.purged_candidates || 0} applications, rankings, and audit runs.`;

      setResultMessage(msg);
      setTimeout(() => {
        setIsPurging(false);
        onClose();
        if (onSuccess) onSuccess();
        else window.location.reload();
      }, 1200);
    } catch (err: any) {
      alert(`Error purging data: ${err.message}`);
      setIsPurging(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Purge & Reset System Data</h3>
              <p className="text-xs text-slate-500">Delete candidate runs, rankings, or reset workspace</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isPurging}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Warning Callout */}
        <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 flex items-start gap-3 text-rose-900">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold">Permanent Deletion Warning</p>
            <p className="text-rose-700">
              This action permanently purges records from SQLite WAL storage. Cached rankings, candidate dossiers, and screening logs cannot be recovered.
            </p>
          </div>
        </div>

        {/* Scope Options */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider">
            Select Deletion Scope
          </label>

          <label
            onClick={() => setScope("candidates")}
            className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
              scope === "candidates"
                ? "border-rose-400 bg-rose-50/30 ring-1 ring-rose-300"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <input
              type="radio"
              name="purgeScope"
              checked={scope === "candidates"}
              onChange={() => setScope("candidates")}
              className="mt-1 text-rose-600 focus:ring-rose-500"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-900 block">
                Clear All Candidate Applications & Screenings (Recommended for Testing)
              </span>
              <span className="text-[11px] text-slate-500 block leading-relaxed">
                Deletes all candidate resumes, computed rankings, and audit runs. Keeps active job requisitions intact so you can immediately submit real resumes.
              </span>
            </div>
          </label>

          <label
            onClick={() => setScope("all")}
            className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
              scope === "all"
                ? "border-rose-400 bg-rose-50/30 ring-1 ring-rose-300"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <input
              type="radio"
              name="purgeScope"
              checked={scope === "all"}
              onChange={() => setScope("all")}
              className="mt-1 text-rose-600 focus:ring-rose-500"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-900 block">
                Full Factory Reset (Purge Everything)
              </span>
              <span className="text-[11px] text-slate-500 block leading-relaxed">
                Deletes all candidate applications AND all configured job requisitions. Resets database completely to 0.
              </span>
            </div>
          </label>
        </div>

        {/* Success Message Banner */}
        {resultMessage && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center gap-2 text-emerald-800 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{resultMessage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isPurging}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePurge}
            disabled={isPurging}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            {isPurging ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Purging Data...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm & Delete All</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
