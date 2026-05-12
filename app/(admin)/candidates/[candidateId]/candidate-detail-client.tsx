"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, RotateCcw, CheckCircle2 } from "lucide-react";

interface Answer {
  id: string;
  job_questions: { prompt_text: string; order_index: number };
  duration_seconds: number;
  do_overs_used: number;
  signed_url: string;
  submitted_at: string;
}

interface Candidate {
  id: string;
  full_name: string;
  email: string;
  status: string;
  notes: string;
  created_at: string;
  completed_at: string;
  job_id: string;
  jobs: { title: string };
}

export function CandidateDetailClient({
  candidate,
  answers,
}: {
  candidate: Candidate;
  answers: Answer[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState(candidate.status);
  const [notes, setNotes] = useState(candidate.notes || "");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);

  const updateStatus = async (newStatus: string) => {
    setStatus(newStatus);
    setSavingStatus(true);
    await fetch(`/api/admin/candidates/${candidate.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setSavingStatus(false);
    router.refresh();
  };

  const saveNotes = async () => {
    setSavingNotes(true);
    await fetch(`/api/admin/candidates/${candidate.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    setSavingNotes(false);
    router.refresh();
  };

  const statusColors: Record<string, string> = {
    Pending: "border-l-amber-400",
    Shortlisted: "border-l-blue-400",
    Approved: "border-l-emerald-400",
    Rejected: "border-l-red-400",
  };

  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2 space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href={`/jobs/${candidate.job_id}`}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{candidate.full_name}</h1>
            <p className="text-sm text-muted-foreground">{candidate.email}</p>
            <p className="text-sm text-muted-foreground">
              Applied for: {candidate.jobs.title}
            </p>
          </div>
        </div>

        {answers.length === 0 && (
          <div className="rounded-xl border bg-white p-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
            <p className="text-muted-foreground">
              No answers submitted yet.
            </p>
          </div>
        )}

        {answers.map((answer) => (
          <div
            key={answer.id}
            className="space-y-3 rounded-xl border bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                Question {answer.job_questions.order_index}
              </span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {answer.duration_seconds}s
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {answer.job_questions.prompt_text}
            </p>
            {answer.signed_url ? (
              <video
                src={answer.signed_url}
                controls
                className="w-full rounded-lg bg-black aspect-video"
              />
            ) : (
              <div className="flex items-center justify-center rounded-lg bg-neutral-100 p-12 text-sm text-muted-foreground">
                Video unavailable
              </div>
            )}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>
                Submitted {new Date(answer.submitted_at).toLocaleString()}
              </span>
              {answer.do_overs_used > 0 && (
                <span className="flex items-center gap-1">
                  <RotateCcw className="h-3 w-3" />
                  {answer.do_overs_used} do-over(s) used
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-5">
        <div className="rounded-xl border bg-white p-5 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Status</label>
            <select
              value={status}
              onChange={(e) => updateStatus(e.target.value)}
              className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            >
              <option value="Pending">Pending</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            {savingStatus && (
              <p className="text-xs text-muted-foreground">Saving...</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={saveNotes}
              rows={6}
              className="mt-1 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Add notes about this candidate..."
            />
            {savingNotes && (
              <p className="text-xs text-muted-foreground">Saving...</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 space-y-3">
          <h3 className="text-sm font-medium">Candidate info</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  status === "Pending"
                    ? "bg-amber-100 text-amber-700"
                    : status === "Shortlisted"
                      ? "bg-blue-100 text-blue-700"
                      : status === "Approved"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                }`}
              >
                {status}
              </span>
            </div>
            {candidate.completed_at && (
              <div className="flex items-center gap-1 text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Completed</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
